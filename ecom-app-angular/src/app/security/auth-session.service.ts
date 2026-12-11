import { HttpRequest } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { KeycloakService } from 'keycloak-angular';
import { localEndpoints } from '../config/local-endpoints';

@Injectable({ providedIn: 'root' })
export class AuthSession {
  available = false;
  private readonly homeUrl = `${window.location.origin}/`;

  constructor(readonly keycloak: KeycloakService) {}

  async initialize(): Promise<void> {
    try {
      await this.keycloak.init({
        config: { url: localEndpoints.keycloak, realm: 'ecom-realm', clientId: 'ecom-client-ang' },
        initOptions: {
          onLoad: 'check-sso',
          flow: 'standard',
          pkceMethod: 'S256',
          silentCheckSsoRedirectUri: `${this.homeUrl}assets/silent-check-sso.html`,
          silentCheckSsoFallback: false,
          messageReceiveTimeout: 8000
        },
        enableBearerInterceptor: true,
        shouldAddToken: (request) => this.isApiRequest(request),
        updateMinValidity: 20
      });
      this.available = true;
    } catch {
      this.available = false;
    }
  }

  get signedIn(): boolean {
    return this.available && this.keycloak.isLoggedIn();
  }

  get username(): string {
    if (!this.signedIn) {
      return '';
    }
    const profile = this.keycloak.getKeycloakInstance().tokenParsed;
    const username = profile?.['preferred_username'];
    return typeof username === 'string' ? username : 'Compte connecté';
  }

  hasRole(role: string): boolean {
    return this.signedIn && this.keycloak.getKeycloakInstance().hasRealmRole(role);
  }

  login(path = '/'): Promise<void> {
    return this.keycloak.login({ redirectUri: window.location.origin + path });
  }

  logout(): Promise<void> {
    return this.keycloak.logout(this.homeUrl);
  }

  private isApiRequest(request: HttpRequest<unknown>): boolean {
    const url = new URL(request.url, window.location.origin);
    const resource = url.origin === localEndpoints.inventory ? '/api/products'
      : url.origin === localEndpoints.orders ? '/api/orders' : '';
    return request.method === 'GET' && resource !== ''
      && (url.pathname === resource || url.pathname.startsWith(`${resource}/`));
  }
}
