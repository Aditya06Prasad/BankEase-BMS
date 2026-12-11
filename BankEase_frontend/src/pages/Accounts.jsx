import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import MainLayout from "../layouts/MainLayout";
import Button from "../components/Button";
import api, { getApiErrorMessage } from "../services/api";
import { formatCurrency } from "../utils/format";

const Accounts = () => {
  const [accounts, setAccounts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [accountType, setAccountType] = useState("Savings Account");
  const [creating, setCreating] = useState(false);
  const [revealedIds, setRevealedIds] = useState({});

  useEffect(() => {
    let active = true;
    const loadAccounts = async () => {
      try {
        const { data } = await api.get("/accounts");
        if (active) {
          setAccounts(data);
          setError("");
        }
      } catch (err) {
        if (active) {
          setError(getApiErrorMessage(err, "Failed to load accounts."));
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };
    loadAccounts();
    return () => {
      active = false;
    };
  }, []);

  const handleCreateAccount = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    setCreating(true);
    try {
      const { data } = await api.post("/accounts", { accountType });
      setAccounts((prev) => [...prev, data]);
      setSuccess(
        `${data.type} (${data.maskedAccountNumber}) opened successfully.`
      );
    } catch (err) {
      setError(getApiErrorMessage(err, "Failed to create account."));
    } finally {
      setCreating(false);
    }
  };

  const toggleReveal = (id) => {
    setRevealedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <MainLayout>
      <div className="p-8">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <h1 className="text-3xl font-bold text-[#16382D]">My Accounts</h1>
            <p className="mt-2 text-[#16382D]/70">
              View and manage your bank accounts.
            </p>
          </div>

          <form
            onSubmit={handleCreateAccount}
            className="flex flex-wrap items-center gap-3 bg-white border border-emerald-100 p-3 rounded-xl shadow-sm"
          >
            <select
              value={accountType}
              onChange={(e) => setAccountType(e.target.value)}
              className="rounded-lg border border-emerald-200 bg-white text-[#16382D] px-3 py-2 text-sm focus:border-[#059669] focus:outline-none"
            >
              <option value="Savings Account">Savings Account</option>
              <option value="Current Account">Current Account</option>
            </select>
            <Button
              type="submit"
              text={creating ? "Opening..." : "Open Account"}
              disabled={creating}
            />
          </form>
        </div>

        {error && (
          <p className="mt-6 rounded-lg bg-red-50 px-4 py-3 text-sm text-red-600">
            {error}
          </p>
        )}

        {success && (
          <p className="mt-6 rounded-lg bg-[#D1FAE5] px-4 py-3 text-sm text-[#16382D]">
            {success}
          </p>
        )}

        {loading ? (
          <p className="mt-8 text-[#16382D]/60">Loading your accounts...</p>
        ) : accounts.length === 0 ? (
          <p className="mt-8 text-[#16382D]/60">
            No bank accounts found. Open one above to get started.
          </p>
        ) : (
          <div className="mt-8 grid gap-6 md:grid-cols-2">
            {accounts.map((account) => {
              const isRevealed = Boolean(revealedIds[account.id]);
              return (
                <div
                  key={account.id}
                  className="rounded-xl bg-white border border-emerald-100 p-6 shadow-sm"
                >
                  <div className="flex items-start justify-between">
                    <div>
                      <p className="text-sm font-medium text-[#059669]">
                        {account.bankName}
                      </p>

                      <h2 className="mt-1 text-xl font-semibold text-[#16382D]">
                        {account.type}
                      </h2>
                    </div>

                    <div className="flex gap-2">
                      {account.primary && (
                        <span className="rounded-full bg-[#D1FAE5] px-3 py-1 text-sm font-medium text-[#16382D]">
                          Primary
                        </span>
                      )}

                      <span className="rounded-full bg-[#D1FAE5] px-3 py-1 text-sm font-medium text-[#059669]">
                        {account.status}
                      </span>
                    </div>
                  </div>

                  <div className="mt-8">
                    <p className="text-sm text-[#16382D]/60">
                      Available Balance
                    </p>

                    <p className="mt-1 text-2xl font-bold text-[#16382D]">
                      ₹{formatCurrency(account.balance)}
                    </p>
                  </div>

                  <div className="mt-6 grid gap-4 border-t border-emerald-100 pt-4 sm:grid-cols-2">
                    <div>
                      <p className="text-sm text-[#16382D]/60">
                        Account Holder
                      </p>

                      <p className="mt-1 font-medium text-[#16382D]">
                        {account.accountHolder}
                      </p>
                    </div>

                    <div>
                      <p className="text-sm text-[#16382D]/60">
                        Account Number
                      </p>

                      <div className="mt-1 flex items-center gap-2">
                        <p className="font-medium tracking-wider text-[#16382D]">
                          {isRevealed
                            ? account.accountNumber
                            : account.maskedAccountNumber}
                        </p>
                        <button
                          type="button"
                          onClick={() => toggleReveal(account.id)}
                          className="text-xs text-[#059669] hover:underline cursor-pointer"
                        >
                          {isRevealed ? "Hide" : "Show"}
                        </button>
                      </div>
                    </div>

                    <div>
                      <p className="text-sm text-[#16382D]/60">IFSC Code</p>

                      <p className="mt-1 font-medium text-[#16382D]">
                        {account.ifscCode}
                      </p>
                    </div>

                    <div>
                      <p className="text-sm text-[#16382D]/60">Branch</p>

                      <p className="mt-1 font-medium text-[#16382D]">
                        {account.branchName}
                      </p>
                    </div>
                  </div>

                  <div className="mt-6 flex flex-col gap-3 border-t border-emerald-100 pt-4 sm:flex-row">
                    <Link
                      to="/deposit"
                      className="rounded-lg bg-[#059669] px-4 py-2 text-center font-medium text-white transition hover:bg-[#047857]"
                    >
                      Deposit
                    </Link>

                    <Link
                      to="/transfer"
                      className="rounded-lg bg-[#064E3B] px-4 py-2 text-center font-medium text-white transition hover:bg-[#053b2d]"
                    >
                      Transfer Money
                    </Link>

                    <Link
                      to="/transactions"
                      className="rounded-lg border border-[#059669] px-4 py-2 text-center font-medium text-[#059669] transition hover:bg-[#D1FAE5]/50"
                    >
                      View Transactions
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </MainLayout>
  );
};

export default Accounts;
