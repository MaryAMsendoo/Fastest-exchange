import React, { useState, useMemo, useEffect, useRef, useCallback } from 'react';
import { Download, Search } from 'lucide-react';
import { NavLink, Outlet } from 'react-router-dom';
import FlagNGN from '../assets/svg/ngn.svg';
import FlagUSD from '../assets/svg/usd.svg';
import FlagUGX from '../assets/svg/ugx.svg';
import FlagXAF from '../assets/svg/xaf.svg';
import useGet from '../hooks/useGet';
import Loader from '../Components/atoms/Loader';
 
const TABS = ['All', 'Processing', 'Completed', 'Failed'];

const SUCCESS_STATES = ['success', 'successful', 'completed', 'complete', 'done', 'approved', 'paid', '2'];
const PROCESSING_STATES = ['processing', 'processed', 'pending', 'initiated', 'initiated ', 'initiating', 'in-progress', 'in progress', 'queued', 'created', 'waiting', '0', '1'];
const FAILURE_STATES = ['failed', 'fail', 'declined', 'rejected', 'cancelled', 'canceled', 'error', 'expired', '3'];

const toTitleCase = (value) => {
  if (!value) return '';
  const lower = String(value).toLowerCase();
  return lower.charAt(0).toUpperCase() + lower.slice(1);
};

const normaliseStatus = (value) => {
  const raw = String(value ?? '').trim().toLowerCase();

  if (SUCCESS_STATES.includes(raw)) {
    return { label: 'Successful', group: 'Successful' };
  }

  if (FAILURE_STATES.includes(raw)) {
    return { label: 'Failed', group: 'Failed' };
  }

  if (PROCESSING_STATES.includes(raw) || !raw) {
    return { label: 'Processing', group: 'Processing' };
  }

  const fallback = toTitleCase(raw);
  return {
    label: fallback || 'Processing',
    group: 'Processing',
  };
};

const filterTransactionsByStatus = (transactions, activeTab) => {
  const byGroup = (group) => transactions.filter((t) => (t.statusGroup || t.status) === group);

  switch (activeTab) {
    case 'Processing':
      return byGroup('Processing');
    case 'Failed':
      return byGroup('Failed');
    case 'Completed':
      return byGroup('Successful');
    case 'All':
    default:
      return transactions;
  }
};

const FLAG_ICONS = {
  NG: FlagNGN,
  NGN: FlagNGN,
  US: FlagUSD,
  USA: FlagUSD,
  USD: FlagUSD,
  CM: FlagXAF,
  XAF: FlagXAF,
  UG: FlagUGX,
  UGA: FlagUGX,
  UGX: FlagUGX,
};

const COUNTRY_NAMES = {
  NG: 'Nigeria',
  NGN: 'Nigeria',
  US: 'United States',
  USA: 'United States',
  USD: 'United States',
  CM: 'Cameroon',
  XAF: 'Cameroon',
  UG: 'Uganda',
  UGA: 'Uganda',
  UGX: 'Uganda',
};

const getTransactionList = (payload) => {
  if (!payload) return [];
  if (Array.isArray(payload)) return payload;

  const candidates = [
    payload?.results,
    payload?.data?.results,
    payload?.data?.data,
    payload?.data?.items,
    payload?.data,
    payload?.items,
    payload?.transactions,
    payload?.raw_data?.data?.results,
    payload?.raw_data?.data,
    payload?.raw_data,
  ];

  const directMatch = candidates.find(Array.isArray);
  if (Array.isArray(directMatch)) {
    return directMatch;
  }

  const nestedMatch = Object.values(payload).find(Array.isArray);
  return Array.isArray(nestedMatch) ? nestedMatch : [];
};

const formatDate = (value) => {
  if (!value) return 'N/A';

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return 'N/A';
  }

  return date.toLocaleDateString();
};

