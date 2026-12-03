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

const EMPTY = { full_name: '', email: '', phone: '', blood_type: 'unknown' };

export default function PatientsPage() {
  const toast = useToast();
  const navigate = useNavigate();
  const [items, setItems] = useState(null);
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState(EMPTY);
  const [saving, setSaving] = useState(false);

  const load = async () => {
    try {
      const res = await api.get('/patients');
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
      const res = await api.post('/patients', form);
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
        title="Patients"
        subtitle="Everyone registered with Clinic Desk"
        actions={<button className="btn btn-primary" onClick={() => setOpen(true)}>+ New patient</button>}
      />
      <section className="card">
        {!items ? (
          <Spinner />
        ) : items.length === 0 ? (
          <EmptyState title="No patients yet" message="Register the first patient to get started." />
        ) : (
          <table className="table table-hover">
            <thead>
              <tr>
                <th>Full name</th><th>Email</th><th>Blood type</th><th>Registered</th><th className="num">Open appointments</th>
              </tr>
            </thead>
            <tbody>
              {items.map((x) => (
                <tr key={x.id} onClick={() => navigate(`/patients/${x.id}`)}>
                  <td className="strong">{x.full_name}</td>
                  <td>{x.email}</td>
                  <td><span className="chip">{x.blood_type}</span></td>
                  <td>{formatDate(x.registered_on)}</td>
                  <td className="num">{x.open_appointments}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>
      <Modal
        open={open}
        title="New patient"
        onClose={() => setOpen(false)}
        footer={
          <>
            <button className="btn btn-ghost" onClick={() => setOpen(false)}>Cancel</button>
            <button className="btn btn-primary" form="patient-form" type="submit" disabled={saving}>
              {saving ? 'Saving…' : 'Register patient'}
            </button>
          </>
        }
      >
        <form id="patient-form" className="form-grid" onSubmit={submit}>
        <FormField label="Full name" required>
          <input type="text" value={form.full_name ?? ''} onChange={set('full_name')} required />
        </FormField>
        <FormField label="Email" required>
          <input type="email" value={form.email ?? ''} onChange={set('email')} required />
        </FormField>
        <FormField label="Phone">
          <input type="text" value={form.phone ?? ''} onChange={set('phone')} />
        </FormField>
        <FormField label="Blood type" required>
          <select value={form.blood_type ?? ''} onChange={set('blood_type')} required>
            <option value="unknown">Unknown</option>
            <option value="A+">A+</option>
            <option value="A-">A-</option>
            <option value="B+">B+</option>
            <option value="B-">B-</option>
            <option value="AB+">AB+</option>
            <option value="AB-">AB-</option>
            <option value="O+">O+</option>
            <option value="O-">O-</option>
          </select>
        </FormField>
        </form>
      </Modal>
    </>
  );
}
