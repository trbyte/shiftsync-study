import React, { useEffect, useState } from 'react';
import api, { describeError } from '../lib/api';
import { formatDate, formatMoney, toInputDate } from '../lib/format';
import PageHeader from '../components/PageHeader.jsx';
import Modal from '../components/Modal.jsx';
import FormField from '../components/FormField.jsx';
import StatusBadge from '../components/StatusBadge.jsx';
import Spinner from '../components/Spinner.jsx';
import EmptyState from '../components/EmptyState.jsx';
import { useToast } from '../components/Toast.jsx';

const EMPTY = { book_id: '', member_id: '', due_on: '', fine_amount: '' };
const FILTERS = [
  { value: '', label: 'All' },
  { value: 'active', label: 'Active' },
  { value: 'returned', label: 'Returned' },
];

export default function LoansPage() {
  const toast = useToast();
  const [items, setItems] = useState(null);
  const [status, setStatus] = useState('active');
  const [books, setBooks] = useState([]);
  const [members, setMembers] = useState([]);
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState(EMPTY);
  const [saving, setSaving] = useState(false);
  const [dateTarget, setDateTarget] = useState(null);
  const [newDate, setNewDate] = useState('');

  const load = async (filter = status) => {
    try {
      const res = await api.get('/loans', { params: { status: filter || undefined } });
      setItems(res.data);
    } catch (err) {
      console.error(err);
      toast.error(describeError(err));
    }
  };

  useEffect(() => {
    load(status);
  }, [status]);

  useEffect(() => {
    api.get('/books').then((res) => setBooks(res.data));
    api.get('/members').then((res) => setMembers(res.data));
  }, []);

  const set = (field) => (ev) => setForm({ ...form, [field]: ev.target.value });

  const submit = async (ev) => {
    ev.preventDefault();
    setSaving(true);
    try {
      await api.post('/borrowings', form);
      toast.success('Loan created');
      setOpen(false);
      setForm(EMPTY);
      load();
    } catch (err) {
      console.error(err);
      toast.error(describeError(err));
    } finally {
      setSaving(false);
    }
  };

  const returnLoan = async (row) => {
    try {
      await api.patch(`/loans/${row.id}/return`);
      toast.success('Loan returned');
      load();
    } catch (err) {
      console.error(err);
      toast.error(describeError(err));
    }
  };

  const openDateDialog = (row) => {
    setDateTarget(row);
    setNewDate(toInputDate(row.due_on));
  };

  const saveDate = async () => {
    try {
      await api.put(`/loans/extend/${dateTarget.id}`, { due_on: newDate });
      toast.success('Date updated');
      setDateTarget(null);
      load();
    } catch (err) {
      console.error(err);
      toast.error(describeError(err));
    }
  };

  return (
    <>
      <PageHeader
        title="Loans"
        subtitle="Track open and past loans"
        actions={<button className="btn btn-primary" onClick={() => setOpen(true)}>+ New loan</button>}
      />
      <div className="toolbar">
        <div className="segmented">
          {FILTERS.map((f) => (
            <button key={f.label} className={status === f.value ? 'seg active' : 'seg'} onClick={() => setStatus(f.value)}>
              {f.label}
            </button>
          ))}
        </div>
      </div>
      <section className="card">
        {!items ? (
          <Spinner />
        ) : items.length === 0 ? (
          <EmptyState title="No loans here" message="Nothing matches this filter." />
        ) : (
          <table className="table">
            <thead>
              <tr>
                <th>Book</th><th>Member</th><th>Loaned</th><th>Due</th><th className="num">Fine</th><th>Status</th><th />
              </tr>
            </thead>
            <tbody>
              {items.map((row) => (
                <tr key={row.id}>
                  <td className="strong">{row.book_name}</td>
                  <td>{row.member_name}</td>
                  <td>{formatDate(row.loaned_on)}</td>
                  <td>{formatDate(row.due_on)}</td>
                  <td className="num">{formatMoney(row.fine_amount)}</td>
                  <td><StatusBadge status={row.status} overdue={row.overdue} /></td>
                  <td className="row-actions">
                    {row.status === 'active' && (
                      <>
                        <button className="btn btn-sm btn-ghost" onClick={() => openDateDialog(row)}>Extend</button>
                        <button className="btn btn-sm btn-primary" onClick={() => returnLoan(row)}>Mark returned</button>
                      </>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>
      <Modal
        open={open}
        title="New loan"
        onClose={() => setOpen(false)}
        footer={
          <>
            <button className="btn btn-ghost" onClick={() => setOpen(false)}>Cancel</button>
            <button className="btn btn-primary" form="loan-form" type="submit" disabled={saving}>
              {saving ? 'Saving…' : 'Create loan'}
            </button>
          </>
        }
      >
        <form id="loan-form" className="form-grid" onSubmit={submit}>
          <FormField label="Book" required>
            <select value={form.book_id} onChange={set('book_id')} required>
              <option value="">Select book…</option>
              {books.map((x) => (
                <option key={x.id} value={x.id}>{x.title}</option>
              ))}
            </select>
          </FormField>
          <FormField label="Member" required>
            <select value={form.member_id} onChange={set('member_id')} required>
              <option value="">Select member…</option>
              {members.map((x) => (
                <option key={x.id} value={x.id}>{x.full_name}</option>
              ))}
            </select>
          </FormField>
          <FormField label="Due" required>
            <input type="date" value={form.due_on} onChange={set('due_on')} required />
          </FormField>
          <FormField label="Fine (₱)" hint="Leave blank for none">
            <input type="number" min="0" step="0.01" value={form.fine_amount} onChange={set('fine_amount')} />
          </FormField>
        </form>
      </Modal>
      <Modal
        open={Boolean(dateTarget)}
        title="Extend due date"
        onClose={() => setDateTarget(null)}
        footer={
          <>
            <button className="btn btn-ghost" onClick={() => setDateTarget(null)}>Cancel</button>
            <button className="btn btn-primary" onClick={saveDate} disabled={!newDate}>Save date</button>
          </>
        }
      >
        {dateTarget && (
          <FormField label="New due date" hint={`${dateTarget.book_name} · ${dateTarget.member_name}`}>
            <input type="date" value={newDate} onChange={(ev) => setNewDate(ev.target.value)} />
          </FormField>
        )}
      </Modal>
    </>
  );
}
