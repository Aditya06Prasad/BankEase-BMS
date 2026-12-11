package com.bankease.bankease_backend.dto;

public class UserResponse {
    private Long id;
    private String name;
    private String email;
    private String phoneNumber;
    private boolean hasPin;
    private String token;

    public UserResponse(Long id, String name, String email, String phoneNumber, boolean hasPin, String token) {
        this.id = id;
        this.name = name;
        this.email = email;
        this.phoneNumber = phoneNumber;
        this.hasPin = hasPin;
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

    public String getToken() {
        return token;
    }
}
