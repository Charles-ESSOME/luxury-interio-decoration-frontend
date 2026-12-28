import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { BlogService, BlogPost } from '../../core/services/blog.service';
import { SeoService } from '../../core/services/seo.service';
import { articleLd, breadcrumbLd } from '../../core/services/structured-data';

@Component({
  selector: 'app-blog-detail',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <div class="min-h-screen bg-secondary-50 font-sans overflow-x-hidden pt-24 pb-24">
      
      <!-- Loading State -->
      <section *ngIf="isLoading" class="max-w-4xl mx-auto px-6 py-40 flex flex-col items-center justify-center">
        <div class="w-16 h-16 border-4 border-gray-200 border-t-primary-500 rounded-full animate-spin mb-6"></div>
        <p class="text-gray-500 font-medium tracking-widest uppercase text-sm animate-pulse">Chargement de l'article...</p>
      </section>

      <!-- Error State -->
      <section *ngIf="error" class="max-w-4xl mx-auto px-6 py-20">
        <div class="bg-red-50 text-red-600 p-10 rounded-3xl text-center shadow-sm">
          <svg xmlns="http://www.w3.org/2000/svg" class="w-16 h-16 mx-auto mb-4 opacity-50" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.5">
            <path stroke-linecap="round" stroke-linejoin="round" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          <h2 class="text-2xl font-bold font-heading mb-2">Oups !</h2>
          <p class="font-medium mb-6">{{ error }}</p>
          <a routerLink="/blog" class="inline-flex items-center gap-2 bg-primary-800 text-white px-8 py-3 rounded-full font-bold uppercase text-xs tracking-widest hover:bg-primary-700 hover:text-white transition-all">
            Retour au blog
          </a>
        </div>
      </section>

      <article *ngIf="post && !isLoading" class="max-w-4xl mx-auto px-6">
        <!-- Back Button -->
        <div class="mb-10">
          <a routerLink="/blog" class="inline-flex items-center gap-2 text-gray-500 hover:text-black transition-colors font-bold uppercase text-xs tracking-widest">
            <svg xmlns="http://www.w3.org/2000/svg" class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
              <path stroke-linecap="round" stroke-linejoin="round" d="M10 19l-7-7m0 0l7-7m-7 7h18" />
            </svg>
            Tous les articles
          </a>
        </div>

        <!-- Header -->
        <header class="mb-12 text-center">
          <div class="flex flex-wrap justify-center items-center gap-3 mb-6">
            <span *ngFor="let tag of post.tags" class="bg-primary-500 text-white text-[10px] font-bold px-4 py-1.5 rounded-full uppercase tracking-widest shadow-sm">
              {{ tag }}
            </span>
          </div>
          <h1 class="text-4xl md:text-5xl lg:text-6xl font-heading font-black text-black leading-tight uppercase mb-6">
            {{ post.title }}
          </h1>
          <div class="flex items-center justify-center gap-4 text-sm font-medium text-gray-500 uppercase tracking-widest italic">
            <span>Par <strong class="text-black">{{ post.author || 'Équipe LUNÉA' }}</strong></span>
            <span class="w-1.5 h-1.5 bg-gray-300 rounded-full block"></span>
            <span>{{ post.createdAt | date:'longDate':'':'fr' }}</span>
            <span class="w-1.5 h-1.5 bg-gray-300 rounded-full block" *ngIf="post.views"></span>
            <span *ngIf="post.views">{{ post.views }} vue(s)</span>
          </div>
        </header>

        <!-- Main Image -->
        <figure class="w-full h-[300px] md:h-[500px] rounded-[30px] overflow-hidden shadow-2xl mb-16 bg-gray-100">
           <img [src]="post.mainImage || 'https://images.unsplash.com/photo-1595152434543-c824ce28fcd2?auto=format&fit=crop&w=1200&q=80'" 
                class="w-full h-full object-cover" [alt]="post.title">
        </figure>

        <!-- Content -->
        <div class="prose prose-lg max-w-none prose-headings:font-heading prose-headings:font-black prose-headings:uppercase prose-a:text-primary-500 prose-a:no-underline hover:prose-a:underline prose-img:rounded-3xl prose-img:shadow-xl text-gray-700 leading-relaxed" [innerHTML]="post.content">
        </div>

        <!-- Footer / Share -->
        <footer class="mt-20 pt-10 border-t border-gray-200">
          <div class="bg-white p-8 rounded-3xl shadow-sm text-center">
            <h3 class="font-heading font-black text-xl uppercase mb-2">Cet article vous a plu ?</h3>
            <p class="text-gray-500 text-sm mb-6">Découvrez nos cadeaux ou demandez-nous conseil pour votre prochain événement.</p>
            <div class="flex flex-wrap justify-center gap-4">
              <a routerLink="/products" class="bg-primary-500 text-white px-8 py-3 rounded-full font-bold uppercase text-xs tracking-widest hover:bg-primary-700 hover:text-white transition-all shadow-md">
                Voir la boutique
              </a>
              <a routerLink="/contact" class="bg-white border-2 border-black text-black px-8 py-3 rounded-full font-bold uppercase text-xs tracking-widest hover:bg-primary-800 hover:text-white transition-all shadow-md">
                Nous contacter
              </a>
            </div>
          </div>
        </footer>

      </article>
    </div>
  `,
  styles: [`
    /* Additional formatting for dynamic HTML content injects */
    :host ::ng-deep .prose p { margin-bottom: 1.5em; }
    :host ::ng-deep .prose h2 { font-size: 2rem; margin-top: 2em; margin-bottom: 1em; color: black; }
    :host ::ng-deep .prose h3 { font-size: 1.5rem; margin-top: 1.5em; margin-bottom: 0.75em; color: black; }
    :host ::ng-deep .prose ul { list-style-type: disc; padding-left: 1.5em; margin-bottom: 1.5em; }
    :host ::ng-deep .prose ol { list-style-type: decimal; padding-left: 1.5em; margin-bottom: 1.5em; }
    :host ::ng-deep .prose blockquote { border-left: 4px solid theme('colors.primary.500'); padding-left: 1em; font-style: italic; color: #555; background: #fafafa; padding: 1.5rem; border-radius: 0 1rem 1rem 0; margin-bottom: 1.5em; }
  `]
})
export class BlogDetailComponent implements OnInit {
  post: BlogPost | null = null;
  isLoading = true;
  error = '';

  constructor(
    private route: ActivatedRoute,
    private blogService: BlogService,
    private seo: SeoService
  ) {}

  ngOnInit(): void {
    this.route.paramMap.subscribe(params => {
      const slug = params.get('slug');
      if (slug) {
        this.loadPost(slug);
      } else {
        this.error = "Aucun identifiant d'article fourni.";
        this.isLoading = false;
      }
    });
  }

  loadPost(slug: string): void {
    this.isLoading = true;
    this.error = '';
    
    this.blogService.getPostBySlug(slug).subscribe({
      next: (data) => {
        this.post = data;
        this.seo.setPage({
          title: data.title,
          description: data.excerpt || data.content,
          path: `/blog/${data.slug}`,
          image: data.mainImage,
          type: 'article',
          jsonLd: [
            articleLd(data),
            breadcrumbLd([
              { name: 'Accueil', path: '/' },
              { name: 'Blog', path: '/blog' },
              { name: data.title, path: `/blog/${data.slug}` },
            ]),
          ],
        });
        this.isLoading = false;
        
        // Push scroll to top smoothly
        if (typeof window !== 'undefined') window.scrollTo({ top: 0, behavior: 'smooth' });
      },
      error: (err) => {
        console.error('Erreur chargement article', err);
        if (err.status === 404) {
          this.seo.setNotFound('Article introuvable', `/blog/${slug}`);
          this.error = "L'article que vous cherchez n'existe pas ou a été retiré.";
        } else {
          this.seo.setUnavailable();
          this.error = "Impossible de charger l'article. Veuillez réessayer plus tard.";
        }
        this.isLoading = false;
      }
    });
  }
}
