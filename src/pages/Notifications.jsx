/** @format */

import React from 'react';
import useGet from '../hooks/useGet';
import { post as apiPost, patch as apiPatch } from '../services/api';
import Modal from '../Components/atoms/Modal';
import Loader from '../Components/atoms/Loader';
import Badge from '../Components/atoms/Badge';
import Avatar from '../Components/atoms/Avatar';
import Icon from '../Components/atoms/Icon';
import { timeAgo } from '../utils/timeAgo';

const Notifications = () => {
  const { data, loading, error, refetch } = useGet('/api/notifications');

  // Modal state for viewing a notification
  const [selected, setSelected] = React.useState(null);
  const [modalOpen, setModalOpen] = React.useState(false);
  const [pulsingIds, setPulsingIds] = React.useState(new Set());
  const [markingAllRead, setMarkingAllRead] = React.useState(false);

  // Get CSRF token helper
  const getCsrfToken = () => {
    const getCookie = (name) => {
      const match = document.cookie.match(new RegExp('(^| )' + name + '=([^;]+)'));
      return match ? match[2] : null;
    };
    return getCookie('csrftoken') || getCookie('X-CSRFTOKEN');
  };

  // Mark single notification as read
  const markAsRead = async (item) => {
    if (item.is_read) return; // Already read
    
    try {
      setPulsingIds((prev) => new Set(prev).add(item.id));
      
      const csrf = getCsrfToken();
      await apiPatch(
        `/api/notifications/${item.id}/read/`,
        {},
        csrf ? { headers: { 'X-CSRFToken': csrf, 'X-CSRFTOKEN': csrf } } : undefined
      );
      
      // Locally mark as read
      if (typeof item.is_read === 'boolean') item.is_read = true;
      
      // Refresh list
      try { await refetch?.(); } catch { /* ignore */ }
      
      // Remove pulse animation
      setTimeout(() => {
        setPulsingIds((prev) => {
          const n = new Set(prev);
          n.delete(item.id);
          return n;
        });
      }, 900);
    } catch (err) {
      console.warn('Failed to mark notification as read', err);
    }
  };

  // Mark all notifications as read
  const markAllAsRead = async () => {
    try {
      setMarkingAllRead(true);
      const csrf = getCsrfToken();
      
      await apiPost(
        '/api/notifications/read-all/',
        {},
        csrf ? { headers: { 'X-CSRFToken': csrf, 'X-CSRFTOKEN': csrf } } : undefined
      );
      
      // Refresh list
      await refetch?.();
    } catch (err) {
      console.warn('Failed to mark all notifications as read', err);
    } finally {
      setMarkingAllRead(false);
    }
  };

  const renderList = () => {
    const items = Array.isArray(data) ? data : [];

    // filter out notifications with no message
    const visible = items.filter((it) => it.message !== null && it.message !== undefined && it.message !== '');

    if (!visible.length) {
      return (
        <div className="text-center py-28 text-gray-400">
          <div className="flex justify-center mb-4">
            <div className="w-20 h-20 bg-gradient-to-br from-blue-50 to-purple-50 rounded-full flex items-center justify-center">
              <Icon name="notification" size={40} color="primary" />
            </div>
          </div>
          <p className="text-2xl font-semibold text-gray-700 mb-2">You're all caught up!</p>
          <p className="text-base">No notifications at the moment — we'll let you know when there's something new.</p>
        </div>
      );
    }

    return (
      <ul className="space-y-3">
        {visible.map((item) => (
          <li
            key={item.id}
            className={`bg-white border rounded-xl p-5 shadow-sm transition-all duration-300 hover:shadow-lg flex items-start gap-4 cursor-pointer group ${
              item.is_read 
                ? 'opacity-90 border-gray-200' 
                : 'border-blue-200 bg-gradient-to-r from-blue-50/30 to-purple-50/30'
            } ${pulsingIds.has(item.id) ? 'animate-pulse' : ''}`}
            onClick={async (e) => {
              e.preventDefault();
              e.stopPropagation();
              
              // Mark as read if not already read
              if (!item.is_read) {
                await markAsRead(item);
              }
              
              // Open modal
              setSelected(item);
              setModalOpen(true);
            }}
          >
            <div className="flex-none">
              <div className={`relative ${!item.is_read ? 'after:absolute after:top-0 after:right-0 after:w-3 after:h-3 after:bg-blue-500 after:rounded-full after:animate-ping after:opacity-75' : ''}`}>
                <Avatar alt={item.recipient || 'U'} size="md" src={null} />
              </div>
            </div>

            <div className="flex-1 min-w-0">
              <div className="flex items-start justify-between gap-3 mb-2">
                <div className="flex items-center gap-2 flex-wrap">
                  <h4 className="text-base font-semibold text-gray-800 group-hover:text-blue-600 transition-colors">
                    {item.title || 'Notification'}
                  </h4>
                  {!item.is_read && (
                    <Badge variant="primary" className="uppercase text-xs px-2 py-0.5 bg-blue-500 text-white">
                      New
                    </Badge>
                  )}
                </div>

                <div className="text-xs text-gray-400 whitespace-nowrap flex-shrink-0">
                  {item.created_at ? timeAgo(item.created_at) : '-'}
                </div>
              </div>

              <p className="text-sm text-gray-600 leading-relaxed line-clamp-2">{item.message}</p>
            </div>
          </li>
        ))}
      </ul>
    );
  };

  return (
    <div className="max-w-5xl mx-auto mt-6 px-4 pb-8">
      {/* Header Section with Gradient */}
      <div className="bg-gradient-to-r from-blue-600 to-purple-600 p-6 rounded-2xl shadow-lg mb-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-white/20 backdrop-blur-sm rounded-xl">
              <Icon name="notification" size={24} color="white" />
            </div>
            <div>
              <h2 className="text-2xl font-bold text-white mb-1">Notifications</h2>
              <p className="text-blue-100 text-sm">Stay updated with all your alerts and messages</p>
            </div>
          </div>
          
          {/* Mark All as Read Button */}
          {data && Array.isArray(data) && data.some(item => !item.is_read && item.message) && (
            <button
              onClick={markAllAsRead}
              disabled={markingAllRead}
              className="bg-white/20 hover:bg-white/30 disabled:opacity-50 disabled:cursor-not-allowed text-white border border-white/40 backdrop-blur-sm transition-all duration-300 px-4 py-2 rounded-lg font-medium flex items-center gap-2 whitespace-nowrap"
            >
              {markingAllRead ? (
                <>
                  <Loader size="sm" />
                  <span className="text-sm">Marking...</span>
                </>
              ) : (
                <>
                  <Icon name="check" size={18} />
                  <span className="text-sm">Mark all as read</span>
                </>
              )}
            </button>
          )}
        </div>
      </div>

      {/* Notifications List Container */}
      <div className="bg-white/50 backdrop-blur-sm rounded-2xl shadow-sm p-6 min-h-[400px]"> 
        {loading ? (
          <div className="py-20 flex flex-col items-center justify-center">
            <Loader />
            <p className="mt-4 text-gray-500 text-sm">Loading your notifications...</p>
          </div>
        ) : error ? (
          <div className="py-20 text-center">
            <div className="flex justify-center mb-4">
              <div className="w-16 h-16 bg-red-50 rounded-full flex items-center justify-center">
                <Icon name="error" size={32} color="danger" />
              </div>
            </div>
            <p className="text-red-600 font-semibold text-lg">Failed to load notifications</p>
            <p className="text-gray-500 text-sm mt-2">Please try again later</p>
          </div>
        ) : (
          renderList()
        )}
      </div>

      {/* Modal for viewing notification details */}
      {modalOpen && selected && (
        <Modal
          title={selected.title}
          message={selected.message}
          onClose={() => setModalOpen(false)}
          onContinue={() => setModalOpen(false)}
          primaryActionLabel='Close'
        />
      )}
    </div>
  );
};

export default Notifications;
