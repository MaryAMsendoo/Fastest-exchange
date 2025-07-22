import React, { useState, useMemo } from 'react';
import { ChevronLeft, ChevronRight, Download } from 'lucide-react';
import { NavLink, Outlet } from 'react-router-dom';

// Sample data
const sampleTransactions = Array.from({ length: 87 }, (_, i) => ({
  id: i + 1,
  reason: 'Housing Allowance',
  beneficiary: 'Gideon Ikyemum',
  amount: '1,530.00',
  date: '24.5.2025',
  status: ['Processing', 'Successful', 'Failed'][Math.floor(Math.random() * 3)],
  country: ['NG', 'US', 'CM', 'GH'][Math.floor(Math.random() * 4)]
}));

// Filter transactions based on status
const filterTransactionsByStatus = (transactions, activeTab) => {
  switch (activeTab) {
    case 'Processing':
      return transactions.filter(t => t.status === 'Processing');
      case 'Failed' :
        return transactions.filter(t => t.status === 'Failed');
    case 'Completed':
      return transactions.filter(t => t.status === 'Successful');
    case 'All':
    default:
      return transactions;
  }
};

// Country flag component
function CountryFlag({ country }) {
  const flags = {
    NG: '🇳🇬',
    US: '🇺🇸', 
    CM: '🇨🇲',
    GH: '🇬🇭'
  };
  
  return (
    <span className="text-lg mr-2">{flags[country] || '🌍'}</span>
  );
}

// Status component
function StatusBadge({ status }) {
  const getStatusStyle = (status) => {
    switch (status) {
      case 'Processing':
        return 'text-yellow-400';
      case 'Successful':
        return 'text-green-600';
      case 'Failed':
        return 'text-red-600';
      default:
        return 'text-gray-600';
    }
  };
  
  return (
    <span className={`text-sm font-medium ${getStatusStyle(status)}`}>
      • {status}
    </span>
  );
}

// Pagination hook
function usePagination(data, itemsPerPage = 10) {
  const [currentPage, setCurrentPage] = useState(1);
  
  const paginationData = useMemo(() => {
    const totalPages = Math.ceil(data.length / itemsPerPage);
    const startIndex = (currentPage - 1) * itemsPerPage;
    const endIndex = startIndex + itemsPerPage;
    const currentData = data.slice(startIndex, endIndex);
    // const {   data: apiTransactions,  loading,  error, } = useGet("/api/transactions/"); // auto prepends baseURL 

    return {
      currentData,
      currentPage,
      totalPages,
      totalItems: data.length,
      hasNext: currentPage < totalPages,
      hasPrev: currentPage > 1,
    };
  }, [data, currentPage, itemsPerPage]);
  
  const goToPage = (page) => {
    if (page >= 1 && page <= paginationData.totalPages) {
      setCurrentPage(page);
    }
  };
  
  return {
    ...paginationData,
    goToPage,
    nextPage: () => goToPage(currentPage + 1),
    prevPage: () => goToPage(currentPage - 1),
  };
}

