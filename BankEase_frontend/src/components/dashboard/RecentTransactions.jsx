import { Link } from "react-router-dom";
import { formatCurrency, formatTransactionDate } from "../../utils/format";

const RecentTransactions = ({ transactions = [], loading = false }) => {
  return (
    <div className="bg-white rounded-xl shadow-sm border border-emerald-100 p-6">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-xl font-semibold text-[#16382D]">
          Recent Transactions
        </h2>
        <Link
          to="/transactions"
          className="text-sm font-medium text-[#059669] hover:text-[#047857]"
        >
          View All
        </Link>
      </div>

      {loading ? (
        <p className="text-[#16382D]/60 py-4">Loading recent transactions...</p>
      ) : transactions.length === 0 ? (
        <p className="text-[#16382D]/60 py-4">
          No transactions yet. Try depositing money into your account.
        </p>
      ) : (
        transactions.map((item) => {
          const isCredit = item.type === "Credit";
          return (
            <div
              key={item.id}
              className="flex justify-between items-center py-3 border-b border-emerald-100 last:border-none"
            >
              <div>
                <h3 className="font-medium text-[#16382D]">{item.title}</h3>
                <p className="text-sm text-[#16382D]/60">
                  {formatTransactionDate(item.createdAt)}
                </p>
              </div>

              <span
                className={`font-semibold ${
                  isCredit ? "text-[#059669]" : "text-red-500"
                }`}
              >
                {isCredit ? "+" : "-"} ₹{formatCurrency(item.amount)}
              </span>
            </div>
          );
        })
      )}
    </div>
  );
};

export default RecentTransactions;
