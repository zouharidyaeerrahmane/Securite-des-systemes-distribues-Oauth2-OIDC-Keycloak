import { Component } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { AuthSession } from '../../security/auth-session.service';

@Component({
  selector: 'app-home',
  template: `
    @if ((route.queryParamMap | async)?.get('acces') === 'refuse') {
      <p class="alert alert-warning" role="alert"><strong>Accès refusé.</strong> Votre compte ne dispose pas du rôle requis.</p>
    }
    @if ((route.queryParamMap | async)?.get('acces') === 'erreur') {
      <p class="alert alert-warning" role="alert">La connexion Keycloak n’a pas pu être lancée.</p>
    }
    <section class="home-panel p-4 p-md-5">
      <p class="eyebrow mb-2">TP · Sécurité des systèmes distribués</p>
      <h1 class="display-6 fw-semibold">Espace catalogue et commandes</h1>
      @if (session.signedIn) {
        <p class="workspace-muted mb-0">Vous êtes connecté en tant que {{ session.username }}.</p>
      } @else {
        <p class="workspace-muted mb-0">Connectez-vous avec Keycloak pour retrouver les rubriques accessibles à votre compte.</p>
      }
    </section>
  `
})
export class HomeComponent {
  constructor(readonly route: ActivatedRoute, readonly session: AuthSession) {}
}
