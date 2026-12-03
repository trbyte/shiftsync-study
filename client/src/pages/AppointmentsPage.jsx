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

const EMPTY = { doctor_id: '', patient_id: '', scheduled_for: '', fee_amount: '' };
const FILTERS = [
  { value: '', label: 'All' },
  { value: 'scheduled', label: 'Scheduled' },
  { value: 'completed', label: 'Completed' },
];

export default function AppointmentsPage() {
  const toast = useToast();
  const [items, setItems] = useState(null);
  const [status, setStatus] = useState('scheduled');
  const [doctors, setDoctors] = useState([]);
  const [patients, setPatients] = useState([]);
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState(EMPTY);
  const [saving, setSaving] = useState(false);
  const [dateTarget, setDateTarget] = useState(null);
  const [newDate, setNewDate] = useState('');

  const load = async (filter = status) => {
    try {
      const res = await api.get('/appointments', { params: { status: filter || undefined } });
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
    api.get('/doctors').then((res) => setDoctors(res.data));
    api.get('/patients').then((res) => setPatients(res.data));
  }, []);

  const set = (field) => (ev) => setForm({ ...form, [field]: ev.target.value });

  const submit = async (ev) => {
    ev.preventDefault();
    setSaving(true);
    try {
      await api.post('/appointments', form);
      toast.success('Appointment created');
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

  const completeAppointment = async (row) => {
    try {
      await api.patch(`/appointments/${row.id}/complete`);
      toast.success('Appointment completed');
      load();
    } catch (err) {
      console.error(err);
      toast.error(describeError(err));
    }
  };

  const openDateDialog = (row) => {
    setDateTarget(row);
    setNewDate(toInputDate(row.scheduled_for));
  };

  const saveDate = async () => {
    try {
      await api.patch(`/appointments/${dateTarget.id}/reschedule`, { scheduled_for: newDate });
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
        title="Appointments"
        subtitle="Track open and past appointments"
        actions={<button className="btn btn-primary" onClick={() => setOpen(true)}>+ New appointment</button>}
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
          <EmptyState title="No appointments here" message="Nothing matches this filter." />
        ) : (
          <table className="table">
            <thead>
              <tr>
                <th>Doctor</th><th>Patient</th><th>Booked</th><th>Scheduled for</th><th className="num">Fee</th><th>Status</th><th />
              </tr>
            </thead>
            <tbody>
              {items.map((row) => (
                <tr key={row.id}>
                  <td className="strong">{row.doctor_name}</td>
                  <td>{row.patient_name}</td>
                  <td>{formatDate(row.booked_on)}</td>
                  <td>{formatDate(row.scheduled_for)}</td>
                  <td className="num">{formatMoney(row.fee_amount)}</td>
                  <td><StatusBadge status={row.status} overdue={row.overdue} /></td>
                  <td className="row-actions">
                    {row.status === 'scheduled' && (
                      <>
                        <button className="btn btn-sm btn-ghost" onClick={() => openDateDialog(row)}>Reschedule</button>
                        <button className="btn btn-sm btn-primary" onClick={() => completeAppointment(row)}>Mark completed</button>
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
        title="New appointment"
        onClose={() => setOpen(false)}
        footer={
          <>
            <button className="btn btn-ghost" onClick={() => setOpen(false)}>Cancel</button>
            <button className="btn btn-primary" form="appointment-form" type="submit" disabled={saving}>
              {saving ? 'Saving…' : 'Create appointment'}
            </button>
          </>
        }
      >
        <form id="appointment-form" className="form-grid" onSubmit={submit}>
          <FormField label="Doctor" required>
            <select value={form.doctor_id} onChange={set('doctor_id')} required>
              <option value="">Select doctor…</option>
              {doctors.map((x) => (
                <option key={x.id} value={x.id}>{x.full_name}</option>
              ))}
            </select>
          </FormField>
          <FormField label="Patient" required>
            <select value={form.patient_id} onChange={set('patient_id')} required>
              <option value="">Select patient…</option>
              {patients.map((x) => (
                <option key={x.id} value={x.id}>{x.full_name}</option>
              ))}
            </select>
          </FormField>
          <FormField label="Scheduled for" required>
            <input type="date" value={form.scheduled_for} onChange={set('scheduled_for')} required />
          </FormField>
          <FormField label="Fee (₱)" hint="Leave blank for none">
            <input type="number" min="0" step="0.01" value={form.fee_amount} onChange={set('fee_amount')} />
          </FormField>
        </form>
      </Modal>
      <Modal
        open={Boolean(dateTarget)}
        title="Reschedule appointment"
        onClose={() => setDateTarget(null)}
        footer={
          <>
            <button className="btn btn-ghost" onClick={() => setDateTarget(null)}>Cancel</button>
            <button className="btn btn-primary" onClick={saveDate} disabled={!newDate}>Save date</button>
          </>
        }
      >
        {dateTarget && (
          <FormField label="New scheduled for date" hint={`${dateTarget.doctor_name} · ${dateTarget.patient_name}`}>
            <input type="date" value={newDate} onChange={(ev) => setNewDate(ev.target.value)} />
          </FormField>
        )}
      </Modal>
    </>
  );
}
