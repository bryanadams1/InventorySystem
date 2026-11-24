
package com.inventory.inventory_system.model;

import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;

import java.time.LocalDateTime;

@Entity
public class StockTransaction {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private Long productId;
    private String productName;
    private String sku;
    private String type;
    private int quantity;
    private LocalDateTime createdAt;

    public StockTransaction() {
    }

    public StockTransaction(
            Long productId,
            String productName,
            String sku,
            String type,
            int quantity
    ) {
        this.productId = productId;
        this.productName = productName;
        this.sku = sku;
        this.type = type;
        this.quantity = quantity;
        this.createdAt = LocalDateTime.now();
    }

    public Long getId() {
        return id;
    }

    public Long getProductId() {
        return productId;
    }

    public String getProductName() {
        return productName;
    }

    public String getSku() {
        return sku;
    }

    public String getType() {
        return type;
    }

    public int getQuantity() {
        return quantity;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }
}
