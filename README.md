# BankEase (Banking Management System)

A full-stack Banking Management System built with **Spring Boot** (`bankease_backend`) and **React + Vite + Tailwind CSS** (`BankEase_frontend`).

## Project Structure

```text
BankEase(BMS)/
├── bankease_backend/       # Spring Boot 4 (Java 21) REST API with JWT & Spring Data JPA
└── BankEase_frontend/      # React 19 + Vite + Tailwind CSS v4 frontend
```

## Features

- **Authentication & Security**
  - User registration with automatic Primary Savings Account creation
  - JWT-based stateless authentication (`Authorization: Bearer <token>`)
  - BCrypt password & 4-digit Transaction PIN hashing
  - Forgot password reset flow (verified via registered email and phone number)
  - Protected routes with session persistence (`Remember Me`)
- **Banking Operations**
  - **Dashboard:** Aggregated total balance, linked account count, quick actions, and recent transactions
  - **Accounts:** View Savings/Current accounts, reveal/hide full account numbers, and open new accounts
  - **Deposit:** Instant deposits into any active account
  - **Withdraw:** Balance-checked withdrawals secured by a 4-digit Transaction PIN
  - **Transfer:** Account-to-account transfers with IFSC validation, PIN verification, and automatic internal credit when transferring to another BankEase account
  - **Transactions:** Full transaction history with search and `All` / `Credit` / `Debit` filtering
- **Profile & Settings**
  - Profile overview page
  - Update personal details (name, email, phone number) with automatic JWT refresh on email change
  - Change account password
  - Set or update the 4-digit Transaction PIN

## Prerequisites

- **Java 21** (JDK 21)
- **Node.js** (v18+ recommended) and **npm**
- **MySQL** running on `localhost:3307` with database `bankease_db`

## Configuration

Backend database and JWT settings live in `bankease_backend/src/main/resources/application.properties`:

```properties
spring.datasource.url = jdbc:mysql://localhost:3307/bankease_db
spring.datasource.username=root
spring.datasource.password=
jwt.secret=your-super-secret-key-change-this-later
```

Create the MySQL database before starting the backend:

```sql
CREATE DATABASE IF NOT EXISTS bankease_db;
```

Optionally configure a custom API URL for the frontend in `BankEase_frontend/.env`:

```env
VITE_API_URL=http://localhost:8080/api
```

## Running the Application

### 1. Start the Backend

```bash
cd bankease_backend
./mvnw spring-boot:run
```

On Windows PowerShell:

```powershell
cd bankease_backend
.\mvnw.cmd spring-boot:run
```

The backend API runs on `http://localhost:8080`.

### 2. Start the Frontend

```bash
cd BankEase_frontend
npm install
npm run dev
```

The frontend runs on `http://localhost:5173`.

## API Endpoints

| Method | Endpoint | Auth | Description |
| ------ | -------- | ---- | ----------- |
| `GET` | `/api/test` | Public | Health check |
| `POST` | `/api/register` | Public | Register user & create primary account |
| `POST` | `/api/login` | Public | Authenticate user & return JWT |
| `POST` | `/api/forgot-password` | Public | Reset password via email & phone |
| `GET` | `/api/profile` | JWT | Get authenticated user profile |
| `PUT` | `/api/profile` | JWT | Update user profile details |
| `PUT` | `/api/settings/password` | JWT | Change account password |
| `PUT` | `/api/settings/pin` | JWT | Set or update 4-digit transaction PIN |
| `GET` | `/api/dashboard` | JWT | Get balance, accounts, recent transactions |
| `GET` | `/api/accounts` | JWT | List user bank accounts |
| `POST` | `/api/accounts` | JWT | Open a new Savings or Current account |
| `GET` | `/api/transactions` | JWT | List transactions (supports `type` & `search`) |
| `POST` | `/api/transactions/deposit` | JWT | Deposit funds into an account |
| `POST` | `/api/transactions/withdraw` | JWT | Withdraw funds (PIN required) |
| `POST` | `/api/transactions/transfer` | JWT | Transfer funds (PIN required) |

## Verification Commands

### Frontend Lint & Build

```bash
cd BankEase_frontend
npm run lint
npm run build
```

### Backend Tests

Unit and WebMVC security tests (no live database required):

```powershell
cd bankease_backend
.\mvnw.cmd test -Dtest="UserAndBankingServiceTests,SecurityAndControllerTests"
```

Full test suite (requires MySQL running on `localhost:3307` with `bankease_db`):

```powershell
cd bankease_backend
.\mvnw.cmd test
```
