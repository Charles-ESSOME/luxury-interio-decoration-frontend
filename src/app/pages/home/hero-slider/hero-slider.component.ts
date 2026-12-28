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
        <img [src]="slide.image" [alt]="slide.alt" [attr.fetchpriority]="i === 0 ? 'high' : 'low'" class="w-full h-full object-cover object-right md:object-center">
        <!-- Dark overlay for text readability -->
        <div class="absolute inset-0 bg-gradient-to-r from-primary-900/90 via-primary-900/50 to-transparent"></div>
      </div>

      <!-- Text Overlay -->
      <div class="absolute inset-0 flex items-center">
        <div class="text-left pl-8 pr-6 md:pl-16 lg:pl-24 max-w-2xl">
          <p class="text-gold-300 text-xs md:text-sm font-semibold uppercase tracking-[0.3em] mb-3" style="font-family: 'Montserrat', sans-serif;">
            {{ slides[currentSlide].eyebrow }}
          </p>
          <h1 class="text-white text-4xl md:text-6xl lg:text-7xl font-bold leading-tight mb-4" style="font-family: 'Cormorant Garamond', serif;">
            {{ slides[currentSlide].title }}<br>
            <span class="text-gold-400">{{ slides[currentSlide].highlight }}</span>
          </h1>
          <p class="text-gray-300 text-sm md:text-base mb-8 max-w-lg leading-relaxed" style="font-family: 'Montserrat', sans-serif;">
            {{ slides[currentSlide].text }}
          </p>
          <div class="flex flex-wrap gap-4">
            <a [routerLink]="slides[currentSlide].link"
               class="inline-block bg-gold-400 text-primary-900 font-semibold px-8 py-3 rounded-md hover:bg-gold-300 transition-colors text-sm"
               style="font-family: 'Montserrat', sans-serif;">
              {{ slides[currentSlide].cta }}
            </a>
            <a routerLink="/products"
               class="inline-block border-2 border-white/40 text-white font-semibold px-8 py-3 rounded-md hover:bg-white/10 transition-colors text-sm"
               style="font-family: 'Montserrat', sans-serif;">
              Toute la boutique
            </a>
          </div>
        </div>
      </div>

      <!-- Dots -->
      <div class="absolute bottom-6 left-1/2 -translate-x-1/2 flex space-x-2">
        <button *ngFor="let slide of slides; let i = index"
                [attr.aria-label]="'Afficher la diapositive ' + (i + 1)"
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
    {
      image: 'assets/gifts/accueil.jpg', alt: 'Paquets cadeaux dorés et noirs noués de ficelle et de ruban',
      eyebrow: 'Coffrets & cadeaux à Douala', title: 'Plus qu\'un cadeau,', highlight: 'une émotion',
      text: 'Coffrets, parfums, tableaux personnalisés, babouches et friandises : trouvez le cadeau juste, pour chaque personne et chaque événement.',
      cta: 'Trouver un cadeau', link: '/products',
    },
    {
      image: 'assets/gifts/saint-valentin.jpg', alt: 'Un homme offre un bouquet de roses rouges à sa compagne',
      eyebrow: 'Saint-Valentin', title: 'Dites « je t\'aime »', highlight: 'avec élégance',
      text: 'Un coffret, un bijou, un parfum ou des chocolats : la plus belle déclaration tient parfois dans une boîte.',
      cta: 'Idées Saint-Valentin', link: '/occasions/saint-valentin',
    },
    {
      image: 'assets/gifts/anniversaire.jpg', alt: 'Cadeau rose au ruban doré entouré de confettis',
      eyebrow: 'Anniversaire', title: 'Un an de plus,', highlight: 'mille sourires',
      text: 'Pour elle, pour lui ou pour les enfants, des cadeaux qui font briller les yeux dès l\'ouverture.',
      cta: 'Idées anniversaire', link: '/occasions/anniversaire',
    },
    {
      image: 'assets/gifts/mariage.jpg', alt: 'Paquets ivoire décorés de petites roses pour un mariage',
      eyebrow: 'Mariage', title: 'Pour célébrer le plus', highlight: 'beau des « oui »',
      text: 'Tableaux aux prénoms des mariés, duos de coffrets et de parfums : des cadeaux que le couple gardera longtemps.',
      cta: 'Idées mariage', link: '/occasions/mariage',
    },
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
