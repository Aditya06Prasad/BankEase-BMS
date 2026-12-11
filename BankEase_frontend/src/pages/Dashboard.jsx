import { useEffect, useState } from "react";
import MainLayout from "../layouts/MainLayout";
import BalanceCard from "../components/dashboard/BalanceCard";
import QuickActions from "../components/dashboard/QuickActions";
import RecentTransactions from "../components/dashboard/RecentTransactions";
import api, { getApiErrorMessage } from "../services/api";
import { useAuth } from "../context/AuthContext";

const Dashboard = () => {
  const { updateUser } = useAuth();
  const [dashboard, setDashboard] = useState({
    totalBalance: 0,
    accounts: [],
    recentTransactions: [],
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    const loadDashboard = async () => {
      try {
        const { data } = await api.get("/dashboard");
        if (!active) return;
        setDashboard({
          totalBalance: data.totalBalance || 0,
          accounts: data.accounts || [],
          recentTransactions: data.recentTransactions || [],
        });
        if (data.user) {
          updateUser(data.user);
        }
      } catch (err) {
        if (active) {
          setError(getApiErrorMessage(err, "Failed to load dashboard."));
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    loadDashboard();
    return () => {
      active = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <MainLayout>
      <div className="p-6">
        <div className="space-y-6">
          <h1 className="text-3xl font-bold text-[#16382D]">Dashboard</h1>

          {error && (
            <div className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-600">
              {error}
            </div>
          )}

          <BalanceCard
            totalBalance={dashboard.totalBalance}
            accountCount={dashboard.accounts.length}
            loading={loading}
          />
          <QuickActions />
          <RecentTransactions
            transactions={dashboard.recentTransactions}
            loading={loading}
          />
        </div>
      </div>
    </MainLayout>
  );
};

export default Dashboard;
