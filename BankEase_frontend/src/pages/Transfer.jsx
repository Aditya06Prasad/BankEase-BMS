import { useEffect, useState } from "react";

import MainLayout from "../layouts/MainLayout";
import PinModal from "../components/PinModal";
import Button from "../components/Button";
import InputField from "../components/InputField";
import { useAuth } from "../context/AuthContext";
import api, { getApiErrorMessage } from "../services/api";
import { formatCurrency } from "../utils/format";

const Transfer = () => {
  const { user, updateUser } = useAuth();
  const [accounts, setAccounts] = useState([]);
  const [loadingAccounts, setLoadingAccounts] = useState(true);
  const [showPinModal, setShowPinModal] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [pinError, setPinError] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [formData, setFormData] = useState({
    fromAccountId: "",
    recipientName: "",
    accNum: "",
    ifscCode: "",
    amount: "",
  });

  useEffect(() => {
    const loadAccounts = async () => {
      try {
        const { data } = await api.get("/accounts");
        setAccounts(data);
        if (data.length > 0) {
          setFormData((prev) => ({
            ...prev,
            fromAccountId: String(data[0].id),
          }));
        }
      } catch (err) {
        setError(getApiErrorMessage(err, "Failed to load accounts."));
      } finally {
        setLoadingAccounts(false);
      }
    };
    loadAccounts();
  }, []);

  const selectedAccount = accounts.find(
    (acc) => String(acc.id) === formData.fromAccountId
  );

  const handleChange = (e) => {
    setSuccess("");
    setError("");
    setFormData({ ...formData, [e.target.id]: e.target.value });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setSuccess("");
    setPinError("");

    if (
      !formData.fromAccountId ||
      !formData.recipientName.trim() ||
      !formData.accNum.trim() ||
      !formData.ifscCode.trim() ||
      !formData.amount
    ) {
      setError("Please fill in all fields.");
      return;
    }

    if (!/^\d{6,20}$/.test(formData.accNum.trim())) {
      setError("Please enter a valid account number (6 to 20 digits).");
      return;
    }

    const ifscPattern = /^[A-Z]{4}0[A-Z0-9]{6}$/;
    if (!ifscPattern.test(formData.ifscCode.trim().toUpperCase())) {
      setError("Please enter a valid IFSC code (e.g., BNKE0001234).");
      return;
    }

    const numericAmount = Number(formData.amount);
    if (!Number.isFinite(numericAmount) || numericAmount < 1) {
      setError("Please enter a valid transfer amount of at least ₹1.00.");
      return;
    }

    if (
      selectedAccount &&
      selectedAccount.accountNumber === formData.accNum.trim()
    ) {
      setError("Cannot transfer money to the same account.");
      return;
    }

    if (selectedAccount && numericAmount > Number(selectedAccount.balance)) {
      setError("Insufficient account balance.");
      return;
    }

    setError("");
    setShowPinModal(true);
  };

  const handleTransferSuccess = async (pin) => {
    setSubmitting(true);
    setPinError("");
    try {
      if (!user?.hasPin) {
        const { data: updatedUser } = await api.put("/settings/pin", {
          newPin: pin,
        });
        updateUser(updatedUser);
      }

      const numericAmount = Number(formData.amount);
      const { data } = await api.post("/transactions/transfer", {
        fromAccountId: Number(formData.fromAccountId),
        recipientName: formData.recipientName.trim(),
        accountNumber: formData.accNum.trim(),
        ifscCode: formData.ifscCode.trim().toUpperCase(),
        amount: numericAmount,
        pin,
      });

      setAccounts((prev) =>
        prev.map((acc) =>
          acc.id === Number(formData.fromAccountId)
            ? { ...acc, balance: data.balanceAfter }
            : acc
        )
      );

      setShowPinModal(false);
      setSuccess(
        `₹${formatCurrency(numericAmount)} transferred successfully to ${formData.recipientName.trim()}.`
      );
      setError("");

      setFormData((prev) => ({
        ...prev,
        recipientName: "",
        accNum: "",
        ifscCode: "",
        amount: "",
      }));
    } catch (err) {
      setPinError(getApiErrorMessage(err, "Transfer failed."));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <MainLayout>
      <div className="p-6">
        <div className="max-w-2xl mx-auto bg-white border border-emerald-100 rounded-xl shadow-sm p-6">
          <h1 className="text-3xl font-bold mb-2 text-[#16382D]">
            Transfer Money
          </h1>

          <p className="text-[#16382D]/70 mb-6">
            Send money securely to another bank account.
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
                  htmlFor="fromAccountId"
                  className="block text-sm font-medium text-[#16382D] mb-2"
                >
                  From Account
                </label>
                <select
                  id="fromAccountId"
                  value={formData.fromAccountId}
                  onChange={handleChange}
                  className="w-full border border-emerald-200 bg-white text-[#16382D] rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-[#059669]"
                >
                  {accounts.map((acc) => (
                    <option key={acc.id} value={acc.id}>
                      {acc.type} ({acc.maskedAccountNumber}) — ₹
                      {formatCurrency(acc.balance)}
                    </option>
                  ))}
                </select>
              </div>

              <InputField
                label="Recipient Name"
                id="recipientName"
                placeholder="Enter recipient name"
                value={formData.recipientName}
                onChange={handleChange}
              />

              <InputField
                label="Account Number"
                id="accNum"
                type="text"
                placeholder="Enter Account Number"
                value={formData.accNum}
                onChange={handleChange}
              />

              <InputField
                label="IFSC Code"
                id="ifscCode"
                placeholder="Enter IFSC Code (e.g., BNKE0001234)"
                value={formData.ifscCode}
                onChange={handleChange}
              />

              <InputField
                label="Amount (₹)"
                id="amount"
                type="number"
                placeholder="Enter Amount"
                value={formData.amount}
                onChange={handleChange}
              />

              {success && (
                <p className="rounded-lg bg-[#D1FAE5] px-4 py-3 text-[#16382D] text-sm">
                  {success}
                </p>
              )}
              {error && (
                <p className="rounded-lg bg-red-50 px-4 py-3 text-red-600 text-sm">
                  {error}
                </p>
              )}

              <Button text="Transfer Money" type="submit" fullWidth />
            </form>
          )}
        </div>

        {showPinModal && (
          <PinModal
            hasPin={Boolean(user?.hasPin)}
            loading={submitting}
            externalError={pinError}
            onClose={() => {
              setShowPinModal(false);
              setPinError("");
            }}
            onConfirm={handleTransferSuccess}
          />
        )}
      </div>
    </MainLayout>
  );
};

export default Transfer;
