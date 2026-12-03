import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api, { describeError } from '../lib/api';
import { formatDate } from '../lib/format';
import PageHeader from '../components/PageHeader.jsx';
import Spinner from '../components/Spinner.jsx';
import EmptyState from '../components/EmptyState.jsx';
import { useToast } from '../components/Toast.jsx';

export default function DashboardPage() {
  const toast = useToast();
  const [data, setData] = useState(null);

  useEffect(() => {
    api
      .get('/stats')
      .then((res) => setData(res.data))
      .catch((err) => {
        console.error(err);
        toast.error(describeError(err));
      });
  }, []);

  if (!data) return <Spinner />;
  const { summary, upcoming } = data;
  const cards = [
    { label: 'Books', value: summary.books, to: '/books' },
    { label: 'Members', value: summary.members, to: '/members' },
    { label: 'Open loans', value: summary.open_loans, to: '/loans' },
    { label: 'Overdue', value: summary.overdue, to: '/loans', tone: 'danger' },
  ];

  return (
    <>
      <PageHeader title="Dashboard" subtitle="Today at a glance" />
      <div className="stat-grid">
        {cards.map((card) => (
          <Link key={card.label} to={card.to} className={`stat-card ${card.tone === 'danger' && card.value ? 'stat-danger' : ''}`}>
            <div className="stat-value">{card.value}</div>
            <div className="stat-label">{card.label}</div>
          </Link>
        ))}
      </div>
      <section className="card">
        <h2 className="card-title">Next due</h2>
        {upcoming.length === 0 ? (
          <EmptyState title="Nothing open" message="There are no open loans right now." />
        ) : (
          <table className="table">
            <thead>
              <tr><th>Book</th><th>Member</th><th>Due</th></tr>
            </thead>
            <tbody>
              {upcoming.map((u) => (
                <tr key={u.id}>
                  <td>{u.book_name}</td>
                  <td>{u.member_name}</td>
                  <td>{formatDate(u.due_on)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>
    </>
  );
}
