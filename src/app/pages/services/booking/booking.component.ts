import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Router } from '@angular/router';
import { FormBuilder, Validators, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { BookingsService, BookingResponse } from '../../../core/services/bookings.service';
import { ServicesCoiffureService, ServiceCoiffure } from '../../../core/services/services-coiffure.service';
import { AuthService } from '../../../core/services/auth.service';
import { ToastService } from '../../../core/services/toast.service';
import { environment } from '../../../../environments/environment';

declare var FlutterwaveCheckout: any;

interface ServiceItem {
  id: string;
  name: string;
  duration: string;
  price: number;
  priceLabel: string;
  description: string;
  iconPath: string;
}

@Component({
  selector: 'app-booking',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    FormsModule,
    ReactiveFormsModule
  ],
  templateUrl: './booking.component.html',
  styleUrl: './booking.component.scss'
})
export class BookingComponent implements OnInit {
  currentStep = 1; // 1: Service, 2: Date/Time, 3: Info, 4: Payment, 5: Success
  isLoading = false;
  bookingError = '';

  services: ServiceItem[] = [];
  selectedService: ServiceItem | null = null;
  selectedDate: Date | null = null;
  selectedTime: string | null = null;
  availableSlots: string[] = [];
  isLoadingServices = true;

  // Payment
  paymentType: 'deposit' | 'full' = 'deposit';
  paymentMethod: 'om_momo' | 'card' = 'om_momo';
  momoProvider: 'orange' | 'mtn' = 'orange';
  bookingResponse: BookingResponse | null = null;
  paymentSuccess = false;

  private serviceMap: Map<string, ServiceCoiffure> = new Map();

  // Calendar
  currentDate = new Date();
  currentMonth = this.currentDate.getMonth();
  currentYear = this.currentDate.getFullYear();
  calendarDays: any[] = [];
  monthsList = ['Janvier', 'Février', 'Mars', 'Avril', 'Mai', 'Juin', 'Juillet', 'Août', 'Septembre', 'Octobre', 'Novembre', 'Décembre'];

  clientForm = this.fb.group({
    clientName: ['', Validators.required],
    clientPhone: ['', Validators.required],
    clientEmail: ['', [Validators.email]],
    notes: ['']
  });

  constructor(
    private fb: FormBuilder,
    private bookingsService: BookingsService,
    private servicesCoiffureService: ServicesCoiffureService,
    private authService: AuthService,
    private router: Router,
    private toast: ToastService
  ) { }

  ngOnInit() {
    this.generateCalendar();
    this.loadServicesFromApi();
    this.prefillForm();
  }

  prefillForm() {
    const user = this.authService.currentUser;
    if (user) {
      this.clientForm.patchValue({
        clientName: `${user.profile?.firstName || ''} ${user.profile?.lastName || ''}`.trim(),
        clientPhone: user.profile?.phone || '',
        clientEmail: user.email || ''
      });
    }
  }

  loadServicesFromApi() {
    this.isLoadingServices = true;
    this.servicesCoiffureService.getAll().subscribe({
      next: (apiServices) => {
        this.services = apiServices.map(s => ({
          id: s._id,
          name: s.name,
          duration: this.formatDuration(s.durationMin),
          price: s.price,
          priceLabel: `${s.price.toLocaleString('fr-FR')} FCFA`,
          description: s.description,
          iconPath: this.getIconForService(s.name)
        }));
        apiServices.forEach(s => this.serviceMap.set(s._id, s));
        this.isLoadingServices = false;
      },
      error: () => {
        this.isLoadingServices = false;
      }
    });
  }

  // ── Payment Amount Calculations ──────────────────────────────────────────
  get depositAmount(): number {
    return this.selectedService ? Math.ceil(this.selectedService.price * 0.25) : 0;
  }

  get fullAmount(): number {
    return this.selectedService?.price || 0;
  }

  get amountToPay(): number {
    return this.paymentType === 'deposit' ? this.depositAmount : this.fullAmount;
  }

  // ── Calendar Logic ───────────────────────────────────────────────────────
  get currentMonthName() {
    return this.monthsList[this.currentMonth];
  }

  generateCalendar() {
    const firstDay = new Date(this.currentYear, this.currentMonth, 1);
    const lastDay = new Date(this.currentYear, this.currentMonth + 1, 0);
    let startDay = firstDay.getDay();
    startDay = startDay === 0 ? 6 : startDay - 1;

    const days = [];
    for (let i = 0; i < startDay; i++) {
      days.push({ day: '', padding: true });
    }

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    for (let i = 1; i <= lastDay.getDate(); i++) {
      const date = new Date(this.currentYear, this.currentMonth, i);
      days.push({
        day: i,
        date: date,
        isToday: date.getTime() === today.getTime(),
        isPast: date.getTime() < today.getTime(),
        disabled: false
      });
    }
    this.calendarDays = days;
  }

  changeMonth(dir: number) {
    this.currentMonth += dir;
    if (this.currentMonth > 11) { this.currentMonth = 0; this.currentYear++; }
    else if (this.currentMonth < 0) { this.currentMonth = 11; this.currentYear--; }
    this.generateCalendar();
  }

  // ── Navigation & Selection ───────────────────────────────────────────────
  selectService(service: ServiceItem) {
    this.selectedService = service;
    this.goToStep(2);
  }

  selectDate(date: Date) {
    this.selectedDate = date;
    this.selectedTime = null;
    this.fetchAvailableSlots();
  }

