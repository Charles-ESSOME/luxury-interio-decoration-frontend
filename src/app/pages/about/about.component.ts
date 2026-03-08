import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-about',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="min-h-screen bg-white font-sans overflow-x-hidden">
      <!-- Hero Section -->
      <section class="relative h-[60vh] flex items-center justify-center overflow-hidden">
        <div class="absolute inset-0 bg-black/60 z-10"></div>
        <img src="https://images.unsplash.com/photo-1595152772835-219674b2a8a6?ixlib=rb-1.2.1&auto=format&fit=crop&w=1600&q=80" 
             class="absolute inset-0 w-full h-full object-cover scale-105" alt="Salon Dreadlocks">
        <div class="relative z-20 text-center px-4">
          <h1 class="text-5xl md:text-7xl font-heading font-black text-[#E1B20F] mb-6 drop-shadow-lg italic uppercase tracking-tighter">
            À Propos de Nous
          </h1>
          <p class="text-xl md:text-2xl text-white font-medium max-w-3xl mx-auto drop-shadow-md">
            L'excellence capillaire et l'art des dreadlocks au cœur de la Cameroon.
          </p>
        </div>
      </section>

      <!-- Notre Histoire -->
      <section class="py-24 px-6 md:px-12 lg:px-24 max-w-7xl mx-auto">
        <div class="grid md:grid-cols-2 gap-16 items-center">
          <div class="relative group">
            <div class="absolute -top-4 -left-4 w-full h-full border-4 border-[#E1B20F] z-0 transition-transform group-hover:translate-x-2 group-hover:translate-y-2"></div>
            <img src="https://images.unsplash.com/photo-1541533232361-949179d67761?ixlib=rb-1.2.1&auto=format&fit=crop&w=800&q=80" 
                 class="relative z-10 w-full h-[500px] object-cover rounded-sm shadow-2xl" alt="Founder">
          </div>
          <div class="space-y-8">
            <h2 class="text-4xl md:text-5xl font-heading font-bold text-black border-l-8 border-[#E1B20F] pl-6 leading-none uppercase">
              Notre Histoire
            </h2>
            <p class="text-lg text-gray-700 leading-relaxed font-medium">
              Depuis plus de 10 ans, <span class="text-[#E1B20F] font-bold">Dreadlocks by CM²</span> s'impose comme une référence incontournable de la coiffure afro. 
              Fondé par la passion de préserver l'authenticité et le soin des locks, notre salon est devenu un lieu sacré pour ceux qui chérissent leur identité.
            </p>
            <p class="text-lg text-gray-600 leading-relaxed italic">
              "Nous ne transformons pas seulement votre apparence, nous révélons l'essence de votre beauté naturelle à travers chaque mèche."
            </p>
            <div class="pt-4">
              <button class="bg-black text-white px-10 py-4 rounded-full font-bold uppercase tracking-widest hover:bg-[#E1B20F] hover:text-black transition-all shadow-xl">
                En savoir plus
              </button>
            </div>
          </div>
        </div>
      </section>

      <!-- Nos Valeurs (Cards) -->
      <section class="bg-[#F7F7F7] py-24">
        <div class="max-w-7xl mx-auto px-6 md:px-24">
          <h2 class="text-4xl font-heading font-black text-center text-black mb-20 uppercase tracking-tight">
            Pourquoi Nous <span class="text-[#E1B20F]">Choisir ?</span>
          </h2>
          <div class="grid md:grid-cols-3 gap-12">
            <!-- Valeur 1 -->
            <div class="bg-white p-10 rounded-[30px] shadow-sm hover:shadow-2xl transition-all border-b-8 border-transparent hover:border-[#E1B20F] group text-center">
              <div class="w-16 h-16 bg-black text-[#E1B20F] rounded-2xl flex items-center justify-center mx-auto mb-8 transform group-hover:rotate-12 transition-transform">
                <svg xmlns="http://www.w3.org/2000/svg" class="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                  <path d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                </svg>
              </div>
              <h3 class="text-2xl font-bold mb-4">Authenticité</h3>
              <p class="text-gray-500 font-medium leading-relaxed">Nous respectons les techniques ancestrales tout en y apportant une touche de modernité.</p>
            </div>

            <!-- Valeur 2 -->
            <div class="bg-white p-10 rounded-[30px] shadow-sm hover:shadow-2xl transition-all border-b-8 border-transparent hover:border-black group text-center">
              <div class="w-16 h-16 bg-[#E1B20F] text-black rounded-2xl flex items-center justify-center mx-auto mb-8 transform group-hover:-rotate-12 transition-transform">
                <svg xmlns="http://www.w3.org/2000/svg" class="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                  <path d="M19.428 15.428a2 2 0 00-1.022-.547l-2.387-.477a6 6 0 00-3.86.517l-.675.337a4 4 0 01-2.574.345l-2.387-.477a2 2 0 00-1.023.547l-1.4 1.4a2 2 0 00-.586 1.414v1a2 2 0 002 2h8a2 2 0 002-2v-1a2 2 0 00-.586-1.414l-1.4-1.4z" />
                </svg>
              </div>
              <h3 class="text-2xl font-bold mb-4">Soin Premium</h3>
              <p class="text-gray-500 font-medium leading-relaxed">Vos cheveux sont sacrés. Nous n'utilisons que des produits naturels et bio pour nourrir votre cuir chevelu.</p>
            </div>

            <!-- Valeur 3 -->
            <div class="bg-white p-10 rounded-[30px] shadow-sm hover:shadow-2xl transition-all border-b-8 border-transparent hover:border-[#E1B20F] group text-center">
              <div class="w-16 h-16 bg-black text-[#E1B20F] rounded-2xl flex items-center justify-center mx-auto mb-8 transform group-hover:rotate-12 transition-transform">
                <svg xmlns="http://www.w3.org/2000/svg" class="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                  <path d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h14a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                </svg>
              </div>
              <h3 class="text-2xl font-bold mb-4">Style Unique</h3>
              <p class="text-gray-500 font-medium leading-relaxed">Que ce soit pour des microlocks ou des Sisterlocks, nous créons un look qui vous ressemble.</p>
            </div>
          </div>
        </div>
      </section>

      <!-- Banner/Quote Area -->
      <section class="py-32 bg-black text-center px-4 overflow-hidden relative">
        <div class="absolute inset-0 flex items-center justify-center opacity-10">
          <span class="text-[20rem] font-black text-white italic">Locks</span>
        </div>
        <div class="relative z-10">
           <p class="text-[#E1B20F] font-heading font-black text-4xl md:text-6xl max-w-5xl mx-auto italic uppercase leading-tight mb-8">
             Plus qu'une coiffure, un style de vie.
           </p>
           <div class="w-24 h-2 bg-[#E1B20F] mx-auto mb-8"></div>
           <p class="text-gray-400 text-lg md:text-xl font-medium tracking-widest">DREADLOCKS BY CM² - LA RÉFÉRENCE AU CAMEROUN</p>
        </div>
      </section>
    </div>
  `,
  styles: [`
    :host { display: block; }
  `]
})
export class AboutComponent {}
