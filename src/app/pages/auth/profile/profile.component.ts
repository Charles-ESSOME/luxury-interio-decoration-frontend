import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterModule, Router } from '@angular/router';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { AuthService, UserProfile } from '../../../core/services/auth.service';
import { OrdersService, Order } from '../../../core/services/orders.service';
import { BookingsService } from '../../../core/services/bookings.service';
import { ReferralsService, ReferralSpace } from '../../../core/services/referrals.service';
import { ToastService } from '../../../core/services/toast.service';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-profile',
  standalone: true,
  imports: [CommonModule, RouterModule, ReactiveFormsModule],
  templateUrl: './profile.component.html',
  styleUrls: ['./profile.component.scss']
})
export class ProfileComponent implements OnInit {
  
  currentTab: string = 'commandes';

  // State
  profile: UserProfile | null = null;
  orders: Order[] = [];
  bookings: any[] = [];
  isLoadingProfile = true;
  isLoadingOrders = true;
  isLoadingBookings = true;
  isSavingProfile = false;
  saveSuccess = false;
  saveError = '';

  isEditingProfile = false;

  // Parrainage
  referral: ReferralSpace | null = null;
  isLoadingReferral = false;
  referralError = '';
  copied: 'code' | 'link' | null = null;
  readonly canNativeShare = typeof navigator !== 'undefined' && !!navigator.share;
  readonly referralStatusLabel: Record<string, string> = { pending: 'En attente', validated: 'Validé', cancelled: 'Annulé' };
  readonly creditTypeLabel: Record<string, string> = {
    referral_bonus: 'Bonus de parrainage',
    referral_reversal: 'Bonus repris',
    order_payment: 'Utilisé sur une commande',
    order_refund: 'Avoir restitué',
    admin_adjustment: 'Ajustement'
  };

  countries = [
    { code: '+237', flag: '🇨🇲', name: 'Cameroun' },
    { code: '+33', flag: '🇫🇷', name: 'France' },
    { code: '+1', flag: '🇺🇸', name: 'USA/CAN' },
    { code: '+44', flag: '🇬🇧', name: 'Royaume-Uni' },
    { code: '+49', flag: '🇩🇪', name: 'Allemagne' },
  ];

  // Profile form
  profileForm = this.fb.group({
    firstName: ['', Validators.required],
    lastName: ['', Validators.required],
    countryCode: ['+237', Validators.required],
    phone: ['', Validators.required],
    avatar: [''],
    address_street: [''],
    address_city: [''],
    address_country: ['Cameroun'],
    address_zip: ['']
  });

  constructor(
    private authService: AuthService,
    private ordersService: OrdersService,
    private bookingsService: BookingsService,
    private referralsService: ReferralsService,
    private toastService: ToastService,
    private fb: FormBuilder,
    private router: Router,
    private route: ActivatedRoute
  ) {}

  toggleEditProfile() {
    this.isEditingProfile = !this.isEditingProfile;
    this.saveError = '';
    this.saveSuccess = false;
    
    // reset form with latest profile data on cancel
    if (!this.isEditingProfile && this.profile) {
      const defaultAddress = this.profile.addresses?.find(a => a.isDefault) || this.profile.addresses?.[0];
      const { code, num } = this.splitPhone(this.profile.profile?.phone);

      this.profileForm.patchValue({
        firstName: this.profile.profile?.firstName ?? '',
        lastName: this.profile.profile?.lastName ?? '',
        countryCode: code,
        phone: num,
        avatar: this.profile.profile?.avatar ?? '',
        address_street: defaultAddress?.street ?? '',
        address_city: defaultAddress?.city ?? '',
        address_country: defaultAddress?.country ?? 'Cameroun',
        address_zip: defaultAddress?.zip ?? ''
      });
    }
  }

  saveProfile() {
    if (this.profileForm.valid) {
      this.isSavingProfile = true;
      this.saveError = '';
      this.saveSuccess = false;

      const formValues = this.profileForm.value;
      const addresses = (formValues.address_street || formValues.address_city) ? [{
        label: 'Domicile',
        street: formValues.address_street || '',
        city: formValues.address_city || '',
        country: formValues.address_country || 'Cameroun',
        zip: formValues.address_zip || '',
        isDefault: true
      }] : [];
      const updatedPhone = formValues.phone ? `${formValues.countryCode}${formValues.phone}` : undefined;

      this.authService.updateProfile({
        firstName: formValues.firstName || undefined,
        lastName: formValues.lastName || undefined,
        phone: updatedPhone,
        avatar: formValues.avatar || undefined,
        addresses: addresses.length > 0 ? addresses : undefined
      }).subscribe({
        next: (updatedProfile) => {
          this.profile = updatedProfile;
          this.isSavingProfile = false;
          this.saveSuccess = true;
          this.isEditingProfile = false;
        },
        error: (err) => {
          this.isSavingProfile = false;
          this.saveError = err.error?.message || 'Erreur lors de la mise à jour.';
        }
      });
    }
  }

