package ma.tp.ecom.orderservice.web;

import java.util.List;
import ma.tp.ecom.orderservice.model.OrderResponse;
import ma.tp.ecom.orderservice.services.OrderQueryService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/orders")
@PreAuthorize("hasAuthority('USER')")
public class OrderController {
    private final OrderQueryService orders;

    public OrderController(OrderQueryService orders) {
        this.orders = orders;
    }

    @GetMapping
    public List<OrderResponse> findAll() {
        return orders.findAll();
    }

    @GetMapping("/{id}")
    public ResponseEntity<OrderResponse> findById(@PathVariable String id) {
        return ResponseEntity.of(orders.findById(id));
    }
}
