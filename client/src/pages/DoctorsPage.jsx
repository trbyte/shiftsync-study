import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api, { describeError } from '../lib/api';
import PageHeader from '../components/PageHeader.jsx';
import Modal from '../components/Modal.jsx';
import FormField from '../components/FormField.jsx';
import Spinner from '../components/Spinner.jsx';
import EmptyState from '../components/EmptyState.jsx';
import { useToast } from '../components/Toast.jsx';

const EMPTY = { full_name: '', department_id: '', specialty_id: '', license_no: '', years_experience: '', max_daily_patients: '' };

export default function DoctorsPage() {
  const toast = useToast();
  const navigate = useNavigate();
  const [items, setItems] = useState(null);
  const [search, setSearch] = useState('');
  const [l1s, setL1s] = useState([]);
  const [l2s, setL2s] = useState([]);
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState(EMPTY);
  const [saving, setSaving] = useState(false);

  const load = async (term = search) => {
    try {
      const res = await api.get('/doctors', { params: { search: term || undefined } });
      setItems(res.data);
    } catch (err) {
      console.error(err);
      toast.error(describeError(err));
    }
  };

  useEffect(() => {
    load('');
    api.get('/departments').then((res) => setL1s(res.data));
    api.get('/specialties').then((res) => setL2s(res.data));
  }, []);

  const set = (field) => (ev) => setForm({ ...form, [field]: ev.target.value });

  const submit = async (ev) => {
    ev.preventDefault();
    setSaving(true);
    try {
      const res = await api.post('/doctors', form);
      toast.success(`${res.data.full_name} added`);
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
        title="Doctors"
        subtitle="Browse and manage doctors"
        actions={<button className="btn btn-primary" onClick={() => setOpen(true)}>+ Add doctor</button>}
      />
      <div className="toolbar">
        <input
          className="search"
          placeholder="Search by full name…"
          value={search}
          onChange={(ev) => setSearch(ev.target.value)}
          onKeyDown={(ev) => ev.key === 'Enter' && load()}
        />
        <button className="btn btn-ghost" onClick={() => load()}>Search</button>
      </div>
      <section className="card">
        {!items ? (
          <Spinner />
        ) : items.length === 0 ? (
          <EmptyState title="No doctors found" message="Try another search or add a new doctor." />
        ) : (
          <table className="table table-hover">
            <thead>
              <tr>
                <th>Full name</th><th>Department</th><th>Specialty</th><th>Years of experience</th><th className="num">Max patients / day</th><th className="num">Open appointments</th>
              </tr>
            </thead>
            <tbody>
              {items.map((x) => (
                <tr key={x.id} onClick={() => navigate(`/doctors/${x.id}`)}>
                  <td className="strong">{x.full_name}</td>
                  <td>{x.department_name}</td>
                  <td>{x.specialty_name || <span className="muted">—</span>}</td>
                  <td>{x.years_experience ?? <span className="muted">—</span>}</td>
                  <td className="num">{x.max_daily_patients}</td>
                  <td className="num">{x.open_appointments}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>
      <Modal
        open={open}
        title="Add doctor"
        onClose={() => setOpen(false)}
        footer={
          <>
            <button className="btn btn-ghost" onClick={() => setOpen(false)}>Cancel</button>
            <button className="btn btn-primary" form="doctor-form" type="submit" disabled={saving}>
              {saving ? 'Saving…' : 'Add doctor'}
            </button>
          </>
        }
      >
        <form id="doctor-form" className="form-grid" onSubmit={submit}>
        <FormField label="Full name" required>
          <input type="text" value={form.full_name ?? ''} onChange={set('full_name')} required />
        </FormField>
        <FormField label="Department" required>
          <select value={form.department_id ?? ''} onChange={set('department_id')} required>
            <option value="">Select department…</option>
            {l1s.map((x) => (
              <option key={x.id} value={x.id}>{x.name}</option>
            ))}
          </select>
        </FormField>
        <FormField label="Specialty">
          <select value={form.specialty_id ?? ''} onChange={set('specialty_id')}>
            <option value="">Select specialty…</option>
            {l2s.map((x) => (
              <option key={x.id} value={x.id}>{x.name}</option>
            ))}
          </select>
        </FormField>
        <FormField label="License no.">
          <input type="text" value={form.license_no ?? ''} onChange={set('license_no')} />
        </FormField>
        <FormField label="Years of experience">
          <input type="number" value={form.years_experience ?? ''} onChange={set('years_experience')} />
        </FormField>
        <FormField label="Max patients / day" required>
          <input type="number" value={form.max_daily_patients ?? ''} onChange={set('max_daily_patients')} required />
        </FormField>
        </form>
      </Modal>
    </>
  );
}