const formatAmount = (value, currency) => {
  if (value === null || value === undefined) {
    return 'N/A';
  }

  if (typeof value === 'string' && value.trim() === '-') {
    return 'N/A';
  }

  const numeric = Number(
    typeof value === 'string' ? value.replace(/,/g, '') : value
  );
  if (!Number.isFinite(numeric)) {
    return 'N/A';
  }

  const currencyCode = (currency || '').toUpperCase();

  try {
    if (currencyCode && currencyCode.length === 3) {
      return new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: currencyCode,
      }).format(numeric);
    }

    return new Intl.NumberFormat('en-US', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(numeric);
  } catch (error) {
    console.error('Amount formatting failed:', error);
    return numeric.toLocaleString();
  }
};

const normaliseCountry = (value) => {
  if (!value || typeof value !== 'string') {
    return '';
  }

  return value.trim().toUpperCase();
};

const buildTransactionModel = (transaction, index) => {
  const statusInfo = normaliseStatus(
    transaction?.status ??
      transaction?.transaction_status ??
      transaction?.state ??
      transaction?.status_label ??
      transaction?.transactionStatus
  );

  const resolvedCurrency =
    transaction?.currency ??
    transaction?.currency_code ??
    transaction?.origin_currency ??
    transaction?.target_currency ??
    transaction?.amount_currency;

  return {
    id:
      transaction?.id ??
      transaction?.transaction_id ??
      transaction?.reference ??
      transaction?.transaction_reference ??
      `txn-${index + 1}`,
    reason:
      transaction?.reason ??
      transaction?.details ??
      transaction?.description ??
      transaction?.narration ??
      transaction?.transaction_type ??
      transaction?.title ??
      `Transaction ${index + 1}`,
    beneficiary:
      transaction?.beneficiary ??
      transaction?.beneficiary_name ??
      transaction?.receiver_name ??
      transaction?.recipient_name ??
      transaction?.customer_name ??
      transaction?.user_email ??
      'N/A',
    amount: formatAmount(
      transaction?.amount ??
        transaction?.amount_local ??
        transaction?.amount_sent ??
        transaction?.amount_received ??
        transaction?.value ??
        transaction?.total_amount,
      resolvedCurrency
    ),
    date: formatDate(
      transaction?.created_at ??
        transaction?.createdAt ??
        transaction?.date ??
        transaction?.transaction_date ??
        transaction?.updated_at
    ),
    status: statusInfo.label,
    statusGroup: statusInfo.group,
    country: normaliseCountry(
      transaction?.country ??
        transaction?.destination_country ??
        transaction?.receiver_country ??
        transaction?.beneficiary_country ??
        transaction?.source_country
    ),
  };
};

function CountryFlag({ country }) {
  const normalizedCountry = country?.toUpperCase?.() || '';
  const flagSrc = FLAG_ICONS[normalizedCountry];

  if (!flagSrc) {
    return <span className="text-lg mr-2">🌍</span>;
  }

  const altText = COUNTRY_NAMES[normalizedCountry] || normalizedCountry;

  return (
    <img
      src={flagSrc}
      alt={`Flag of ${altText}`}
      className="w-6 h-6 mr-2"
      loading="lazy"
    />
  );
}

