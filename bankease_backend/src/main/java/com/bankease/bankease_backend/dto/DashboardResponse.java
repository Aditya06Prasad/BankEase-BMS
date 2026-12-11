package com.bankease.bankease_backend.dto;

import java.math.BigDecimal;
import java.util.List;

public class DashboardResponse {
    private UserResponse user;
    private BigDecimal totalBalance;
    private List<AccountResponse> accounts;
    private List<TransactionResponse> recentTransactions;

    public DashboardResponse(
            UserResponse user,
            BigDecimal totalBalance,
            List<AccountResponse> accounts,
            List<TransactionResponse> recentTransactions
    ) {
        this.user = user;
        this.totalBalance = totalBalance;
        this.accounts = accounts;
        this.recentTransactions = recentTransactions;
    }

    public UserResponse getUser() {
        return user;
    }

    public BigDecimal getTotalBalance() {
        return totalBalance;
    }

    public List<AccountResponse> getAccounts() {
        return accounts;
    }

    public List<TransactionResponse> getRecentTransactions() {
        return recentTransactions;
    }
}
