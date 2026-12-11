import { Link } from "react-router-dom";
import { FaExclamationTriangle } from "react-icons/fa";

const NotFound = () => {
  return (
    <div className="min-h-screen flex items-center justify-center bg-[#F8F7F2] px-4 text-[#16382D]">
      <div className="text-center">
        <FaExclamationTriangle className="text-[#059669] text-6xl mx-auto mb-5" />

        <h1 className="text-7xl font-bold text-[#059669]">404</h1>

        <h2 className="text-2xl font-semibold text-[#16382D] mt-3">
          Page Not Found
        </h2>

        <p className="text-[#16382D]/70 mt-3">
          The page you are looking for does not exist.
        </p>

        <Link
          to="/dashboard"
          className="inline-block mt-6 bg-[#059669] text-white px-6 py-3 rounded-lg font-semibold hover:bg-[#047857] transition duration-300"
        >
          Back to Dashboard
        </Link>
      </div>
    </div>
  );
};

export default NotFound;
