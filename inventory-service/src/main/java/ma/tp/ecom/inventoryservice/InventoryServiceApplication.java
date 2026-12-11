package ma.tp.ecom.inventoryservice;

import java.util.List;
import ma.tp.ecom.inventoryservice.entities.Product;
import ma.tp.ecom.inventoryservice.repositories.ProductRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.context.annotation.Bean;

@SpringBootApplication
public class InventoryServiceApplication {
    public static void main(String[] args) {
        SpringApplication.run(InventoryServiceApplication.class, args);
    }

    @Bean
    CommandLineRunner seedProducts(ProductRepository repository) {
        return args -> {
            if (repository.count() == 0) {
                // Stable UUIDs let Order Service seed its database without a startup call.
                repository.saveAll(List.of(
                        new Product("05363f41-eb82-4bc8-bc95-e4f7a9d03906", "Ordinateur", 7200, 34),
                        new Product("049b7c04-0606-442c-8df6-9eb43b6370fd", "Imprimante", 1200, 10),
                        new Product("60408516-9ed3-4124-bdab-4a82220a362e", "Smartphone", 4000, 5)
                ));
            }
        };
    }
}
