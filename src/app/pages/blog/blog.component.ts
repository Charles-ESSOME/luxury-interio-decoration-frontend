import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-blog',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="min-h-screen bg-[#F7F7F7] font-sans overflow-x-hidden pt-12 pb-24">
      <!-- Header -->
      <section class="max-w-7xl mx-auto px-6 mb-16">
        <div class="border-l-8 border-[#E1B20F] pl-6 mb-4">
           <h1 class="text-5xl md:text-6xl font-heading font-black text-black uppercase tracking-tighter leading-none">
             Notre <span class="text-[#E1B20F]">Blog</span>
           </h1>
           <p class="text-sm font-bold text-gray-500 mt-2 italic flex items-center gap-1 uppercase tracking-widest">
             <span class="w-1.5 h-1.5 bg-black rounded-full block"></span>
             Conseils, Routine et Tendances Dreadlocks
           </p>
        </div>
      </section>

      <!-- Featured Post -->
      <section class="max-w-7xl mx-auto px-6 mb-20 group cursor-pointer">
        <div class="bg-white rounded-[30px] overflow-hidden shadow-sm hover:shadow-2xl transition-all duration-500 flex flex-col lg:flex-row relative">
          <div class="w-full lg:w-[60%] h-[400px] lg:h-[500px] overflow-hidden">
             <img src="https://images.unsplash.com/photo-1595152434543-c824ce28fcd2?ixlib=rb-1.2.1&auto=format&fit=crop&w=1200&q=80" 
                  class="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" alt="Featured Article">
          </div>
          <div class="w-full lg:w-[40%] p-10 flex flex-col justify-center gap-6">
            <div class="flex items-center gap-3">
              <span class="bg-black text-[#E1B20F] text-[10px] font-bold px-3 py-1 rounded-full uppercase tracking-widest shadow-sm">Routine</span>
              <span class="text-gray-400 text-[10px] font-medium uppercase tracking-widest italic">05 Mars 2024</span>
            </div>
            <h2 class="text-3xl md:text-4xl font-heading font-black text-black leading-tight uppercase group-hover:text-[#E1B20F] transition-colors">
              Comment entretenir ses Microlocks au quotidien ?
            </h2>
            <p class="text-base text-gray-600 font-medium leading-relaxed">
              Maintenir des microlocks en bonne santé demande une routine rigoureuse. Découvrez nos secrets pour garder vos locks hydratées et brillantes sans utiliser de produits chimiques agressifs...
            </p>
            <div class="pt-4">
              <button class="bg-black text-[#E1B20F] px-8 py-3 rounded-full font-bold uppercase text-xs tracking-widest hover:bg-[#E1B20F] hover:text-black transition-all flex items-center gap-2">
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
      <section class="max-w-7xl mx-auto px-6">
        <div class="grid md:grid-cols-2 lg:grid-cols-3 gap-12">
          
          <!-- Post Card 1 -->
          <div class="bg-white rounded-[20px] overflow-hidden shadow-sm hover:shadow-xl transition-all group flex flex-col">
             <div class="h-64 overflow-hidden relative">
                <img src="https://images.unsplash.com/photo-1595152772835-219674b2a8a6?auto=format&fit=crop&w=600&q=80" 
                     class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" alt="Blog 1">
                <span class="absolute top-4 left-4 bg-white/90 backdrop-blur-sm text-black text-[9px] font-black px-3 py-1.5 rounded-md uppercase border border-black/5">Cheveux</span>
             </div>
             <div class="p-8 flex-1 flex flex-col">
                <p class="text-[10px] text-[#E1B20F] font-black uppercase mb-3 tracking-widest">Soin Capillaire • 12 Fév 2024</p>
                <h3 class="text-xl font-heading font-bold text-black mb-4 group-hover:text-[#E1B20F] transition-colors leading-tight">
                  Les meilleurs produits naturels pour vos Dreadlocks.
                </h3>
                <p class="text-sm text-gray-500 font-medium mb-6 line-clamp-3">
                  Découvrez pourquoi l'huile de jojoba et de ricin sont les meilleures amies de vos locks au quotidien...
                </p>
                <div class="mt-auto">
                   <button class="text-xs font-black uppercase tracking-widest text-black border-b-2 border-[#E1B20F] hover:border-black transition-colors pb-1">En savoir plus</button>
                </div>
             </div>
          </div>

          <!-- Post Card 2 -->
          <div class="bg-white rounded-[20px] overflow-hidden shadow-sm hover:shadow-xl transition-all group flex flex-col border border-gray-100">
             <div class="h-64 overflow-hidden relative">
                <img src="https://images.unsplash.com/photo-1541533232361-949179d67761?auto=format&fit=crop&w=600&q=80" 
                     class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" alt="Blog 2">
                <span class="absolute top-4 left-4 bg-white/90 backdrop-blur-sm text-black text-[9px] font-black px-3 py-1.5 rounded-md uppercase border border-black/5">Styles</span>
             </div>
             <div class="p-8 flex-1 flex flex-col">
                <p class="text-[10px] text-[#E1B20F] font-black uppercase mb-3 tracking-widest">Inspiration • 28 Janv 2024</p>
                <h3 class="text-xl font-heading font-bold text-black mb-4 group-hover:text-[#E1B20F] transition-colors leading-tight">
                  Top 5 Coiffures pour des Locks lors d'un mariage.
                </h3>
                <p class="text-sm text-gray-500 font-medium mb-6 line-clamp-3">
                  Découvrez comment rendre vos locks majestueuses avec des accessoires dorés pour vos événements spéciaux...
                </p>
                <div class="mt-auto">
                   <button class="text-xs font-black uppercase tracking-widest text-black border-b-2 border-[#E1B20F] hover:border-black transition-colors pb-1">En savoir plus</button>
                </div>
             </div>
          </div>

          <!-- Post Card 3 -->
          <div class="bg-white rounded-[20px] overflow-hidden shadow-sm hover:shadow-xl transition-all group flex flex-col">
             <div class="h-64 overflow-hidden relative">
                <img src="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=600&q=80" 
                     class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" alt="Blog 3">
             </div>
             <div class="p-8 flex-1 flex flex-col">
                <p class="text-[10px] text-[#E1B20F] font-black uppercase mb-3 tracking-widest">Lifestyle • 15 Janv 2024</p>
                <h3 class="text-xl font-heading font-bold text-black mb-4 group-hover:text-[#E1B20F] transition-colors leading-tight">
                  Pourquoi les Dreadlocks sont bien plus qu'une simple coiffure.
                </h3>
                <p class="text-sm text-gray-500 font-medium mb-6 line-clamp-3">
                  Une immersion historique sur les origines culturelles et spirituelles des tresses africaines...
                </p>
                <div class="mt-auto">
                   <button class="text-xs font-black uppercase tracking-widest text-black border-b-2 border-[#E1B20F] hover:border-black transition-colors pb-1">En savoir plus</button>
                </div>
             </div>
          </div>

        </div>

        <div class="mt-20 flex justify-center">
          <button class="bg-black text-white px-12 py-5 rounded-[15px] font-bold text-xs uppercase tracking-[0.2em] hover:bg-[#E1B20F] hover:text-black transition-all shadow-xl">
             Voir tous les articles
          </button>
        </div>
      </section>
    </div>
  `,
  styles: [`
    :host { display: block; }
  `]
})
export class BlogComponent {}
