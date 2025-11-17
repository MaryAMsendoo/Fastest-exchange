/** @format */

import React from 'react';
import useGet from '../hooks/useGet';
import { post as apiPost } from '../services/api';
import Modal from '../Components/atoms/Modal';
import Loader from '../Components/atoms/Loader';
import Badge from '../Components/atoms/Badge';
import Avatar from '../Components/atoms/Avatar';
import Icon from '../Components/atoms/Icon';
import { timeAgo } from '../utils/timeAgo';

const Notifications = () => {
  const { data, loading, error, refetch } = useGet('/api/admin/notifications');

  // Modal state for viewing a notification
  const [selected, setSelected] = React.useState(null);
  const [modalOpen, setModalOpen] = React.useState(false);
  const [_modalLoading, setModalLoading] = React.useState(false);
  const [pulsingIds, setPulsingIds] = React.useState(new Set());

  const renderList = () => {
    const items = Array.isArray(data) ? data : [];

    // filter out notifications with no message
    const visible = items.filter((it) => it.message !== null && it.message !== undefined && it.message !== '');

    if (!visible.length) {
      return (
        <div className="text-center py-28 text-gray-500">
          <p className="text-2xl mb-2">You're all caught up</p>
          <p>No notifications at the moment — we'll let you know when there's something new.</p>
        </div>
      );
    }

    return (
      <ul className="space-y-4">
        {visible.map((item) => (
          <li
            key={item.id}
            className={`bg-white border rounded-lg p-4 shadow-sm transition hover:shadow-md flex items-start gap-4 ${item.is_read ? 'opacity-80' : 'ring-1 ring-pink-50'}`}
            onClick={async (e) => {
              e.preventDefault();
              e.stopPropagation();
              // open modal and call admin post endpoint
              setSelected(item);
              setModalOpen(true);

              // run POST action (as requested) when modal opens, but do it silently
              try {
                setModalLoading(true);
                const payload = {
                  title: item.title || 'Notification',
                  message: item.message || '',
                  is_read: true,
                  user: item.user ?? item.user_id ?? item.userId ?? 0,
                  id: item.id,
                };
                // Try to add CSRF token if present (similar to provided curl)
                const getCookie = (name) => {
                  const match = document.cookie.match(new RegExp('(^| )' + name + '=([^;]+)'));
                  return match ? match[2] : null;
                };

                const csrf = getCookie('csrftoken') || getCookie('X-CSRFTOKEN');

                // Add this ID to the pulsing set so it shows a brief pulse animation
                setPulsingIds((prev) => new Set(prev).add(item.id));

                // Send the mark-as-read POST; use the exported `post` helper so our
                // withJsonHeader wrapper is applied (ensures Content-Type is set)
                // and attach CSRF token using the Django convention `X-CSRFToken`.
                console.debug('Notifications: marking read', item.id, 'csrf present', !!csrf);
                await apiPost(
                  '/api/admin/notifications',
                  payload,
                  csrf
                    ? { headers: { 'X-CSRFToken': csrf, 'X-CSRFTOKEN': csrf } }
                    : undefined
                );
                // Do this silently: no toasts
                // locally mark as read
                if (typeof item.is_read === 'boolean') item.is_read = true;
                // refresh list silently once the post completes
                try { await refetch?.(); } catch { /* ignore */ }

                // keep pulse visible briefly before removing
                setTimeout(() => {
                  setPulsingIds((prev) => {
                    const n = new Set(prev);
                    n.delete(item.id);
                    return n;
                  });
                }, 900);
              } catch (err) {
                // silent failure: log to console but don't show toast
                console.warn('Failed to record notification', err);
              } finally {
                setModalLoading(false);
              }
            }}
          >
            <div className="flex-none">
              <Avatar alt={item.recipient || 'U'} size="md" src={null} />
            </div>

            <div className={`flex-1 ${pulsingIds.has(item.id) ? 'animate-pulse' : ''}`}>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <h4 className="text-base font-semibold text-gray-800">{item.title || 'Notification'}</h4>
                  {!item.is_read && <Badge variant="primary" className="uppercase text-xs">New</Badge>}
                </div>

                <div className="text-xs text-gray-400">{item.created_at ? timeAgo(item.created_at) : '-'}</div>
              </div>

              <p className="mt-2 text-sm text-gray-600">{item.message}</p>
            </div>
          </li>
        ))}
      </ul>
    );
  };

  return (
    <div className="max-w-4xl mx-auto mt-4">
      <div className="bg-white p-4 rounded-lg shadow-sm flex items-center gap-3 mb-4">
        <div className="p-2 bg-blue-50 rounded-md">
          <Icon name="notification" size={20} color="primary" />
        </div>
        <div>
          <h2 className="text-lg font-semibold">Notifications</h2>
          <p className="text-sm text-gray-500">All updates, messages and system alerts</p>
        </div>
      </div>

      <div className="bg-[var(--page-bg-color)] p-4 rounded-lg min-h-[300px]"> 
        {loading ? (
          <div className="py-16">
            <Loader />
          </div>
        ) : error ? (
          <div className="py-16 text-center text-red-500">Failed to load notifications.</div>
        ) : (
          renderList()
        )}
      </div>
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
