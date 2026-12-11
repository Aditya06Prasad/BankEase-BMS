package com.bankease.bankease_backend;

import com.bankease.bankease_backend.dto.*;
import com.bankease.bankease_backend.exception.ApiException;
import com.bankease.bankease_backend.service.BankingService;
import com.bankease.bankease_backend.service.JwtService;
import com.bankease.bankease_backend.service.UserService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.test.util.ReflectionTestUtils;

import java.math.BigDecimal;
import java.util.List;

import static org.junit.jupiter.api.Assertions.*;

class UserAndBankingServiceTests {

    private InMemoryRepositories repos;
    private JwtService jwtService;
    private UserService userService;
    private BankingService bankingService;

    @BeforeEach
    void setUp() {
        repos = new InMemoryRepositories();
        PasswordEncoder passwordEncoder = new BCryptPasswordEncoder();
        jwtService = new JwtService();
        ReflectionTestUtils.setField(jwtService, "secretKey", "your-super-secret-key-change-this-later");

        userService = new UserService(repos.userRepo(), repos.bankAccountRepo(), passwordEncoder, jwtService);
        bankingService = new BankingService(userService, repos.bankAccountRepo(), repos.transactionRepo());
    }

    @Test
    void registerUserCreatesPrimaryAccountAndReturnsToken() {
        UserRequest request = new UserRequest();
        request.setName("Aditya Prasad");
        request.setEmail("Aditya@Example.com");
        request.setPassword("secret123");
        request.setPhoneNumber("9876543210");

        LoginResponse response = userService.registerUser(request);

        assertEquals(1L, response.getId());
        assertEquals("aditya@example.com", response.getEmail());
        assertFalse(response.isHasPin());
        assertNotNull(response.getToken());
        assertTrue(jwtService.isTokenValid(response.getToken(), "aditya@example.com"));

        List<AccountResponse> accounts = bankingService.getAccounts("aditya@example.com");
        assertEquals(1, accounts.size());
        assertTrue(accounts.get(0).isPrimary());
        assertEquals("Savings Account", accounts.get(0).getType());
    }

    @Test
    void registerUserRejectsDuplicateEmail() {
        UserRequest request = new UserRequest();
        request.setName("Aditya");
        request.setEmail("aditya@example.com");
        request.setPassword("secret123");
        request.setPhoneNumber("9876543210");

        userService.registerUser(request);

        ApiException ex = assertThrows(ApiException.class, () -> userService.registerUser(request));
        assertEquals(HttpStatus.CONFLICT, ex.getStatus());
    }

    @Test
    void loginUserRejectsInvalidPasswordWithUnauthorized() {
        UserRequest reg = new UserRequest();
        reg.setName("Aditya");
        reg.setEmail("aditya@example.com");
        reg.setPassword("correctpass");
        reg.setPhoneNumber("9876543210");
        userService.registerUser(reg);

        LoginRequest request = new LoginRequest();
        request.setEmail("aditya@example.com");
        request.setPassword("wrongpass");

        ApiException ex = assertThrows(ApiException.class, () -> userService.loginUser(request));
        assertEquals(HttpStatus.UNAUTHORIZED, ex.getStatus());
    }

