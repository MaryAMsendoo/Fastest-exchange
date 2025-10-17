/** @format */

import { useEffect, useState } from "react";
import { getTransactions } from "../services/endPoints";

export default function AllTransaction() {
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let isMounted = true;

    const fetchTransactions = async () => {
      try {
        setLoading(true);
        setError(null);
        const response = await getTransactions();
        const items = response?.data?.results ?? response?.data ?? [];
        if (isMounted) {
          setTransactions(Array.isArray(items) ? items : []);
        }
      } catch (err) {
        if (isMounted) {
          setError("Failed to load transactions");
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    fetchTransactions();

    return () => {
      isMounted = false;
    };
  }, []);

  const formatDate = (value) => {
    if (!value) return "N/A";
    const date = new Date(value);
    return Number.isNaN(date.getTime()) ? "N/A" : date.toLocaleDateString();
  };

  const formatStatus = (status) => {
    if (!status && status !== 0) return "Unknown";
    const normalized = String(status).toLowerCase();
    if (normalized.includes("success") || normalized === "2") return "Successful";
    if (normalized.includes("fail")) return "Failed";
    return normalized.charAt(0).toUpperCase() + normalized.slice(1);
  };

  if (loading) {
    return <div className="p-6">Loading transactions...</div>;
  }

  if (error) {
    return <div className="p-6 text-red-600">{error}</div>;
  }

  return (
    <div className="bg-white border-t border-gray-200 overflow-hidden">
      <table className="w-full">
        <thead>
          <tr className="bg-white font-bold">
            <th className="px-6 py-4 text-left text-sm text-gray-700">Reason</th>
            <th className="px-6 py-4 text-left text-sm text-gray-700">Beneficiary</th>
            <th className="px-6 py-4 text-left text-sm text-gray-700">Amount</th>
            <th className="px-6 py-4 text-left text-sm text-gray-700">Date</th>
            <th className="px-6 py-4 text-left text-sm text-gray-700">Status</th>
          </tr>
        </thead>
        <tbody>
          {transactions.length === 0 ? (
            <tr>
              <td className="px-6 py-6 text-center text-sm text-gray-500" colSpan={5}>
                No transactions found.
              </td>
            </tr>
          ) : (
            transactions.map((tx, index) => {
              const statusLabel = formatStatus(tx?.status);
              const isSuccessful = statusLabel.toLowerCase() === "successful";

              return (
                <tr
                  key={tx?.id ?? index}
                  className={`${
                    index % 2 !== 0 ? "bg-white" : "bg-gray-50"
                  } hover:bg-gray-100 cursor-pointer transition-colors duration-150`}
                >
                  <td className="px-6 py-4">
                    <div className="flex items-center space-x-3">
                      <input type="checkbox" className="h-4 w-4" />
                      <span className="text-sm">
                        {tx?.reason || tx?.details || "No reason provided"}
                      </span>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <span className="text-sm font-medium text-gray-900">
                      {tx?.beneficiary || tx?.beneficiary_name || "N/A"}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <span className="text-sm font-medium text-gray-900">
                      {tx?.amount ?? tx?.amount_local ?? "N/A"}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <span className="text-sm text-gray-600">
                      {formatDate(tx?.created_at || tx?.createdAt)}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <span
                      className={`text-sm ${
                        isSuccessful ? "text-green-600" : "text-yellow-600"
                      }`}
                    >
                      {statusLabel}
                    </span>
                  </td>
                </tr>
              );
            })
          )}
        </tbody>
      </table>
    </div>
  );
}