  ngOnInit() {
    window.scrollTo(0, 0);

    // Redirect if not logged in
    if (!this.authService.isLoggedIn) {
      this.router.navigate(['/auth/login'], { queryParams: { returnUrl: this.router.url } });
      return;
    }

    // Lien direct vers un onglet, par exemple /auth/profile?tab=parrainage
    this.route.queryParamMap.subscribe(params => {
      const tab = params.get('tab');
      if (tab && ['commandes', 'rdv', 'parrainage', 'profil'].includes(tab)) this.currentTab = tab;
    });
    this.loadReferral();

    this.loadProfile();
    this.loadOrders();
    this.loadBookings();
  }

  setTab(tabName: string) {
    this.currentTab = tabName;
    if (tabName === 'parrainage' && !this.referral && !this.isLoadingReferral) this.loadReferral();
  }

  loadReferral() {
    this.isLoadingReferral = true;
    this.referralError = '';
    this.referralsService.getMySpace().subscribe({
      next: (space) => { this.referral = space; this.isLoadingReferral = false; },
      error: () => {
        this.referralError = 'Impossible de charger votre espace parrainage.';
        this.isLoadingReferral = false;
      }
    });
  }

  get referralLink(): string {
    return this.referral ? this.referralsService.shareLink(this.referral.code) : '';
  }

  async copyReferral(what: 'code' | 'link') {
    const text = what === 'code' ? this.referral!.code : this.referralLink;
    try {
      await navigator.clipboard.writeText(text);
      this.copied = what;
      setTimeout(() => (this.copied = null), 2000);
    } catch {
      this.toastService.error('Copie impossible', `Copiez ce texte à la main : ${text}`);
    }
  }

  /** Menu de partage du téléphone (SMS, Messenger, statut...). */
  shareReferral() {
    navigator.share({ title: 'LUNÉA', text: this.shareText, url: this.referralLink })
      .catch(() => { /* partage fermé par le client */ });
  }

  private get shareText(): string {
    return 'Découvre LUNÉA, la boutique de coffrets et cadeaux pour toutes les occasions. Avec mon lien tu es parrainé(e) :';
  }

  get whatsappShareUrl(): string {
    return `https://wa.me/?text=${encodeURIComponent(`${this.shareText} ${this.referralLink}`)}`;
  }

  get mailShareUrl(): string {
    const subject = encodeURIComponent('Une invitation pour toi');
    const body = encodeURIComponent(`Je te recommande LUNÉA, une boutique de coffrets et cadeaux. Passe ta commande avec mon lien : ${this.referralLink}`);
    return `mailto:?subject=${subject}&body=${body}`;
  }

  loadProfile() {
    this.isLoadingProfile = true;
    this.authService.getProfile().subscribe({
      next: (user) => {
        this.profile = user;
        const defaultAddress = user.addresses?.find(a => a.isDefault) || user.addresses?.[0];
        const { code, num } = this.splitPhone(user.profile?.phone);

        this.profileForm.patchValue({
          firstName: user.profile?.firstName ?? '',
          lastName: user.profile?.lastName ?? '',
          countryCode: code,
          phone: num,
          avatar: user.profile?.avatar ?? '',
          address_street: defaultAddress?.street ?? '',
          address_city: defaultAddress?.city ?? '',
          address_country: defaultAddress?.country ?? 'Cameroun',
          address_zip: defaultAddress?.zip ?? ''
        });
        this.isLoadingProfile = false;
      },
      error: () => { this.isLoadingProfile = false; }
    });
  }

  loadOrders() {
    this.isLoadingOrders = true;
    this.ordersService.getMyOrders().subscribe({
      next: (orders) => {
        this.orders = orders;
        this.isLoadingOrders = false;
      },
      error: () => { this.isLoadingOrders = false; }
    });
  }

  loadBookings() {
    this.isLoadingBookings = true;
    this.bookingsService.getMyBookings().subscribe({
      next: (bookings: any[]) => {
        this.bookings = bookings;
        this.isLoadingBookings = false;
      },
      error: () => { this.isLoadingBookings = false; }
    });
  }

