import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Router, ActivatedRoute } from '@angular/router';
import { FormBuilder, Validators, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { AuthService } from '../../../core/services/auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    FormsModule,
    ReactiveFormsModule
  ],
  templateUrl: './login.component.html',
  styleUrls: []
})
export class LoginComponent implements OnInit {
  hidePassword = true;
  isLoading = false;
  errorMessage = '';
  returnUrl = '';

  loginForm = this.fb.group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', Validators.required]
  });

  constructor(
    private fb: FormBuilder,
    private authService: AuthService,
    private router: Router,
    private route: ActivatedRoute
  ) { }

  ngOnInit() {
    this.returnUrl = this.route.snapshot.queryParams['returnUrl'] || '/profile';
  }

  onSubmit() {
    if (this.loginForm.valid) {
      this.isLoading = true;
      this.errorMessage = '';

      const { email, password } = this.loginForm.value;
      this.authService.login(email!, password!).subscribe({
        next: () => {
          this.isLoading = false;
          this.router.navigateByUrl(this.returnUrl);
        },
        error: (err) => {
          this.isLoading = false;
          if (err.status === 401) {
             this.errorMessage = 'Email ou mot de passe incorrect.';
          } else {
             this.errorMessage = err.error?.message || 'Une erreur est survenue lors de la connexion. Veuillez réessayer.';
          }
        }
      });
    }
  }

  loginWithGoogle() {
    // URL relative au backend pour initier le flux OAuth2 Google
    // Par exemple: window.location.href = 'http://localhost:3000/auth/google';
    this.errorMessage = "La connexion via Google en cours d'intégration côté serveur.";
    console.log("Redirecting to Google OAuth flow...");
  }
}
