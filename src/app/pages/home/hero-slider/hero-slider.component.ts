import { Component, NgZone, OnInit, OnDestroy, PLATFORM_ID, inject } from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { RouterModule } from '@angular/router';

@Component({
  selector: 'app-hero-slider',
  standalone: true,
  imports: [CommonModule, RouterModule],
  template: `
    <section class="relative w-full overflow-hidden" style="height: 520px;">
      <!-- Slides -->
      <div *ngFor="let slide of slides; let i = index"
           class="absolute inset-0 transition-opacity duration-700 ease-in-out"
           [class.opacity-100]="currentSlide === i"
           [class.opacity-0]="currentSlide !== i">
        <img [src]="slide?.image" [alt]="slide?.alt" [attr.fetchpriority]="i === 0 ? 'high' : 'low'" class="w-full h-full object-cover">
        <!-- Dark overlay for text readability -->
        <div class="absolute inset-0 bg-gradient-to-r from-primary-900/90 via-primary-900/50 to-transparent"></div>
      </div>

      <!-- Text Overlay -->
      <div class="absolute inset-0 flex items-center">
        <div class="text-left pl-8 pr-6 md:pl-16 lg:pl-24 max-w-2xl">
          <p class="text-gold-300 text-xs md:text-sm font-semibold uppercase tracking-[0.3em] mb-3" style="font-family: 'Montserrat', sans-serif;">
            Boutique de Décoration
          </p>
          <h1 class="text-white text-4xl md:text-6xl lg:text-7xl font-bold leading-tight mb-4" style="font-family: 'Cormorant Garamond', serif;">
            Sublimez Votre<br>
            <span class="text-gold-400">Intérieur</span>
          </h1>
          <p class="text-gray-300 text-sm md:text-base mb-8 max-w-lg leading-relaxed" style="font-family: 'Montserrat', sans-serif;">
            Découvrez notre collection exclusive de tableaux, miroirs, horloges et accessoires pour transformer votre espace de vie.
          </p>
          <div class="flex flex-wrap gap-4">
            <a routerLink="/products"
               class="inline-block bg-gold-400 text-primary-900 font-semibold px-8 py-3 rounded-md hover:bg-gold-300 transition-colors text-sm"
               style="font-family: 'Montserrat', sans-serif;">
              Voir la Boutique
            </a>
            <a routerLink="/gallery"
               class="inline-block border-2 border-white/40 text-white font-semibold px-8 py-3 rounded-md hover:bg-white/10 transition-colors text-sm"
               style="font-family: 'Montserrat', sans-serif;">
              Inspirations
            </a>
          </div>
        </div>
      </div>

      <!-- Dots -->
      <div class="absolute bottom-6 left-1/2 -translate-x-1/2 flex space-x-2">
        <button *ngFor="let slide of slides; let i = index"
                (click)="goToSlide(i)"
                class="w-2.5 h-2.5 rounded-full transition-all duration-300"
                [ngClass]="currentSlide === i ? 'bg-gold-400 w-8' : 'bg-white/50 hover:bg-white/80'">
        </button>
      </div>
    </section>
  `,
  styles: [`
    :host { display: block; }
  `]
})
export class HeroSliderComponent implements OnInit, OnDestroy {
  currentSlide = 0;
  private timer: any;
  private zone = inject(NgZone);
  private isBrowser = isPlatformBrowser(inject(PLATFORM_ID));

  slides = [
    { image: 'assets/design/banner_deco_1.png', alt: 'Salon moderne avec tableau décoratif' },
    { image: 'assets/design/banner_deco_2.png', alt: 'Miroir décoratif dans un intérieur élégant' },
    { image: 'assets/design/banner_deco_3.png', alt: 'Horloge murale design dans un salon' },
  ];

  ngOnInit() {
    this.startAutoPlay();
  }

  ngOnDestroy() {
    clearInterval(this.timer);
  }

  goToSlide(index: number) {
    this.currentSlide = index;
    this.restartTimer();
  }

  private startAutoPlay() {
    // Un minuteur dans la zone Angular empêcherait le rendu serveur de se terminer.
    if (!this.isBrowser) return;
    this.zone.runOutsideAngular(() => {
      this.timer = setInterval(() => {
        this.zone.run(() => (this.currentSlide = (this.currentSlide + 1) % this.slides.length));
      }, 6000);
    });
  }

  private restartTimer() {
    clearInterval(this.timer);
    this.startAutoPlay();
  }
}
