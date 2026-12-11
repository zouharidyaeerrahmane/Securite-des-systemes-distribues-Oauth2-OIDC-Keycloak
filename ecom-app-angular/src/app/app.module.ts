import { registerLocaleData } from '@angular/common';
import { HTTP_INTERCEPTORS, HttpClientModule } from '@angular/common/http';
import localeFr from '@angular/common/locales/fr';
import { APP_INITIALIZER, LOCALE_ID, NgModule } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';
import { KeycloakAngularModule, KeycloakBearerInterceptor } from 'keycloak-angular';

import { AppRoutingModule } from './app-routing.module';
import { AppComponent } from './app.component';
import { HomeComponent } from './ui/home/home.component';
import { AuthSession } from './security/auth-session.service';
import { OrderDetailsComponent } from './ui/order-details/order-details.component';
import { OrdersComponent } from './ui/orders/orders.component';
import { ProductsComponent } from './ui/products/products.component';

registerLocaleData(localeFr);

function initializeAuth(session: AuthSession): () => Promise<void> {
  return () => session.initialize();
}

@NgModule({
  declarations: [
    AppComponent,
    HomeComponent,
    ProductsComponent,
    OrdersComponent,
    OrderDetailsComponent
  ],
  imports: [
    BrowserModule,
    HttpClientModule,
    KeycloakAngularModule,
    AppRoutingModule
  ],
  providers: [
    { provide: LOCALE_ID, useValue: 'fr-FR' },
    { provide: APP_INITIALIZER, useFactory: initializeAuth, deps: [AuthSession], multi: true },
    { provide: HTTP_INTERCEPTORS, useClass: KeycloakBearerInterceptor, multi: true }
  ],
  bootstrap: [AppComponent]
})
export class AppModule { }
