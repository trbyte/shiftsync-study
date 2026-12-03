import React from 'react';

export default function StatusBadge({ status, overdue }) {
  if (overdue) return <span className="badge badge-danger">Overdue</span>;
  if (status === 'completed') return <span className="badge badge-muted">Completed</span>;
  return <span className="badge badge-ok">Scheduled</span>;
}