    @Test
    void depositWithdrawAndInternalTransferFlow() {
        UserRequest senderReq = new UserRequest();
        senderReq.setName("Aditya");
        senderReq.setEmail("aditya@example.com");
        senderReq.setPassword("password123");
        senderReq.setPhoneNumber("9876543210");
        userService.registerUser(senderReq);

        UpdatePinRequest pinReq = new UpdatePinRequest();
        pinReq.setNewPin("1234");
        userService.updatePin("aditya@example.com", pinReq);

        UserRequest receiverReq = new UserRequest();
        receiverReq.setName("Rohan");
        receiverReq.setEmail("rohan@example.com");
        receiverReq.setPassword("password123");
        receiverReq.setPhoneNumber("9876543211");
        userService.registerUser(receiverReq);

        AccountResponse senderAcc = bankingService.getAccounts("aditya@example.com").get(0);
        AccountResponse receiverAcc = bankingService.getAccounts("rohan@example.com").get(0);

        DepositWithdrawRequest depositReq = new DepositWithdrawRequest();
        depositReq.setAccountId(senderAcc.getId());
        depositReq.setAmount(new BigDecimal("1000.00"));
        TransactionResponse depositRes = bankingService.deposit("aditya@example.com", depositReq);
        assertEquals(new BigDecimal("1000.00"), depositRes.getBalanceAfter());

        DepositWithdrawRequest withdrawReq = new DepositWithdrawRequest();
        withdrawReq.setAccountId(senderAcc.getId());
        withdrawReq.setAmount(new BigDecimal("200.00"));
        withdrawReq.setPin("1234");
        TransactionResponse withdrawRes = bankingService.withdraw("aditya@example.com", withdrawReq);
        assertEquals(new BigDecimal("800.00"), withdrawRes.getBalanceAfter());

        TransferRequest transferReq = new TransferRequest();
        transferReq.setFromAccountId(senderAcc.getId());
        transferReq.setRecipientName("Rohan");
        transferReq.setAccountNumber(receiverAcc.getAccountNumber());
        transferReq.setIfscCode("BNKE0001234");
        transferReq.setAmount(new BigDecimal("300.00"));
        transferReq.setPin("1234");

        TransactionResponse transferRes = bankingService.transfer("aditya@example.com", transferReq);
        assertEquals(new BigDecimal("500.00"), transferRes.getBalanceAfter());
        assertEquals(new BigDecimal("300.00"), bankingService.getAccounts("rohan@example.com").get(0).getBalance());

        DashboardResponse dashboard = bankingService.getDashboard("aditya@example.com");
        assertEquals(new BigDecimal("500.00"), dashboard.getTotalBalance());
        assertEquals(3, dashboard.getRecentTransactions().size());
    }

    @Test
    void transferRejectsInsufficientBalanceAndInvalidPin() {
        UserRequest senderReq = new UserRequest();
        senderReq.setName("Aditya");
        senderReq.setEmail("aditya@example.com");
        senderReq.setPassword("password123");
        senderReq.setPhoneNumber("9876543210");
        userService.registerUser(senderReq);

        UpdatePinRequest pinReq = new UpdatePinRequest();
        pinReq.setNewPin("1234");
        userService.updatePin("aditya@example.com", pinReq);

        AccountResponse senderAcc = bankingService.getAccounts("aditya@example.com").get(0);

        TransferRequest wrongPinReq = new TransferRequest();
        wrongPinReq.setFromAccountId(senderAcc.getId());
        wrongPinReq.setRecipientName("Rohan");
        wrongPinReq.setAccountNumber("308187654321");
        wrongPinReq.setIfscCode("BNKE0001234");
        wrongPinReq.setAmount(new BigDecimal("50.00"));
        wrongPinReq.setPin("9999");

        ApiException pinEx = assertThrows(ApiException.class,
                () -> bankingService.transfer("aditya@example.com", wrongPinReq));
        assertEquals("Invalid transaction PIN.", pinEx.getMessage());

        TransferRequest lowBalanceReq = new TransferRequest();
        lowBalanceReq.setFromAccountId(senderAcc.getId());
        lowBalanceReq.setRecipientName("Rohan");
        lowBalanceReq.setAccountNumber("308187654321");
        lowBalanceReq.setIfscCode("BNKE0001234");
        lowBalanceReq.setAmount(new BigDecimal("500.00"));
        lowBalanceReq.setPin("1234");

        ApiException balEx = assertThrows(ApiException.class,
                () -> bankingService.transfer("aditya@example.com", lowBalanceReq));
        assertEquals("Insufficient account balance.", balEx.getMessage());
    }

    @Test
    void updateProfileRefreshesTokenOnEmailChangeAndForgotPasswordWorks() {
        UserRequest reg = new UserRequest();
        reg.setName("Aditya");
        reg.setEmail("old@example.com");
        reg.setPassword("password123");
        reg.setPhoneNumber("9876543210");
        userService.registerUser(reg);

        UpdateProfileRequest update = new UpdateProfileRequest();
        update.setName("Aditya Updated");
        update.setEmail("new@example.com");
        update.setPhoneNumber("9876543210");

        UserResponse updated = userService.updateProfile("old@example.com", update);
        assertEquals("new@example.com", updated.getEmail());
        assertNotNull(updated.getToken());
        assertTrue(jwtService.isTokenValid(updated.getToken(), "new@example.com"));

        ForgotPasswordRequest forgot = new ForgotPasswordRequest();
        forgot.setEmail("new@example.com");
        forgot.setPhoneNumber("9876543210");
        forgot.setNewPassword("newpassword123");
        userService.forgotPassword(forgot);

        LoginRequest login = new LoginRequest();
        login.setEmail("new@example.com");
        login.setPassword("newpassword123");
        assertNotNull(userService.loginUser(login).getToken());
    }
}
