package ma.tp.ecom.orderservice.model;

import java.time.LocalDate;
import java.util.List;
import ma.tp.ecom.orderservice.entities.OrderState;

public record OrderResponse(String id, LocalDate date, OrderState state, List<Item> productItems) {
    public record Item(Long id, String productId, double price, int quantity, Product product) {
    }
}
