package ma.tp.ecom.orderservice.model;

import java.time.LocalDate;
import java.util.List;
import ma.tp.ecom.orderservice.entities.Order;
import ma.tp.ecom.orderservice.entities.OrderState;

public record OrderResponse(String id, LocalDate date, OrderState state, List<Item> productItems) {
    public record Item(Long id, String productId, double price, int quantity) {
    }

    public static OrderResponse from(Order order) {
        var items = order.getProductItems().stream()
                .map(item -> new Item(item.getId(), item.getProductId(), item.getPrice(), item.getQuantity()))
                .toList();
        return new OrderResponse(order.getId(), order.getDate(), order.getState(), items);
    }
}
