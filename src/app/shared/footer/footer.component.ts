import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { OCCASIONS } from '../../core/config/occasions';
import { CategoriesService, Category } from '../../core/services/categories.service';

@Component({
  selector: 'app-footer',
  standalone: true,
  imports: [CommonModule, RouterModule],
  template: `
    <footer class="bg-primary-800 text-white mt-16">
      <div class="max-w-7xl mx-auto px-4 lg:px-8 py-12">
        <div class="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-8">

          <!-- Occasions -->
          <div>
            <h3 class="text-sm font-bold uppercase tracking-wider mb-4 text-gold-400" style="font-family: 'Montserrat', sans-serif;">Occasions</h3>
            <ul class="space-y-2">
              <li *ngFor="let occasion of occasions"><a [routerLink]="['/occasions', occasion.slug]" class="footer-link">{{ occasion.label }}</a></li>
            </ul>
          </div>

          <!-- Catégories -->
          <div>
            <h3 class="text-sm font-bold uppercase tracking-wider mb-4 text-gold-400" style="font-family: 'Montserrat', sans-serif;">Catégories</h3>
            <ul class="space-y-2">
              <li *ngFor="let cat of categories"><a [routerLink]="['/categories', cat.slug]" class="footer-link">{{ cat.name }}</a></li>
              <li><a routerLink="/products" class="footer-link">Toute la boutique</a></li>
            </ul>
          </div>

          <!-- Informations -->
          <div>
            <h3 class="text-sm font-bold uppercase tracking-wider mb-4 text-gold-400" style="font-family: 'Montserrat', sans-serif;">Informations</h3>
            <ul class="space-y-2">
              <li><a routerLink="/about" class="footer-link">Notre Histoire</a></li>
              <li><a routerLink="/blog" class="footer-link">Blog & Inspirations</a></li>
              <li><a routerLink="/contact" class="footer-link">Nous Contacter</a></li>
              <li><a routerLink="/gallery" class="footer-link">Galerie d'inspirations</a></li>
              <li><a routerLink="/auth/profile" [queryParams]="{ tab: 'parrainage' }" class="footer-link">Parrainer un proche</a></li>
            </ul>
          </div>

          <!-- Logo complet, slogan compris -->
          <div class="col-span-2 md:col-span-3 lg:col-span-1 order-first lg:order-none flex justify-center lg:justify-end items-start">
            <a routerLink="/">
              <img src="assets/design/logo_lunea_transparent.png" alt="LUNÉA — Plus qu'une boutique, une expérience"
                   width="900" height="606" class="w-56 lg:w-64 h-auto">
            </a>
          </div>
        </div>
      </div>

      <!-- Bottom bar -->
      <div class="border-t border-gold-500/30">
        <div class="max-w-7xl mx-auto px-4 lg:px-8 py-4 flex flex-col md:flex-row justify-between items-center text-xs text-gray-400">
          <p>&copy; 2026 LUNÉA — Coffrets et cadeaux. Tous droits réservés.</p>
          <div class="flex space-x-4 mt-2 md:mt-0">
            <a href="#" class="hover:text-gold-400 transition-colors">Instagram</a>
            <a href="#" class="hover:text-gold-400 transition-colors">Facebook</a>
            <a href="#" class="hover:text-gold-400 transition-colors">Pinterest</a>
          </div>
        </div>
      </div>
    </footer>
  `,
  styles: [`
    .footer-link {
      @apply text-sm text-gray-300 hover:text-gold-400 transition-colors duration-200;
    }
  `]
})
export class FooterComponent implements OnInit {
  private readonly maxCategories = 8;
  readonly occasions = OCCASIONS;
  categories: Category[] = [];

  constructor(private categoriesService: CategoriesService) {}

  ngOnInit() {
    this.categoriesService.getAll().subscribe({
      next: (cats) => { this.categories = cats.filter(c => c.isActive !== false).slice(0, this.maxCategories); },
      error: () => { /* le lien vers tout le catalogue reste affiché */ }
    });
  }
}
