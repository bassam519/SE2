package com.ecommerce.product.service;

import com.ecommerce.product.dto.ProductRequest;
import com.ecommerce.product.dto.ProductResponse;
import com.ecommerce.product.dto.ReviewRequest;
import com.ecommerce.product.entity.Category;
import com.ecommerce.product.entity.Product;
import com.ecommerce.product.entity.ProductReview;
import com.ecommerce.product.repository.CategoryRepository;
import com.ecommerce.product.repository.ProductRepository;
import com.ecommerce.product.repository.ProductReviewRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;

@Service
@RequiredArgsConstructor
@Slf4j
public class ProductService {

    private final ProductRepository productRepository;
    private final CategoryRepository categoryRepository;
    private final ProductReviewRepository reviewRepository;

    public Page<ProductResponse> getAllProducts(int page, int size) {
        return productRepository.findAll(PageRequest.of(page, size, Sort.by("createdAt").descending()))
                .map(this::toResponse);
    }

    public Page<ProductResponse> searchProducts(String name, Long categoryId,
                                                 BigDecimal minPrice, BigDecimal maxPrice,
                                                 int page, int size) {
        return productRepository.search(name, categoryId, minPrice, maxPrice,
                PageRequest.of(page, size)).map(this::toResponse);
    }

    public ProductResponse getProduct(Long id) {
        return toResponse(findProduct(id));
    }

    @Transactional
    public ProductResponse createProduct(ProductRequest req) {
        Category cat = categoryRepository.findById(req.getCategoryId())
                .orElseThrow(() -> new RuntimeException("Category not found"));
        String imgUrl = req.getImageUrl();
        if (imgUrl == null || imgUrl.trim().isEmpty()) {
            imgUrl = "https://picsum.photos/seed/" + java.util.UUID.randomUUID().toString() + "/400/400";
        }

        Product p = Product.builder()
                .name(req.getName()).description(req.getDescription())
                .price(req.getPrice()).stock(req.getStock())
                .category(cat).imageUrl(imgUrl).build();
        log.info("AUDIT: Admin created product '{}'", req.getName());
        return toResponse(productRepository.save(p));
    }

    @Transactional
    public ProductResponse updateProduct(Long id, ProductRequest req) {
        Product p = findProduct(id);
        Category cat = categoryRepository.findById(req.getCategoryId())
                .orElseThrow(() -> new RuntimeException("Category not found"));
        p.setName(req.getName()); p.setDescription(req.getDescription());
        p.setPrice(req.getPrice()); p.setStock(req.getStock());
        p.setCategory(cat); p.setImageUrl(req.getImageUrl());
        return toResponse(productRepository.save(p));
    }

    @Transactional
    public void deleteProduct(Long id) {
        productRepository.deleteById(id);
    }

    public List<Category> getAllCategories() {
        return categoryRepository.findAll();
    }

    @Transactional
    public Category createCategory(String name, String description) {
        if (categoryRepository.existsByName(name))
            throw new RuntimeException("Category already exists");
        return categoryRepository.save(Category.builder().name(name).description(description).build());
    }

    @Transactional
    public Category updateCategory(Long id, String name, String description) {
        Category c = categoryRepository.findById(id).orElseThrow(() -> new RuntimeException("Category not found"));
        c.setName(name); c.setDescription(description);
        return categoryRepository.save(c);
    }

    @Transactional
    public void deleteCategory(Long id) { categoryRepository.deleteById(id); }

    @Transactional
    public ProductReview addReview(Long productId, Long userId, ReviewRequest req) {
        findProduct(productId);
        return reviewRepository.save(ProductReview.builder()
                .productId(productId).userId(userId)
                .rating(req.getRating()).comment(req.getComment()).build());
    }

    public List<ProductReview> getReviews(Long productId) {
        return reviewRepository.findByProductId(productId);
    }

    // Helper to reduce stock (called by feign from order-service)
    @Transactional
    public void reduceStock(Long productId, Integer quantity) {
        Product p = findProduct(productId);
        if (p.getStock() < quantity) throw new RuntimeException("Insufficient stock for product: " + p.getName());
        p.setStock(p.getStock() - quantity);
        productRepository.save(p);
    }

    private Product findProduct(Long id) {
        return productRepository.findById(id).orElseThrow(() -> new RuntimeException("Product not found: " + id));
    }

    private ProductResponse toResponse(Product p) {
        return ProductResponse.builder()
                .id(p.getId()).name(p.getName()).description(p.getDescription())
                .price(p.getPrice()).stock(p.getStock())
                .categoryId(p.getCategory() != null ? p.getCategory().getId() : null)
                .categoryName(p.getCategory() != null ? p.getCategory().getName() : null)
                .imageUrl(p.getImageUrl()).createdAt(p.getCreatedAt()).build();
    }
}
