import { Component } from '@angular/core';
import { CatalogApi, loadState } from '../../services/catalog-api.service';

@Component({
  selector: 'app-products',
  templateUrl: './products.component.html'
})
export class ProductsComponent {
  readonly view$ = loadState(this.api.products());

  constructor(private readonly api: CatalogApi) {}
}
