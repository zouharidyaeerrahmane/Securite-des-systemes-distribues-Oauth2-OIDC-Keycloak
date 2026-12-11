import { Component } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { switchMap } from 'rxjs';
import { Order, orderStateLabels } from '../../models/catalog';
import { CatalogApi, loadState } from '../../services/catalog-api.service';

@Component({
  selector: 'app-order-details',
  templateUrl: './order-details.component.html'
})
export class OrderDetailsComponent {
  readonly stateLabels = orderStateLabels;
  readonly view$ = this.route.paramMap.pipe(
    switchMap((params) => loadState(this.api.order(params.get('id') ?? '')))
  );

  constructor(private readonly route: ActivatedRoute, private readonly api: CatalogApi) {}

  total(order: Order): number {
    return order.productItems.reduce((sum, item) => sum + item.price * item.quantity, 0);
  }
}
