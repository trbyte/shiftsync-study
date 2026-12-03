import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api, { describeError } from '../lib/api';
import { formatDate } from '../lib/format';
import PageHeader from '../components/PageHeader.jsx';
import Modal from '../components/Modal.jsx';
import FormField from '../components/FormField.jsx';
import Spinner from '../components/Spinner.jsx';
import EmptyState from '../components/EmptyState.jsx';
import { useToast } from '../components/Toast.jsx';

const EMPTY = { full_name: '', email: '', phone: '', membership_type: 'standard' };

export default function MembersPage() {
  const toast = useToast();
  const navigate = useNavigate();
  const [items, setItems] = useState(null);
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState(EMPTY);
  const [saving, setSaving] = useState(false);

  const load = async () => {
    try {
      const res = await api.get('/members');
      setItems(res.data);
    } catch (err) {
      console.error(err);
      toast.error(describeError(err));
    }
  };

  useEffect(() => {
    load();
  }, []);

  const set = (field) => (ev) => setForm({ ...form, [field]: ev.target.value });

  const submit = async (ev) => {
    ev.preventDefault();
    setSaving(true);
    try {
      const res = await api.post('/members', form);
      toast.success(`${res.data.full_name} registered`);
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

  return (
    <>
      <PageHeader
        title="Members"
        subtitle="Everyone registered with Library Desk"
        actions={<button className="btn btn-primary" onClick={() => setOpen(true)}>+ New member</button>}
      />
      <section className="card">
        {!items ? (
          <Spinner />
        ) : items.length === 0 ? (
          <EmptyState title="No members yet" message="Register the first member to get started." />
        ) : (
          <table className="table table-hover">
            <thead>
              <tr>
                <th>Full name</th><th>Email</th><th>Membership</th><th>Joined</th><th className="num">Open loans</th>
              </tr>
            </thead>
            <tbody>
              {items.map((x) => (
                <tr key={x.id} onClick={() => navigate(`/members/${x.id}`)}>
                  <td className="strong">{x.full_name}</td>
                  <td>{x.email}</td>
                  <td><span className="chip">{x.membership_type}</span></td>
                  <td>{formatDate(x.joined_on)}</td>
                  <td className="num">{x.open_loans}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>
      <Modal
        open={open}
        title="New member"
        onClose={() => setOpen(false)}
        footer={
          <>
            <button className="btn btn-ghost" onClick={() => setOpen(false)}>Cancel</button>
            <button className="btn btn-primary" form="member-form" type="submit" disabled={saving}>
              {saving ? 'Saving…' : 'Register member'}
            </button>
          </>
        }
      >
        <form id="member-form" className="form-grid" onSubmit={submit}>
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
        </form>
      </Modal>
    </>
  );
}
