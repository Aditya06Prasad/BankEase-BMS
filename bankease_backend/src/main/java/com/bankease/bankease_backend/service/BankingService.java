package com.bankease.bankease_backend.service;

import com.bankease.bankease_backend.dto.*;
import com.bankease.bankease_backend.entity.BankAccount;
import com.bankease.bankease_backend.entity.Transaction;
import com.bankease.bankease_backend.entity.User;
import com.bankease.bankease_backend.exception.ApiException;
import com.bankease.bankease_backend.repository.BankAccountRepo;
import com.bankease.bankease_backend.repository.TransactionRepo;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;

@Service
public class BankingService {

    private final UserService userService;
    private final BankAccountRepo bankAccountRepo;
    private final TransactionRepo transactionRepo;

    public BankingService(
            UserService userService,
            BankAccountRepo bankAccountRepo,
            TransactionRepo transactionRepo
    ) {
        this.userService = userService;
        this.bankAccountRepo = bankAccountRepo;
        this.transactionRepo = transactionRepo;
    }

    public List<AccountResponse> getAccounts(String email) {
        User user = userService.getUserByEmail(email);
        return bankAccountRepo.findByUserIdOrderByPrimaryAccountDescIdAsc(user.getId())
                .stream()
                .map(this::toAccountResponse)
                .toList();
    }

    @Transactional
    public AccountResponse createAccount(String email, CreateAccountRequest request) {
        User user = userService.getUserByEmail(email);
        String requestedType = request.getAccountType().trim();

        String normalizedType;
        if (requestedType.equalsIgnoreCase("Savings") || requestedType.equalsIgnoreCase("Savings Account")) {
            normalizedType = "Savings Account";
        } else if (requestedType.equalsIgnoreCase("Current") || requestedType.equalsIgnoreCase("Current Account")) {
            normalizedType = "Current Account";
        } else {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Account type must be Savings Account or Current Account.");
        }

        List<BankAccount> existing = bankAccountRepo.findByUserIdOrderByPrimaryAccountDescIdAsc(user.getId());

        BankAccount account = new BankAccount();
        account.setUser(user);
        account.setAccountType(normalizedType);
        account.setAccountNumber(userService.generateUniqueAccountNumber());
        account.setBalance(BigDecimal.ZERO);
        account.setPrimaryAccount(existing.isEmpty());

        return toAccountResponse(bankAccountRepo.save(account));
    }

    public DashboardResponse getDashboard(String email) {
        User user = userService.getUserByEmail(email);
        List<AccountResponse> accounts = bankAccountRepo.findByUserIdOrderByPrimaryAccountDescIdAsc(user.getId())
                .stream()
                .map(this::toAccountResponse)
                .toList();

        BigDecimal totalBalance = accounts.stream()
                .map(AccountResponse::getBalance)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        List<TransactionResponse> recentTransactions = transactionRepo
                .findTop5ByAccountUserIdOrderByCreatedAtDescIdDesc(user.getId())
                .stream()
                .map(this::toTransactionResponse)
                .toList();

        return new DashboardResponse(
                userService.toUserResponse(user, null),
                totalBalance,
                accounts,
                recentTransactions
        );
    }

    @Transactional
    public TransactionResponse deposit(String email, DepositWithdrawRequest request) {
        User user = userService.getUserByEmail(email);
        BankAccount account = getOwnedActiveAccount(request.getAccountId(), user.getId());

        BigDecimal newBalance = account.getBalance().add(request.getAmount());
        account.setBalance(newBalance);
        bankAccountRepo.save(account);

        String title = (request.getDescription() != null && !request.getDescription().isBlank())
                ? request.getDescription().trim()
                : "Cash Deposit";

        Transaction tx = recordTransaction(
                account,
                title,
                "Credit",
                "Deposit",
                request.getAmount(),
                newBalance,
                null,
                null,
                null
        );
        return toTransactionResponse(tx);
    }

    @Transactional
    public TransactionResponse withdraw(String email, DepositWithdrawRequest request) {
        User user = userService.getUserByEmail(email);
        if (request.getPin() == null || !request.getPin().matches("\\d{4}")) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Transaction PIN must be 4 digits.");
        }
        userService.verifyTransactionPin(user, request.getPin());

