import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { FormBuilder, Validators, FormsModule, ReactiveFormsModule } from '@angular/forms';

@Component({
    selector: 'app-register',
    standalone: true,
    imports: [
        CommonModule,
        RouterModule,
        MatFormFieldModule,
        MatInputModule,
        MatButtonModule,
        MatIconModule,
        FormsModule,
        ReactiveFormsModule
    ],
    template: `
    <div class="min-h-[80vh] flex items-center justify-center bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <div class="max-w-md w-full space-y-8 bg-white p-10 rounded-xl shadow-lg border border-gray-100">
        <div>
          <h2 class="mt-2 text-center text-3xl font-heading font-extrabold text-gray-900">
            Créer un compte
          </h2>
          <p class="mt-2 text-center text-sm text-gray-600">
            Vous avez déjà un compte ?
            <a routerLink="/auth/login" class="font-medium text-primary-600 hover:text-primary-500">
              Connectez-vous
            </a>
          </p>
        </div>
        
        <form class="mt-8 space-y-6" [formGroup]="registerForm" (ngSubmit)="onSubmit()">
          
          <div class="grid flex-col gap-4 grid-cols-2">
            <mat-form-field appearance="outline" class="w-full">
              <mat-label>Prénom</mat-label>
              <input matInput formControlName="firstName" required>
            </mat-form-field>
            <mat-form-field appearance="outline" class="w-full">
              <mat-label>Nom</mat-label>
              <input matInput formControlName="lastName" required>
            </mat-form-field>
          </div>

          <div class="flex flex-col space-y-4">
            <mat-form-field appearance="outline" class="w-full">
              <mat-label>Adresse Email</mat-label>
              <input matInput type="email" formControlName="email" required>
              <mat-error *ngIf="registerForm.get('email')?.hasError('email')">Email invalide</mat-error>
            </mat-form-field>

            <mat-form-field appearance="outline" class="w-full">
              <mat-label>Mot de passe</mat-label>
              <input matInput [type]="hidePassword ? 'password' : 'text'" formControlName="password" required minlength="8">
              <button mat-icon-button matSuffix (click)="hidePassword = !hidePassword" type="button">
                <mat-icon>{{hidePassword ? 'visibility_off' : 'visibility'}}</mat-icon>
              </button>
              <mat-error *ngIf="registerForm.get('password')?.hasError('minlength')">Min. 8 caractères</mat-error>
            </mat-form-field>
          </div>

          <div>
            <button mat-flat-button color="primary" class="w-full !py-6 text-lg" type="submit" [disabled]="registerForm.invalid || isLoading">
               {{ isLoading ? 'Création en cours...' : 'Créer mon compte' }}
            </button>
          </div>
          
          <div class="mt-6">
            <div class="relative">
              <div class="absolute inset-0 flex items-center">
                <div class="w-full border-t border-gray-300"></div>
              </div>
              <div class="relative flex justify-center text-sm">
                <span class="px-2 bg-white text-gray-500">Ou s'inscrire avec</span>
              </div>
            </div>

            <div class="mt-6 grid grid-cols-1">
              <button mat-stroked-button color="primary" class="w-full flex justify-center items-center h-12" type="button">
                <mat-icon class="mr-2">g_translate</mat-icon>
                Google
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  `,
    styles: []
})
export class RegisterComponent {
    hidePassword = true;
    isLoading = false;

    registerForm = this.fb.group({
        firstName: ['', Validators.required],
        lastName: ['', Validators.required],
        email: ['', [Validators.required, Validators.email]],
        password: ['', [Validators.required, Validators.minLength(8)]]
    });

    constructor(private fb: FormBuilder) { }

    onSubmit() {
        if (this.registerForm.valid) {
            this.isLoading = true;
            console.log('Register attempt', this.registerForm.value);
            setTimeout(() => this.isLoading = false, 1000);
        }
    }
}
