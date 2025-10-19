// ToastContainer.jsx
import React from 'react';
import Toast from './Toast';

const POSITIONS = {
  'top-right': 'top-4 right-4',
  'top-left': 'top-4 left-4',
  'bottom-right': 'bottom-18 right-4',
  'bottom-left': 'bottom-8 left-4',
  'top-center': 'top-4 left-1/2 -translate-x-1/2',
  'bottom-center': 'bottom-5 left-1/2 -translate-x-1/2',
};

export function ToastContainer({ toasts, onRemove }) {
  // group toasts by position
  const grouped = toasts.reduce((acc, t) => {
    const pos = t.position || 'top-right';
    acc[pos] = acc[pos] || [];
    acc[pos].push(t);
    return acc;
  }, {});

  return (
    <>
      {Object.entries(grouped).map(([position, list]) => (
        <div
          key={position}
          className={`fixed ${POSITIONS[position]} flex flex-col gap-3 z-50`}
        >
          {list.map((t) => (
            <Toast key={t.id} {...t} onClose={() => onRemove(t.id)} />
          ))}
        </div>
      ))}
    </>
  );
}
