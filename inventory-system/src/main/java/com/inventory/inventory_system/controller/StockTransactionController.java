
package com.inventory.inventory_system.controller;

import com.inventory.inventory_system.model.StockTransaction;
import com.inventory.inventory_system.service.StockTransactionService;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/transactions")
@CrossOrigin(origins = "http://localhost:5173")
public class StockTransactionController {

    private final StockTransactionService transactionService;

    public StockTransactionController(
            StockTransactionService transactionService
    ) {
        this.transactionService = transactionService;
    }

    // STOCK IN
    @PostMapping("/stock-in/{productId}")
    public StockTransaction stockIn(
            @PathVariable Long productId,
            @RequestParam int quantity
    ) {
        return transactionService.stockIn(productId, quantity);
    }

    // STOCK OUT
    @PostMapping("/stock-out/{productId}")
    public StockTransaction stockOut(
            @PathVariable Long productId,
            @RequestParam int quantity
    ) {
        return transactionService.stockOut(productId, quantity);
    }

    // VIEW ALL TRANSACTIONS
    @GetMapping
    public List<StockTransaction> getAllTransactions() {
        return transactionService.getAllTransactions();
    }
}
