import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import api, { describeError } from '../lib/api';
import { formatDate } from '../lib/format';
import PageHeader from '../components/PageHeader.jsx';
import FormField from '../components/FormField.jsx';
import ConfirmDialog from '../components/ConfirmDialog.jsx';
import Spinner from '../components/Spinner.jsx';
import { useToast } from '../components/Toast.jsx';

export default function BookDetailPage() {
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
      .get(`/books/${id}`)
      .then((res) => setForm(res.data))
      .catch((err) => {
        console.error(err);
        toast.error(describeError(err));
      });
    api.get('/authors').then((res) => setL1s(res.data));
    api.get('/categories').then((res) => setL2s(res.data));
  }, [id]);

  const set = (field) => (ev) => setForm({ ...form, [field]: ev.target.value });

  const save = async (ev) => {
    ev.preventDefault();
    setSaving(true);
    try {
      const res = await api.patch(`/books/${id}`, form);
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
      await api.delete(`/books/${id}`);
      toast.success('Book deleted');
      navigate('/books');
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
        <Link to="/books">Books</Link> / <span>{form.title}</span>
      </div>
      <PageHeader
        title={form.title}
        subtitle={`Added ${formatDate(form.created_at)}`}
        actions={
          <button className="btn btn-danger-ghost" onClick={() => setConfirming(true)}>
            Delete book
          </button>
        }
      />
      <section className="card">
        <h2 className="card-title">Details</h2>
        <form className="form-grid" onSubmit={save}>
        <FormField label="Title" required>
          <input type="text" value={form.title ?? ''} onChange={set('title')} required />
        </FormField>
        <FormField label="Author" required>
          <select value={form.author_id ?? ''} onChange={set('author_id')} required>
            <option value="">Select author…</option>
            {l1s.map((x) => (
              <option key={x.id} value={x.id}>{x.name}</option>
            ))}
          </select>
        </FormField>
        <FormField label="Category">
          <select value={form.category_id ?? ''} onChange={set('category_id')}>
            <option value="">Select category…</option>
            {l2s.map((x) => (
              <option key={x.id} value={x.id}>{x.name}</option>
            ))}
          </select>
        </FormField>
        <FormField label="ISBN">
          <input type="text" value={form.isbn ?? ''} onChange={set('isbn')} />
        </FormField>
        <FormField label="Published year">
          <input type="number" value={form.published_year ?? ''} onChange={set('published_year')} />
        </FormField>
        <FormField label="Copies owned" required>
          <input type="number" value={form.copies_total ?? ''} onChange={set('copies_total')} required />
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
        title="Delete book?"
        message={`This removes "${form.title}" and its loan history. This cannot be undone.`}
        busy={deleting}
        onCancel={() => setConfirming(false)}
        onConfirm={remove}
      />
    </>
  );
}
