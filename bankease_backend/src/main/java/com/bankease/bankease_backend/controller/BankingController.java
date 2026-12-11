package com.bankease.bankease_backend.controller;

import com.bankease.bankease_backend.dto.*;
import com.bankease.bankease_backend.service.BankingService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api")
public class BankingController {

    private final BankingService bankingService;

    public BankingController(BankingService bankingService) {
        this.bankingService = bankingService;
    }

    @GetMapping("/dashboard")
    public ResponseEntity<DashboardResponse> getDashboard(Authentication auth) {
        return ResponseEntity.ok(bankingService.getDashboard(auth.getName()));
    }

    @GetMapping("/accounts")
    public ResponseEntity<List<AccountResponse>> getAccounts(Authentication auth) {
        return ResponseEntity.ok(bankingService.getAccounts(auth.getName()));
    }

    @PostMapping("/accounts")
    public ResponseEntity<AccountResponse> createAccount(
            Authentication auth,
            @Valid @RequestBody CreateAccountRequest request
    ) {
        return ResponseEntity.status(HttpStatus.CREATED).body(bankingService.createAccount(auth.getName(), request));
    }

    @GetMapping("/transactions")
    public ResponseEntity<List<TransactionResponse>> getTransactions(
            Authentication auth,
            @RequestParam(defaultValue = "All") String type,
            @RequestParam(defaultValue = "") String search
    ) {
        return ResponseEntity.ok(bankingService.getTransactions(auth.getName(), type, search));
    }

    @PostMapping("/transactions/deposit")
    public ResponseEntity<TransactionResponse> deposit(
            Authentication auth,
            @Valid @RequestBody DepositWithdrawRequest request
    ) {
        return ResponseEntity.status(HttpStatus.CREATED).body(bankingService.deposit(auth.getName(), request));
    }

    @PostMapping("/transactions/withdraw")
    public ResponseEntity<TransactionResponse> withdraw(
            Authentication auth,
            @Valid @RequestBody DepositWithdrawRequest request
    ) {
        return ResponseEntity.status(HttpStatus.CREATED).body(bankingService.withdraw(auth.getName(), request));
    }

    @PostMapping("/transactions/transfer")
    public ResponseEntity<TransactionResponse> transfer(
            Authentication auth,
            @Valid @RequestBody TransferRequest request
    ) {
        return ResponseEntity.status(HttpStatus.CREATED).body(bankingService.transfer(auth.getName(), request));
    }
}
