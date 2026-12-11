package com.bankease.bankease_backend.dto;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import java.math.BigDecimal;

public class TransferRequest {

    @NotNull(message = "Source account is required.")
    private Long fromAccountId;

    @NotBlank(message = "Recipient name is required.")
    private String recipientName;

    @NotBlank(message = "Recipient account number is required.")
    private String accountNumber;

    @NotBlank(message = "IFSC code is required.")
    @Pattern(regexp = "^[A-Za-z]{4}0[A-Za-z0-9]{6}$", message = "Please enter a valid IFSC code.")
    private String ifscCode;

    @NotNull(message = "Amount is required.")
    @DecimalMin(value = "1.00", message = "Transfer amount must be at least 1.00.")
    private BigDecimal amount;

    @NotBlank(message = "Transaction PIN is required.")
    @Pattern(regexp = "\\d{4}", message = "Transaction PIN must be 4 digits.")
    private String pin;

    public Long getFromAccountId() {
        return fromAccountId;
    }

    public void setFromAccountId(Long fromAccountId) {
        this.fromAccountId = fromAccountId;
    }

    public String getRecipientName() {
        return recipientName;
    }

    public void setRecipientName(String recipientName) {
        this.recipientName = recipientName;
    }

    public String getAccountNumber() {
        return accountNumber;
    }

    public void setAccountNumber(String accountNumber) {
        this.accountNumber = accountNumber;
    }

    public String getIfscCode() {
        return ifscCode;
    }

    public void setIfscCode(String ifscCode) {
        this.ifscCode = ifscCode;
    }

    public BigDecimal getAmount() {
        return amount;
    }

    public void setAmount(BigDecimal amount) {
        this.amount = amount;
    }

    public String getPin() {
        return pin;
    }

    public void setPin(String pin) {
        this.pin = pin;
    }
}
