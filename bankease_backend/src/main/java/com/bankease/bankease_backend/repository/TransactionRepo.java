package com.bankease.bankease_backend.repository;

import com.bankease.bankease_backend.entity.Transaction;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface TransactionRepo extends JpaRepository<Transaction, Long> {
    List<Transaction> findByAccountUserIdOrderByCreatedAtDescIdDesc(Long userId);
    List<Transaction> findTop5ByAccountUserIdOrderByCreatedAtDescIdDesc(Long userId);
}
