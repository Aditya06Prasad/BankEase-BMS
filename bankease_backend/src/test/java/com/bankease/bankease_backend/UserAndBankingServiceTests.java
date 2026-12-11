package com.bankease.bankease_backend;

import com.bankease.bankease_backend.dto.*;
import com.bankease.bankease_backend.entity.BankAccount;
import com.bankease.bankease_backend.entity.Transaction;
import com.bankease.bankease_backend.entity.User;
import com.bankease.bankease_backend.exception.ApiException;
import com.bankease.bankease_backend.repository.BankAccountRepo;
import com.bankease.bankease_backend.repository.TransactionRepo;
import com.bankease.bankease_backend.repository.UserRepo;
import com.bankease.bankease_backend.service.BankingService;
import com.bankease.bankease_backend.service.JwtService;
import com.bankease.bankease_backend.service.UserService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.test.util.ReflectionTestUtils;

import java.math.BigDecimal;
import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class UserAndBankingServiceTests {

    @Mock
    private UserRepo userRepo;

    @Mock
    private BankAccountRepo bankAccountRepo;

    @Mock
    private TransactionRepo transactionRepo;

    private PasswordEncoder passwordEncoder;
    private JwtService jwtService;
    private UserService userService;
    private BankingService bankingService;

    @BeforeEach
    void setUp() {
        passwordEncoder = new BCryptPasswordEncoder();
        jwtService = new JwtService();
        ReflectionTestUtils.setField(jwtService, "secretKey", "your-super-secret-key-change-this-later");

        userService = new UserService(userRepo, bankAccountRepo, passwordEncoder, jwtService);
        bankingService = new BankingService(userService, bankAccountRepo, transactionRepo);
    }

    @Test
    void registerUserCreatesPrimaryAccountAndReturnsToken() {
        UserRequest request = new UserRequest();
        request.setName("Aditya Prasad");
        request.setEmail("Aditya@Example.com");
        request.setPassword("secret123");
        request.setPhoneNumber("9876543210");

        when(userRepo.existsByEmail("aditya@example.com")).thenReturn(false);
        when(bankAccountRepo.existsByAccountNumber(anyString())).thenReturn(false);
        when(userRepo.save(any(User.class))).thenAnswer(inv -> {
            User u = inv.getArgument(0);
            u.setId(1L);
            return u;
        });
        when(bankAccountRepo.save(any(BankAccount.class))).thenAnswer(inv -> inv.getArgument(0));

        LoginResponse response = userService.registerUser(request);

        assertEquals(1L, response.getId());
        assertEquals("aditya@example.com", response.getEmail());
        assertFalse(response.isHasPin());
        assertNotNull(response.getToken());
        assertTrue(jwtService.isTokenValid(response.getToken(), "aditya@example.com"));
        verify(bankAccountRepo, times(1)).save(any(BankAccount.class));
    }

    @Test
    void registerUserRejectsDuplicateEmail() {
        UserRequest request = new UserRequest();
        request.setName("Aditya");
        request.setEmail("aditya@example.com");
        request.setPassword("secret123");
        request.setPhoneNumber("9876543210");

        when(userRepo.existsByEmail("aditya@example.com")).thenReturn(true);

        ApiException ex = assertThrows(ApiException.class, () -> userService.registerUser(request));
        assertEquals(HttpStatus.CONFLICT, ex.getStatus());
    }

    @Test
    void loginUserRejectsInvalidPasswordWithUnauthorized() {
        User user = new User();
        user.setId(1L);
        user.setEmail("aditya@example.com");
        user.setPassword(passwordEncoder.encode("correctpass"));

        when(userRepo.findByEmail("aditya@example.com")).thenReturn(Optional.of(user));

        LoginRequest request = new LoginRequest();
        request.setEmail("aditya@example.com");
        request.setPassword("wrongpass");

        ApiException ex = assertThrows(ApiException.class, () -> userService.loginUser(request));
        assertEquals(HttpStatus.UNAUTHORIZED, ex.getStatus());
    }

    @Test
    void depositWithdrawAndTransferFlow() {
        User sender = new User();
        sender.setId(1L);
        sender.setName("Aditya");
        sender.setEmail("aditya@example.com");
        sender.setTransactionPin(passwordEncoder.encode("1234"));

        BankAccount senderAccount = new BankAccount();
        senderAccount.setId(10L);
        senderAccount.setUser(sender);
        senderAccount.setAccountType("Savings Account");
        senderAccount.setAccountNumber("308112345678");
        senderAccount.setIfscCode("BNKE0001234");
        senderAccount.setBalance(new BigDecimal("1000.00"));
        senderAccount.setPrimaryAccount(true);

        User receiver = new User();
        receiver.setId(2L);
        receiver.setName("Rohan");

        BankAccount receiverAccount = new BankAccount();
        receiverAccount.setId(20L);
        receiverAccount.setUser(receiver);
        receiverAccount.setAccountType("Savings Account");
        receiverAccount.setAccountNumber("308187654321");
        receiverAccount.setIfscCode("BNKE0001234");
        receiverAccount.setBalance(new BigDecimal("200.00"));

        when(userRepo.findByEmail("aditya@example.com")).thenReturn(Optional.of(sender));
        when(bankAccountRepo.findByIdAndUserId(10L, 1L)).thenReturn(Optional.of(senderAccount));
        when(bankAccountRepo.findByAccountNumber("308187654321")).thenReturn(Optional.of(receiverAccount));
        when(bankAccountRepo.save(any(BankAccount.class))).thenAnswer(inv -> inv.getArgument(0));
        when(transactionRepo.save(any(Transaction.class))).thenAnswer(inv -> {
            Transaction tx = inv.getArgument(0);
            tx.setId(99L);
            return tx;
        });

        // Deposit 500 -> balance 1500
        DepositWithdrawRequest depositReq = new DepositWithdrawRequest();
        depositReq.setAccountId(10L);
        depositReq.setAmount(new BigDecimal("500.00"));
        TransactionResponse depositRes = bankingService.deposit("aditya@example.com", depositReq);
        assertEquals(new BigDecimal("1500.00"), depositRes.getBalanceAfter());

        // Withdraw 200 with PIN -> balance 1300
        DepositWithdrawRequest withdrawReq = new DepositWithdrawRequest();
        withdrawReq.setAccountId(10L);
        withdrawReq.setAmount(new BigDecimal("200.00"));
        withdrawReq.setPin("1234");
        TransactionResponse withdrawRes = bankingService.withdraw("aditya@example.com", withdrawReq);
        assertEquals(new BigDecimal("1300.00"), withdrawRes.getBalanceAfter());

        // Transfer 300 to internal account -> sender 1000, receiver 500
        TransferRequest transferReq = new TransferRequest();
        transferReq.setFromAccountId(10L);
        transferReq.setRecipientName("Rohan");
        transferReq.setAccountNumber("308187654321");
        transferReq.setIfscCode("BNKE0001234");
        transferReq.setAmount(new BigDecimal("300.00"));
        transferReq.setPin("1234");

        TransactionResponse transferRes = bankingService.transfer("aditya@example.com", transferReq);
        assertEquals(new BigDecimal("1000.00"), transferRes.getBalanceAfter());
        assertEquals(new BigDecimal("500.00"), receiverAccount.getBalance());
    }

    @Test
    void transferRejectsInsufficientBalanceAndInvalidPin() {
        User sender = new User();
        sender.setId(1L);
        sender.setEmail("aditya@example.com");
        sender.setTransactionPin(passwordEncoder.encode("1234"));

        BankAccount senderAccount = new BankAccount();
        senderAccount.setId(10L);
        senderAccount.setUser(sender);
        senderAccount.setAccountType("Savings Account");
        senderAccount.setAccountNumber("308112345678");
        senderAccount.setBalance(new BigDecimal("100.00"));

        when(userRepo.findByEmail("aditya@example.com")).thenReturn(Optional.of(sender));
        when(bankAccountRepo.findByIdAndUserId(10L, 1L)).thenReturn(Optional.of(senderAccount));

        TransferRequest wrongPinReq = new TransferRequest();
        wrongPinReq.setFromAccountId(10L);
        wrongPinReq.setRecipientName("Rohan");
        wrongPinReq.setAccountNumber("308187654321");
        wrongPinReq.setIfscCode("BNKE0001234");
        wrongPinReq.setAmount(new BigDecimal("50.00"));
        wrongPinReq.setPin("9999");

        ApiException pinEx = assertThrows(ApiException.class,
                () -> bankingService.transfer("aditya@example.com", wrongPinReq));
        assertEquals("Invalid transaction PIN.", pinEx.getMessage());

        TransferRequest lowBalanceReq = new TransferRequest();
        lowBalanceReq.setFromAccountId(10L);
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
    void dashboardAggregatesAccountsAndTransactions() {
        User user = new User();
        user.setId(1L);
        user.setName("Aditya");
        user.setEmail("aditya@example.com");
        user.setPhoneNumber("9876543210");

        BankAccount a1 = new BankAccount();
        a1.setId(1L);
        a1.setUser(user);
        a1.setAccountType("Savings Account");
        a1.setAccountNumber("308100001111");
        a1.setBalance(new BigDecimal("5000.00"));
        a1.setPrimaryAccount(true);

        BankAccount a2 = new BankAccount();
        a2.setId(2L);
        a2.setUser(user);
        a2.setAccountType("Current Account");
        a2.setAccountNumber("308100002222");
        a2.setBalance(new BigDecimal("2500.50"));

        when(userRepo.findByEmail("aditya@example.com")).thenReturn(Optional.of(user));
        when(bankAccountRepo.findByUserIdOrderByPrimaryAccountDescIdAsc(1L)).thenReturn(List.of(a1, a2));
        when(transactionRepo.findTop5ByAccountUserIdOrderByCreatedAtDescIdDesc(1L)).thenReturn(List.of());

        DashboardResponse dashboard = bankingService.getDashboard("aditya@example.com");
        assertEquals(new BigDecimal("7500.50"), dashboard.getTotalBalance());
        assertEquals(2, dashboard.getAccounts().size());
    }
}
