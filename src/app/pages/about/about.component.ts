import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';

@Component({
  selector: 'app-about',
  standalone: true,
  imports: [CommonModule, RouterModule],
  template: `
    <div class="min-h-screen bg-white overflow-x-hidden">
      <!-- Hero Section -->
      <section class="relative h-[60vh] flex items-center justify-center overflow-hidden">
        <div class="absolute inset-0 bg-black/60 z-10"></div>
        <img src="assets/gifts/accueil.jpg"
             class="absolute inset-0 w-full h-full object-cover scale-105" alt="Paquets cadeaux LUNÉA">
        <div class="relative z-20 text-center px-4">
          <h1 class="text-5xl md:text-7xl font-bold text-white mb-6 drop-shadow-lg" style="font-family: 'Cormorant Garamond', serif;">
            À Propos de <span class="text-gold-400">Nous</span>
          </h1>
          <p class="text-xl md:text-2xl text-gray-200 font-medium max-w-3xl mx-auto drop-shadow-md" style="font-family: 'Montserrat', sans-serif;">
            L'art d'offrir, pour tous les moments qui comptent.
          </p>
        </div>
      </section>

      <!-- Notre Histoire -->
      <section class="py-24 px-6 md:px-12 lg:px-24 max-w-7xl mx-auto">
        <div class="grid md:grid-cols-2 gap-16 items-center">
          <div class="relative group">
            <div class="absolute -top-4 -left-4 w-full h-full border-4 border-gold-400 z-0 transition-transform group-hover:translate-x-2 group-hover:translate-y-2"></div>
            <img src="assets/gifts/mariage.jpg" 
                 class="relative z-10 w-full h-[500px] object-cover rounded-sm shadow-2xl" alt="Paquets ivoire décorés de petites roses">
          </div>
          <div class="space-y-8">
            <h2 class="text-4xl md:text-5xl font-bold text-secondary-900 border-l-8 border-primary-500 pl-6 leading-none" style="font-family: 'Cormorant Garamond', serif;">
              Notre Histoire
            </h2>
            <p class="text-lg text-secondary-600 leading-relaxed font-medium" style="font-family: 'Montserrat', sans-serif;">
              <span class="text-primary-500 font-bold">LUNÉA</span> est née d'une conviction simple : un cadeau bien choisi dit ce que les mots n'osent pas toujours dire.
              Nous réunissons coffrets, parfums, tableaux personnalisés, babouches, chaussures et friandises pour que chaque événement trouve son cadeau.
            </p>
            <p class="text-lg text-secondary-500 leading-relaxed italic" style="font-family: 'Cormorant Garamond', serif;">
              « Plus qu'un cadeau, une émotion. »
            </p>
            <div class="pt-4">
              <a routerLink="/products" class="bg-primary-500 text-white px-10 py-4 rounded-full font-bold uppercase tracking-widest hover:bg-primary-600 transition-all shadow-xl inline-block" style="font-family: 'Montserrat', sans-serif;">
                Découvrir nos cadeaux
              </a>
            </div>
          </div>
        </div>
      </section>

      <!-- Nos Valeurs -->
      <section class="bg-secondary-50 py-24">
        <div class="max-w-7xl mx-auto px-6 md:px-24">
          <h2 class="text-4xl font-bold text-center text-secondary-900 mb-20" style="font-family: 'Cormorant Garamond', serif;">
            Pourquoi Nous <span class="text-primary-500">Choisir ?</span>
          </h2>
          <div class="grid md:grid-cols-3 gap-12">
            <!-- Valeur 1 -->
            <div class="bg-white p-10 rounded-[30px] shadow-sm hover:shadow-2xl transition-all border-b-8 border-transparent hover:border-gold-400 group text-center">
              <div class="w-16 h-16 bg-primary-500 text-white rounded-2xl flex items-center justify-center mx-auto mb-8 transform group-hover:rotate-12 transition-transform">
                <svg xmlns="http://www.w3.org/2000/svg" class="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                  <path d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                </svg>
              </div>
              <h3 class="text-2xl font-bold mb-4" style="font-family: 'Cormorant Garamond', serif;">Choisis avec soin</h3>
              <p class="text-secondary-500 font-medium leading-relaxed" style="font-family: 'Montserrat', sans-serif;">Chaque article est retenu pour le plaisir qu'il fera à la personne qui le reçoit.</p>
            </div>

            <!-- Valeur 2 -->
            <div class="bg-white p-10 rounded-[30px] shadow-sm hover:shadow-2xl transition-all border-b-8 border-transparent hover:border-gold-400 group text-center">
              <div class="w-16 h-16 bg-primary-800 text-gold-400 rounded-2xl flex items-center justify-center mx-auto mb-8 transform group-hover:-rotate-12 transition-transform">
                <svg xmlns="http://www.w3.org/2000/svg" class="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                  <path d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
                </svg>
              </div>
              <h3 class="text-2xl font-bold mb-4" style="font-family: 'Cormorant Garamond', serif;">Vraiment personnel</h3>
              <p class="text-secondary-500 font-medium leading-relaxed" style="font-family: 'Montserrat', sans-serif;">Un prénom, une date, un message : nos articles personnalisables rendent votre cadeau unique.</p>
            </div>

            <!-- Valeur 3 -->
            <div class="bg-white p-10 rounded-[30px] shadow-sm hover:shadow-2xl transition-all border-b-8 border-transparent hover:border-gold-400 group text-center">
              <div class="w-16 h-16 bg-primary-500 text-white rounded-2xl flex items-center justify-center mx-auto mb-8 transform group-hover:rotate-12 transition-transform">
                <svg xmlns="http://www.w3.org/2000/svg" class="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                  <path d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
                </svg>
              </div>
              <h3 class="text-2xl font-bold mb-4" style="font-family: 'Cormorant Garamond', serif;">Prêt à offrir</h3>
              <p class="text-secondary-500 font-medium leading-relaxed" style="font-family: 'Montserrat', sans-serif;">Une présentation soignée, pour que le bonheur commence avant même d'ouvrir.</p>
            </div>
          </div>
        </div>
      </section>

      <!-- Banner/Quote -->
      <section class="py-32 bg-primary-800 text-center px-4 overflow-hidden relative">
        <div class="absolute inset-0 flex items-center justify-center opacity-5">
          <span class="text-[12rem] lg:text-[20rem] font-black text-white" style="font-family: 'Cormorant Garamond', serif;">LUNÉA</span>
        </div>
        <div class="relative z-10">
           <p class="text-gold-400 font-bold text-4xl md:text-6xl max-w-5xl mx-auto leading-tight mb-8" style="font-family: 'Cormorant Garamond', serif;">
             Offrir, c'est déjà aimer.
           </p>
           <div class="w-24 h-1 bg-gold-400 mx-auto mb-8"></div>
           <p class="text-gray-300 text-lg md:text-xl font-medium tracking-widest" style="font-family: 'Montserrat', sans-serif;">PLUS QU'UNE BOUTIQUE, UNE EXPÉRIENCE</p>
        </div>
      </section>
    </div>
  `,
  styles: [`
    :host { display: block; }
  `]
})
export class AboutComponent {}
