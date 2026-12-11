package com.bankease.bankease_backend.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;

public class UpdatePinRequest {

    private String currentPin;

    @NotBlank(message = "New PIN is required.")
    @Pattern(regexp = "\\d{4}", message = "Transaction PIN must be exactly 4 digits.")
    private String newPin;

    public String getCurrentPin() {
        return currentPin;
    }

    public void setCurrentPin(String currentPin) {
        this.currentPin = currentPin;
    }

    public String getNewPin() {
        return newPin;
    }

    public void setNewPin(String newPin) {
        this.newPin = newPin;
    }
}
