import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';

@Component({
  selector: 'app-footer',
  standalone: true,
  imports: [CommonModule, RouterModule],
  template: `
    <footer class="bg-secondary-900 text-white mt-12 py-12">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-4 gap-8">
        <div>
          <h2 class="text-xl font-heading font-bold mb-4 text-primary-100">Dread-Locks</h2>
          <p class="text-sm text-gray-400">Spécialiste de la création, l'entretien et la réparation de dreadlocks. Produits naturels et de qualité.</p>
        </div>
        <div>
          <h3 class="text-lg font-heading font-semibold mb-4">Liens Utiles</h3>
          <ul class="space-y-2 text-sm text-gray-400">
            <li><a routerLink="/products" class="hover:text-primary-500 transition-colors">Boutique en ligne</a></li>
            <li><a routerLink="/services" class="hover:text-primary-500 transition-colors">Prendre RDV</a></li>
            <li><a routerLink="/faq" class="hover:text-primary-500 transition-colors">FAQ</a></li>
          </ul>
        </div>
        <div>
          <h3 class="text-lg font-heading font-semibold mb-4">Légal</h3>
          <ul class="space-y-2 text-sm text-gray-400">
            <li><a routerLink="/terms" class="hover:text-primary-500 transition-colors">CGV / CGU</a></li>
            <li><a routerLink="/privacy" class="hover:text-primary-500 transition-colors">Confidentialité</a></li>
          </ul>
        </div>
        <div>
          <h3 class="text-lg font-heading font-semibold mb-4">Contact</h3>
          <ul class="space-y-2 text-sm text-gray-400">
            <li>Email: contact&#64;dread-locks.com</li>
            <li>Tél: +33 1 23 45 67 89</li>
          </ul>
        </div>
      </div>
      <div class="mt-12 pt-8 border-t border-secondary-500 text-center text-sm text-gray-500">
        &copy; 2026 Dread-Locks-by-CM2. Tous droits réservés.
      </div>
    </footer>
  `,
  styles: []
})
export class FooterComponent { }
