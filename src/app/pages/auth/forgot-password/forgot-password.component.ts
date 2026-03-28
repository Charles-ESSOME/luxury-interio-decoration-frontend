import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterModule, Router } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';
import { ToastService } from '../../../core/services/toast.service';

@Component({
  selector: 'app-forgot-password',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterModule],
  template: `
    <div class="min-h-screen bg-[#F7F7F7] flex items-center justify-center p-6 sm:p-12">
      <div class="w-full max-w-md bg-white rounded-[30px] p-8 sm:p-10 shadow-xl border border-gray-100">
        
        <div class="text-center mb-10">
          <div class="inline-flex items-center justify-center bg-primary-500 text-white font-heading font-black text-2xl italic px-4 py-1.5 mb-6 leading-none shadow-sm">
            Déco<span class="font-light mx-0.5 text-4xl">|</span>Art<sub class="text-[8px] text-white self-end ml-1"></sub>
          </div>
          <h1 class="text-2xl font-heading font-black text-black">Mot de passe oublié ?</h1>
          <p class="text-gray-500 text-sm mt-2">Entrez votre email pour recevoir un lien de réinitialisation.</p>
        </div>

        <form [formGroup]="forgotForm" (ngSubmit)="onSubmit()" class="space-y-6">
          <div>
            <label class="block text-xs font-bold text-gray-400 uppercase tracking-widest mb-2 ml-1">Adresse Email</label>
            <div class="relative">
              <span class="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400">
                <svg xmlns="http://www.w3.org/2000/svg" class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 12a4 4 0 10-8 0 4 4 0 008 0zm0 0v1.5a2.5 2.5 0 005 0V12a9 9 0 10-9 9m4.5-1.206a8.959 8.959 0 01-4.5 1.207" /></svg>
              </span>
              <input type="email" formControlName="email" 
                     class="w-full bg-[#F7F7F7] border-0 rounded-[15px] pl-12 pr-4 py-4 text-sm font-bold text-black focus:ring-2 focus:ring-primary-500 transition-all"
                     placeholder="votre@email.com">
            </div>
            <div *ngIf="forgotForm.get('email')?.touched && forgotForm.get('email')?.errors" class="text-red-500 text-[10px] font-bold mt-2 ml-1 uppercase">
              Email invalide
            </div>
          </div>

          <button type="submit" [disabled]="forgotForm.invalid || isLoading"
                  class="w-full bg-primary-500 text-white py-4 rounded-[15px] font-heading font-black text-sm uppercase tracking-widest shadow-lg shadow-black/20 hover:bg-gray-800 transition-all transform hover:-translate-y-1 active:scale-95 disabled:opacity-50">
            {{ isLoading ? 'Envoi en cours...' : 'Envoyer le lien' }}
          </button>
        </form>

        <div class="mt-10 text-center">
          <p class="text-gray-400 text-xs font-bold uppercase tracking-wider">
            S'en souvenir ? 
            <a routerLink="/auth/login" class="text-black border-b-2 border-primary-500 ml-1">Se connecter</a>
          </p>
        </div>
      </div>
    </div>
  `,
  styles: [`
    :host { display: block; }
  `]
})
export class ForgotPasswordComponent {
  forgotForm = this.fb.group({
    email: ['', [Validators.required, Validators.email]]
  });
  isLoading = false;

  constructor(
    private fb: FormBuilder,
    private authService: AuthService,
    private toast: ToastService,
    private router: Router
  ) {}

  onSubmit() {
    if (this.forgotForm.valid) {
      this.isLoading = true;
      this.authService.forgotPassword(this.forgotForm.value.email!).subscribe({
        next: () => {
          this.isLoading = false;
          this.toast.success('Lien envoyé !', 'Consultez votre boîte mail pour réinitialiser votre mot de passe.');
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
