/** @format */

import React from "react";
import countries from "../Components/Countries";
import { getTransactions } from "../services/endPoints";

export default function AllTransaction() {
    // precious code for api starts
   const [transactions, setTransactions] = useState([]);
   const [loading, setLoading] = useState(true);
   const [error, setError] = useState(null);

   useEffect(() => {
     setLoading(true);
     getTransactions()
       .then((res) => {
         setTransactions(res.data.results || []);
         setLoading(false);
       })
       .catch(() => {
         setError("Failed to load transactions");
         setLoading(false);
       });
   }, []);

   if (loading) return <div>Loading transactions...</div>;
   if (error) return <div>{error}</div>;
   // precious code end
  return (
    <div>
      <div className="bg-white border-t border-gray-200 overflow-hidden">
        <table className="w-full">
          <thead>
            <tr className="bg-white font-bold">
              <th className="px-6 py-4 text-left text-sm text-gray-700">
                Reason
              </th>
              <th className="px-6 py-4 text-left text-sm text-gray-700">
                Beneficiary
              </th>
              <th className="px-6 py-4 text-left text-sm text-gray-700">
                Amount
              </th>
              <th className="px-6 py-4 text-left text-sm text-gray-700">
                Date
              </th>
              <th className="px-6 py-4 text-left text-sm text-gray-700">
                Status
              </th>
            </tr>
          </thead>
          <tbody>
            {countries.map((country, index) => (
              <tr
                key={index}
                className={`${
                  index % 2 !== 0 ? "bg-white" : "bg-gray-50"
                } hover:bg-gray-100 cursor-pointer transition-colors duration-150`}
              >
                <td>
                  <input type="checkbox" />
                  <span className="text-sm ml-4">Housing Allowance</span>
                </td>
                <td className="px-6 py-4">
                  <div className="flex items-center space-x-3">
                    {/* flag/icon here */}
                    <span className="text-sm font-medium text-gray-900">
                      Gideon Ikyenum
                    </span>
                  </div>
                </td>
                <td className="px-6 py-4">
                  <span className="text-sm font-medium text-gray-900">
                    1,530.00
                  </span>
                </td>
                <td className="px-6 py-4">
                  <span className="text-sm text-gray-600">24.5.2025</span>
                </td>
                <td className="px-6 py-4">
                  <span className="text-sm text-green-600">+ Successful</span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}



{/* <tbody>
  {transactions.map((tx, index) => (
    <tr
      key={tx.id || index}
      className={`${
        index % 2 !== 0 ? "bg-white" : "bg-gray-50"
      } hover:bg-gray-100 cursor-pointer transition-colors duration-150`}
    >
      <td>
        <input type="checkbox" />
        <span className="text-sm ml-4">{tx.details || "No Reason"}</span>
      </td>
      <td className="px-6 py-4">
        <span className="text-sm font-medium text-gray-900">
          {tx.beneficiary || "N/A"}
        </span>
      </td>
      <td className="px-6 py-4">
        <span className="text-sm font-medium text-gray-900">{tx.amount}</span>
      </td>
      <td className="px-6 py-4">
        <span className="text-sm text-gray-600">
          {new Date(tx.created_at).toLocaleDateString()}
        </span>
      </td>
      <td className="px-6 py-4">
        <span
          className={`text-sm ${
            tx.status === 2 ? "text-green-600" : "text-yellow-600"
          }`}
        >
          {tx.status === 2 ? "+ Successful" : "Pending"}
        </span>
      </td>
    </tr>
  ))}
</tbody>; */}
