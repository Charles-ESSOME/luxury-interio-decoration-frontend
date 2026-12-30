import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink, RouterOutlet } from '@angular/router';
import { HeaderComponent } from './shared/header/header.component';
import { FooterComponent } from './shared/footer/footer.component';
import { SeoService } from './core/services/seo.service';
import { ReferralsService } from './core/services/referrals.service';
import { AuthService } from './core/services/auth.service';
import { distinctUntilChanged } from 'rxjs';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, RouterLink, RouterOutlet, HeaderComponent, FooterComponent],
  templateUrl: './app.component.html',
  styleUrl: './app.component.scss'
})
export class AppComponent implements OnInit {
  title = 'frontend';

  /** Prénom du parrain quand un lien de parrainage valide est mémorisé. */
  referrerName = '';
  referralBannerOpen = false;
  /** Vrai quand le client connecté est rattaché à son parrain côté serveur. */
  referralLinked = false;

  constructor(private referrals: ReferralsService, private auth: AuthService, seo: SeoService) {
    seo.watchRoutes();
  }

  ngOnInit() {
    // Un lien ?ref=CODE est mémorisé dans le navigateur, puis vérifié.
    let announce = !!this.referrals.captureFromUrl();

    // Émet tout de suite, puis à chaque connexion (mot de passe, inscription ou Google) :
    // le serveur rattache alors le compte au parrain, sans attendre une commande.
    this.auth.isLoggedIn$.pipe(distinctUntilChanged()).subscribe((loggedIn) => {
      const code = this.referrals.storedCode();
      if (code) this.checkReferral(code, announce || loggedIn);
      announce = false;
    });
  }

  private checkReferral(code: string, announce: boolean) {
    this.referrals.validate(code).subscribe({
      next: (res) => {
        if (!res.valid) {
          // Code invalide ou lien du client lui-même : oublié sans bruit.
          this.referrals.clearStored();
          this.referralBannerOpen = false;
          return;
        }
        this.referrerName = res.referrerFirstName || '';
        this.referralLinked = !!res.linked;
        if (res.linked) this.referrals.clearStored(); // le serveur s'en souvient désormais
        else if (announce && res.trackingDays) this.referrals.store(code, res.trackingDays);
        if (announce) this.referralBannerOpen = true;
      },
      error: () => { /* le code reste mémorisé, il sera revérifié plus tard */ }
    });
  }
}
