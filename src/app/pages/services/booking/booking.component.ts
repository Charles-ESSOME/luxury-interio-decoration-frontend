import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatStepperModule } from '@angular/material/stepper';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatNativeDateModule } from '@angular/material/core';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { FormBuilder, Validators, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { BookingsService } from '../../../core/services/bookings.service';

@Component({
  selector: 'app-booking',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    MatStepperModule,
    MatDatepickerModule,
    MatNativeDateModule,
    MatFormFieldModule,
    MatInputModule,
    MatProgressSpinnerModule,
    FormsModule,
    ReactiveFormsModule
  ],
  template: `
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div class="text-center mb-12">
        <h1 class="text-4xl font-heading font-extrabold text-gray-900 tracking-tight">Prendre Rendez-vous</h1>
        <p class="mt-4 max-w-2xl mx-auto text-xl text-gray-500">
          Choisissez la prestation, la date et l'heure qui vous conviennent pour confier vos dreads à nos experts.
        </p>
      </div>

      <div class="bg-white shadow-xl rounded-2xl overflow-hidden border border-gray-100 p-2 sm:p-6">
        <mat-stepper [linear]="true" #stepper>
          
          <!-- Étape 1 : Prestation -->
          <mat-step [stepControl]="serviceForm">
            <form [formGroup]="serviceForm">
              <ng-template matStepLabel>Prestations</ng-template>
              <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 py-6">
                <!-- Service Card 1 -->
                <mat-card class="cursor-pointer border-2 transition-all hover:shadow-md" 
                         [class.border-primary-500]="serviceForm.get('serviceId')?.value === 's1'"
                         [class.border-transparent]="serviceForm.get('serviceId')?.value !== 's1'"
                         (click)="selectService('s1')">
                  <mat-card-header>
                    <mat-card-title class="font-heading text-lg">Création de Dreads</mat-card-title>
                    <mat-card-subtitle>2-4 Heures</mat-card-subtitle>
                  </mat-card-header>
                  <mat-card-content class="pt-4 text-gray-600 flex-grow">
                    Méthode naturelle au crochet ou twist-and-rip selon la texture de vos cheveux.
                  </mat-card-content>
                  <mat-card-actions class="p-4 flex justify-between items-center text-primary-600 font-bold">
                    <span>À partir de 150€</span>
                    <mat-icon *ngIf="serviceForm.get('serviceId')?.value === 's1'">check_circle</mat-icon>
                  </mat-card-actions>
                </mat-card>

                <!-- Service Card 2 -->
                <mat-card class="cursor-pointer border-2 transition-all hover:shadow-md"
                         [class.border-primary-500]="serviceForm.get('serviceId')?.value === 's2'"
                         [class.border-transparent]="serviceForm.get('serviceId')?.value !== 's2'"
                         (click)="selectService('s2')">
                   <mat-card-header>
                    <mat-card-title class="font-heading text-lg">Entretien Racines</mat-card-title>
                    <mat-card-subtitle>1-2 Heures</mat-card-subtitle>
                  </mat-card-header>
                  <mat-card-content class="pt-4 text-gray-600 flex-grow">
                    Reprise des racines au crochet d'horloger, resserrage et propreté du quadrillage.
                  </mat-card-content>
                  <mat-card-actions class="p-4 flex justify-between items-center text-primary-600 font-bold">
                    <span>À partir de 60€</span>
                    <mat-icon *ngIf="serviceForm.get('serviceId')?.value === 's2'">check_circle</mat-icon>
                  </mat-card-actions>
                </mat-card>

                <!-- Service Card 3 -->
                 <mat-card class="cursor-pointer border-2 transition-all hover:shadow-md"
                         [class.border-primary-500]="serviceForm.get('serviceId')?.value === 's3'"
                         [class.border-transparent]="serviceForm.get('serviceId')?.value !== 's3'"
                         (click)="selectService('s3')">
                   <mat-card-header>
                    <mat-card-title class="font-heading text-lg">Lavage profond et Détox</mat-card-title>
                    <mat-card-subtitle>1 Heure</mat-card-subtitle>
                  </mat-card-header>
                  <mat-card-content class="pt-4 text-gray-600 flex-grow">
                    Bain détoxifiant au bicarbonate, vinaigre de cidre et huiles essentielles. Retrait de l'accumulation.
                  </mat-card-content>
                  <mat-card-actions class="p-4 flex justify-between items-center text-primary-600 font-bold">
                     <span>50€</span>
                    <mat-icon *ngIf="serviceForm.get('serviceId')?.value === 's3'">check_circle</mat-icon>
                  </mat-card-actions>
                </mat-card>
              </div>
              <div class="flex justify-end mt-4">
                <button mat-flat-button color="primary" matStepperNext [disabled]="serviceForm.invalid">
                  Suivant
                </button>
              </div>
            </form>
          </mat-step>

          <!-- Étape 2 : Date & Heure -->
          <mat-step [stepControl]="dateForm">
            <form [formGroup]="dateForm">
              <ng-template matStepLabel>Date & Heure</ng-template>
              <div class="grid grid-cols-1 md:grid-cols-2 gap-12 py-6 min-h-[400px]">
                
                <!-- Calendrier -->
                <div>
                  <h3 class="text-lg font-medium text-gray-900 mb-4">Choisissez un jour</h3>
                  <div class="mat-elevation-z2 rounded-lg inline-block w-full">
                    <mat-calendar [selected]="dateForm.get('selectedDate')?.value" 
                                  (selectedChange)="onDateSelected($event)"
                                  class="w-full">
                    </mat-calendar>
                  </div>
                </div>

                <!-- Créneaux Dispos -->
                <div>
                   <h3 class="text-lg font-medium text-gray-900 mb-4">Créneaux horaires disponibles</h3>
                   
                   <div *ngIf="!dateForm.get('selectedDate')?.value" class="text-gray-500 italic mt-8 text-center bg-gray-50 py-10 rounded-lg">
                      Veuillez d'abord sélectionner une date sur le calendrier.
                   </div>

                   <div *ngIf="dateForm.get('selectedDate')?.value" class="grid grid-cols-3 gap-3">
                      <button *ngFor="let slot of availableSlots" 
                              type="button"
                              mat-stroked-button 
                              [color]="dateForm.get('selectedTime')?.value === slot ? 'primary' : ''"
                              [class.bg-primary-50]="dateForm.get('selectedTime')?.value === slot"
                              (click)="selectTimeSlot(slot)">
                        {{ slot }}
                      </button>
                   </div>
                </div>
              </div>
              <div class="flex justify-between mt-8">
                <button mat-button matStepperPrevious>Retour</button>
                <button mat-flat-button color="primary" matStepperNext [disabled]="dateForm.invalid">
                  Suivant
                </button>
              </div>
            </form>
          </mat-step>

          <!-- Étape 3 : Coordonnées -->
          <mat-step [stepControl]="clientForm">
            <form [formGroup]="clientForm">
              <ng-template matStepLabel>Vos Coordonnées</ng-template>
              <div class="py-6 max-w-xl mx-auto">
                <h3 class="text-lg font-medium text-gray-900 mb-6 text-center">Finalisez votre demande</h3>
                <div class="grid grid-cols-1 gap-6">
                  <mat-form-field appearance="outline" class="w-full">
                    <mat-label>Nom complet</mat-label>
                    <input matInput formControlName="clientName" required>
                  </mat-form-field>

                  <mat-form-field appearance="outline" class="w-full">
                    <mat-label>Téléphone</mat-label>
                    <input matInput formControlName="clientPhone" required placeholder="06 .. .. .. ..">
                  </mat-form-field>

                  <mat-form-field appearance="outline" class="w-full">
                    <mat-label>Email (optionnel)</mat-label>
                    <input matInput type="email" formControlName="clientEmail">
                  </mat-form-field>

                  <mat-form-field appearance="outline" class="w-full">
                    <mat-label>Notes ou précisions</mat-label>
                    <textarea matInput formControlName="notes" rows="3"></textarea>
                  </mat-form-field>
                </div>
                <div class="flex justify-between mt-8">
                  <button mat-button matStepperPrevious>Retour</button>
                  <button mat-flat-button color="primary" matStepperNext [disabled]="clientForm.invalid">
                    Suivant
                  </button>
                </div>
              </div>
            </form>
          </mat-step>

          <!-- Étape 4 : Confirmation -->
          <mat-step>
             <ng-template matStepLabel>Résumé</ng-template>
             <div class="py-12 text-center" *ngIf="!bookingSuccess; else successMsg">
                 <mat-icon class="text-primary-500 scale-[2] mb-6">event_available</mat-icon>
                 <h2 class="text-2xl font-bold mb-4">Récapitulatif de votre rendez-vous</h2>
                 <div class="max-w-md mx-auto bg-gray-50 rounded-xl p-6 mb-10 text-left space-y-2">
                   <p><strong>Prestation :</strong> {{ getServiceName() }}</p>
                   <p><strong>Date :</strong> {{ dateForm.get('selectedDate')?.value | date:'longDate':'':'fr' }}</p>
                   <p><strong>Heure :</strong> {{ dateForm.get('selectedTime')?.value }}</p>
                   <p><strong>Client :</strong> {{ clientForm.get('clientName')?.value }}</p>
                 </div>
                 
                 <button mat-flat-button color="primary" class="!px-10 !py-6 text-xl" (click)="submitBooking()" [disabled]="isLoading">
                    <mat-spinner diameter="20" *ngIf="isLoading" class="mr-2 inline-block"></mat-spinner>
                    Confirmer ma réservation
                 </button>
             </div>
             <ng-template #successMsg>
               <div class="py-12 text-center">
                  <mat-icon class="text-green-500 scale-[3] mb-8">check_circle</mat-icon>
                  <h2 class="text-3xl font-heading font-bold text-gray-900 mb-4">Réservation Confirmée !</h2>
                  <p class="text-xl text-gray-500 mb-10">
                    Merci <span class="text-gray-900 font-bold">{{ clientForm.get('clientName')?.value }}</span>. <br>
                    Nous avons bien enregistré votre rendez-vous pour le <span class="text-primary-600 font-bold">{{ dateForm.get('selectedDate')?.value | date:'longDate' }}</span>.
                  </p>
                  <button mat-stroked-button color="primary" routerLink="/">Retour à l'accueil</button>
               </div>
             </ng-template>
             <div class="flex justify-start mt-8" *ngIf="!bookingSuccess">
                <button mat-button matStepperPrevious>Retour</button>
              </div>
          </mat-step>
        </mat-stepper>
      </div>
    </div>
  `,
  styles: [`
    ::ng-deep .mat-step-header {
      font-family: 'Outfit', sans-serif;
    }
  `]
})
export class BookingComponent {
  availableSlots: string[] = [];
  isLoading = false;
  bookingSuccess = false;

