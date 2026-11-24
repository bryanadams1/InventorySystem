
package com.inventory.inventory_system.repository;

import com.inventory.inventory_system.model.StockTransaction;
import org.springframework.data.jpa.repository.JpaRepository;

public interface StockTransactionRepository
        extends JpaRepository<StockTransaction, Long> {

}