export default function TransactionHistory() {
  const [activeTab, setActiveTab] = useState('All');
  const [selectedTransactions, setSelectedTransactions] = useState(new Set());
  
  // Filter transactions based on active tab
  const filteredTransactions = useMemo(() => {
    return filterTransactionsByStatus(sampleTransactions, activeTab);
  }, [activeTab]);

  // const filteredTransactions = useMemo(() => {
  //   return filterTransactionsByStatus(apiTransactions || [], activeTab);
  // }, [apiTransactions, activeTab]);
  
  
  const pagination = usePagination(filteredTransactions, 10);
  
  const handleTabChange = (tab) => {
    setActiveTab(tab);
    setSelectedTransactions(new Set()); // Clear selections when changing tabs
  };
  
  const handleSelectAll = (checked) => {
    if (checked) {
      const allIds = new Set(pagination.currentData.map(t => t.id));
      setSelectedTransactions(allIds);
    } else {
      setSelectedTransactions(new Set());
    }
  };
  
  const handleSelectTransaction = (id, checked) => {
    const newSelected = new Set(selectedTransactions);
    if (checked) {
      newSelected.add(id);
    } else {
      newSelected.delete(id);
    }
    setSelectedTransactions(newSelected);
  };
  
  const allCurrentSelected = pagination.currentData.length > 0 && 
    pagination.currentData.every(t => selectedTransactions.has(t.id));
  
  return (
    <div className="bg-white p-6 rounded-lg">
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-2xl font-bold text-[var(--primary-color)]">
          Transaction History
        </h2>
        <NavLink to="download">
          <button className="bg-[var(--primary-color)] cursor-pointer text-white px-4 py-2 rounded-lg flex items-center gap-2 hover:bg-[#2d4a6b] transition-colors">
            <Download className="w-4 h-4" />
            Download Statement
          </button>
        </NavLink>
      </div>
      {/* Tabs */}
      <div className="flex gap-8 w-sm text-sm mb-6 border-gray-300 border-b">
        {["All", "Processing", "Completed", "Failed"].map((tab) => (
          <button
            key={tab}
            onClick={() => handleTabChange(tab)}
            className={`pb-3 px-4 border-b-2 transition-colors ${
              activeTab === tab
                ? "border-[#e53e3e] text-[#1a365d] font-medium"
                : "border-transparent text-gray-500 hover:text-[#1a365d]"
            }`}
          >
            {tab}
          </button>
        ))}
      </div>
      {/* Show filtered results count */}
      {activeTab !== "All" && (
        <div className="mb-4 text-sm text-gray-600">
          Showing {filteredTransactions.length} {activeTab.toLowerCase()}{" "}
          transactions
        </div>
      )}
      {/* loading and error states  -- precious  */}
      {/* if (loading) return <p>Loading transactions...</p>; if (error) return{" "}
      <p className="text-red-600">Error: {error}</p>;
       */}
      {/* Table */}
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className={`border-b border-gray-200`}>
              <th className="text-left py-3 px-2 font-medium text-gray-700">
                <input
                  type="checkbox"
                  checked={allCurrentSelected}
                  onChange={(e) => handleSelectAll(e.target.checked)}
                  className="rounded border-gray-300"
                />
              </th>
              <th className="text-left py-3 px-4 font-[600] text-gray-700">
                Reason
              </th>
              <th className="text-left py-3 px-4 font-[600] text-gray-700">
                Beneficiary
              </th>
              <th className="text-left py-3 px-4 font-[600] text-gray-700">
                Amount
              </th>
              <th className="text-left py-3 px-4 font-[600] text-gray-700">
                Date
              </th>
              <th className="text-left py-3 px-4 font-[600] text-gray-700">
                Status
              </th>
            </tr>
          </thead>
          <tbody>
            {pagination.currentData.map((transaction, index) => (
              <tr
                key={transaction.id}
                className={`${
                  index % 2 === 0 ? "bg-white" : "bg-gray-50"
                } border-b border-gray-100 hover:bg-gray-50`}
              >
                <td className="py-2 px-2">
                  <input
                    type="checkbox"
                    checked={selectedTransactions.has(transaction.id)}
                    onChange={(e) =>
                      handleSelectTransaction(transaction.id, e.target.checked)
                    }
                    className="rounded border-gray-300"
                  />
                </td>
                <td className="py-2 px-4 text-gray-700">
                  {transaction.reason}
                </td>
                <td className="py-2 px-4">
                  <div className="flex items-center">
                    <CountryFlag country={transaction.country} />
                    <span className="text-gray-700">
                      {transaction.beneficiary}
                    </span>
                  </div>
                </td>
                <td className="py-2 px-4 text-gray-700">
                  {transaction.amount}
                </td>
                <td className="py-2 px-4 text-gray-700">{transaction.date}</td>
                <td className="py-2 px-4">
                  <StatusBadge status={transaction.status} />
                </td>
                <td className="font-bold pr-4 cursor-pointer">...</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {/* Pagination -mary own */}
      {/* <div className="flex items-center justify-between mt-6">
        <div className="text-sm text-gray-600">
          Page {pagination.currentPage} of {pagination.totalPages}
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={pagination.prevPage}
            disabled={!pagination.hasPrev}
            className={`p-2 rounded border ${
              pagination.hasPrev
                ? "bg-white hover:bg-gray-50 border-gray-300 text-gray-700"
                : "bg-gray-100 border-gray-200 text-gray-400 cursor-not-allowed"
            }`}
          >
            <ChevronLeft className="w-4 h-4" />
          </button>

          <button
            onClick={pagination.nextPage}
            disabled={!pagination.hasNext}
            className={`p-2 rounded border ${
              pagination.hasNext
                ? "bg-white hover:bg-gray-50 border-gray-300 text-gray-700"
                : "bg-gray-100 border-gray-200 text-gray-400 cursor-not-allowed"
            }`}
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div> */}

      {/* Pagination - Displaying clickable page numbers */}
      {/* Pagination - Displaying clickable page numbers */}
      <div className="flex items-center justify-between mt-6">
        {/* Page indicator */}
        <div className="text-sm text-gray-600">
          Page {pagination.currentPage} of {pagination.totalPages}
        </div>

        <div className="flex items-center gap-2">
          {/* Left arrow */}
          <button
            onClick={() => pagination.goToPage(1)}
            className="p-2 text-gray-500"
          >
            &laquo;
          </button>

          {/* Page numbers */}
          {[...Array(Math.min(pagination.totalPages, 5))].map((_, i) => {
            const pageNumber = pagination.currentPage + i;
            if (pageNumber <= pagination.totalPages) {
              return (
                <button
                  key={pageNumber}
                  onClick={() => pagination.goToPage(pageNumber)}
                  className={`p-2 text-sm ${
                    pagination.currentPage === pageNumber
                      ? "text-gray-800"
                      : "text-gray-600"
                  }`}
                >
                  {pageNumber}
                </button>
              );
            }
          })}

          {/* Right arrow */}
          <button
            onClick={() => pagination.goToPage(pagination.currentPage + 5)}
            className="p-2 text-gray-500"
          >
            &raquo;
          </button>
        </div>
      </div>

      <Outlet />
    </div>
  );
}