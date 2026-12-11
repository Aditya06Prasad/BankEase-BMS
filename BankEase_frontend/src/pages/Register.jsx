import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";

import AuthLayout from "../layouts/AuthLayout";
import InputField from "../components/InputField";
import PasswordField from "../components/PasswordField";
import Button from "../components/Button";
import { useAuth } from "../context/AuthContext";
import api, { getApiErrorMessage } from "../services/api";

const Register = () => {
  const navigate = useNavigate();
  const { login } = useAuth();

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);

  const [formData, setFormData] = useState({
    fullName: "",
    email: "",
    password: "",
    confirmPassword: "",
    phone: "",
  });

  const handleChange = (e) => {
    setError("");
    setSuccess("");
    setFormData({
      ...formData,
      [e.target.id]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");
    setSuccess("");

    if (
      !formData.fullName.trim() ||
      !formData.email.trim() ||
      !formData.password ||
      !formData.confirmPassword ||
      !formData.phone.trim()
    ) {
      setError("Please fill in all the details.");
      return;
    }

    if (!formData.email.includes("@") || !formData.email.includes(".")) {
      setError("Please enter a valid email.");
      return;
    }

    if (formData.password.length < 8) {
      setError("Password must be at least 8 characters long.");
      return;
    }

    if (formData.password !== formData.confirmPassword) {
      setError("Passwords didn't match.");
      return;
    }

    if (!/^\+?\d{7,15}$/.test(formData.phone.replace(/[\s-]/g, ""))) {
      setError("Please enter a valid phone number.");
      return;
    }

    setLoading(true);
    try {
      const { data } = await api.post("/register", {
        name: formData.fullName.trim(),
        email: formData.email.trim(),
        password: formData.password,
        phoneNumber: formData.phone.trim(),
      });
      setSuccess("Registration successful! Redirecting to dashboard...");
      login(data, true);
      navigate("/dashboard");
    } catch (err) {
      setError(getApiErrorMessage(err, "Registration failed. Please try again."));
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout>
      <h2 className="text-3xl font-bold text-[#16382D]">Create Account</h2>
      <p className="text-[#16382D]/70 mt-2 mb-6">
        Open your BankEase account in seconds.
      </p>

      <form onSubmit={handleSubmit}>
        <InputField
          label="Full Name"
          type="text"
          id="fullName"
          placeholder="Enter your full name"
          value={formData.fullName}
          onChange={handleChange}
        />

        <InputField
          label="Email Address"
          type="email"
          id="email"
          placeholder="Enter your email"
          value={formData.email}
          onChange={handleChange}
        />

        <PasswordField
          label="Password"
          id="password"
          placeholder="Enter your password (min 8 chars)"
          value={formData.password}
          onChange={handleChange}
        />

        <PasswordField
          label="Confirm Password"
          id="confirmPassword"
          placeholder="Confirm your password"
          value={formData.confirmPassword}
          onChange={handleChange}
        />

        <InputField
          label="Phone Number"
          type="tel"
          id="phone"
          placeholder="Enter your phone number"
          value={formData.phone}
          onChange={handleChange}
        />

        <div className="mt-4">
          <Button
            text={loading ? "Registering..." : "Register"}
            type="submit"
            fullWidth
            disabled={loading}
          />
        </div>

        {error && (
          <p className="mt-3 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600">
            {error}
          </p>
        )}

        {success && (
          <p className="mt-3 rounded-lg bg-[#D1FAE5] px-3 py-2 text-sm text-[#16382D]">
            {success}
          </p>
        )}

        <p className="text-center text-[#16382D]/80 mt-6">
          Already have an account?{" "}
          <Link
            to="/login"
            className="text-[#059669] font-semibold hover:text-[#047857]"
          >
            Login
          </Link>
        </p>
      </form>
    </AuthLayout>
  );
};

export default Register;
