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

          <!-- Boutique -->
          <div>
            <h3 class="text-sm font-bold uppercase tracking-wider mb-4 text-primary-400" style="font-family: 'Inter', sans-serif;">Boutique</h3>
            <ul class="space-y-2">
              <li><a routerLink="/products" class="footer-link">Catalogue</a></li>
              <li><a routerLink="/products" class="footer-link">Nouveautés</a></li>
              <li><a routerLink="/products" class="footer-link">Meilleures Ventes</a></li>
              <li><a routerLink="/products" class="footer-link">Promotions</a></li>
            </ul>
          </div>

          <!-- Catégories -->
          <div>
            <h3 class="text-sm font-bold uppercase tracking-wider mb-4 text-primary-400" style="font-family: 'Inter', sans-serif;">Catégories</h3>
            <ul class="space-y-2">
              <li><a routerLink="/products" class="footer-link">Tableaux Décoratifs</a></li>
              <li><a routerLink="/products" class="footer-link">Miroirs</a></li>
              <li><a routerLink="/products" class="footer-link">Horloges Murales</a></li>
              <li><a routerLink="/products" class="footer-link">Accessoires Déco</a></li>
              <li><a routerLink="/products" class="footer-link">Décoration Murale</a></li>
            </ul>
          </div>

          <!-- Informations -->
          <div>
            <h3 class="text-sm font-bold uppercase tracking-wider mb-4 text-primary-400" style="font-family: 'Inter', sans-serif;">Informations</h3>
            <ul class="space-y-2">
              <li><a routerLink="/about" class="footer-link">Notre Histoire</a></li>
              <li><a routerLink="/blog" class="footer-link">Blog & Inspirations</a></li>
              <li><a routerLink="/contact" class="footer-link">Nous Contacter</a></li>
              <li><a routerLink="/gallery" class="footer-link">Galerie Inspirations</a></li>
            </ul>
          </div>

          <!-- Image décorative (desktop only) -->
          <div class="hidden lg:block relative">
            <div class="absolute -top-8 right-0 w-48 h-56 rounded-2xl overflow-hidden">
              <img src="assets/design/banner_deco_1.png"
                   alt="Décoration Intérieure Élégante" class="w-full h-full object-cover">
            </div>
          </div>
        </div>
      </div>

      <!-- Bottom bar -->
      <div class="border-t border-secondary-700">
        <div class="max-w-7xl mx-auto px-4 lg:px-8 py-4 flex flex-col md:flex-row justify-between items-center text-xs text-gray-500">
          <p>&copy; 2026 Déco Intérieur — Boutique de Décoration. Tous droits réservés.</p>
          <div class="flex space-x-4 mt-2 md:mt-0">
            <a href="#" class="hover:text-primary-400 transition-colors">Instagram</a>
            <a href="#" class="hover:text-primary-400 transition-colors">Facebook</a>
            <a href="#" class="hover:text-primary-400 transition-colors">Pinterest</a>
          </div>
        </div>
      </div>
    </footer>
  `,
  styles: [`
    .footer-link {
      @apply text-sm text-gray-400 hover:text-primary-400 transition-colors duration-200;
    }
  `]
})
export class FooterComponent { }
