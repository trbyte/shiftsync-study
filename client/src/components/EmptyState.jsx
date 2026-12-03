import React from 'react';

export default function EmptyState({ title, message, action }) {
  return (
    <div className="empty">
      <div className="empty-title">{title}</div>
      {message && <p className="muted">{message}</p>}
      {action}
    </div>
  );
}
