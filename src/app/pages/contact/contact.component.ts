import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { ContactService } from '../../core/services/contact.service';
import { ToastService } from '../../core/services/toast.service';

@Component({
  selector: 'app-contact',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule],
  template: `
    <div class="min-h-screen bg-secondary-50 font-sans pb-24">
      <!-- Header Section -->
      <section class="bg-primary-800 py-20 px-6 text-center relative overflow-hidden">
        <div class="absolute inset-0 opacity-10 pointer-events-none">
          <span class="text-[15rem] font-black text-white italic absolute -bottom-10 -right-20">Contact</span>
        </div>
        <div class="relative z-10 max-w-4xl mx-auto">
          <h1 class="text-4xl md:text-6xl font-heading font-black text-gold-400 mb-4 uppercase italic">Nous Contacter</h1>
          <p class="text-gray-300 text-lg md:text-xl font-medium max-w-2xl mx-auto">
            Une idée cadeau, une personnalisation, une commande pour un événement ? Notre équipe est à votre écoute.
          </p>
        </div>
      </section>

      <div class="max-w-7xl mx-auto px-6 -mt-10 relative z-20">
        <div class="grid lg:grid-cols-3 gap-8">
          
          <!-- Contact Info Sidebar -->
          <div class="lg:col-span-1 space-y-6">
            <div class="bg-white p-8 rounded-[25px] shadow-sm flex flex-col items-center text-center group hover:shadow-xl transition-all duration-300">
              <div class="w-14 h-14 bg-primary-500 text-white rounded-2xl flex items-center justify-center mb-6 transform group-hover:rotate-12 transition-transform">
                <svg xmlns="http://www.w3.org/2000/svg" class="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.5"><path stroke-linecap="round" stroke-linejoin="round" d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" /></svg>
              </div>
              <h3 class="text-lg font-bold text-black mb-2 uppercase">Téléphone</h3>
              <p class="text-gray-500 font-medium">+237 699 99 99 99</p>
              <p class="text-gray-400 text-xs mt-1">Lun - Sam, 09h00 - 19h00</p>
            </div>

            <div class="bg-white p-8 rounded-[25px] shadow-sm flex flex-col items-center text-center group hover:shadow-xl transition-all duration-300 border-b-4 border-black">
              <div class="w-14 h-14 bg-primary-500 text-white rounded-2xl flex items-center justify-center mb-6 transform group-hover:-rotate-12 transition-transform">
                <svg xmlns="http://www.w3.org/2000/svg" class="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.5"><path stroke-linecap="round" stroke-linejoin="round" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" /><path stroke-linecap="round" stroke-linejoin="round" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" /></svg>
              </div>
              <h3 class="text-lg font-bold text-black mb-2 uppercase">Adresse</h3>
              <p class="text-gray-500 font-medium">Bonamoussadi, Douala</p>
              <p class="text-gray-400 text-xs mt-1 italic">Face à l'entrée principale</p>
            </div>

            <div class="bg-white p-8 rounded-[25px] shadow-sm flex flex-col items-center text-center group hover:shadow-xl transition-all duration-300">
              <div class="w-14 h-14 bg-primary-500 text-white rounded-2xl flex items-center justify-center mb-6 transform group-hover:rotate-12 transition-transform">
                <svg xmlns="http://www.w3.org/2000/svg" class="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.5"><path stroke-linecap="round" stroke-linejoin="round" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" /></svg>
              </div>
              <h3 class="text-lg font-bold text-black mb-2 uppercase">Email</h3>
              <a href="mailto:lunea&#64;gmail.com" class="text-gray-500 font-medium hover:text-primary-500 transition-colors">lunea&#64;gmail.com</a>
              <p class="text-gray-400 text-xs mt-1">Réponse sous 24h</p>
            </div>
          </div>

          <!-- Contact Form -->
          <div class="lg:col-span-2">
            <div class="bg-white p-8 md:p-12 rounded-[30px] shadow-sm h-full">
              <h2 class="text-2xl md:text-3xl font-heading font-black text-black mb-8 uppercase tracking-tight">
                Envoyez-nous un <span class="text-primary-500">Message</span>
              </h2>
              
              <form [formGroup]="contactForm" (ngSubmit)="onSubmit()" class="space-y-6">
                <div class="grid md:grid-cols-2 gap-6">
                  <div>
                    <label class="block text-xs font-black text-gray-500 uppercase mb-2 tracking-widest pl-1">Nom Complet</label>
                    <input type="text" formControlName="name" class="w-full bg-secondary-50 border border-gray-200 rounded-[15px] px-5 py-4 text-sm font-bold text-black focus:border-primary-500 outline-none transition-all placeholder:text-gray-300" placeholder="Votre nom">
                  </div>
                  <div>
                    <label class="block text-xs font-black text-gray-500 uppercase mb-2 tracking-widest pl-1">Email</label>
                    <input type="email" formControlName="email" class="w-full bg-secondary-50 border border-gray-200 rounded-[15px] px-5 py-4 text-sm font-bold text-black focus:border-primary-500 outline-none transition-all placeholder:text-gray-300" placeholder="votre&#64;email.com">
                  </div>
                </div>

                <div>
                  <label class="block text-xs font-black text-gray-500 uppercase mb-2 tracking-widest pl-1">Sujet</label>
                  <select formControlName="subject" class="w-full bg-secondary-50 border border-gray-200 rounded-[15px] px-5 py-4 text-sm font-bold text-black focus:border-primary-500 outline-none transition-all appearance-none">
                    <option value="Idée cadeau">Besoin d'une idée cadeau</option>
                    <option value="Personnalisation">Cadeau personnalisé</option>
                    <option value="Commande">Ma commande</option>
                    <option value="Partenariat">Partenariat</option>
                    <option value="Autre">Autre</option>
                  </select>
                </div>

                <div>
                  <label class="block text-xs font-black text-gray-500 uppercase mb-2 tracking-widest pl-1">Message</label>
                  <textarea formControlName="message" rows="5" class="w-full bg-secondary-50 border border-gray-200 rounded-[15px] px-5 py-4 text-sm font-bold text-black focus:border-primary-500 outline-none transition-all resize-none placeholder:text-gray-300" placeholder="Comment pouvons-nous vous aider ?"></textarea>
                </div>

                <!-- Error Message -->
                <div *ngIf="errorMessage" class="bg-red-50 border border-red-200 text-red-600 p-4 rounded-[15px] text-sm flex items-center gap-3">
                  <svg class="w-5 h-5 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>
                  <span>{{ errorMessage }}</span>
                </div>

                <div class="pt-4 flex flex-col md:flex-row items-center justify-between gap-6">
                  <p class="text-[10px] text-gray-400 font-medium max-w-xs leading-relaxed italic">
                    En soumettant ce formulaire, vous acceptez notre politique de confidentialité.
                  </p>
                  <button [disabled]="contactForm.invalid || isSubmitting" type="submit" class="bg-primary-500 text-white px-12 py-5 rounded-[15px] font-bold text-xs uppercase tracking-[0.2em] hover:bg-primary-700 transition-all shadow-xl disabled:opacity-50 whitespace-nowrap">
                    {{ isSubmitting ? 'Envoi...' : 'Envoyer le message' }}
                  </button>
                </div>

                <!-- Success Message -->
                <div *ngIf="showSuccess" class="bg-green-50 border border-green-200 text-green-700 p-4 rounded-[15px] text-sm animate-fade-in flex items-center gap-3">
                  <svg xmlns="http://www.w3.org/2000/svg" class="w-5 h-5 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.5"><path stroke-linecap="round" stroke-linejoin="round" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                  <span>Votre message a été envoyé avec succès ! Nous vous recontacterons très bientôt.</span>
                </div>
              </form>
            </div>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    :host { display: block; }
    .animate-fade-in { animation: fadeIn 0.4s ease-out; }
    @keyframes fadeIn { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: translateY(0); } }
  `]
})
export class ContactComponent {
  contactForm = this.fb.group({
    name: ['', [Validators.required, Validators.minLength(2)]],
    email: ['', [Validators.required, Validators.email]],
    subject: ['Idée cadeau'],
    message: ['', [Validators.required, Validators.minLength(10)]]
  });

  isSubmitting = false;
  showSuccess = false;
  errorMessage = '';

  constructor(
    private fb: FormBuilder,
    private contactService: ContactService,
    private toast: ToastService
  ) {}

  onSubmit() {
    if (this.contactForm.valid) {
      this.isSubmitting = true;
      this.errorMessage = '';
      
      const { name, email, subject, message } = this.contactForm.value;
      this.contactService.sendMessage({
        name: name!,
        email: email!,
        subject: subject!,
        message: message!
      }).subscribe({
        next: () => {
          this.isSubmitting = false;
          this.showSuccess = true;
          this.toast.success('Message envoyé !', 'Nous vous répondrons très bientôt.');
          this.contactForm.reset({ subject: 'Idée cadeau' });
          setTimeout(() => this.showSuccess = false, 6000);
        },
        error: (err) => {
          this.isSubmitting = false;
          this.errorMessage = err.error?.message || 'Une erreur est survenue. Réessayez plus tard.';
        }
      });
    }
  }
}
