import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-auth-callback',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="min-h-[60vh] flex flex-col items-center justify-center p-4 text-center">
      <div class="w-12 h-12 border-4 border-primary-500 border-t-transparent rounded-full animate-spin mb-4"></div>
      <h2 class="text-2xl font-bold mb-2">Finalisation de la connexion...</h2>
      <p class="text-gray-600">Veuillez patienter pendant que nous récupérons vos informations.</p>
    </div>
  `
})
export class AuthCallbackComponent implements OnInit {
  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private authService: AuthService
  ) {}

  ngOnInit() {
    this.route.queryParams.subscribe(params => {
      const accessToken = params['access_token'];
      const refreshToken = params['refresh_token'];

      if (accessToken && refreshToken) {
        this.authService.setSessionFromTokens(accessToken, refreshToken).subscribe({
          next: () => {
            this.router.navigate(['/auth/profile']);
          },
          error: (err) => {
            console.error('Erreur lors de la récupération du profil Google', err);
            this.router.navigate(['/auth/login'], { 
              queryParams: { error: 'Echec de la connexion Google' } 
            });
          }
        });
      } else {
        this.router.navigate(['/auth/login']);
      }
    });
  }
}
