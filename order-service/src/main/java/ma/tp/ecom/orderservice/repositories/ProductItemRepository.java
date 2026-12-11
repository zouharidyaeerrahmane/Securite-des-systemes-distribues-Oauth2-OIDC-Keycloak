package ma.tp.ecom.orderservice.repositories;

import ma.tp.ecom.orderservice.entities.ProductItem;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ProductItemRepository extends JpaRepository<ProductItem, Long> {
}
