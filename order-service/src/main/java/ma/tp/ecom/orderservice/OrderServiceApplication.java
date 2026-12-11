package ma.tp.ecom.orderservice;

import java.time.LocalDate;
import java.util.List;
import java.util.UUID;
import ma.tp.ecom.orderservice.entities.Order;
import ma.tp.ecom.orderservice.entities.OrderState;
import ma.tp.ecom.orderservice.entities.ProductItem;
import ma.tp.ecom.orderservice.repositories.OrderRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.cloud.openfeign.EnableFeignClients;
import org.springframework.context.annotation.Bean;

@SpringBootApplication
@EnableFeignClients
public class OrderServiceApplication {
    public static void main(String[] args) {
        SpringApplication.run(OrderServiceApplication.class, args);
    }

    @Bean
    CommandLineRunner seedOrders(OrderRepository repository) {
        return args -> {
            if (repository.count() != 0) {
                return;
            }
            // Same demo UUIDs as Inventory Service; ordered prices are stored in the order.
            String computer = "05363f41-eb82-4bc8-bc95-e4f7a9d03906";
            String printer = "049b7c04-0606-442c-8df6-9eb43b6370fd";
            String phone = "60408516-9ed3-4124-bdab-4a82220a362e";
            LocalDate today = LocalDate.now();
            repository.saveAll(List.of(
                    sample(today, OrderState.PENDING,
                            new ProductItem(computer, 7200, 2), new ProductItem(printer, 1200, 1),
                            new ProductItem(phone, 4000, 1)),
                    sample(today.minusDays(1), OrderState.CONFIRMED, new ProductItem(phone, 4000, 2)),
                    sample(today.minusDays(2), OrderState.CANCELED, new ProductItem(printer, 1200, 1)),
                    sample(today.minusDays(3), OrderState.CONFIRMED,
                            new ProductItem(computer, 7200, 1), new ProductItem(printer, 1200, 3))
            ));
        };
    }

    private static Order sample(LocalDate date, OrderState state, ProductItem... items) {
        Order order = new Order(UUID.randomUUID().toString(), date, state);
        for (ProductItem item : items) {
            order.addItem(item);
        }
        return order;
    }
}
