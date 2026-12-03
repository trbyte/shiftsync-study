import React from 'react';

export default function StatusBadge({ status, overdue }) {
  if (overdue) return <span className="badge badge-danger">Overdue</span>;
  if (status === 'returned') return <span className="badge badge-muted">Returned</span>;
  return <span className="badge badge-ok">Active</span>;
}
