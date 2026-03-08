import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';

@Component({
  selector: 'app-footer',
  standalone: true,
  imports: [CommonModule, RouterModule],
  template: `
    <footer class="bg-secondary-900 text-white mt-16">
      <div class="max-w-7xl mx-auto px-4 lg:px-8 py-12">
        <div class="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-8">

          <!-- Achats -->
          <div>
            <h3 class="text-sm font-bold uppercase tracking-wider mb-4 text-primary-500">Achats</h3>
            <ul class="space-y-2">
              <li><a routerLink="/products" class="footer-link">Promotions</a></li>
              <li><a routerLink="/cart" class="footer-link">Bon d'achat</a></li>
              <li><a routerLink="/terms" class="footer-link">Mentions légales</a></li>
            </ul>
          </div>

          <!-- A Propos -->
          <div>
            <h3 class="text-sm font-bold uppercase tracking-wider mb-4 text-primary-500">A Propos</h3>
            <ul class="space-y-2">
              <li><a routerLink="/about" class="footer-link">By MC²</a></li>
              <li><a routerLink="/blog" class="footer-link">Notre Blog</a></li>
              <li><a routerLink="/terms" class="footer-link">Conditions générales de vente</a></li>
            </ul>
          </div>

          <!-- Aide -->
          <div>
            <h3 class="text-sm font-bold uppercase tracking-wider mb-4 text-primary-500">Aide</h3>
            <ul class="space-y-2">
              <li><a routerLink="/contact" class="footer-link">Centre d'aide</a></li>
              <li><a routerLink="/privacy" class="footer-link">Paramètre de confidentialité</a></li>
              <li><a routerLink="/contact" class="footer-link">Nos Réseaux</a></li>
            </ul>
          </div>

          <!-- Image décorative (desktop only) -->
          <div class="hidden lg:block relative">
            <div class="absolute -top-8 right-0 w-48 h-56 rounded-2xl overflow-hidden">
              <img src="assets/design/Rectangle 77.png"
                   alt="Dreadlocks modèle" class="w-full h-full object-cover">
            </div>
          </div>
        </div>
      </div>

      <!-- Bottom bar -->
      <div class="border-t border-secondary-700">
        <div class="max-w-7xl mx-auto px-4 lg:px-8 py-4 flex flex-col md:flex-row justify-between items-center text-xs text-gray-500">
          <p>&copy; 2026 Dread-Locks by CM². Tous droits réservés.</p>
          <div class="flex space-x-4 mt-2 md:mt-0">
            <a href="#" class="hover:text-primary-500 transition-colors">Instagram</a>
            <a href="#" class="hover:text-primary-500 transition-colors">Facebook</a>
            <a href="#" class="hover:text-primary-500 transition-colors">TikTok</a>
          </div>
        </div>
      </div>
    </footer>
  `,
  styles: [`
    .footer-link {
      @apply text-sm text-gray-400 hover:text-primary-500 transition-colors duration-200;
    }
  `]
})
export class FooterComponent { }
