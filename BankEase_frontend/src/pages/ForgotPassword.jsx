import { useState } from "react";
import { Link } from "react-router-dom";

import AuthLayout from "../layouts/AuthLayout";
import InputField from "../components/InputField";
import PasswordField from "../components/PasswordField";
import Button from "../components/Button";
import api, { getApiErrorMessage } from "../services/api";

const ForgotPassword = () => {
  const [formData, setFormData] = useState({
    email: "",
    phoneNumber: "",
    newPassword: "",
    confirmPassword: "",
  });
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setError("");
    setSuccess("");
    setFormData({ ...formData, [e.target.id]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (
      !formData.email.trim() ||
      !formData.phoneNumber.trim() ||
      !formData.newPassword ||
      !formData.confirmPassword
    ) {
      setError("Please fill in all fields.");
      return;
    }

    if (formData.newPassword.length < 8) {
      setError("New password must be at least 8 characters long.");
      return;
    }

    if (formData.newPassword !== formData.confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setLoading(true);
    try {
      const { data } = await api.post("/forgot-password", {
        email: formData.email.trim(),
        phoneNumber: formData.phoneNumber.trim(),
        newPassword: formData.newPassword,
      });
      setSuccess(data.message || "Password reset successfully.");
      setFormData({
        email: "",
        phoneNumber: "",
        newPassword: "",
        confirmPassword: "",
      });
    } catch (err) {
      setError(getApiErrorMessage(err, "Unable to reset password."));
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout>
      <h2 className="text-3xl font-bold text-[#16382D]">Reset Password</h2>
      <p className="text-[#16382D]/70 mt-2 mb-6">
        Verify your registered email and phone number to set a new password.
      </p>

      <form onSubmit={handleSubmit}>
        <InputField
          label="Email Address"
          type="email"
          id="email"
          placeholder="Enter your registered email"
          value={formData.email}
          onChange={handleChange}
        />

        <InputField
          label="Phone Number"
          type="tel"
          id="phoneNumber"
          placeholder="Enter your registered phone number"
          value={formData.phoneNumber}
          onChange={handleChange}
        />

        <PasswordField
          label="New Password"
          id="newPassword"
          placeholder="Enter a new password (min 8 chars)"
          value={formData.newPassword}
          onChange={handleChange}
        />

        <PasswordField
          label="Confirm New Password"
          id="confirmPassword"
          placeholder="Confirm your new password"
          value={formData.confirmPassword}
          onChange={handleChange}
        />

        <div className="mt-4">
          <Button
            text={loading ? "Resetting..." : "Reset Password"}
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
          Remembered your password?{" "}
          <Link
            to="/login"
            className="text-[#059669] font-semibold hover:text-[#047857]"
          >
            Back to Login
          </Link>
        </p>
      </form>
    </AuthLayout>
  );
};

export default ForgotPassword;