  fetchAvailableSlots() {
    if (this.selectedDate && this.selectedService) {
      const dateStr = this.selectedDate.toISOString().split('T')[0];
      this.isLoading = true;
      this.bookingsService.getAvailableSlots(dateStr, this.selectedService.id).subscribe({
        next: (slots) => { this.availableSlots = slots; this.isLoading = false; },
        error: () => { this.availableSlots = []; this.isLoading = false; }
      });
    }
  }

  selectTimeSlot(slot: string) {
    this.selectedTime = slot;
  }

  isSameDay(d1: Date | null, d2: Date | null) {
    if (!d1 || !d2) return false;
    return d1.getDate() === d2.getDate() && d1.getMonth() === d2.getMonth() && d1.getFullYear() === d2.getFullYear();
  }

  goToStep(step: number) {
    this.currentStep = step;
    this.bookingError = '';
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  // ── Submit Booking (Step 3 → 4) ──────────────────────────────────────────
  // Creates the booking in the backend and moves to payment step
  submitBooking() {
    if (this.clientForm.valid && this.selectedDate && this.selectedTime && this.selectedService) {
      this.isLoading = true;
      this.bookingError = '';
      const dateStr = this.selectedDate.toISOString().split('T')[0];

      const bookingData = {
        serviceId: this.selectedService.id,
        slotDate: dateStr,
        slotTime: this.selectedTime,
        clientName: this.clientForm.value.clientName || '',
        clientPhone: this.clientForm.value.clientPhone || '',
        clientEmail: this.clientForm.value.clientEmail || undefined,
        notes: this.clientForm.value.notes || undefined,
        paymentType: this.paymentType,
      };

      this.bookingsService.createBooking(bookingData).subscribe({
        next: (res) => {
          this.bookingResponse = res;
          this.isLoading = false;
          this.goToStep(4); // → Payment step
        },
        error: (err) => {
          this.isLoading = false;
          this.bookingError = err?.error?.message || 'Erreur lors de la création de la réservation. Veuillez réessayer.';
        }
      });
    }
  }

  // ── Pay with Flutterwave (Step 4) ────────────────────────────────────────
  processPayment() {
    if (!this.bookingResponse) return;

    this.isLoading = true;
    this.bookingError = '';

    const booking = this.bookingResponse.booking;
    const amount = this.bookingResponse.amountToPay;
    const bookingId = booking._id;
    const txRef = `DL-BK-${bookingId}-${Date.now()}`;
    const paymentOptions = this.paymentMethod === 'om_momo' ? 'mobilemoneyxaf' : 'card';

    FlutterwaveCheckout({
      public_key: environment?.flutterwavePublicKey,
      tx_ref: txRef,
      amount: amount,
      currency: 'XAF',
      payment_options: paymentOptions,
      meta: {
        booking_id: bookingId,
        payment_type: this.paymentType,
        momo_provider: this.paymentMethod === 'om_momo' ? this.momoProvider : null,
      },
      customer: {
        email: this.clientForm.value.clientEmail || 'client@décoration intérieurebycm2.com',
        phone_number: this.clientForm.value.clientPhone || '',
        name: this.clientForm.value.clientName || '',
      },
      customizations: {
        title: 'Déco Intérieur',
        description: `Réservation - ${this.selectedService?.name}`,
        logo: 'https://décoration intérieure-by-cm2.com/assets/logo.png',
      },
      callback: (response: any) => {
        const txId = response?.transaction_id || response?.id;
        if (!txId) {
          this.isLoading = false;
          this.bookingError = 'Transaction invalide. Veuillez réessayer.';
          return;
        }

        // Confirm server-side
        this.bookingsService.confirmBookingPayment(bookingId, txId.toString()).subscribe({
          next: (res) => {
            this.isLoading = false;
            if (res?.status === 'success') {
              this.paymentSuccess = true;
              this.toast.success('Paiement réussi', 'Votre réservation est confirmée !');
              this.goToStep(5); // → Success
            } else {
              this.bookingError = 'Le paiement a échoué. Veuillez réessayer.';
            }
          },
          error: () => {
            this.isLoading = false;
            this.bookingError = 'Erreur lors de la confirmation. Contactez le support.';
          }
        });
      },
      onclose: () => {
        this.isLoading = false;
      }
    });
  }

  resetBooking() {
    this.currentStep = 1;
    this.selectedService = null;
    this.selectedDate = null;
    this.selectedTime = null;
    this.bookingResponse = null;
    this.paymentSuccess = false;
    this.bookingError = '';
    this.clientForm.reset();
  }

  // ── Helpers ──────────────────────────────────────────────────────────────
  private formatDuration(minutes: number): string {
    const h = Math.floor(minutes / 60);
    const m = minutes % 60;
    if (h === 0) return `${m} min`;
    if (m === 0) return `${h}h00`;
    return `${h}h${m.toString().padStart(2, '0')}`;
  }

  private getIconForService(name: string): string {
    const lowerName = name.toLowerCase();
    if (lowerName.includes('créat')) return 'M12 21a9.004 9.004 0 008.716-6.747M12 21a9.004 9.004 0 01-8.716-6.747M12 21c2.485 0 4.5-4.03 4.5-9S14.485 3 12 3m0 18c-2.485 0-4.5-4.03-4.5-9S9.515 3 12 3';
    if (lowerName.includes('entretien')) return 'M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15';
    if (lowerName.includes('détox') || lowerName.includes('lavage')) return 'M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4';
    return 'M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z';
  }
}
