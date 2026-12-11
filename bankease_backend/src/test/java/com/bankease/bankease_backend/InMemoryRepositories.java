package com.bankease.bankease_backend;

import com.bankease.bankease_backend.entity.BankAccount;
import com.bankease.bankease_backend.entity.Transaction;
import com.bankease.bankease_backend.entity.User;
import com.bankease.bankease_backend.repository.BankAccountRepo;
import com.bankease.bankease_backend.repository.TransactionRepo;
import com.bankease.bankease_backend.repository.UserRepo;

import java.lang.reflect.Method;
import java.lang.reflect.Proxy;
import java.time.LocalDateTime;
import java.util.*;
import java.util.concurrent.atomic.AtomicLong;

final class InMemoryRepositories {

    final Map<Long, User> users = new LinkedHashMap<>();
    final Map<Long, BankAccount> accounts = new LinkedHashMap<>();
    final Map<Long, Transaction> transactions = new LinkedHashMap<>();

    private final AtomicLong userSeq = new AtomicLong(1);
    private final AtomicLong accountSeq = new AtomicLong(1);
    private final AtomicLong txSeq = new AtomicLong(1);

    private static Object handleObjectMethod(Object proxy, Method method, Object[] args) {
        return switch (method.getName()) {
            case "hashCode" -> System.identityHashCode(proxy);
            case "equals" -> proxy == args[0];
            case "toString" -> proxy.getClass().getName() + "@" + Integer.toHexString(System.identityHashCode(proxy));
            default -> throw new UnsupportedOperationException("Unexpected method: " + method.getName());
        };
    }

    UserRepo userRepo() {
        return (UserRepo) Proxy.newProxyInstance(
                UserRepo.class.getClassLoader(),
                new Class<?>[]{UserRepo.class},
                (proxy, method, args) -> switch (method.getName()) {
                    case "save" -> {
                        User user = (User) args[0];
                        if (user.getId() == null) {
                            user.setId(userSeq.getAndIncrement());
                        }
                        if (user.getCreatedAt() == null) {
                            user.setCreatedAt(LocalDateTime.now());
                        }
                        users.put(user.getId(), user);
                        yield user;
                    }
                    case "findByEmail" -> {
                        String email = (String) args[0];
                        yield users.values().stream()
                                .filter(u -> u.getEmail().equalsIgnoreCase(email))
                                .findFirst();
                    }
                    case "existsByEmail" -> {
                        String email = (String) args[0];
                        yield users.values().stream()
                                .anyMatch(u -> u.getEmail().equalsIgnoreCase(email));
                    }
                    case "findById" -> Optional.ofNullable(users.get((Long) args[0]));
                    case "findAll" -> new ArrayList<>(users.values());
                    default -> handleObjectMethod(proxy, method, args);
                }
        );
    }

    BankAccountRepo bankAccountRepo() {
        return (BankAccountRepo) Proxy.newProxyInstance(
                BankAccountRepo.class.getClassLoader(),
                new Class<?>[]{BankAccountRepo.class},
                (proxy, method, args) -> switch (method.getName()) {
                    case "save" -> {
                        BankAccount acc = (BankAccount) args[0];
                        if (acc.getId() == null) {
                            acc.setId(accountSeq.getAndIncrement());
                        }
                        if (acc.getCreatedAt() == null) {
                            acc.setCreatedAt(LocalDateTime.now());
                        }
                        accounts.put(acc.getId(), acc);
                        yield acc;
                    }
                    case "findByUserIdOrderByPrimaryAccountDescIdAsc" -> {
                        Long userId = (Long) args[0];
                        yield accounts.values().stream()
                                .filter(a -> a.getUser().getId().equals(userId))
                                .sorted(Comparator.comparing(BankAccount::isPrimaryAccount).reversed()
                                        .thenComparing(BankAccount::getId))
                                .toList();
                    }
                    case "findByIdAndUserId" -> {
                        Long id = (Long) args[0];
                        Long userId = (Long) args[1];
                        yield Optional.ofNullable(accounts.get(id))
                                .filter(a -> a.getUser().getId().equals(userId));
                    }
                    case "findByAccountNumber" -> {
                        String num = (String) args[0];
                        yield accounts.values().stream()
                                .filter(a -> a.getAccountNumber().equals(num))
                                .findFirst();
                    }
                    case "existsByAccountNumber" -> {
                        String num = (String) args[0];
                        yield accounts.values().stream()
                                .anyMatch(a -> a.getAccountNumber().equals(num));
                    }
                    default -> handleObjectMethod(proxy, method, args);
                }
        );
    }

    TransactionRepo transactionRepo() {
        return (TransactionRepo) Proxy.newProxyInstance(
                TransactionRepo.class.getClassLoader(),
                new Class<?>[]{TransactionRepo.class},
                (proxy, method, args) -> switch (method.getName()) {
                    case "save" -> {
                        Transaction tx = (Transaction) args[0];
                        if (tx.getId() == null) {
                            tx.setId(txSeq.getAndIncrement());
                        }
                        if (tx.getCreatedAt() == null) {
                            tx.setCreatedAt(LocalDateTime.now());
                        }
                        transactions.put(tx.getId(), tx);
                        yield tx;
                    }
                    case "findByAccountUserIdOrderByCreatedAtDescIdDesc" -> {
                        Long userId = (Long) args[0];
                        yield transactions.values().stream()
                                .filter(t -> t.getAccount().getUser().getId().equals(userId))
                                .sorted(Comparator.comparing(Transaction::getCreatedAt).reversed()
                                        .thenComparing(Comparator.comparing(Transaction::getId).reversed()))
                                .toList();
                    }
                    case "findTop5ByAccountUserIdOrderByCreatedAtDescIdDesc" -> {
                        Long userId = (Long) args[0];
                        yield transactions.values().stream()
                                .filter(t -> t.getAccount().getUser().getId().equals(userId))
                                .sorted(Comparator.comparing(Transaction::getCreatedAt).reversed()
                                        .thenComparing(Comparator.comparing(Transaction::getId).reversed()))
                                .limit(5)
                                .toList();
                    }
                    default -> handleObjectMethod(proxy, method, args);
                }
        );
    }

    void clear() {
        users.clear();
        accounts.clear();
        transactions.clear();
        userSeq.set(1);
        accountSeq.set(1);
        txSeq.set(1);
    }
}
