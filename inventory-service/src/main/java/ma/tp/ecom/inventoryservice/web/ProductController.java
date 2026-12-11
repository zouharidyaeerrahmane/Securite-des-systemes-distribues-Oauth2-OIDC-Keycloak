package ma.tp.ecom.inventoryservice.web;

import java.util.List;
import ma.tp.ecom.inventoryservice.entities.Product;
import ma.tp.ecom.inventoryservice.repositories.ProductRepository;
import org.springframework.data.domain.Sort;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/products")
public class ProductController {
    private final ProductRepository repository;

    public ProductController(ProductRepository repository) {
        this.repository = repository;
    }

    @GetMapping
    @PreAuthorize("hasAuthority('ADMIN')")
    public List<Product> findAll() {
        return repository.findAll(Sort.by("name"));
    }

    @GetMapping("/{id}")
    @PreAuthorize("hasAuthority('USER')")
    public ResponseEntity<Product> findById(@PathVariable String id) {
        return ResponseEntity.of(repository.findById(id));
    }
}
