import { NavLink } from "react-router-dom";

import {
  FaHome,
  FaExchangeAlt,
  FaWallet,
  FaHistory,
  FaCog,
  FaArrowDown,
  FaArrowUp,
  FaUser,
} from "react-icons/fa";

const navItems = [
  { to: "/dashboard", label: "Dashboard", icon: FaHome },
  { to: "/accounts", label: "Accounts", icon: FaWallet },
  { to: "/deposit", label: "Deposit", icon: FaArrowDown },
  { to: "/withdraw", label: "Withdraw", icon: FaArrowUp },
  { to: "/transfer", label: "Transfer", icon: FaExchangeAlt },
  { to: "/transactions", label: "Transactions", icon: FaHistory },
  { to: "/profile", label: "Profile", icon: FaUser },
  { to: "/settings", label: "Settings", icon: FaCog },
];

const Sidebar = () => {
  return (
    <aside className="w-full md:w-64 bg-white shadow-md md:min-h-[calc(100vh-4rem)] p-5 shrink-0">
      <ul className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-1 gap-2 md:gap-3">
        {navItems.map((item) => {
          const Icon = item.icon;
          return (
            <li key={item.to}>
              <NavLink
                to={item.to}
                className={({ isActive }) =>
                  `flex items-center gap-3 p-3 rounded-lg transition ${
                    isActive
                      ? "bg-blue-100 text-blue-600 font-semibold"
                      : "hover:bg-gray-100 text-gray-700"
                  }`
                }
              >
                <Icon />
                <span>{item.label}</span>
              </NavLink>
            </li>
          );
        })}
      </ul>
    </aside>
  );
};

export default Sidebar;
