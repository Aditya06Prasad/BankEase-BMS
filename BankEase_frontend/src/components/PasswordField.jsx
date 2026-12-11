import { useState } from "react";
import { FaEye, FaEyeSlash } from "react-icons/fa";

const PasswordField = ({ label, id, placeholder, value, onChange }) => {
  const [showPassword, setShowPassword] = useState(false);
  return (
    <div className="mb-2">
      <label
        htmlFor={id}
        className="block text-sm font-medium text-[#16382D] mb-2"
      >
        {label}
      </label>
      <div className="relative">
        <input
          type={showPassword ? "text" : "password"}
          id={id}
          placeholder={placeholder}
          value={value}
          onChange={onChange}
          className="w-full bg-white text-[#16382D] border border-emerald-200 rounded-lg px-4 py-3 pr-12 focus:outline-none focus:ring-2 focus:ring-[#059669] focus:border-[#059669]"
        />
        <button
          type="button"
          onClick={() => setShowPassword(!showPassword)}
          className="absolute right-4 top-1/2 -translate-y-1/2 text-[#16382D]/60 hover:text-[#059669] cursor-pointer"
        >
          {showPassword ? <FaEyeSlash /> : <FaEye />}
        </button>
      </div>
    </div>
  );
};

export default PasswordField;
