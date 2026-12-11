package com.bankease.bankease_backend.dto;

public class LoginResponse {
    private Long id;
    private String name;
    private String email;
    private String phoneNumber;
    private boolean hasPin;
    private String message;
    private String token;

    public LoginResponse(Long id, String name, String email, String phoneNumber, boolean hasPin, String message, String token) {
        this.id = id;
        this.name = name;
        this.email = email;
        this.phoneNumber = phoneNumber;
        this.hasPin = hasPin;
        this.message = message;
        this.token = token;
    }

    public Long getId() {
        return id;
    }

    public String getName() {
        return name;
    }

    public String getEmail() {
        return email;
    }

    public String getPhoneNumber() {
        return phoneNumber;
    }

    public boolean isHasPin() {
        return hasPin;
    }

    public String getMessage() {
        return message;
    }

    public String getToken() {
        return token;
    }
}
