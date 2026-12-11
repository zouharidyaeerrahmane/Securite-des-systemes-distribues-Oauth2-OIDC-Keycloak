import { Component } from '@angular/core';
import { orderStateLabels } from '../../models/catalog';
import { CatalogApi, loadState } from '../../services/catalog-api.service';

@Component({
  selector: 'app-orders',
  templateUrl: './orders.component.html'
})
export class OrdersComponent {
  readonly stateLabels = orderStateLabels;
  readonly view$ = loadState(this.api.orders());

  constructor(private readonly api: CatalogApi) {}
}
