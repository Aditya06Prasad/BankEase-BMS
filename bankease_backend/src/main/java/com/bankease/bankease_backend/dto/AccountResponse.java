package com.bankease.bankease_backend.dto;

import java.math.BigDecimal;
import java.time.LocalDateTime;

public class AccountResponse {
    private Long id;
    private String bankName;
    private String accountHolder;
    private String type;
    private String accountNumber;
    private String maskedAccountNumber;
    private String ifscCode;
    private String branchName;
    private BigDecimal balance;
    private String status;
    private boolean isPrimary;
    private LocalDateTime createdAt;

    public AccountResponse(
            Long id,
            String bankName,
            String accountHolder,
            String type,
            String accountNumber,
            String maskedAccountNumber,
            String ifscCode,
            String branchName,
            BigDecimal balance,
            String status,
            boolean isPrimary,
            LocalDateTime createdAt
    ) {
        this.id = id;
        this.bankName = bankName;
        this.accountHolder = accountHolder;
        this.type = type;
        this.accountNumber = accountNumber;
        this.maskedAccountNumber = maskedAccountNumber;
        this.ifscCode = ifscCode;
        this.branchName = branchName;
        this.balance = balance;
        this.status = status;
        this.isPrimary = isPrimary;
        this.createdAt = createdAt;
    }

    public Long getId() {
        return id;
    }

    public String getBankName() {
        return bankName;
    }

    public String getAccountHolder() {
        return accountHolder;
    }

    public String getType() {
        return type;
    }

    public String getAccountNumber() {
        return accountNumber;
    }

    public String getMaskedAccountNumber() {
        return maskedAccountNumber;
    }

    public String getIfscCode() {
        return ifscCode;
    }

    public String getBranchName() {
        return branchName;
    }

    public BigDecimal getBalance() {
        return balance;
    }

    public String getStatus() {
        return status;
    }

    public boolean isPrimary() {
        return isPrimary;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }
}
