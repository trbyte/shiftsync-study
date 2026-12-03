import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import api, { describeError } from '../lib/api';
import { formatDate, formatMoney } from '../lib/format';
import PageHeader from '../components/PageHeader.jsx';
import FormField from '../components/FormField.jsx';
import StatusBadge from '../components/StatusBadge.jsx';
import Spinner from '../components/Spinner.jsx';
import EmptyState from '../components/EmptyState.jsx';
import { useToast } from '../components/Toast.jsx';

export default function MemberDetailPage() {
  const { id } = useParams();
  const toast = useToast();
  const [form, setForm] = useState(null);
  const [history, setHistory] = useState([]);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    api
      .get(`/members/${id}`)
      .then((res) => {
        const { history: rows, ...member } = res.data;
        setForm(member);
        setHistory(rows);
      })
      .catch((err) => {
        console.error(err);
        toast.error(describeError(err));
      });
  }, [id]);

  const set = (field) => (ev) => setForm({ ...form, [field]: ev.target.value });

  const save = async (ev) => {
    ev.preventDefault();
    setSaving(true);
    try {
      const res = await api.put(`/members/${id}`, form);
      setForm({ ...form, ...res.data });
      toast.success('Profile updated');
    } catch (err) {
      console.error(err);
      toast.error(describeError(err));
    } finally {
      setSaving(false);
    }
  };

  if (!form) return <Spinner />;

  return (
    <>
      <div className="crumbs">
        <Link to="/members">Members</Link> / <span>{form.full_name}</span>
      </div>
      <PageHeader title={form.full_name} subtitle={`Joined ${formatDate(form.joined_on)}`} />
      <div className="two-col">
        <section className="card">
          <h2 className="card-title">Profile</h2>
          <form className="form-grid" onSubmit={save}>
          <FormField label="Full name" required>
          <input type="text" value={form.full_name ?? ''} onChange={set('full_name')} required />
        </FormField>
        <FormField label="Email" required>
          <input type="email" value={form.email ?? ''} onChange={set('email')} required />
        </FormField>
        <FormField label="Phone">
          <input type="text" value={form.phone ?? ''} onChange={set('phone')} />
        </FormField>
        <FormField label="Membership" required>
          <select value={form.membership_type ?? ''} onChange={set('membership_type')} required>
            <option value="standard">Standard</option>
            <option value="student">Student</option>
            <option value="senior">Senior</option>
          </select>
        </FormField>
            <div className="form-actions">
              <button className="btn btn-primary" type="submit" disabled={saving}>
                {saving ? 'Saving…' : 'Save profile'}
              </button>
            </div>
          </form>
        </section>
        <section className="card">
          <h2 className="card-title">History</h2>
          {history.length === 0 ? (
            <EmptyState title="No loans yet" />
          ) : (
            <table className="table">
              <thead>
                <tr><th>Book</th><th>Due</th><th className="num">Fine</th><th>Status</th></tr>
              </thead>
              <tbody>
                {history.map((h) => (
                  <tr key={h.id}>
                    <td>{h.book_name}</td>
                    <td>{formatDate(h.due_on)}</td>
                    <td className="num">{formatMoney(h.fine_amount)}</td>
                    <td><StatusBadge status={h.status} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </section>
      </div>
    </>
  );
}