  /** Formatted status label */
  getStatusLabel(status: string): string {
    const labels: Record<string, string> = {
      pending: 'En attente',
      confirmed: 'Confirmée',
      shipped: 'Expédiée',
      delivered: 'Livrée',
      cancelled: 'Annulée',
      refunded: 'Remboursée',
      cancel_requested: 'Annulation demandée'
    };
    return labels[status] ?? status;
  }

  getStatusColor(status: string): string {
    const colors: Record<string, string> = {
      pending: 'bg-yellow-100 text-yellow-700',
      confirmed: 'bg-blue-100 text-blue-700',
      shipped: 'bg-purple-100 text-purple-700',
      delivered: 'bg-green-100 text-green-700',
      cancelled: 'bg-red-100 text-red-700',
      refunded: 'bg-gray-100 text-gray-700',
      cancel_requested: 'bg-orange-100 text-orange-700'
    };
    return colors[status] ?? 'bg-gray-100 text-gray-700';
  }

  /**
   * Request booking cancellation with reason
   */
  async requestCancellation(booking: any) {
    if (booking.status !== 'confirmed') return;

    // Check 24h limit in frontend for better UX
    const now = new Date();
    const bookingDate = new Date(`${booking.slotDate}T${booking.slotTime}`);
    const diffHours = (bookingDate.getTime() - now.getTime()) / (1000 * 60 * 60);

    if (diffHours < 24) {
      Swal.fire({
        title: 'Annulation impossible',
        text: 'Les annulations doivent être demandées au moins 24h à l\'avance via le site. Veuillez nous contacter directement par téléphone.',
        icon: 'warning',
        confirmButtonColor: '#6B0A24'
      });
      return;
    }

    const { value: reason } = await Swal.fire({
      title: 'Demande d\'annulation',
      input: 'textarea',
      inputLabel: 'Pourquoi souhaitez-vous annuler ?',
      inputPlaceholder: 'Entrez votre motif ici...',
      inputAttributes: { 'aria-label': 'Motif d\'annulation' },
      showCancelButton: true,
      confirmButtonText: 'Envoyer la demande',
      cancelButtonText: 'Retour',
      confirmButtonColor: '#000',
      cancelButtonColor: '#d33',
      inputValidator: (value) => {
        if (!value) return 'Vous devez fournir un motif pour l\'annulation.';
        return null;
      }
    });

    if (reason) {
      this.isLoadingBookings = true;
      this.bookingsService.requestCancel(booking._id, reason).subscribe({
        next: () => {
          this.toastService.success('Demande d\'annulation envoyée !');
          this.loadBookings();
        },
        error: (err) => {
          this.isLoadingBookings = false;
          this.toastService.error('Erreur', err.error?.message || 'Une erreur est survenue.');
        }
      });
    }
  }

  formatPrice(amount: number): string {
    return `${amount.toLocaleString('fr-FR')} FCFA`;
  }

  formatDate(dateStr: string): string {
    return new Date(dateStr).toLocaleDateString('fr-FR', {
      year: 'numeric', month: 'long', day: 'numeric'
    });
  }

  logout() {
    this.authService.logout();
    this.router.navigate(['/']);
  }

  get currentUser() {
    return this.authService.currentUser;
  }

  private splitPhone(fullPhone?: string): { code: string, num: string } {
    if (!fullPhone) return { code: '+237', num: '' };
    // match one of our known prefixes
    for (const country of this.countries) {
      if (fullPhone.startsWith(country.code)) {
        return { code: country.code, num: fullPhone.slice(country.code.length) };
      }
    }
    // Handle fallback if it doesn't match a known country code
    if (fullPhone.startsWith('+')) {
       // very naive split: first 2-4 chars might be a code
       const firstSpace = fullPhone.indexOf(' ');
       if(firstSpace > 0) return { code: fullPhone.substring(0, firstSpace), num: fullPhone.substring(firstSpace + 1) };
    }
    return { code: '+237', num: fullPhone };
  }

  onFileSelected(event: Event) {
    const input = event.target as HTMLInputElement;
    if (input.files && input.files.length > 0) {
      const file = input.files[0];
      
      this.isSavingProfile = true;
      this.saveError = '';
      
      this.authService.uploadAvatar(file).subscribe({
        next: (updatedProfile) => {
          this.profile = updatedProfile;
          this.profileForm.patchValue({ avatar: updatedProfile.profile.avatar });
          this.isSavingProfile = false;
        },
        error: (err) => {
          this.isSavingProfile = false;
          this.saveError = err.error?.message || 'Erreur lors du téléchargement de l\'image.';
        }
      });
    }
  }
}
