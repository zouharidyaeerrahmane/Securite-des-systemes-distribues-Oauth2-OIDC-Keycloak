package ma.tp.ecom.orderservice.restclients;

import ma.tp.ecom.orderservice.interceptors.FeignInterceptor;
import ma.tp.ecom.orderservice.model.Product;
import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;

@FeignClient(name = "inventory-service", url = "${app.inventory-url}", configuration = FeignInterceptor.class)
public interface InventoryRestClient {
    @GetMapping("/api/products/{id}")
    Product findProductById(@PathVariable("id") String id);
}
