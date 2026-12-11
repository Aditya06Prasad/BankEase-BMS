import { useEffect, useState } from "react";
import MainLayout from "../layouts/MainLayout";
import InputField from "../components/InputField";
import api, { getApiErrorMessage } from "../services/api";
import { formatCurrency, formatTransactionDate } from "../utils/format";

const Transactions = () => {
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const loadTransactions = async () => {
      try {
        const { data } = await api.get("/transactions");
        setTransactions(data);
        setError("");
      } catch (err) {
        setError(getApiErrorMessage(err, "Failed to load transactions."));
      } finally {
        setLoading(false);
      }
    };
    loadTransactions();
  }, []);

  const filteredTransactions = transactions.filter((transaction) => {
    const matchesSearch = transaction.title
      .toLowerCase()
      .includes(search.toLowerCase());

    const matchesFilter = filter === "All" || transaction.type === filter;

    return matchesSearch && matchesFilter;
  });

  return (
    <MainLayout>
      <div className="min-w-0 p-8">
        <h1 className="text-3xl font-bold text-[#16382D]">Transactions</h1>

        <p className="mt-2 text-[#16382D]/70">
          View and track your account transactions.
        </p>

        {error && (
          <p className="mt-6 rounded-lg bg-red-50 px-4 py-3 text-sm text-red-600">
            {error}
          </p>
        )}

        <div className="mt-8 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div className="w-full md:max-w-sm">
            <InputField
              id="search"
              label="Search Transaction"
              placeholder="Search by transaction name..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <div className="w-full md:w-52">
            <label
              htmlFor="filter"
              className="mb-2 block text-sm font-medium text-[#16382D]"
            >
              Filter
            </label>

            <select
              id="filter"
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
              className="w-full rounded-lg border border-emerald-200 bg-white text-[#16382D] px-4 py-3 focus:border-[#059669] focus:outline-none"
            >
              <option value="All">All</option>
              <option value="Credit">Credit</option>
              <option value="Debit">Debit</option>
            </select>
          </div>
        </div>

        <div className="mt-6 overflow-hidden rounded-xl bg-white border border-emerald-100 shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead className="border-b border-emerald-100 bg-[#F8F7F2]">
                <tr>
                  <th className="px-6 py-4 text-sm font-semibold text-[#16382D]/80">
                    Transaction
                  </th>

                  <th className="px-6 py-4 text-sm font-semibold text-[#16382D]/80">
                    Date
                  </th>

                  <th className="px-6 py-4 text-sm font-semibold text-[#16382D]/80">
                    Type
                  </th>

                  <th className="px-6 py-4 text-sm font-semibold text-[#16382D]/80">
                    Status
                  </th>

                  <th className="px-6 py-4 text-right text-sm font-semibold text-[#16382D]/80">
                    Amount
                  </th>
                </tr>
              </thead>

              <tbody className="divide-y divide-emerald-100">
                {loading ? (
                  <tr>
                    <td
                      colSpan="5"
                      className="px-6 py-12 text-center text-[#16382D]/60"
                    >
                      Loading transactions...
                    </td>
                  </tr>
                ) : filteredTransactions.length > 0 ? (
                  filteredTransactions.map((transaction) => (
                    <tr
                      key={transaction.id}
                      className="transition hover:bg-[#F8F7F2]"
                    >
                      <td className="px-6 py-4 font-medium text-[#16382D]">
                        {transaction.title}
                      </td>

                      <td className="whitespace-nowrap px-6 py-4 text-[#16382D]/70">
                        {formatTransactionDate(transaction.createdAt)}
                      </td>

                      <td className="px-6 py-4">
                        <span
                          className={`rounded-full px-3 py-1 text-sm font-medium ${
                            transaction.type === "Credit"
                              ? "bg-[#D1FAE5] text-[#059669]"
                              : "bg-red-100 text-red-700"
                          }`}
                        >
                          {transaction.type}
                        </span>
                      </td>

                      <td className="px-6 py-4">
                        <span className="rounded-full bg-[#D1FAE5] px-3 py-1 text-sm font-medium text-[#16382D]">
                          {transaction.status}
                        </span>
                      </td>

                      <td
                        className={`whitespace-nowrap px-6 py-4 text-right font-semibold ${
                          transaction.type === "Credit"
                            ? "text-[#059669]"
                            : "text-red-600"
                        }`}
                      >
                        {transaction.type === "Credit" ? "+" : "-"}₹
                        {formatCurrency(transaction.amount)}
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td
                      colSpan="5"
                      className="px-6 py-12 text-center text-[#16382D]/60"
                    >
                      {transactions.length === 0
                        ? "No transactions found yet."
                        : "That payment was not found."}
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </MainLayout>
  );
};

export default Transactions;
