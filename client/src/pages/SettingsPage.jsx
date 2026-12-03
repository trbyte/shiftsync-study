import React, { useEffect, useState } from 'react';
import api, { describeError } from '../lib/api';
import PageHeader from '../components/PageHeader.jsx';
import ConfirmDialog from '../components/ConfirmDialog.jsx';
import Spinner from '../components/Spinner.jsx';
import { useToast } from '../components/Toast.jsx';

const TABS = [
  { key: 'authors', label: 'Authors' },
  { key: 'categories', label: 'Categories' },
];

export default function SettingsPage() {
  const toast = useToast();
  const [tab, setTab] = useState('authors');
  const [authors, setAuthors] = useState(null);
  const [categories, setCategories] = useState(null);
  const [newAuthor, setNewAuthor] = useState('');
  const [newCategory, setNewCategory] = useState('');
  const [toDelete, setToDelete] = useState(null);

  const fail = (err) => {
    console.error(err);
    toast.error(describeError(err));
  };

  const loadAuthors = () => api.get('/authors').then((res) => setAuthors(res.data)).catch(fail);
  const loadCategories = () => api.get('/categories').then((res) => setCategories(res.data)).catch(fail);

  useEffect(() => {
    loadAuthors();
    loadCategories();
  }, []);

  const editAuthor = (id, field, value) =>
    setAuthors(authors.map((row) => (row.id === id ? { ...row, [field]: value, dirty: true } : row)));
  const editCategory = (id, field, value) =>
    setCategories(categories.map((row) => (row.id === id ? { ...row, [field]: value, dirty: true } : row)));

  const saveAuthor = async (row) => {
    try {
      await api.put(`/authors/${row.id}`, { name: row.name, nationality: row.nationality, birth_year: row.birth_year });
      toast.success('Author saved');
      loadAuthors();
    } catch (err) {
      fail(err);
    }
  };

  const addAuthor = async (ev) => {
    ev.preventDefault();
    try {
      await api.post('/authors', { name: newAuthor });
      setNewAuthor('');
      toast.success('Author added');
      loadAuthors();
    } catch (err) {
      fail(err);
    }
  };

  const saveCategory = async (row) => {
    try {
      await api.put(`/categories/${row.id}`, { name: row.name, description: row.description });
      toast.success('Category saved');
      loadCategories();
    } catch (err) {
      fail(err);
    }
  };

  const addCategory = async (ev) => {
    ev.preventDefault();
    try {
      await api.post('/categories', { name: newCategory });
      setNewCategory('');
      toast.success('Category added');
      loadCategories();
    } catch (err) {
      fail(err);
    }
  };

  const confirmDelete = async () => {
    const { kind, row } = toDelete;
    try {
      if (kind === 'authors') {
        await api.delete(`/authors/${row.id}`);
        loadAuthors();
      } else {
        await api.delete(`/categories/${row.id}`);
        loadCategories();
      }
      toast.success('Deleted');
    } catch (err) {
      fail(err);
    } finally {
      setToDelete(null);
    }
  };

  return (
    <>
      <PageHeader title="Settings" subtitle="Reference lists used across the app" />
      <div className="tabs">
        {TABS.map((t) => (
          <button key={t.key} className={tab === t.key ? 'tab active' : 'tab'} onClick={() => setTab(t.key)}>
            {t.label}
          </button>
        ))}
      </div>
      {tab === 'authors' && (
        <section className="card">
          {!authors ? (
            <Spinner />
          ) : (
            <table className="table">
              <thead>
                <tr><th>Name</th><th>Nationality</th><th>Birth year</th><th className="num">Books</th><th /></tr>
              </thead>
              <tbody>
                {authors.map((row) => (
                  <tr key={row.id}>
                  <td><input className="cell-input" type="text" value={row.name ?? ''} onChange={(ev) => editAuthor(row.id, 'name', ev.target.value)} /></td>
                  <td><input className="cell-input" type="text" value={row.nationality ?? ''} onChange={(ev) => editAuthor(row.id, 'nationality', ev.target.value)} /></td>
                  <td><input className="cell-input" type="number" value={row.birth_year ?? ''} onChange={(ev) => editAuthor(row.id, 'birth_year', ev.target.value)} /></td>
                    <td className="num">{row.books_count}</td>
                    <td className="row-actions">
                      <button className="btn btn-sm btn-primary" disabled={!row.dirty} onClick={() => saveAuthor(row)}>Save</button>
                      <button className="btn btn-sm btn-danger-ghost" disabled={row.books_count > 0} onClick={() => setToDelete({ kind: 'authors', row })}>Delete</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
          <form className="inline-add" onSubmit={addAuthor}>
            <input placeholder="New author name" value={newAuthor} onChange={(ev) => setNewAuthor(ev.target.value)} required />
            <button className="btn btn-primary" type="submit">Add author</button>
          </form>
        </section>
      )}
      {tab === 'categories' && (
        <section className="card">
          {!categories ? (
            <Spinner />
          ) : (
            <table className="table">
              <thead>
                <tr><th>Name</th><th>Description</th><th className="num">Books</th><th /></tr>
              </thead>
              <tbody>
                {categories.map((row) => (
                  <tr key={row.id}>
                  <td><input className="cell-input" type="text" value={row.name ?? ''} onChange={(ev) => editCategory(row.id, 'name', ev.target.value)} /></td>
                  <td><input className="cell-input" type="text" value={row.description ?? ''} onChange={(ev) => editCategory(row.id, 'description', ev.target.value)} /></td>
                    <td className="num">{row.books_count}</td>
                    <td className="row-actions">
                      <button className="btn btn-sm btn-primary" disabled={!row.dirty} onClick={() => saveCategory(row)}>Save</button>
                      <button className="btn btn-sm btn-danger-ghost" onClick={() => setToDelete({ kind: 'categories', row })}>Delete</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
          <form className="inline-add" onSubmit={addCategory}>
            <input placeholder="New category name" value={newCategory} onChange={(ev) => setNewCategory(ev.target.value)} required />
            <button className="btn btn-primary" type="submit">Add category</button>
          </form>
        </section>
      )}
      <ConfirmDialog
        open={Boolean(toDelete)}
        title="Delete this entry?"
        message={toDelete ? `"${toDelete.row.name}" will be removed.` : ''}
        onCancel={() => setToDelete(null)}
        onConfirm={confirmDelete}
      />
    </>
  );
}
