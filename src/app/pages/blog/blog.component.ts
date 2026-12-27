import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { BlogService, BlogPost } from '../../core/services/blog.service';
import { SeoService } from '../../core/services/seo.service';

@Component({
  selector: 'app-blog',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <div class="min-h-screen bg-secondary-50 font-sans overflow-x-hidden pt-12 pb-24">
      <!-- Header -->
      <section class="max-w-7xl mx-auto px-6 mb-16">
        <div class="border-l-8 border-primary-500 pl-6 mb-4">
           <h1 class="text-5xl md:text-6xl font-heading font-black text-black uppercase tracking-tighter leading-none">
             Notre <span class="text-primary-500">Blog</span>
           </h1>
           <p class="text-sm font-bold text-gray-500 mt-2 italic flex items-center gap-1 uppercase tracking-widest">
             <span class="w-1.5 h-1.5 bg-primary-800 rounded-full block"></span>
             Conseils, Routine et Tendances Déco
           </p>
        </div>
      </section>

      <!-- Loading State -->
      <section *ngIf="isLoading" class="max-w-7xl mx-auto px-6 py-20 flex justify-center">
        <div class="w-12 h-12 border-4 border-gray-200 border-t-primary-500 rounded-full animate-spin"></div>
      </section>

      <!-- Error State -->
      <section *ngIf="error" class="max-w-7xl mx-auto px-6 py-10">
        <div class="bg-red-50 text-red-600 p-6 rounded-2xl text-center font-bold">
          {{ error }}
        </div>
      </section>

      <ng-container *ngIf="!isLoading && !error && posts.length > 0">
        <!-- Featured Post -->
        <section *ngIf="featuredPost" class="max-w-7xl mx-auto px-6 mb-20 group cursor-pointer" [routerLink]="['/blog', featuredPost.slug]">
          <div class="bg-white rounded-[30px] overflow-hidden shadow-sm hover:shadow-2xl transition-all duration-500 flex flex-col lg:flex-row relative">
            <div class="w-full lg:w-[60%] h-[400px] lg:h-[500px] overflow-hidden bg-gray-100">
               <img [src]="featuredPost.mainImage || 'https://images.unsplash.com/photo-1595152434543-c824ce28fcd2?auto=format&fit=crop&w=1200&q=80'" 
                    class="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" [alt]="featuredPost.title">
            </div>
            <div class="w-full lg:w-[40%] p-10 flex flex-col justify-center gap-6">
              <div class="flex items-center gap-3">
                <span *ngIf="featuredPost.tags?.length" class="bg-primary-500 text-white text-[10px] font-bold px-3 py-1 rounded-full uppercase tracking-widest shadow-sm">
                  {{ featuredPost.tags[0] }}
                </span>
                <span class="text-gray-400 text-[10px] font-medium uppercase tracking-widest italic">
                  {{ featuredPost.createdAt | date:'dd MMM yyyy':'':'fr' }}
                </span>
              </div>
              <h2 class="text-3xl md:text-4xl font-heading font-black text-black leading-tight uppercase group-hover:text-primary-500 transition-colors">
                <a [routerLink]="['/blog', featuredPost.slug]">{{ featuredPost.title }}</a>
              </h2>
              <p class="text-base text-gray-600 font-medium leading-relaxed line-clamp-4">
                {{ featuredPost.excerpt || (featuredPost.content | slice:0:150) + '...' }}
              </p>
              <div class="pt-4">
                <button class="bg-primary-500 text-white px-8 py-3 rounded-full font-bold uppercase text-xs tracking-widest hover:bg-primary-700 hover:text-white transition-all flex items-center gap-2">
                  Lire l'article
                  <svg xmlns="http://www.w3.org/2000/svg" class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="3">
                    <path stroke-linecap="round" stroke-linejoin="round" d="M14 5l7 7m0 0l-7 7m7-7H3" />
                  </svg>
                </button>
              </div>
            </div>
          </div>
        </section>

        <!-- Blog Grid -->
        <section class="max-w-7xl mx-auto px-6 h-full pb-10">
          <div class="grid md:grid-cols-2 lg:grid-cols-3 gap-12 h-full items-stretch">
            
            <!-- Post Cards -->
            <div *ngFor="let post of gridPosts" class="bg-white rounded-[20px] overflow-hidden shadow-sm hover:shadow-xl transition-all group flex flex-col cursor-pointer h-full border border-gray-100" [routerLink]="['/blog', post.slug]">
               <div class="h-64 overflow-hidden relative bg-gray-100 shrink-0">
                  <img [src]="post.mainImage || 'https://images.unsplash.com/photo-1541533232361-949179d67761?auto=format&fit=crop&w=600&q=80'" 
                       class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" [alt]="post.title">
                  <span *ngIf="post.tags?.length" class="absolute top-4 left-4 bg-white/90 backdrop-blur-sm text-black text-[9px] font-black px-3 py-1.5 rounded-md uppercase border border-black/5">
                    {{ post.tags[0] }}
                  </span>
               </div>
               <div class="p-8 flex-1 flex flex-col">
                  <p class="text-[10px] text-primary-500 font-black uppercase mb-3 tracking-widest">
                    {{ post.author || 'Admin' }} • {{ post.createdAt | date:'dd MMM yyyy':'':'fr' }}
                  </p>
                  <h3 class="text-xl font-heading font-bold text-black mb-4 group-hover:text-primary-500 transition-colors leading-tight">
                    <a [routerLink]="['/blog', post.slug]">{{ post.title }}</a>
                  </h3>
                  <p class="text-sm text-gray-500 font-medium mb-6 line-clamp-3">
                    {{ post.excerpt || (post.content | slice:0:120) + '...' }}
                  </p>
                  <div class="mt-auto">
                     <button class="text-xs font-black uppercase tracking-widest text-black border-b-2 border-primary-500 hover:border-black transition-colors pb-1">En savoir plus</button>
                  </div>
               </div>
            </div>

          </div>

          <div *ngIf="gridPosts.length === 0" class="text-center text-gray-400 font-medium py-10">
            Aucun autre article disponible pour le moment.
          </div>
        </section>
      </ng-container>

      <section *ngIf="!isLoading && !error && posts.length === 0" class="max-w-7xl mx-auto px-6 py-20 text-center">
        <h2 class="text-2xl font-bold text-gray-800">Aucun article publié.</h2>
        <p class="text-gray-500 mt-2">Revenez bientôt pour découvrir nos conseils !</p>
      </section>

    </div>
  `,
  styles: [`
    :host { display: block; height: 100%; }
  `]
})
export class BlogComponent implements OnInit {
  posts: BlogPost[] = [];
  featuredPost: BlogPost | null = null;
  gridPosts: BlogPost[] = [];
  
  isLoading = true;
  error = '';

  constructor(private blogService: BlogService, private seo: SeoService) {}

  ngOnInit(): void {
    this.blogService.getPosts().subscribe({
      next: (data) => {
        this.posts = data;
        if (this.posts.length > 0) {
          this.featuredPost = this.posts[0];
          this.gridPosts = this.posts.slice(1);
        }
        this.isLoading = false;
      },
      error: (err) => {
        console.error('Erreur chargement blog', err);
        this.seo.setUnavailable();
        this.error = 'Impossible de charger les articles. Veuillez réessayer plus tard.';
        this.isLoading = false;
      }
    });
  }
}

