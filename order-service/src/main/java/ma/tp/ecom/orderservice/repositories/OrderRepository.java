package ma.tp.ecom.orderservice.repositories;

import java.util.List;
import java.util.Optional;
import ma.tp.ecom.orderservice.entities.Order;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;

public interface OrderRepository extends JpaRepository<Order, String> {
    @EntityGraph(attributePaths = "productItems")
    List<Order> findAllByOrderByDateDescIdAsc();

    @Override
    @EntityGraph(attributePaths = "productItems")
    Optional<Order> findById(String id);
}
