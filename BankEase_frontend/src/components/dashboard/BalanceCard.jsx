import { formatCurrency } from "../../utils/format";

const BalanceCard = ({ totalBalance = 0, accountCount = 0, loading = false }) => {
  return (
    <div className="bg-white rounded-xl shadow p-6">
      <div className="flex items-center justify-between">
        <p className="text-gray-500">Total Available Balance</p>
        <span className="text-sm text-blue-600 font-medium">
          {accountCount} {accountCount === 1 ? "Account" : "Accounts"}
        </span>
      </div>

      <h2 className="text-3xl font-bold mt-2">
        {loading ? "Loading..." : `₹ ${formatCurrency(totalBalance)}`}
      </h2>
    </div>
  );
};

export default BalanceCard;
