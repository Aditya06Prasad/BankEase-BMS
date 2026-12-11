package com.bankease.bankease_backend.dto;

import java.math.BigDecimal;
import java.time.LocalDateTime;

public class TransactionResponse {
    private Long id;
    private Long accountId;
    private String accountNumber;
    private String title;
    private String type;
    private String category;
    private BigDecimal amount;
    private BigDecimal balanceAfter;
    private String status;
    private String counterpartyName;
    private String counterpartyAccount;
    private String counterpartyIfsc;
    private LocalDateTime createdAt;

    public TransactionResponse(
            Long id,
            Long accountId,
            String accountNumber,
            String title,
            String type,
            String category,
            BigDecimal amount,
            BigDecimal balanceAfter,
            String status,
            String counterpartyName,
            String counterpartyAccount,
            String counterpartyIfsc,
            LocalDateTime createdAt
    ) {
        this.id = id;
        this.accountId = accountId;
        this.accountNumber = accountNumber;
        this.title = title;
        this.type = type;
        this.category = category;
        this.amount = amount;
        this.balanceAfter = balanceAfter;
        this.status = status;
        this.counterpartyName = counterpartyName;
        this.counterpartyAccount = counterpartyAccount;
        this.counterpartyIfsc = counterpartyIfsc;
        this.createdAt = createdAt;
    }

    public Long getId() {
        return id;
    }

    public Long getAccountId() {
        return accountId;
    }

    public String getAccountNumber() {
        return accountNumber;
    }

    public String getTitle() {
        return title;
    }

    public String getType() {
        return type;
    }

    public String getCategory() {
        return category;
    }

    public BigDecimal getAmount() {
        return amount;
    }

    public BigDecimal getBalanceAfter() {
        return balanceAfter;
    }

    public String getStatus() {
        return status;
    }

    public String getCounterpartyName() {
        return counterpartyName;
    }

    public String getCounterpartyAccount() {
        return counterpartyAccount;
    }

    public String getCounterpartyIfsc() {
        return counterpartyIfsc;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }
}
