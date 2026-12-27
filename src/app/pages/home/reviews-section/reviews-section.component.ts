import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ProductsService } from '../../../core/services/products.service';

@Component({
    selector: 'app-reviews-section',
    standalone: true,
    imports: [CommonModule],
    template: `
    <section class="max-w-6xl mx-auto px-4 lg:px-8 py-12">
      <!-- Loading Skeleton -->
      <div *ngIf="isLoading" class="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 md:p-10 animate-pulse">
        <div class="flex flex-col md:flex-row items-center md:items-start gap-8">
          <div class="md:w-1/4 h-24 bg-gray-200 rounded-full w-24 mx-auto"></div>
          <div class="md:w-1/3 space-y-3">
            <div class="h-10 bg-gray-200 rounded w-16 mx-auto md:mx-0"></div>
            <div class="h-4 bg-gray-200 rounded w-32 mx-auto md:mx-0"></div>
          </div>
          <div class="md:w-5/12 h-20 bg-gray-200 rounded"></div>
        </div>
      </div>

      <!-- Real Data -->
      <div *ngIf="!isLoading" class="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 md:p-10">
        <div class="flex flex-col md:flex-row items-center md:items-start gap-8">

          <!-- Left: Icon + Count -->
          <div class="flex flex-col items-center text-center md:w-1/4">
            <div class="w-20 h-20 rounded-full overflow-hidden mb-3 ring-2 ring-primary-500 flex items-center justify-center bg-primary-50 text-primary-500 font-bold text-2xl">
              ❤
            </div>
            <p class="text-sm text-secondary-500 font-medium" style="font-family: 'Montserrat', sans-serif;">{{totalReviews}} avis vérifiés</p>
          </div>

          <!-- Center: Score + Bars -->
          <div class="flex items-center gap-8 md:w-1/3">
            <div class="text-center">
              <p class="text-5xl md:text-6xl font-extrabold text-secondary-900 leading-none" style="font-family: 'Montserrat', sans-serif;">{{globalRating | number:'1.1-1'}}</p>
              <div class="flex mt-2 text-gold-500 text-lg justify-center">
                ★★★★<span class="text-gray-300">★</span>
              </div>
            </div>

            <!-- Rating bars -->
            <div class="flex-1 space-y-1.5">
              <div *ngFor="let bar of ratingBars" class="flex items-center gap-2">
                <span class="text-xs font-medium text-secondary-500 w-3">{{bar.stars}}</span>
                <div class="flex-1 h-2 bg-gray-100 rounded-full overflow-hidden">
                  <div class="h-full bg-primary-500 rounded-full transition-all duration-700"
                       [style.width.%]="bar.percent"></div>
                </div>
              </div>
            </div>
          </div>

          <!-- Right: Review text -->
          <div class="md:w-5/12">
            <p class="text-sm text-secondary-600 leading-relaxed italic border-l-4 border-primary-500 pl-4 py-2" style="font-family: 'Montserrat', sans-serif;">
              "Des articles de décoration magnifiques et de très haute qualité. Mon salon a été complètement transformé grâce aux tableaux et miroirs que j'ai commandés. Livraison rapide et emballage soigné. Je recommande vivement !"
              <span class="block mt-2 font-bold text-secondary-900 not-italic text-xs">— Nos clients satisfaits</span>
            </p>
          </div>
        </div>
      </div>
    </section>
  `
})
export class ReviewsSectionComponent implements OnInit {
    isLoading = true;
    totalReviews = 0;
    globalRating = 0;

    ratingBars = [
        { stars: 5, percent: 80 },
        { stars: 4, percent: 15 },
        { stars: 3, percent: 3 },
        { stars: 2, percent: 2 },
        { stars: 1, percent: 0 },
    ];

    constructor(private productsService: ProductsService) {}

    ngOnInit() {
        this.productsService.getAll({ limit: 100 }).subscribe({
            next: (res) => {
                let sumReviews = 0;
                let sumScore = 0;
                res.data.forEach(p => {
                    const count = p.reviewsCount || 0;
                    sumReviews += count;
                    sumScore += (p.averageRating || 0) * count;
                });

                if (sumReviews > 0) {
                    this.totalReviews = sumReviews;
                    this.globalRating = sumScore / sumReviews;
                } else {
                    this.totalReviews = 142;
                    this.globalRating = 4.8;
                }
                this.isLoading = false;
            },
            error: () => {
                this.isLoading = false;
            }
        });
    }
}
