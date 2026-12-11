package ma.tp.ecom.orderservice.services;

import feign.FeignException;
import feign.RetryableException;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import ma.tp.ecom.orderservice.entities.Order;
import ma.tp.ecom.orderservice.model.OrderResponse;
import ma.tp.ecom.orderservice.model.Product;
import ma.tp.ecom.orderservice.repositories.OrderRepository;
import ma.tp.ecom.orderservice.restclients.InventoryRestClient;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

@Service
public class OrderQueryService {
    private final OrderRepository orders;
    private final InventoryRestClient inventory;

    public OrderQueryService(OrderRepository orders, InventoryRestClient inventory) {
        this.orders = orders;
        this.inventory = inventory;
    }

    public List<OrderResponse> findAll() {
        Map<String, Product> products = new HashMap<>();
        return orders.findAllByOrderByDateDescIdAsc().stream().map(order -> toResponse(order, products)).toList();
    }

    public Optional<OrderResponse> findById(String id) {
        return orders.findById(id).map(order -> toResponse(order, new HashMap<>()));
    }

    private OrderResponse toResponse(Order order, Map<String, Product> products) {
        var items = order.getProductItems().stream()
                .map(item -> new OrderResponse.Item(item.getId(), item.getProductId(), item.getPrice(),
                        item.getQuantity(), products.computeIfAbsent(item.getProductId(), this::fetchProduct)))
                .toList();
        return new OrderResponse(order.getId(), order.getDate(), order.getState(), items);
    }

    private Product fetchProduct(String id) {
        try {
            Product product = inventory.findProductById(id);
            if (product == null || !id.equals(product.id())) {
                throw new ResponseStatusException(HttpStatus.BAD_GATEWAY, "Réponse produit incorrecte");
            }
            return product;
        } catch (RetryableException ex) {
            throw new ResponseStatusException(HttpStatus.SERVICE_UNAVAILABLE, "Inventory Service indisponible");
        } catch (FeignException ex) {
            throw switch (ex.status()) {
                case 401 -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Jeton refusé par Inventory Service");
                case 403 -> new ResponseStatusException(HttpStatus.FORBIDDEN, "Accès refusé par Inventory Service");
                default -> new ResponseStatusException(HttpStatus.BAD_GATEWAY, "Impossible de charger le produit");
            };
        }
    }
}