  serviceForm = this.fb.group({
    serviceId: ['', Validators.required]
  });

  dateForm = this.fb.group({
    selectedDate: [null as Date | null, Validators.required],
    selectedTime: ['', Validators.required]
  });

  clientForm = this.fb.group({
    clientName: ['', Validators.required],
    clientPhone: ['', Validators.required],
    clientEmail: ['', [Validators.email]],
    notes: ['']
  });

  constructor(
    private fb: FormBuilder,
    private bookingsService: BookingsService
  ) { }

  selectService(id: string) {
    this.serviceForm.patchValue({ serviceId: id });
  }

  onDateSelected(date: Date | null) {
    this.dateForm.patchValue({ selectedDate: date, selectedTime: '' });
    if (date && this.serviceForm.value.serviceId) {
      const dateStr = date.toISOString().split('T')[0];
      this.isLoading = true;
      this.bookingsService.getAvailableSlots(dateStr, this.serviceForm.value.serviceId).subscribe({
        next: (slots) => {
          this.availableSlots = slots;
          this.isLoading = false;
        },
        error: () => this.isLoading = false
      });
    }
  }

  selectTimeSlot(time: string) {
    this.dateForm.patchValue({ selectedTime: time });
  }

  submitBooking() {
    if (this.serviceForm.valid && this.dateForm.valid && this.clientForm.valid) {
      this.isLoading = true;
      const dateStr = (this.dateForm.value.selectedDate as Date).toISOString().split('T')[0];

      const bookingData = {
        serviceId: this.serviceForm.value.serviceId || '',
        slotDate: dateStr,
        slotTime: this.dateForm.value.selectedTime || '',
        clientName: this.clientForm.value.clientName || '',
        clientPhone: this.clientForm.value.clientPhone || '',
        clientEmail: this.clientForm.value.clientEmail || undefined,
        notes: this.clientForm.value.notes || undefined
      };

      this.bookingsService.createBooking(bookingData).subscribe({
        next: () => {
          this.isLoading = false;
          this.bookingSuccess = true;
        },
        error: (err) => {
          this.isLoading = false;
          console.error('Booking Error:', err);
        }
      });
    }
  }

  getServiceName() {
    const id = this.serviceForm.get('serviceId')?.value;
    if (id === 's1') return 'Création de Dreads';
    if (id === 's2') return 'Entretien Racines';
    if (id === 's3') return 'Lavage profond';
    return '';
  }
}
