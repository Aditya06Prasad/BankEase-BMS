import { useEffect, useState } from "react";
import MainLayout from "../layouts/MainLayout";
import InputField from "../components/InputField";
import Button from "../components/Button";
import { useAuth } from "../context/AuthContext";
import api, { getApiErrorMessage } from "../services/api";

const Settings = () => {
  const { user, updateUser } = useAuth();

  const [formData, setFormData] = useState({
    fullName: user?.name || "",
    email: user?.email || "",
    phoneNumber: user?.phoneNumber || "",
  });

  const [profilePic, setProfilePic] = useState(null);
  const [profileError, setProfileError] = useState("");
  const [success, setSuccess] = useState("");
  const [savingProfile, setSavingProfile] = useState(false);

  const [password, setPassword] = useState({
    currentPass: "",
    newPass: "",
    confirmPass: "",
  });
  const [passError, setPassError] = useState("");
  const [passSuccess, setPassSuccess] = useState("");
  const [savingPass, setSavingPass] = useState(false);

  const [pinData, setPinData] = useState({
    currentPin: "",
    newPin: "",
    confirmPin: "",
  });
  const [pinError, setPinError] = useState("");
  const [pinSuccess, setPinSuccess] = useState("");
  const [savingPin, setSavingPin] = useState(false);

  useEffect(() => {
    let active = true;
    const loadProfile = async () => {
      try {
        const { data } = await api.get("/profile");
        if (!active) return;
        setFormData({
          fullName: data.name || "",
          email: data.email || "",
          phoneNumber: data.phoneNumber || "",
        });
        updateUser(data);
      } catch {
        // Ignore if already populated from context
      }
    };
    loadProfile();
    return () => {
      active = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const initials = (formData.fullName || user?.name || "U")
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join("");

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.id]: e.target.value,
    });
    setProfileError("");
    setSuccess("");
  };

  const handleProfilePic = (e) => {
    const selectedImage = e.target.files[0];

    if (selectedImage) {
      const imageURL = URL.createObjectURL(selectedImage);
      setProfilePic(imageURL);
      setSuccess("");
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setProfileError("");
    setSuccess("");

    if (
      !formData.fullName.trim() ||
      !formData.email.trim() ||
      !formData.phoneNumber.trim()
    ) {
      setProfileError("Full name, email, and phone number are required.");
      return;
    }

    setSavingProfile(true);
    try {
      const { data } = await api.put("/profile", {
        name: formData.fullName.trim(),
        email: formData.email.trim(),
        phoneNumber: formData.phoneNumber.trim(),
      });
      updateUser(data, data.token || null);
      setSuccess("Profile updated successfully.");
    } catch (err) {
      setProfileError(getApiErrorMessage(err, "Failed to update profile."));
    } finally {
      setSavingProfile(false);
    }
  };

  const handlePassChange = (e) => {
    setPassword({
      ...password,
      [e.target.id]: e.target.value,
    });

    setPassError("");
    setPassSuccess("");
  };

  const handlePassSubmit = async (e) => {
    e.preventDefault();

    if (
      !password.currentPass ||
      !password.newPass ||
      !password.confirmPass
    ) {
      setPassError("All password fields are required.");
      return;
    }

    if (password.newPass.length < 8) {
      setPassError("New password must contain at least 8 characters.");
      return;
    }

    if (password.newPass !== password.confirmPass) {
      setPassError("New password and confirm password do not match.");
      return;
    }

    setPassError("");
    setSavingPass(true);
    try {
      const { data } = await api.put("/settings/password", {
        currentPassword: password.currentPass,
        newPassword: password.newPass,
      });
      setPassSuccess(data.message || "Password updated successfully.");
      setPassword({
        currentPass: "",
        newPass: "",
        confirmPass: "",
      });
    } catch (err) {
      setPassError(getApiErrorMessage(err, "Failed to update password."));
    } finally {
      setSavingPass(false);
    }
  };

  const handlePinChange = (e) => {
    const value = e.target.value;
    if (/^\d*$/.test(value)) {
      setPinData({ ...pinData, [e.target.id]: value });
      setPinError("");
      setPinSuccess("");
    }
  };

  const handlePinSubmit = async (e) => {
    e.preventDefault();
    setPinError("");
    setPinSuccess("");

    if (user?.hasPin && pinData.currentPin.length !== 4) {
      setPinError("Please enter your current 4-digit PIN.");
      return;
    }

    if (pinData.newPin.length !== 4) {
      setPinError("New transaction PIN must be exactly 4 digits.");
      return;
    }

    if (pinData.newPin !== pinData.confirmPin) {
      setPinError("New PIN and confirm PIN do not match.");
      return;
    }

    setSavingPin(true);
    try {
      const { data } = await api.put("/settings/pin", {
        currentPin: user?.hasPin ? pinData.currentPin : null,
        newPin: pinData.newPin,
      });
      updateUser(data);
      setPinSuccess(
        user?.hasPin
          ? "Transaction PIN updated successfully."
          : "Transaction PIN set successfully."
      );
      setPinData({ currentPin: "", newPin: "", confirmPin: "" });
    } catch (err) {
      setPinError(getApiErrorMessage(err, "Failed to update transaction PIN."));
    } finally {
      setSavingPin(false);
    }
  };

  return (
    <MainLayout>
      <div className="min-w-0 p-8">
        <h1 className="text-3xl font-bold text-[#16382D]">Settings</h1>

        <p className="mt-2 text-[#16382D]/70">
          Manage your profile and account preferences.
        </p>

        {/* Profile Settings Form */}
        <form
          onSubmit={handleSubmit}
          className="mt-8 max-w-3xl rounded-xl bg-white border border-emerald-100 p-6 shadow-sm"
        >
          <div className="border-b border-emerald-100 pb-4">
            <h2 className="text-xl font-semibold text-[#16382D]">
              Profile Information
            </h2>

            <p className="mt-1 text-sm text-[#16382D]/60">
              Update your profile picture and personal information.
            </p>
          </div>

          <div className="mt-6 flex flex-col gap-5 border-b border-emerald-100 pb-6 sm:flex-row sm:items-center">
            <div className="flex h-24 w-24 shrink-0 items-center justify-center overflow-hidden rounded-full bg-[#D1FAE5] text-3xl font-semibold text-[#059669]">
              {profilePic ? (
                <img
                  src={profilePic}
                  alt="Profile preview"
                  className="h-full w-full object-cover"
                />
              ) : (
                initials || "U"
              )}
            </div>

            <div>
              <h3 className="font-semibold text-[#16382D]">Profile Picture</h3>

              <p className="mt-1 text-sm text-[#16382D]/60">
                Upload a JPG or PNG image.
              </p>

              <label className="mt-3 inline-block cursor-pointer rounded-lg border border-[#059669] px-4 py-2 font-medium text-[#059669] transition hover:bg-[#D1FAE5]/50">
                Choose Image
                <input
                  type="file"
                  accept="image/png, image/jpeg"
                  onChange={handleProfilePic}
                  className="hidden"
                />
              </label>
            </div>
          </div>

          <div className="mt-6 grid gap-5 md:grid-cols-2">
            <InputField
              id="fullName"
              label="Full Name"
              type="text"
              placeholder="Enter your full name"
              value={formData.fullName}
              onChange={handleChange}
            />

            <InputField
              id="email"
              label="Email Address"
              type="email"
              placeholder="Enter your email address"
              value={formData.email}
              onChange={handleChange}
            />

            <InputField
              id="phoneNumber"
              label="Phone Number"
              type="tel"
              placeholder="Enter your phone number"
              value={formData.phoneNumber}
              onChange={handleChange}
            />
          </div>

          {profileError && (
            <p className="mt-5 rounded-lg bg-red-100 px-4 py-3 text-red-700">
              {profileError}
            </p>
          )}

          {success && (
            <p className="mt-5 rounded-lg bg-[#D1FAE5] px-4 py-3 text-[#16382D]">
              {success}
            </p>
          )}

          <div className="mt-6 flex justify-end">
            <Button
              type="submit"
              text={savingProfile ? "Saving..." : "Save Changes"}
              disabled={savingProfile}
            />
          </div>
        </form>

        {/* Security Settings Form */}
        <form
          onSubmit={handlePassSubmit}
          className="mt-8 max-w-3xl rounded-xl bg-white border border-emerald-100 p-6 shadow-sm"
        >
          <div className="border-b border-emerald-100 pb-4">
            <h2 className="text-xl font-semibold text-[#16382D]">
              Security Settings
            </h2>

            <p className="mt-1 text-sm text-[#16382D]/60">
              Update your account password.
            </p>
          </div>

          <div className="mt-6 grid gap-5 md:grid-cols-2">
            <InputField
              id="currentPass"
              label="Current Password"
              type="password"
              placeholder="Enter your current password"
              value={password.currentPass}
              onChange={handlePassChange}
            />

            <InputField
              id="newPass"
              label="New Password"
              type="password"
              placeholder="Enter a new password"
              value={password.newPass}
              onChange={handlePassChange}
            />

            <InputField
              id="confirmPass"
              label="Confirm New Password"
              type="password"
              placeholder="Confirm your new password"
              value={password.confirmPass}
              onChange={handlePassChange}
            />
          </div>

          {passError && (
            <p className="mt-5 rounded-lg bg-red-100 px-4 py-3 text-red-700">
              {passError}
            </p>
          )}

          {passSuccess && (
            <p className="mt-5 rounded-lg bg-[#D1FAE5] px-4 py-3 text-[#16382D]">
              {passSuccess}
            </p>
          )}

          <div className="mt-6 flex justify-end">
            <Button
              type="submit"
              text={savingPass ? "Updating..." : "Update Password"}
              disabled={savingPass}
            />
          </div>
        </form>

        {/* Transaction PIN Form */}
        <form
          onSubmit={handlePinSubmit}
          className="mt-8 max-w-3xl rounded-xl bg-white border border-emerald-100 p-6 shadow-sm"
        >
          <div className="border-b border-emerald-100 pb-4">
            <h2 className="text-xl font-semibold text-[#16382D]">
              Transaction PIN
            </h2>

            <p className="mt-1 text-sm text-[#16382D]/60">
              {user?.hasPin
                ? "Update your 4-digit PIN used to authorize transfers and withdrawals."
                : "Set a 4-digit PIN to authorize transfers and withdrawals."}
            </p>
          </div>

          <div className="mt-6 grid gap-5 md:grid-cols-2">
            {user?.hasPin && (
              <InputField
                id="currentPin"
                label="Current 4-Digit PIN"
                type="password"
                inputMode="numeric"
                maxLength={4}
                placeholder="••••"
                value={pinData.currentPin}
                onChange={handlePinChange}
              />
            )}

            <InputField
              id="newPin"
              label="New 4-Digit PIN"
              type="password"
              inputMode="numeric"
              maxLength={4}
              placeholder="••••"
              value={pinData.newPin}
              onChange={handlePinChange}
            />

            <InputField
              id="confirmPin"
              label="Confirm 4-Digit PIN"
              type="password"
              inputMode="numeric"
              maxLength={4}
              placeholder="••••"
              value={pinData.confirmPin}
              onChange={handlePinChange}
            />
          </div>

          {pinError && (
            <p className="mt-5 rounded-lg bg-red-100 px-4 py-3 text-red-700">
              {pinError}
            </p>
          )}

          {pinSuccess && (
            <p className="mt-5 rounded-lg bg-[#D1FAE5] px-4 py-3 text-[#16382D]">
              {pinSuccess}
            </p>
          )}

          <div className="mt-6 flex justify-end">
            <Button
              type="submit"
              text={
                savingPin
                  ? "Saving PIN..."
                  : user?.hasPin
                    ? "Update PIN"
                    : "Set PIN"
              }
              disabled={savingPin}
            />
          </div>
        </form>
      </div>
    </MainLayout>
  );
};

export default Settings;
