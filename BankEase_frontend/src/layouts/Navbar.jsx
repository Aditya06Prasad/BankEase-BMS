import { Link, useNavigate } from "react-router-dom";
import { FaUserCircle } from "react-icons/fa";
import Button from "../components/Button";
import { useAuth } from "../context/AuthContext";

const Navbar = () => {
  const navigate = useNavigate();
  const { user, logout } = useAuth();

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <nav className="h-16 bg-white shadow flex items-center justify-between px-6">
      <Link to="/dashboard" className="text-2xl font-bold text-blue-600">
        BankEase
      </Link>

      <div className="flex items-center gap-4">
        <Link
          to="/profile"
          className="flex items-center gap-2 text-gray-700 hover:text-blue-600 transition"
        >
          <FaUserCircle className="text-2xl text-gray-600" />
          <span className="font-medium">{user?.name || "User"}</span>
        </Link>

        <Button text="Logout" variant="danger" onClick={handleLogout} />
      </div>
    </nav>
  );
};

export default Navbar;
