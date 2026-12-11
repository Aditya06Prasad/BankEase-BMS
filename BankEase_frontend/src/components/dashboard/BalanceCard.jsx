import { formatCurrency } from "../../utils/format";

const BalanceCard = ({ totalBalance = 0, accountCount = 0, loading = false }) => {
  return (
    <div className="bg-white rounded-xl shadow-sm border border-emerald-100 p-6">
      <div className="flex items-center justify-between">
        <p className="text-[#16382D]/70 font-medium">Total Available Balance</p>
        <span className="rounded-full bg-[#D1FAE5] px-3 py-1 text-sm text-[#16382D] font-medium">
          {accountCount} {accountCount === 1 ? "Account" : "Accounts"}
        </span>
      </div>

      <h2 className="text-3xl font-bold mt-2 text-[#16382D]">
        {loading ? "Loading..." : `₹ ${formatCurrency(totalBalance)}`}
      </h2>
    </div>
  );
};

export default BalanceCard;
