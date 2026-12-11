import { Injectable } from '@angular/core';
import { ActivatedRouteSnapshot, Router, RouterStateSnapshot, UrlTree } from '@angular/router';
import { KeycloakAuthGuard } from 'keycloak-angular';
import { AuthSession } from '../security/auth-session.service';

@Injectable({ providedIn: 'root' })
export class AuthGuard extends KeycloakAuthGuard {
  constructor(router: Router, private readonly session: AuthSession) {
    super(router, session.keycloak);
  }

  async isAccessAllowed(route: ActivatedRouteSnapshot, state: RouterStateSnapshot): Promise<boolean | UrlTree> {
    if (!this.session.available) {
      return this.router.parseUrl('/');
    }
    if (!this.authenticated) {
      try {
        await this.session.login(state.url.split(/[?#]/)[0]);
        return false;
      } catch {
        return this.router.createUrlTree(['/'], { queryParams: { acces: 'erreur' } });
      }
    }
    const roles: string[] = route.data['roles'] ?? [];
    return roles.every((role) => this.session.hasRole(role))
      ? true : this.router.createUrlTree(['/'], { queryParams: { acces: 'refuse' } });
  }
}
