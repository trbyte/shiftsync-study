import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import api, { describeError } from '../lib/api';
import { formatDate } from '../lib/format';
import PageHeader from '../components/PageHeader.jsx';
import FormField from '../components/FormField.jsx';
import ConfirmDialog from '../components/ConfirmDialog.jsx';
import Spinner from '../components/Spinner.jsx';
import { useToast } from '../components/Toast.jsx';

export default function DoctorDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const toast = useToast();
  const [form, setForm] = useState(null);
  const [l1s, setL1s] = useState([]);
  const [l2s, setL2s] = useState([]);
  const [saving, setSaving] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    api
      .get(`/doctors/${id}`)
      .then((res) => setForm(res.data))
      .catch((err) => {
        console.error(err);
        toast.error(describeError(err));
      });
    api.get('/departments').then((res) => setL1s(res.data));
    api.get('/specialties').then((res) => setL2s(res.data));
  }, [id]);

  const set = (field) => (ev) => setForm({ ...form, [field]: ev.target.value });

  const save = async (ev) => {
    ev.preventDefault();
    setSaving(true);
    try {
      const res = await api.put(`/doctors/${id}`, form);
      setForm({ ...form, ...res.data });
      toast.success('Changes saved');
    } catch (err) {
      console.error(err);
      toast.error(describeError(err));
    } finally {
      setSaving(false);
    }
  };

  const remove = async () => {
    setDeleting(true);
    try {
      await api.delete(`/doctors/remove/${id}`);
      toast.success('Doctor deleted');
      navigate('/doctors');
    } catch (err) {
      console.error(err);
      toast.error(describeError(err));
      setDeleting(false);
      setConfirming(false);
    }
  };

  if (!form) return <Spinner />;

  return (
    <>
      <div className="crumbs">
        <Link to="/doctors">Doctors</Link> / <span>{form.full_name}</span>
      </div>
      <PageHeader
        title={form.full_name}
        subtitle={`Added ${formatDate(form.created_at)}`}
        actions={
          <button className="btn btn-danger-ghost" onClick={() => setConfirming(true)}>
            Delete doctor
          </button>
        }
      />
      <section className="card">
        <h2 className="card-title">Details</h2>
        <form className="form-grid" onSubmit={save}>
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
          <div className="form-actions">
            <button className="btn btn-primary" type="submit" disabled={saving}>
              {saving ? 'Saving…' : 'Save changes'}
            </button>
          </div>
        </form>
      </section>
      <ConfirmDialog
        open={confirming}
        title="Delete doctor?"
        message={`This removes "${form.full_name}" and its appointment history. This cannot be undone.`}
        busy={deleting}
        onCancel={() => setConfirming(false)}
        onConfirm={remove}
      />
    </>
  );
}
