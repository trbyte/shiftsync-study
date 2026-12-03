import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api, { describeError } from '../lib/api';
import PageHeader from '../components/PageHeader.jsx';
import Modal from '../components/Modal.jsx';
import FormField from '../components/FormField.jsx';
import Spinner from '../components/Spinner.jsx';
import EmptyState from '../components/EmptyState.jsx';
import { useToast } from '../components/Toast.jsx';

const EMPTY = { title: '', author_id: '', category_id: '', isbn: '', published_year: '', copies_total: '' };

export default function BooksPage() {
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
      const res = await api.get('/books', { params: { search: term || undefined } });
      setItems(res.data);
    } catch (err) {
      console.error(err);
      toast.error(describeError(err));
    }
  };

  useEffect(() => {
    load('');
    api.get('/authors').then((res) => setL1s(res.data));
    api.get('/categories').then((res) => setL2s(res.data));
  }, []);

  const set = (field) => (ev) => setForm({ ...form, [field]: ev.target.value });

  const submit = async (ev) => {
    ev.preventDefault();
    setSaving(true);
    try {
      const res = await api.post('/books', form);
      toast.success(`${res.data.title} added`);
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
        title="Books"
        subtitle="Browse and manage books"
        actions={<button className="btn btn-primary" onClick={() => setOpen(true)}>+ Add book</button>}
      />
      <div className="toolbar">
        <input
          className="search"
          placeholder="Search by title…"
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
          <EmptyState title="No books found" message="Try another search or add a new book." />
        ) : (
          <table className="table table-hover">
            <thead>
              <tr>
                <th>Title</th><th>Author</th><th>Category</th><th>Published year</th><th className="num">Copies owned</th><th className="num">Open loans</th>
              </tr>
            </thead>
            <tbody>
              {items.map((x) => (
                <tr key={x.id} onClick={() => navigate(`/books/${x.id}`)}>
                  <td className="strong">{x.title}</td>
                  <td>{x.author_name}</td>
                  <td>{x.category_name || <span className="muted">—</span>}</td>
                  <td>{x.published_year ?? <span className="muted">—</span>}</td>
                  <td className="num">{x.copies_total}</td>
                  <td className="num">{x.open_loans}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>
      <Modal
        open={open}
        title="Add book"
        onClose={() => setOpen(false)}
        footer={
          <>
            <button className="btn btn-ghost" onClick={() => setOpen(false)}>Cancel</button>
            <button className="btn btn-primary" form="book-form" type="submit" disabled={saving}>
              {saving ? 'Saving…' : 'Add book'}
            </button>
          </>
        }
      >
        <form id="book-form" className="form-grid" onSubmit={submit}>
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
        </form>
      </Modal>
    </>
  );
}
