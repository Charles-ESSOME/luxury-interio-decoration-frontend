import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatTabsModule } from '@angular/material/tabs';

@Component({
    selector: 'app-profile',
    standalone: true,
    imports: [CommonModule, RouterModule, MatButtonModule, MatIconModule, MatTabsModule],
    template: `
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div class="flex items-center justify-between mb-8">
        <div>
          <h1 class="text-3xl font-heading font-bold text-gray-900">Mon Espace Client</h1>
          <p class="mt-2 text-sm text-gray-500">Bienvenue, Jane Doe</p>
        </div>
        <button mat-stroked-button color="warn">
          <mat-icon class="mr-2">logout</mat-icon>
          Déconnexion
        </button>
      </div>

      <div class="bg-white shadow rounded-lg overflow-hidden">
        <mat-tab-group class="min-h-[500px]">
          
          <!-- Commandes -->
          <mat-tab label="Mes Commandes">
            <div class="p-6">
              <h2 class="text-xl font-medium text-gray-900 mb-4">Historique de vos commandes</h2>
              
              <div class="border border-gray-200 rounded-md">
                <!-- En-tête commande -->
                <div class="bg-gray-50 border-b border-gray-200 px-4 py-4 sm:flex sm:items-center sm:justify-between sm:px-6">
                  <dl class="flex-1 grid grid-cols-2 gap-x-6 text-sm sm:grid-cols-4">
                    <div>
                      <dt class="font-medium text-gray-900">Numéro</dt>
                      <dd class="mt-1 text-gray-500">#ORD-9821</dd>
                    </div>
                    <div class="hidden sm:block">
                      <dt class="font-medium text-gray-900">Date</dt>
                      <dd class="mt-1 text-gray-500">24 Fév 2026</dd>
                    </div>
                    <div>
                      <dt class="font-medium text-gray-900">Total</dt>
                      <dd class="mt-1 font-medium text-gray-900">52.49 €</dd>
                    </div>
                    <div>
                       <dt class="font-medium text-gray-900">Statut</dt>
                       <dd class="mt-1 text-primary-600 font-medium whitespace-nowrap">En Cours de Livraison</dd>
                    </div>
                  </dl>
                  <div class="mt-4 sm:mt-0 sm:flex-shrink-0 flex items-center space-x-4">
                    <button mat-button color="primary" class="hidden sm:block">Détails</button>
                    <button mat-flat-button color="primary">Suivre</button>
                  </div>
                </div>
                
                <!-- Articles commande -->
                <ul role="list" class="divide-y divide-gray-200">
                  <li class="p-4 sm:p-6 flex items-center space-x-4">
                    <img src="https://placehold.co/100x100/fbe4e6/e11d48?text=Shampoing" alt="" class="w-16 h-16 rounded-md object-center object-cover">
                    <div class="flex-1">
                      <h4 class="text-sm font-medium text-gray-900">Shampoing Clarifiant</h4>
                      <p class="mt-1 text-sm text-gray-500">Qté: 2</p>
                    </div>
                    <div class="text-right text-sm font-medium">18.99 €</div>
                  </li>
                </ul>
              </div>
            </div>
          </mat-tab>

          <!-- RDV -->
          <mat-tab label="Mes Rendez-vous">
            <div class="p-6 text-center text-gray-500 space-y-4 py-16">
              <mat-icon class="scale-[2] text-gray-400">calendar_today</mat-icon>
              <p>Vous n'avez aucun rendez-vous à venir.</p>
              <button mat-flat-button color="primary" routerLink="/services">Prendre RDV</button>
            </div>
          </mat-tab>

          <!-- Profil -->
          <mat-tab label="Informations personnelles">
            <div class="p-6 max-w-2xl">
              <dl class="divide-y divide-gray-200">
                <div class="py-4 sm:grid sm:py-5 sm:grid-cols-3 sm:gap-4">
                  <dt class="text-sm font-medium text-gray-500">Nom Complet</dt>
                  <dd class="mt-1 flex text-sm text-gray-900 sm:mt-0 sm:col-span-2">
                    <span class="flex-grow">Jane Doe</span>
                    <button mat-button color="primary">Modifier</button>
                  </dd>
                </div>
                <div class="py-4 sm:grid sm:py-5 sm:grid-cols-3 sm:gap-4">
                  <dt class="text-sm font-medium text-gray-500">Email</dt>
                  <dd class="mt-1 flex text-sm text-gray-900 sm:mt-0 sm:col-span-2">
                    <span class="flex-grow">jane.doe&#64;example.com</span>
                    <button mat-button color="primary">Modifier</button>
                  </dd>
                </div>
                <div class="py-4 sm:grid sm:py-5 sm:grid-cols-3 sm:gap-4">
                  <dt class="text-sm font-medium text-gray-500">Adresse</dt>
                  <dd class="mt-1 flex text-sm text-gray-900 sm:mt-0 sm:col-span-2">
                    <span class="flex-grow">123 Rue de la Nature<br>75001 Paris</span>
                    <button mat-button color="primary">Modifier</button>
                  </dd>
                </div>
              </dl>
            </div>
          </mat-tab>

        </mat-tab-group>
      </div>
    </div>
  `,
    styles: [`
    ::ng-deep .mat-mdc-tab-labels {
      font-family: 'Outfit', sans-serif;
    }
  `]
})
export class ProfileComponent { }
