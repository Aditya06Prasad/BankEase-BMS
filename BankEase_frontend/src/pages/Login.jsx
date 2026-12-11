import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";

import Button from "../components/Button";
import InputField from "../components/InputField.jsx";
import PasswordField from "../components/PasswordField.jsx";
import AuthLayout from "../layouts/AuthLayout.jsx";
import { useAuth } from "../context/AuthContext";
import api, { getApiErrorMessage } from "../services/api";

const Login = () => {
  const navigate = useNavigate();
  const { login } = useAuth();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [rememberMe, setRememberMe] = useState(true);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e) => {
    e.preventDefault();
    setError("");

    if (!email.trim() || !password) {
      setError("Please enter both email and password.");
      return;
    }

    setLoading(true);
    try {
      const { data } = await api.post("/login", {
        email: email.trim(),
        password,
      });
      login(data, rememberMe);
      navigate("/dashboard");
    } catch (err) {
      setError(getApiErrorMessage(err, "Invalid email or password."));
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout>
      <h2 className="text-3xl font-bold text-[#16382D]">Welcome Back</h2>

      <p className="text-[#16382D]/70 mt-2 mb-8">
        Login to access your banking dashboard.
      </p>

      <form autoComplete="off" onSubmit={handleLogin}>
        <InputField
          label="Email Address"
          type="email"
          id="email"
          placeholder="Enter your Email"
          value={email}
          onChange={(e) => {
            setEmail(e.target.value);
            setError("");
          }}
        />

        <PasswordField
          label="Password"
          id="password"
          placeholder="Enter your Password"
          value={password}
          onChange={(e) => {
            setPassword(e.target.value);
            setError("");
          }}
        />

        <div className="flex items-center justify-between mt-3 mb-5">
          <div className="flex items-center gap-2">
            <input
              type="checkbox"
              id="remember"
              checked={rememberMe}
              onChange={(e) => setRememberMe(e.target.checked)}
              className="w-4 h-4 accent-[#059669] cursor-pointer"
            />

            <label
              htmlFor="remember"
              className="text-sm text-[#16382D]/80 cursor-pointer"
            >
              Remember Me
            </label>
          </div>

          <Link
            to="/forgot-password"
            className="text-sm text-[#059669] hover:text-[#047857] font-medium"
          >
            Forgot Password?
          </Link>
        </div>

        {error && (
          <p className="mb-4 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600">
            {error}
          </p>
        )}

        <div className="flex justify-center mt-3 mb-4">
          <Button
            text={loading ? "Logging in..." : "Login"}
            type="submit"
            fullWidth
            disabled={loading}
          />
        </div>

        <div className="flex items-center my-6">
          <div className="flex-1 border-t border-emerald-200"></div>

          <span className="px-4 text-sm text-[#16382D]/60">OR</span>

          <div className="flex-1 border-t border-emerald-200"></div>
        </div>

        <p className="text-center text-[#16382D]/80">
          Don&apos;t have an account?{" "}
          <Link
            to="/register"
            className="text-[#059669] font-semibold hover:text-[#047857]"
          >
            Register
          </Link>
        </p>
      </form>
    </AuthLayout>
  );
};

export default Login;