function StatusBadge({ status, intent }) {
  const getStatusStyle = (value) => {
    switch (value) {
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
  
  const resolvedIntent = intent || status;

  return <span className={`text-sm font-medium ${getStatusStyle(resolvedIntent)}`}>• {status}</span>;
}

// Pagination hook
function usePagination(data, itemsPerPage = 10) {
  const [currentPage, setCurrentPage] = useState(1);
  
  const paginationData = useMemo(() => {
    const totalPages = Math.max(1, Math.ceil(data.length / itemsPerPage));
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

  useEffect(() => {
    const totalPages = Math.max(1, Math.ceil(data.length / itemsPerPage));

    if (currentPage > totalPages) {
      setCurrentPage(totalPages);
    }
  }, [data, itemsPerPage, currentPage]);
  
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
  const [searchTerm, setSearchTerm] = useState('');
  const tabRefs = useRef([]);
  const [indicatorStyle, setIndicatorStyle] = useState({ width: 0, left: 0 });
  const { data: transactionsData, loading, error } = useGet('/api/transactions/');

  const transactions = useMemo(() => {
    const list = getTransactionList(transactionsData);
    if (!Array.isArray(list)) {
      return [];
    }

    return list.map((item, index) => buildTransactionModel(item, index));
  }, [transactionsData]);

  const updateIndicator = useCallback(() => {
    const activeIndex = TABS.indexOf(activeTab);
    const activeElement = tabRefs.current[activeIndex];

    if (activeElement) {
      const { offsetWidth, offsetLeft } = activeElement;
      setIndicatorStyle({ width: offsetWidth, left: offsetLeft });
    }
  }, [activeTab]);

  useEffect(() => {
    updateIndicator();

    if (typeof window === 'undefined') {
      return undefined;
    }

    const handleResize = () => updateIndicator();
    window.addEventListener('resize', handleResize);

    return () => {
      window.removeEventListener('resize', handleResize);
    };
  }, [updateIndicator]);
  
  // Filter transactions based on active tab
  const filteredTransactions = useMemo(() => {
    const byStatus = filterTransactionsByStatus(transactions, activeTab);

    if (!searchTerm.trim()) {
      return byStatus;
    }

    const lowerSearch = searchTerm.trim().toLowerCase();

    return byStatus.filter((transaction) => {
      const fieldsToSearch = [
        transaction.reason,
        transaction.beneficiary,
        transaction.amount,
        transaction.date,
        transaction.status,
        transaction.country,
      ];

      return fieldsToSearch.some((field) =>
        String(field).toLowerCase().includes(lowerSearch)
      );
    });
  }, [activeTab, searchTerm, transactions]);

  // const filteredTransactions = useMemo(() => {
  //   return filterTransactionsByStatus(apiTransactions || [], activeTab);
  // }, [apiTransactions, activeTab]);
  
  
  const pagination = usePagination(filteredTransactions, 10);
  
  const handleTabChange = (tab) => {
    setActiveTab(tab);
    setSelectedTransactions(new Set()); // Clear selections when changing tabs
  };
  
  // const handleSelectAll = (checked) => {
  //   if (checked) {
  //     const allIds = new Set(pagination.currentData.map(t => t.id));
  //     setSelectedTransactions(allIds);
  //   } else {
  //     setSelectedTransactions(new Set());
  //   }
  // };
  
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

  const isFilteredView = activeTab !== 'All' || Boolean(searchTerm.trim());
  const showEmptyState = !loading && !error && pagination.currentData.length === 0;
  const showLoader = loading;
  
  return (
    <div className="bg-white p-12 rounded-lg">
      {showLoader && <Loader />}
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 mb-4">
        <h2 className="text-4xl font-bold text-[var(--primary-color)]">
          Transaction History
        </h2>
        <div className="relative group">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400 transition-transform duration-200 group-focus-within:scale-110" />
          <input
            type="text"
            value={searchTerm}
            onChange={(event) => setSearchTerm(event.target.value)}
            placeholder="Search transactions"
            className="pl-11 pr-4 py-2 border border-gray-200 rounded-md text-sm text-gray-700 min-w-[320px] md:min-w-[380px] transition-all duration-200 transform focus:outline-none focus:ring-2 focus:ring-[var(--primary-color)] focus:border-transparent focus:shadow-lg focus:-translate-y-0.5 focus:scale-[1.02]"
          />
        </div>
      </div>
      {/* Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-4 mb-6 border-b border-gray-300 pb-3">
        <div className="relative flex gap-8 text-sm pb-3">
          <span
            className="pointer-events-none absolute bottom-0 h-1 rounded-full bg-[#e53e3e] transition-all duration-300 ease-out"
            style={{
              width: indicatorStyle.width,
              transform: `translateX(${indicatorStyle.left}px)`,
              opacity: indicatorStyle.width ? 1 : 0,
            }}
          />
          {TABS.map((tab, index) => (
            <button
              key={tab}
              type="button"
              ref={(element) => {
                tabRefs.current[index] = element;
              }}
              onClick={() => handleTabChange(tab)}
              className={`relative px-4 pb-3 text-sm font-medium transition-colors duration-200 ${
                activeTab === tab
                  ? "text-[#1a365d]"
                  : "text-gray-500 hover:text-[#1a365d]"
              }`}
              aria-pressed={activeTab === tab}
            >
              {tab}
            </button>
          ))}
        </div>

        <NavLink to="download">
          <button className="bg-[var(--primary-color)] cursor-pointer text-white px-4 py-2 rounded-lg flex items-center gap-2 hover:bg-[#2d4a6b] transition-colors">
            <Download className="w-4 h-4" />
            Download Statement
          </button>
        </NavLink>
      </div>
      {/* Show filtered results count */}
      {activeTab !== "All" && (
        <div className="mb-4 text-sm text-gray-600">
          Showing {filteredTransactions.length} {activeTab.toLowerCase()}{" "}
          transactions
        </div>
      )}
      {error && (
        <div className="mb-4 text-sm text-red-600">
          Error loading transactions: {error}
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
              {/* <th className="text-left py-3 px-2 font-medium text-gray-700">
                <input
                  type="checkbox"
                  checked={allCurrentSelected}
                  onChange={(e) => handleSelectAll(e.target.checked)}
                  className="rounded border-gray-300"
                />
              </th> */}
              <th className="text-left py-3 px-4 font-[600] text-black-700">
                Reason
              </th>
              <th className="text-left py-3 px-4 font-[600] text-black-700">
                Beneficiary
              </th>
              <th className="text-left py-3 px-4 font-[600] text-black-700">
                Amount
              </th>
              <th className="text-left py-3 px-4 font-[600] text-black-700">
                Date
              </th>
              <th className="text-left py-3 px-4 font-[600] text-black-700">
                Status
              </th>
            </tr>
          </thead>
          <tbody>
            {showEmptyState ? (
              <tr>
                <td colSpan={6} className="py-12 px-4 text-center text-gray-500">
                  <div className="flex flex-col items-center gap-3">
                    <div className="flex h-12 w-12 items-center justify-center rounded-full bg-gray-100 text-gray-400">
                      <Search className="w-6 h-6" />
                    </div>
                    <p className="text-base font-medium">No transactions found</p>
                    <p className="text-sm text-gray-400 max-w-xs">
                      Try adjusting your search or switching tabs to see more transactions.
                    </p>
                    {isFilteredView && (
                      <button
                        onClick={() => {
                          setSearchTerm('');
                          setActiveTab('All');
                        }}
                        className="mt-2 px-4 py-1.5 text-sm font-medium text-[var(--primary-color)] border border-[var(--primary-color)] rounded-md transition duration-200 transform hover:bg-[var(--primary-color)] hover:text-white hover:-translate-y-0.5 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-[var(--primary-color)] active:scale-95"
                      >
                        Reset filters
                      </button>
                    )}
                  </div>
                </td>
              </tr>
            ) : (
              pagination.currentData.map((transaction, index) => (
                <tr
                  key={transaction.id}
                  className={`${
                    index % 2 === 0 ? "bg-white" : "bg-gray-50"
                  } border-b border-gray-100 hover:bg-gray-50`}
                >
                  {/* <td className="py-2 px-2">
                    <input
                      type="checkbox"
                      checked={selectedTransactions.has(transaction.id)}
                      onChange={(e) =>
                        handleSelectTransaction(transaction.id, e.target.checked)
                      }
                      className="rounded border-gray-300"
                    />
                  </td> */}
                  <td className="py-2 px-8 text-black-400">
                    {transaction.reason}
                  </td>
                  <td className="py-2 px-4">
                    <div className="flex items-center">
                      <CountryFlag country={transaction.country} />
                      <span className="text-black-400">
                        {transaction.beneficiary}
                      </span>
                    </div>
                  </td>
                  <td className="py-2 px-4 text-black-400">
                    {transaction.amount}
                  </td>
                  <td className="py-2 px-4 text-black-400">{transaction.date}</td>
                  <td className="py-2 px-4">
                    <StatusBadge status={transaction.status} intent={transaction.statusGroup} />
                  </td>
                  <td className="font-bold pr-4 cursor-pointer">...</td>
                </tr>
              ))
            )}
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