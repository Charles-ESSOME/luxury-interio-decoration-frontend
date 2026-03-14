import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Router } from '@angular/router';
import { FormBuilder, Validators, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { BookingsService } from '../../../core/services/bookings.service';
import { ServicesCoiffureService, ServiceCoiffure } from '../../../core/services/services-coiffure.service';
import { AuthService } from '../../../core/services/auth.service';

interface ServiceItem {
  id: string;
  name: string;
  duration: string;
  price: string;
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
  currentStep = 1;
  isLoading = false;
  bookingSuccess = false;

  // Services Mock Data
  services: ServiceItem[] = [
    {
      id: 's1',
      name: 'Création de Dreads',
      duration: '4-6 Heures',
      price: 'À partir de 150€',
      description: 'Méthode naturelle au crochet ou twist-and-rip selon la texture de vos cheveux.',
      iconPath: 'M12 21a9.004 9.004 0 008.716-6.747M12 21a9.004 9.004 0 01-8.716-6.747M12 21c2.485 0 4.5-4.03 4.5-9S14.485 3 12 3m0 18c-2.485 0-4.5-4.03-4.5-9S9.515 3 12 3m0 0a8.997 8.997 0 017.843 4.582M12 3a8.997 8.997 0 00-7.843 4.582m15.686 0A11.953 11.953 0 0112 10.5c-2.998 0-5.74-1.1-7.843-2.918m15.686 0A8.959 8.959 0 0121 12c0 .778-.099 1.533-.284 2.253m0 0A17.919 17.919 0 0112 16.5c-3.162 0-6.133-.815-8.716-2.247m0 0A9.015 9.015 0 013 12c0-1.605.42-3.113 1.157-4.418'
    },
    {
      id: 's2',
      name: 'Entretien Racines',
      duration: '1-2 Heures',
      price: 'À partir de 60€',
      description: 'Reprise des racines au crochet d\'horloger, resserrage et propreté du quadrillage.',
      iconPath: 'M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15'
    },
    {
      id: 's3',
      name: 'Détox & Lavage',
      duration: '1 Heure',
      price: '55€',
      description: 'Bain détoxifiant au bicarbonate, vinaigre de cidre et huiles essentielles.',
      iconPath: 'M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4'
    }
  ];

  selectedService: ServiceItem | null = null;
  selectedDate: Date | null = null;
  selectedTime: string | null = null;
  availableSlots: string[] = [];
  isLoadingServices = true;

  private serviceMap: Map<string, ServiceCoiffure> = new Map();

  // Calendar logic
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
    private router: Router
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
          price: `${s.price.toLocaleString('fr-FR')} FCFA`,
          description: s.description,
          iconPath: this.getIconForService(s.name)
        }));
        // Store reference by id
        apiServices.forEach(s => this.serviceMap.set(s._id, s));
        this.isLoadingServices = false;
      },
      error: () => {
        // Fallback to static data if API not available
        this.isLoadingServices = false;
      }
    });
  }

  private formatDuration(minutes: number): string {
    const h = Math.floor(minutes / 60);
    const m = minutes % 60;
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

  get currentMonthName() {
    return this.monthsList[this.currentMonth];
  }

  generateCalendar() {
    const firstDay = new Date(this.currentYear, this.currentMonth, 1);
    const lastDay = new Date(this.currentYear, this.currentMonth + 1, 0);
    
    // Day of week for first day (0=Sunday, adjustment for Monday start)
    let startDay = firstDay.getDay();
    startDay = startDay === 0 ? 6 : startDay - 1;

    const days = [];
    
    // Padding for flow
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
        disabled: false // Can be locked via API
      });
    }
    
    this.calendarDays = days;
  }

  changeMonth(dir: number) {
    this.currentMonth += dir;
    if (this.currentMonth > 11) {
      this.currentMonth = 0;
      this.currentYear++;
    } else if (this.currentMonth < 0) {
      this.currentMonth = 11;
      this.currentYear--;
    }
    this.generateCalendar();
  }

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
        next: (slots) => {
          this.availableSlots = slots;
          this.isLoading = false;
        },
        error: () => {
          this.availableSlots = ['09:00', '10:00', '11:00', '14:00', '15:00', '16:00']; // Mock if error
          this.isLoading = false;
        }
      });
    }
  }

  selectTimeSlot(slot: string) {
    this.selectedTime = slot;
  }

  isSameDay(d1: Date | null, d2: Date | null) {
    if (!d1 || !d2) return false;
    return d1.getDate() === d2.getDate() &&
           d1.getMonth() === d2.getMonth() &&
           d1.getFullYear() === d2.getFullYear();
  }

  goToStep(step: number) {
    this.currentStep = step;
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  submitBooking() {
    if (this.clientForm.valid && this.selectedDate && this.selectedTime && this.selectedService) {
      this.isLoading = true;
      const dateStr = this.selectedDate.toISOString().split('T')[0];

      const bookingData = {
        serviceId: this.selectedService.id,
        slotDate: dateStr,
        slotTime: this.selectedTime,
        clientName: this.clientForm.value.clientName || '',
        clientPhone: this.clientForm.value.clientPhone || '',
        clientEmail: this.clientForm.value.clientEmail || undefined,
        notes: this.clientForm.value.notes || undefined
      };

      this.bookingsService.createBooking(bookingData).subscribe({
        next: () => {
          this.isLoading = false;
          this.goToStep(4);
        },
        error: (err) => {
          this.isLoading = false;
          // Fallback for demo if no backend
          this.goToStep(4);
        }
      });
    }
  }

  resetBooking() {
    this.currentStep = 1;
    this.selectedService = null;
    this.selectedDate = null;
    this.selectedTime = null;
    this.clientForm.reset();
  }
}
