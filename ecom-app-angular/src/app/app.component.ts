import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { KeycloakEventType } from 'keycloak-angular';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { AuthSession } from './security/auth-session.service';

@Component({
  selector: 'app-root',
  templateUrl: './app.component.html'
})
export class AppComponent {
  authError = '';

  constructor(readonly session: AuthSession, router: Router) {
    session.keycloak.keycloakEvents$.pipe(takeUntilDestroyed()).subscribe((event) => {
      if (event.type === KeycloakEventType.OnAuthLogout) {
        this.authError = 'La session a pris fin. Connectez-vous à nouveau.';
        void router.navigateByUrl('/');
      }
    });
  }

  async login(): Promise<void> {
    try {
      await this.session.login();
    } catch {
      this.authError = 'Impossible de lancer la connexion Keycloak.';
    }
  }

  async logout(): Promise<void> {
    try {
      await this.session.logout();
    } catch {
      this.authError = 'Impossible de terminer la session Keycloak.';
    }
  }
}
