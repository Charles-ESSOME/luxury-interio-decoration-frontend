import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';

@Component({
    selector: 'app-hero-slider',
    standalone: true,
    imports: [CommonModule, RouterModule],
    template: `
    <section class="relative w-full overflow-hidden" style="height: 420px;">
      <!-- Slides -->
      <div *ngFor="let slide of slides; let i = index"
           class="absolute inset-0 transition-opacity duration-700 ease-in-out"
           [class.opacity-100]="currentSlide === i"
           [class.opacity-0]="currentSlide !== i">
        <div [ngClass]="{ 'bg-contain': true, 'bg-center': true, 'bg-no-repeat': true,  }" [style.background-image]="'url(' + slide.image + ')'" class="w-full h-full"></div>
        <!-- Dark overlay on the right for text readability -->
        <div class="absolute inset-0 bg-gradient-to-l from-black/70 via-black/40 to-transparent"></div>
      </div>

      <!-- Text Overlay -->
      <div class="absolute inset-0 flex items-center justify-end">
        <div class="text-right pr-8 md:pr-16 lg:pr-24 max-w-lg">
          <p class="text-white text-sm md:text-base font-medium mb-1">Bénéficiez de nos promotions</p>
          <p class="text-white text-sm md:text-base font-medium mb-2">et réductions jusqu'à</p>
          <p class="text-primary-500 text-6xl md:text-7xl lg:text-8xl font-extrabold leading-none mb-6">30%</p>
          <a routerLink="/auth/register"
             class="inline-block bg-primary-500 text-black font-semibold px-8 py-3 rounded-md hover:bg-primary-400 transition-colors text-sm">
            Inscription
          </a>
        </div>
      </div>

      <!-- Dots -->
      <div class="absolute bottom-4 left-1/2 -translate-x-1/2 flex space-x-2">
        <button *ngFor="let slide of slides; let i = index"
                (click)="goToSlide(i)"
                class="w-2.5 h-2.5 rounded-full transition-all duration-300"
                [ngClass]="currentSlide === i ? 'bg-primary-500 w-6' : 'bg-white/50 hover:bg-white/80'">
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

    slides = [
        { image: 'assets/design/banner_1.png', alt: 'Bannière Dreadlocks 1' },
        { image: 'assets/design/banner_2.png', alt: 'Bannière Dreadlocks 2' },
        { image: 'assets/design/banner_3.png', alt: 'Bannière Dreadlocks 3' },
        { image: 'assets/design/banner_4.png', alt: 'Bannière Dreadlocks 4' },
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
        this.timer = setInterval(() => {
            this.currentSlide = (this.currentSlide + 1) % this.slides.length;
        }, 50000);
    }

    private restartTimer() {
        clearInterval(this.timer);
        this.startAutoPlay();
    }
}
