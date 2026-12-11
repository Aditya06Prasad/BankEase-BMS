import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import MainLayout from "../layouts/MainLayout";
import { useAuth } from "../context/AuthContext";
import api, { getApiErrorMessage } from "../services/api";
import { formatCurrency } from "../utils/format";

const Profile = () => {
  const { user, updateUser } = useAuth();
  const [profile, setProfile] = useState(user);
  const [accounts, setAccounts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    const loadProfileData = async () => {
      try {
        const [profileRes, accountsRes] = await Promise.all([
          api.get("/profile"),
          api.get("/accounts"),
        ]);
        if (!active) return;
        setProfile(profileRes.data);
        setAccounts(accountsRes.data);
        updateUser(profileRes.data);
      } catch (err) {
        if (active) {
          setError(getApiErrorMessage(err, "Failed to load profile."));
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    loadProfileData();
    return () => {
      active = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const initials = (profile?.name || "U")
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join("");

  const totalBalance = accounts.reduce(
    (sum, acc) => sum + Number(acc.balance || 0),
    0
  );

  return (
    <MainLayout>
      <div className="p-8 max-w-4xl">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-800">My Profile</h1>
            <p className="mt-2 text-gray-600">
              Review your personal details and banking summary.
            </p>
          </div>

          <Link
            to="/settings"
            className="rounded-lg bg-blue-600 px-5 py-2.5 text-center font-semibold text-white transition hover:bg-blue-700"
          >
            Edit Profile & Security
          </Link>
        </div>

        {error && (
          <p className="mt-6 rounded-lg bg-red-50 px-4 py-3 text-sm text-red-600">
            {error}
          </p>
        )}

        {loading ? (
          <p className="mt-8 text-gray-500">Loading profile...</p>
        ) : (
          <div className="mt-8 space-y-6">
            <div className="rounded-xl bg-white p-6 shadow-sm flex flex-col sm:flex-row sm:items-center gap-6">
              <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-full bg-blue-100 text-2xl font-bold text-blue-600">
                {initials || "U"}
              </div>
              <div className="space-y-1">
                <h2 className="text-2xl font-semibold text-gray-800">
                  {profile?.name}
                </h2>
                <p className="text-gray-600">{profile?.email}</p>
                <p className="text-sm text-gray-500">
                  Phone: {profile?.phoneNumber || "Not set"}
                </p>
              </div>
            </div>

            <div className="grid gap-6 sm:grid-cols-3">
              <div className="rounded-xl bg-white p-6 shadow-sm">
                <p className="text-sm text-gray-500">Linked Accounts</p>
                <p className="mt-2 text-2xl font-bold text-gray-800">
                  {accounts.length}
                </p>
              </div>

              <div className="rounded-xl bg-white p-6 shadow-sm">
                <p className="text-sm text-gray-500">Total Balance</p>
                <p className="mt-2 text-2xl font-bold text-gray-800">
                  ₹{formatCurrency(totalBalance)}
                </p>
              </div>

              <div className="rounded-xl bg-white p-6 shadow-sm">
                <p className="text-sm text-gray-500">Transaction PIN</p>
                <p
                  className={`mt-2 text-lg font-semibold ${
                    profile?.hasPin ? "text-green-600" : "text-amber-600"
                  }`}
                >
                  {profile?.hasPin ? "Configured" : "Not Set"}
                </p>
              </div>
            </div>
          </div>
        )}
      </div>
    </MainLayout>
  );
};

export default Profile;
