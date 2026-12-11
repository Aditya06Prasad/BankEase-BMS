import { Link } from "react-router-dom";
import {
  FaPaperPlane,
  FaMoneyBillWave,
  FaUniversity,
  FaHandHoldingUsd,
} from "react-icons/fa";

const QuickActions = () => {
  return (
    <div className="bg-white rounded-xl shadow-sm border border-emerald-100 p-6">
      <h2 className="text-xl font-semibold mb-4 text-[#16382D]">Quick Actions</h2>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <Link
          to="/transfer"
          className="flex flex-col items-center gap-2 p-4 rounded-lg bg-[#D1FAE5] hover:bg-[#a7f3d0] transition text-[#16382D]"
        >
          <FaPaperPlane className="text-2xl text-[#059669]" />
          <span className="font-medium">Transfer</span>
        </Link>

        <Link
          to="/deposit"
          className="flex flex-col items-center gap-2 p-4 rounded-lg bg-[#D1FAE5] hover:bg-[#a7f3d0] transition text-[#16382D]"
        >
          <FaMoneyBillWave className="text-2xl text-[#059669]" />
          <span className="font-medium">Deposit</span>
        </Link>

        <Link
          to="/withdraw"
          className="flex flex-col items-center gap-2 p-4 rounded-lg bg-[#D1FAE5] hover:bg-[#a7f3d0] transition text-[#16382D]"
        >
          <FaHandHoldingUsd className="text-2xl text-[#059669]" />
          <span className="font-medium">Withdraw</span>
        </Link>

        <Link
          to="/accounts"
          className="flex flex-col items-center gap-2 p-4 rounded-lg bg-[#D1FAE5] hover:bg-[#a7f3d0] transition text-[#16382D]"
        >
          <FaUniversity className="text-2xl text-[#059669]" />
          <span className="font-medium">Accounts</span>
        </Link>
      </div>
    </div>
  );
};

export default QuickActions;
