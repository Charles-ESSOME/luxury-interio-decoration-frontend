import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Router } from '@angular/router';
import { FormBuilder, Validators, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { AuthService } from '../../../core/services/auth.service';
import { ReferralsService } from '../../../core/services/referrals.service';
import { environment } from '../../../../environments/environment';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    FormsModule,
    ReactiveFormsModule
  ],
  templateUrl: './register.component.html',
  styleUrls: []
})
export class RegisterComponent {
  hidePassword = true;
  isLoading = false;
  errorMessage = '';

  countries = [
    { code: '+237', flag: '🇨🇲', name: 'Cameroun' },
    { code: '+33', flag: '🇫🇷', name: 'France' },
    { code: '+1', flag: '🇺🇸', name: 'USA/CAN' },
    { code: '+44', flag: '🇬🇧', name: 'Royaume-Uni' },
    { code: '+49', flag: '🇩🇪', name: 'Allemagne' },
  ];

  registerForm = this.fb.group({
    firstName: ['', Validators.required],
    lastName: ['', Validators.required],
    email: ['', [Validators.required, Validators.email]],
    countryCode: ['+237', Validators.required],
    phone: ['', Validators.required],
    password: ['', [Validators.required, Validators.minLength(8)]]
  });

  constructor(
    private fb: FormBuilder,
    private authService: AuthService,
    private referralsService: ReferralsService,
    private router: Router
  ) { }

  onSubmit() {
    if (this.registerForm.valid) {
      this.isLoading = true;
      this.errorMessage = '';

      const { email, password, firstName, lastName, countryCode, phone } = this.registerForm.value;
      this.authService.register({
        email: email!,
        password: password!,
        firstName: firstName!,
        lastName: lastName!,
        phone: `${countryCode}${phone}`,
        referralCode: this.referralsService.storedCode() || undefined
      }).subscribe({
        next: () => {
          this.referralsService.clearStored();
          this.isLoading = false;
          this.router.navigate(['/auth/profile']);
        },
        error: (err) => {
          this.isLoading = false;
          this.errorMessage = err.error?.message || 'Erreur lors de l\'inscription. Réessayez.';
        }
      });
    }
  }

  registerWithGoogle() {
    // Même parcours que sur la page de connexion : le backend crée le compte au premier passage
    window.location.href = `${environment.apiUrl}/auth/google`;
  }
}
