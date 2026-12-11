import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { AuthGuard } from './guards/auth.guard';
import { HomeComponent } from './ui/home/home.component';
import { OrderDetailsComponent } from './ui/order-details/order-details.component';
import { OrdersComponent } from './ui/orders/orders.component';
import { ProductsComponent } from './ui/products/products.component';

const routes: Routes = [
  { path: '', component: HomeComponent },
  { path: 'products', component: ProductsComponent, canActivate: [AuthGuard], data: { roles: ['ADMIN'] } },
  { path: 'orders', component: OrdersComponent, canActivate: [AuthGuard], data: { roles: ['USER'] } },
  { path: 'order-details/:id', component: OrderDetailsComponent, canActivate: [AuthGuard], data: { roles: ['USER'] } },
  { path: '**', redirectTo: '' }
];

@NgModule({
  imports: [RouterModule.forRoot(routes)],
  exports: [RouterModule]
})
export class AppRoutingModule { }
