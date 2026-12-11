import { Link } from "react-router-dom";
import {
  FaPaperPlane,
  FaMoneyBillWave,
  FaUniversity,
  FaHandHoldingUsd,
} from "react-icons/fa";

const QuickActions = () => {
  return (
    <div className="bg-white rounded-xl shadow p-6">
      <h2 className="text-xl font-semibold mb-4">Quick Actions</h2>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <Link
          to="/transfer"
          className="flex flex-col items-center gap-2 p-4 rounded-lg bg-blue-100 hover:bg-blue-200 transition text-gray-800"
        >
          <FaPaperPlane className="text-2xl text-blue-600" />
          <span className="font-medium">Transfer</span>
        </Link>

        <Link
          to="/deposit"
          className="flex flex-col items-center gap-2 p-4 rounded-lg bg-green-100 hover:bg-green-200 transition text-gray-800"
        >
          <FaMoneyBillWave className="text-2xl text-green-600" />
          <span className="font-medium">Deposit</span>
        </Link>

        <Link
          to="/withdraw"
          className="flex flex-col items-center gap-2 p-4 rounded-lg bg-amber-100 hover:bg-amber-200 transition text-gray-800"
        >
          <FaHandHoldingUsd className="text-2xl text-amber-600" />
          <span className="font-medium">Withdraw</span>
        </Link>

        <Link
          to="/accounts"
          className="flex flex-col items-center gap-2 p-4 rounded-lg bg-purple-100 hover:bg-purple-200 transition text-gray-800"
        >
          <FaUniversity className="text-2xl text-purple-600" />
          <span className="font-medium">Accounts</span>
        </Link>
      </div>
    </div>
  );
};

export default QuickActions;
