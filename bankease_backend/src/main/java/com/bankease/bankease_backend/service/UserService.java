package com.bankease.bankease_backend.service;

import com.bankease.bankease_backend.dto.*;
import com.bankease.bankease_backend.entity.BankAccount;
import com.bankease.bankease_backend.entity.User;
import com.bankease.bankease_backend.exception.ApiException;
import com.bankease.bankease_backend.repository.BankAccountRepo;
import com.bankease.bankease_backend.repository.UserRepo;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.security.SecureRandom;

@Service
public class UserService {

    private static final SecureRandom RANDOM = new SecureRandom();

    private final UserRepo userRepo;
    private final BankAccountRepo bankAccountRepo;
    private final PasswordEncoder passEncode;
    private final JwtService jwtService;

    public UserService(
            UserRepo userRepo,
            BankAccountRepo bankAccountRepo,
            PasswordEncoder passEncode,
            JwtService jwtService
    ) {
        this.userRepo = userRepo;
        this.bankAccountRepo = bankAccountRepo;
        this.passEncode = passEncode;
        this.jwtService = jwtService;
    }

    @Transactional
    public LoginResponse registerUser(UserRequest request) {
        String normalizedEmail = request.getEmail().trim().toLowerCase();

        if (userRepo.existsByEmail(normalizedEmail)) {
            throw new ApiException(HttpStatus.CONFLICT, "An account with this email already exists.");
        }

        User user = new User();
        user.setName(request.getName().trim());
        user.setEmail(normalizedEmail);
        user.setPhoneNumber(request.getPhoneNumber().trim());
        user.setPassword(passEncode.encode(request.getPassword()));

        User savedUser = userRepo.save(user);

        BankAccount primaryAccount = new BankAccount();
        primaryAccount.setUser(savedUser);
        primaryAccount.setAccountType("Savings Account");
        primaryAccount.setAccountNumber(generateUniqueAccountNumber());
        primaryAccount.setBalance(BigDecimal.ZERO);
        primaryAccount.setPrimaryAccount(true);
        bankAccountRepo.save(primaryAccount);

        String token = jwtService.generateToken(savedUser);

        return new LoginResponse(
                savedUser.getId(),
                savedUser.getName(),
                savedUser.getEmail(),
                savedUser.getPhoneNumber(),
                savedUser.getTransactionPin() != null,
                "Registration Successful",
                token
        );
    }

    public LoginResponse loginUser(LoginRequest logindata) {
        String normalizedEmail = logindata.getEmail().trim().toLowerCase();

        User user = userRepo.findByEmail(normalizedEmail)
                .orElseThrow(() -> new ApiException(HttpStatus.UNAUTHORIZED, "Invalid email or password."));

        if (!passEncode.matches(logindata.getPassword(), user.getPassword())) {
            throw new ApiException(HttpStatus.UNAUTHORIZED, "Invalid email or password.");
        }

        String token = jwtService.generateToken(user);

        return new LoginResponse(
                user.getId(),
                user.getName(),
                user.getEmail(),
                user.getPhoneNumber(),
                user.getTransactionPin() != null,
                "Login Successfully",
                token
        );
    }

    public UserResponse getProfile(String email) {
        User user = getUserByEmail(email);
        return toUserResponse(user, null);
    }

    @Transactional
    public UserResponse updateProfile(String currentEmail, UpdateProfileRequest request) {
        User user = getUserByEmail(currentEmail);
        String newEmail = request.getEmail().trim().toLowerCase();

        if (!user.getEmail().equalsIgnoreCase(newEmail) && userRepo.existsByEmail(newEmail)) {
            throw new ApiException(HttpStatus.CONFLICT, "This email address is already in use.");
        }

        boolean emailChanged = !user.getEmail().equalsIgnoreCase(newEmail);
        user.setName(request.getName().trim());
        user.setEmail(newEmail);
        user.setPhoneNumber(request.getPhoneNumber().trim());

        User saved = userRepo.save(user);
        String refreshedToken = emailChanged ? jwtService.generateToken(saved) : null;
        return toUserResponse(saved, refreshedToken);
    }

    @Transactional
    public void changePassword(String email, ChangePasswordRequest request) {
        User user = getUserByEmail(email);

        if (!passEncode.matches(request.getCurrentPassword(), user.getPassword())) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Current password is incorrect.");
        }

        user.setPassword(passEncode.encode(request.getNewPassword()));
        userRepo.save(user);
    }

    @Transactional
    public UserResponse updatePin(String email, UpdatePinRequest request) {
        User user = getUserByEmail(email);

        if (user.getTransactionPin() != null) {
            if (request.getCurrentPin() == null || !passEncode.matches(request.getCurrentPin(), user.getTransactionPin())) {
                throw new ApiException(HttpStatus.BAD_REQUEST, "Current transaction PIN is incorrect.");
            }
        }

        user.setTransactionPin(passEncode.encode(request.getNewPin()));
        User saved = userRepo.save(user);
        return toUserResponse(saved, null);
    }

    @Transactional
    public void forgotPassword(ForgotPasswordRequest request) {
        String normalizedEmail = request.getEmail().trim().toLowerCase();
        User user = userRepo.findByEmail(normalizedEmail)
                .orElseThrow(() -> new ApiException(HttpStatus.BAD_REQUEST, "Email and phone number do not match our records."));

        String storedPhone = user.getPhoneNumber() == null ? "" : user.getPhoneNumber().replaceAll("\\s+", "");
        String inputPhone = request.getPhoneNumber().replaceAll("\\s+", "");

        if (storedPhone.isEmpty() || !storedPhone.equals(inputPhone)) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Email and phone number do not match our records.");
        }

        user.setPassword(passEncode.encode(request.getNewPassword()));
        userRepo.save(user);
    }

    public User getUserByEmail(String email) {
        return userRepo.findByEmail(email.trim().toLowerCase())
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "User not found."));
    }

    public void verifyTransactionPin(User user, String rawPin) {
        if (user.getTransactionPin() == null) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Please set your 4-digit transaction PIN in Settings first.");
        }
        if (rawPin == null || !passEncode.matches(rawPin, user.getTransactionPin())) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Invalid transaction PIN.");
        }
    }

    public UserResponse toUserResponse(User user, String token) {
        return new UserResponse(
                user.getId(),
                user.getName(),
                user.getEmail(),
                user.getPhoneNumber(),
                user.getTransactionPin() != null,
                token
        );
    }

    public String generateUniqueAccountNumber() {
        String candidate;
        do {
            long suffix = 10000000L + RANDOM.nextInt(90000000);
            candidate = "3081" + suffix;
        } while (bankAccountRepo.existsByAccountNumber(candidate));
        return candidate;
    }
}
