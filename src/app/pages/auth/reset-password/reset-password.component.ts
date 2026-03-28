import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterModule, Router, ActivatedRoute } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';
import { ToastService } from '../../../core/services/toast.service';

@Component({
  selector: 'app-reset-password',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterModule],
  template: `
    <div class="min-h-screen bg-[#F7F7F7] flex items-center justify-center p-6 sm:p-12">
      <div class="w-full max-w-md bg-white rounded-[30px] p-8 sm:p-10 shadow-xl border border-gray-100">
        
        <div class="text-center mb-10">
          <div class="inline-flex items-center justify-center bg-primary-500 text-white font-heading font-black text-2xl italic px-4 py-1.5 mb-6 leading-none shadow-sm">
            Déco<span class="font-light mx-0.5 text-4xl">|</span>Art<sub class="text-[8px] text-white self-end ml-1"></sub>
          </div>
          <h1 class="text-2xl font-heading font-black text-black">Nouveau mot de passe</h1>
          <p class="text-gray-500 text-sm mt-2">Choisissez votre nouveau mot de passe sécurisé.</p>
        </div>

        <form [formGroup]="resetForm" (ngSubmit)="onSubmit()" class="space-y-6">
          <div>
            <label class="block text-xs font-bold text-gray-400 uppercase tracking-widest mb-2 ml-1">Nouveau mot de passe</label>
            <div class="relative">
              <span class="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400">
                <svg xmlns="http://www.w3.org/2000/svg" class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 15v2a-2 2 0 01-2 2H6a2 2 0 01-2-2v-4a2 2 0 012-2h9l3-3m3 3l-3 3m3-3h-2" /></svg>
              </span>
              <input type="password" formControlName="password" 
                     class="w-full bg-[#F7F7F7] border-0 rounded-[15px] pl-12 pr-4 py-4 text-sm font-bold text-black focus:ring-2 focus:ring-primary-500 transition-all"
                     placeholder="********">
            </div>
            <div *ngIf="resetForm.get('password')?.touched && resetForm.get('password')?.errors" class="text-red-500 text-[10px] font-bold mt-2 ml-1 uppercase">
              Minimum 8 caractères
            </div>
          </div>

          <div>
            <label class="block text-xs font-bold text-gray-400 uppercase tracking-widest mb-2 ml-1">Confirmer le mot de passe</label>
            <div class="relative">
              <span class="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400">
                <svg xmlns="http://www.w3.org/2000/svg" class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" /></svg>
              </span>
              <input type="password" formControlName="confirmPassword" 
                     class="w-full bg-[#F7F7F7] border-0 rounded-[15px] pl-12 pr-4 py-4 text-sm font-bold text-black focus:ring-2 focus:ring-primary-500 transition-all"
                     placeholder="********">
            </div>
            <div *ngIf="resetForm.errors?.['mismatch'] && resetForm.get('confirmPassword')?.touched" class="text-red-500 text-[10px] font-bold mt-2 ml-1 uppercase">
              Les mots de passe ne correspondent pas
            </div>
          </div>

          <button type="submit" [disabled]="resetForm.invalid || isLoading"
                  class="w-full bg-primary-500 text-white py-4 rounded-[15px] font-heading font-black text-sm uppercase tracking-widest shadow-lg shadow-black/20 hover:bg-gray-800 transition-all transform hover:-translate-y-1 active:scale-95 disabled:opacity-50">
            {{ isLoading ? 'Mise à jour...' : 'Réinitialiser' }}
          </button>
        </form>

        <div class="mt-10 text-center">
          <p class="text-gray-400 text-xs font-bold uppercase tracking-wider">
            Besoin d'aide ? 
            <a href="/contact" class="text-black border-b-2 border-primary-500 ml-1">Contactez-nous</a>
          </p>
        </div>
      </div>
    </div>
  `,
  styles: [`
    :host { display: block; }
  `]
})
export class ResetPasswordComponent implements OnInit {
  resetForm = this.fb.group({
    password: ['', [Validators.required, Validators.minLength(8)]],
    confirmPassword: ['', [Validators.required]]
  }, { validators: this.passwordMatchValidator });

  token: string | null = null;
  isLoading = false;

  constructor(
    private fb: FormBuilder,
    private authService: AuthService,
    private toast: ToastService,
    private router: Router,
    private route: ActivatedRoute
  ) {}

  ngOnInit() {
    this.token = this.route.snapshot.queryParamMap.get('token');
    if (!this.token) {
        this.toast.error('Erreur', 'Jeton de réinitialisation manquant.');
        this.router.navigate(['/auth/login']);
    }
  }

  passwordMatchValidator(g: any) {
    return g.get('password').value === g.get('confirmPassword').value
      ? null : { mismatch: true };
  }

  onSubmit() {
    if (this.resetForm.valid && this.token) {
      this.isLoading = true;
      this.authService.resetPassword(this.resetForm.value.password!, this.token).subscribe({
        next: () => {
          this.isLoading = false;
          this.toast.success('Réussite !', 'Votre mot de passe a été mis à jour.');
          this.router.navigate(['/auth/login']);
        },
        error: (err) => {
          this.isLoading = false;
          this.toast.error('Erreur', err.error?.message || 'Une erreur est survenue.');
        }
      });
    }
  }
}
