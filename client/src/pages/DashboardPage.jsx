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
    { label: 'Doctors', value: summary.doctors, to: '/doctors' },
    { label: 'Patients', value: summary.patients, to: '/patients' },
    { label: 'Open appointments', value: summary.open_appointments, to: '/appointments' },
    { label: 'Overdue', value: summary.overdue, to: '/appointments', tone: 'danger' },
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
          <EmptyState title="Nothing open" message="There are no open appointments right now." />
        ) : (
          <table className="table">
            <thead>
              <tr><th>Doctor</th><th>Patient</th><th>Scheduled for</th></tr>
            </thead>
            <tbody>
              {upcoming.map((u) => (
                <tr key={u.id}>
                  <td>{u.doctor_name}</td>
                  <td>{u.patient_name}</td>
                  <td>{formatDate(u.scheduled_for)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>
    </>
  );
}
