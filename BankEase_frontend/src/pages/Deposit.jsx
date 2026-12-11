import { useEffect, useState } from "react";
import MainLayout from "../layouts/MainLayout";
import InputField from "../components/InputField";
import Button from "../components/Button";
import api, { getApiErrorMessage } from "../services/api";
import { formatCurrency } from "../utils/format";

const Deposit = () => {
  const [accounts, setAccounts] = useState([]);
  const [accountId, setAccountId] = useState("");
  const [amount, setAmount] = useState("");
  const [description, setDescription] = useState("");
  const [loadingAccounts, setLoadingAccounts] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    const loadAccounts = async () => {
      try {
        const { data } = await api.get("/accounts");
        setAccounts(data);
        if (data.length > 0) {
          setAccountId(String(data[0].id));
        }
      } catch (err) {
        setError(getApiErrorMessage(err, "Failed to load accounts."));
      } finally {
        setLoadingAccounts(false);
      }
    };
    loadAccounts();
  }, []);

  const selectedAccount = accounts.find((acc) => String(acc.id) === accountId);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    const numericAmount = Number(amount);
    if (!accountId) {
      setError("Please select an account.");
      return;
    }
    if (!Number.isFinite(numericAmount) || numericAmount < 1) {
      setError("Please enter a valid amount of at least ₹1.00.");
      return;
    }

    setSubmitting(true);
    try {
      const { data } = await api.post("/transactions/deposit", {
        accountId: Number(accountId),
        amount: numericAmount,
        description: description.trim() || "Cash Deposit",
      });
      setAccounts((prev) =>
        prev.map((acc) =>
          acc.id === Number(accountId)
            ? { ...acc, balance: data.balanceAfter }
            : acc
        )
      );
      setSuccess(
        `₹${formatCurrency(numericAmount)} deposited successfully. New balance: ₹${formatCurrency(data.balanceAfter)}`
      );
      setAmount("");
      setDescription("");
    } catch (err) {
      setError(getApiErrorMessage(err, "Deposit failed."));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <MainLayout>
      <div className="p-6">
        <div className="max-w-2xl mx-auto bg-white border border-emerald-100 rounded-xl shadow-sm p-6">
          <h1 className="text-3xl font-bold mb-2 text-[#16382D]">
            Deposit Money
          </h1>
          <p className="text-[#16382D]/70 mb-6">
            Add funds instantly to your BankEase account.
          </p>

          {loadingAccounts ? (
            <p className="text-[#16382D]/60">Loading your accounts...</p>
          ) : accounts.length === 0 ? (
            <p className="text-red-600">
              No active accounts found. Please open an account first.
            </p>
          ) : (
            <form className="space-y-5" onSubmit={handleSubmit}>
              <div>
                <label
                  htmlFor="accountId"
                  className="block text-sm font-medium text-[#16382D] mb-2"
                >
                  Select Account
                </label>
                <select
                  id="accountId"
                  value={accountId}
                  onChange={(e) => {
                    setAccountId(e.target.value);
                    setError("");
                    setSuccess("");
                  }}
                  className="w-full border border-emerald-200 bg-white text-[#16382D] rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-[#059669]"
                >
                  {accounts.map((acc) => (
                    <option key={acc.id} value={acc.id}>
                      {acc.type} ({acc.maskedAccountNumber}) — ₹
                      {formatCurrency(acc.balance)}
                    </option>
                  ))}
                </select>
                {selectedAccount && (
                  <p className="mt-2 text-sm text-[#16382D]/60">
                    Current Balance: ₹{formatCurrency(selectedAccount.balance)}
                  </p>
                )}
              </div>

              <InputField
                label="Amount (₹)"
                id="amount"
                type="number"
                placeholder="Enter amount to deposit"
                value={amount}
                onChange={(e) => {
                  setAmount(e.target.value);
                  setError("");
                  setSuccess("");
                }}
              />

              <InputField
                label="Description (Optional)"
                id="description"
                placeholder="e.g., Savings deposit, Salary"
                value={description}
                onChange={(e) => {
                  setDescription(e.target.value);
                  setError("");
                  setSuccess("");
                }}
              />

              {success && (
                <p className="rounded-lg bg-[#D1FAE5] px-4 py-3 text-sm text-[#16382D]">
                  {success}
                </p>
              )}
              {error && (
                <p className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-600">
                  {error}
                </p>
              )}

              <Button
                text={submitting ? "Depositing..." : "Deposit Money"}
                type="submit"
                fullWidth
                disabled={submitting}
              />
            </form>
          )}
        </div>
      </div>
    </MainLayout>
  );
};

export default Deposit;