        BankAccount account = getOwnedActiveAccount(request.getAccountId(), user.getId());
        if (account.getBalance().compareTo(request.getAmount()) < 0) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Insufficient account balance.");
        }

        BigDecimal newBalance = account.getBalance().subtract(request.getAmount());
        account.setBalance(newBalance);
        bankAccountRepo.save(account);

        String title = (request.getDescription() != null && !request.getDescription().isBlank())
                ? request.getDescription().trim()
                : "Cash Withdrawal";

        Transaction tx = recordTransaction(
                account,
                title,
                "Debit",
                "Withdrawal",
                request.getAmount(),
                newBalance,
                null,
                null,
                null
        );
        return toTransactionResponse(tx);
    }

    @Transactional
    public TransactionResponse transfer(String email, TransferRequest request) {
        User user = userService.getUserByEmail(email);
        userService.verifyTransactionPin(user, request.getPin());

        BankAccount sourceAccount = getOwnedActiveAccount(request.getFromAccountId(), user.getId());
        String targetAccountNum = request.getAccountNumber().trim();
        String targetIfsc = request.getIfscCode().trim().toUpperCase();
        String recipientName = request.getRecipientName().trim();

        if (sourceAccount.getAccountNumber().equals(targetAccountNum)) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Cannot transfer money to the same account.");
        }

        if (sourceAccount.getBalance().compareTo(request.getAmount()) < 0) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Insufficient account balance.");
        }

        BigDecimal newSourceBalance = sourceAccount.getBalance().subtract(request.getAmount());
        sourceAccount.setBalance(newSourceBalance);
        bankAccountRepo.save(sourceAccount);

        Transaction debitTx = recordTransaction(
                sourceAccount,
                "Transfer to " + recipientName,
                "Debit",
                "Transfer",
                request.getAmount(),
                newSourceBalance,
                recipientName,
                targetAccountNum,
                targetIfsc
        );

        bankAccountRepo.findByAccountNumber(targetAccountNum).ifPresent(recipientAccount -> {
            if ("Active".equalsIgnoreCase(recipientAccount.getStatus())
                    && recipientAccount.getIfscCode().equalsIgnoreCase(targetIfsc)) {
                BigDecimal newTargetBalance = recipientAccount.getBalance().add(request.getAmount());
                recipientAccount.setBalance(newTargetBalance);
                bankAccountRepo.save(recipientAccount);

                recordTransaction(
                        recipientAccount,
                        "Transfer from " + user.getName(),
                        "Credit",
                        "Transfer",
                        request.getAmount(),
                        newTargetBalance,
                        user.getName(),
                        sourceAccount.getAccountNumber(),
                        sourceAccount.getIfscCode()
                );
            }
        });

        return toTransactionResponse(debitTx);
    }

    public List<TransactionResponse> getTransactions(String email, String type, String search) {
        User user = userService.getUserByEmail(email);
        String normalizedType = type == null ? "All" : type.trim();
        String normalizedSearch = search == null ? "" : search.trim().toLowerCase();

        return transactionRepo.findByAccountUserIdOrderByCreatedAtDescIdDesc(user.getId())
                .stream()
                .filter(tx -> "All".equalsIgnoreCase(normalizedType) || tx.getType().equalsIgnoreCase(normalizedType))
                .filter(tx -> normalizedSearch.isEmpty() || tx.getTitle().toLowerCase().contains(normalizedSearch))
                .map(this::toTransactionResponse)
                .toList();
    }

    private BankAccount getOwnedActiveAccount(Long accountId, Long userId) {
        BankAccount account = bankAccountRepo.findByIdAndUserId(accountId, userId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Bank account not found."));
        if (!"Active".equalsIgnoreCase(account.getStatus())) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "This bank account is not active.");
        }
        return account;
    }

    private Transaction recordTransaction(
            BankAccount account,
            String title,
            String type,
            String category,
            BigDecimal amount,
            BigDecimal balanceAfter,
            String counterpartyName,
            String counterpartyAccount,
            String counterpartyIfsc
    ) {
        Transaction tx = new Transaction();
        tx.setAccount(account);
        tx.setTitle(title);
        tx.setType(type);
        tx.setCategory(category);
        tx.setAmount(amount);
        tx.setBalanceAfter(balanceAfter);
        tx.setStatus("Completed");
        tx.setCounterpartyName(counterpartyName);
        tx.setCounterpartyAccount(counterpartyAccount);
        tx.setCounterpartyIfsc(counterpartyIfsc);
        return transactionRepo.save(tx);
    }

    private AccountResponse toAccountResponse(BankAccount account) {
        String accNum = account.getAccountNumber();
        String masked = accNum.length() >= 4
                ? "XXXX XXXX " + accNum.substring(accNum.length() - 4)
                : accNum;
        return new AccountResponse(
                account.getId(),
                account.getBankName(),
                account.getUser().getName(),
                account.getAccountType(),
                accNum,
                masked,
                account.getIfscCode(),
                account.getBranchName(),
                account.getBalance(),
                account.getStatus(),
                account.isPrimaryAccount(),
                account.getCreatedAt()
        );
    }

    private TransactionResponse toTransactionResponse(Transaction tx) {
        return new TransactionResponse(
                tx.getId(),
                tx.getAccount().getId(),
                tx.getAccount().getAccountNumber(),
                tx.getTitle(),
                tx.getType(),
                tx.getCategory(),
                tx.getAmount(),
                tx.getBalanceAfter(),
                tx.getStatus(),
                tx.getCounterpartyName(),
                tx.getCounterpartyAccount(),
                tx.getCounterpartyIfsc(),
                tx.getCreatedAt()
        );
    }
}
