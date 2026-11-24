
package com.inventory.inventory_system.service;

import com.inventory.inventory_system.model.Product;
import com.inventory.inventory_system.model.StockTransaction;

import com.inventory.inventory_system.repository.ProductRepository;
import com.inventory.inventory_system.repository.StockTransactionRepository;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@Service
public class StockTransactionService {

    private final ProductRepository productRepository;
    private final StockTransactionRepository transactionRepository;

    public StockTransactionService(
            ProductRepository productRepository,
            StockTransactionRepository transactionRepository
    ) {
        this.productRepository = productRepository;
        this.transactionRepository = transactionRepository;
    }

    @Transactional
    public StockTransaction stockIn(Long productId, int quantity) {

        if (quantity <= 0) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Quantity must be greater than zero"
            );
        }

        Product product = productRepository.findById(productId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Product not found"
                ));

        product.setQuantity(product.getQuantity() + quantity);

        productRepository.save(product);

        StockTransaction transaction = new StockTransaction(
                product.getId(),
                product.getName(),
                product.getSku(),
                "STOCK_IN",
                quantity
        );

        return transactionRepository.save(transaction);
    }

    @Transactional
    public StockTransaction stockOut(Long productId, int quantity) {

        if (quantity <= 0) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Quantity must be greater than zero"
            );
        }

        Product product = productRepository.findById(productId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Product not found"
                ));

        if (product.getQuantity() < quantity) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Insufficient stock available"
            );
        }

        product.setQuantity(product.getQuantity() - quantity);

        productRepository.save(product);

        StockTransaction transaction = new StockTransaction(
                product.getId(),
                product.getName(),
                product.getSku(),
                "STOCK_OUT",
                quantity
        );

        return transactionRepository.save(transaction);
    }

    public List<StockTransaction> getAllTransactions() {
        return transactionRepository.findAll();
    }
}
