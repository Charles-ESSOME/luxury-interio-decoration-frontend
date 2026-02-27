import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { FormBuilder, Validators, FormsModule, ReactiveFormsModule } from '@angular/forms';

@Component({
    selector: 'app-login',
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
            Connexion
          </h2>
          <p class="mt-2 text-center text-sm text-gray-600">
            Ou
            <a routerLink="/auth/register" class="font-medium text-primary-600 hover:text-primary-500">
              créer un nouveau compte
            </a>
          </p>
        </div>
        
        <form class="mt-8 space-y-6" [formGroup]="loginForm" (ngSubmit)="onSubmit()">
          
          <div class="flex flex-col space-y-4">
            <mat-form-field appearance="outline" class="w-full">
              <mat-label>Adresse Email</mat-label>
              <input matInput type="email" formControlName="email" required autocomplete="email">
              <mat-error *ngIf="loginForm.get('email')?.hasError('email')">Email invalide</mat-error>
              <mat-error *ngIf="loginForm.get('email')?.hasError('required')">Requis</mat-error>
            </mat-form-field>

            <mat-form-field appearance="outline" class="w-full">
              <mat-label>Mot de passe</mat-label>
              <input matInput [type]="hidePassword ? 'password' : 'text'" formControlName="password" required>
              <button mat-icon-button matSuffix (click)="hidePassword = !hidePassword" type="button">
                <mat-icon>{{hidePassword ? 'visibility_off' : 'visibility'}}</mat-icon>
              </button>
              <mat-error *ngIf="loginForm.get('password')?.hasError('required')">Requis</mat-error>
            </mat-form-field>
          </div>

          <div class="flex items-center justify-between">
            <div class="text-sm">
              <a href="#" class="font-medium text-primary-600 hover:text-primary-500">
                Mot de passe oublié ?
              </a>
            </div>
          </div>

          <div>
            <button mat-flat-button color="primary" class="w-full !py-6 text-lg" type="submit" [disabled]="loginForm.invalid || isLoading">
               {{ isLoading ? 'Connexion en cours...' : 'Se connecter' }}
            </button>
          </div>
          
          <div class="mt-6">
            <div class="relative">
              <div class="absolute inset-0 flex items-center">
                <div class="w-full border-t border-gray-300"></div>
              </div>
              <div class="relative flex justify-center text-sm">
                <span class="px-2 bg-white text-gray-500">Ou continuer avec</span>
              </div>
            </div>

            <div class="mt-6 grid grid-cols-1">
              <button mat-stroked-button color="primary" class="w-full flex justify-center items-center h-12">
                <!-- Placeholder SVG icon pour Google -->
                <mat-icon class="mr-2">g_translate</mat-icon>
                Se connecter avec Google
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  `,
    styles: []
})
export class LoginComponent {
    hidePassword = true;
    isLoading = false;

    loginForm = this.fb.group({
        email: ['', [Validators.required, Validators.email]],
        password: ['', Validators.required]
    });

    constructor(private fb: FormBuilder) { }

    onSubmit() {
        if (this.loginForm.valid) {
            this.isLoading = true;
            console.log('Login attempt', this.loginForm.value);
            // Integration API (Login backend) phase ultérieure
            setTimeout(() => this.isLoading = false, 1000);
        }
    }
}
