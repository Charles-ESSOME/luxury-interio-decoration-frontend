import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterOutlet } from '@angular/router';
import { HeaderComponent } from './shared/header/header.component';
import { FooterComponent } from './shared/footer/footer.component';
import { SeoService } from './core/services/seo.service';
import { ReferralsService } from './core/services/referrals.service';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, RouterOutlet, HeaderComponent, FooterComponent],
  templateUrl: './app.component.html',
  styleUrl: './app.component.scss'
})
export class AppComponent implements OnInit {
  title = 'frontend';

  /** Prénom du parrain quand un lien de parrainage valide est mémorisé. */
  referrerName = '';
  referralBannerOpen = false;

  constructor(private referrals: ReferralsService, seo: SeoService) {
    seo.watchRoutes();
  }

  ngOnInit() {
    // 1. Un lien ?ref=CODE mémorise le code pour la durée réglée dans l'admin.
    const fromUrl = this.referrals.captureFromUrl();
    const code = fromUrl || this.referrals.storedCode();
    if (!code) return;

    // 2. On vérifie le code : un code invalide est oublié sans bruit.
    this.referrals.validate(code).subscribe({
      next: (res) => {
        if (res.valid) {
          this.referrerName = res.referrerFirstName || '';
          this.referralBannerOpen = true;
        } else {
          this.referrals.clearStored();
        }
      },
      error: () => { /* le code reste mémorisé, il sera revérifié au paiement */ }
    });
  }
}
