package com.bankease.bankease_backend.repository;

import com.bankease.bankease_backend.entity.BankAccount;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface BankAccountRepo extends JpaRepository<BankAccount, Long> {
    List<BankAccount> findByUserIdOrderByPrimaryAccountDescIdAsc(Long userId);
    Optional<BankAccount> findByIdAndUserId(Long id, Long userId);
    Optional<BankAccount> findByAccountNumber(String accountNumber);
    boolean existsByAccountNumber(String accountNumber);
}
