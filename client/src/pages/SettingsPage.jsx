import React, { useEffect, useState } from 'react';
import api, { describeError } from '../lib/api';
import PageHeader from '../components/PageHeader.jsx';
import ConfirmDialog from '../components/ConfirmDialog.jsx';
import Spinner from '../components/Spinner.jsx';
import { useToast } from '../components/Toast.jsx';

const TABS = [
  { key: 'departments', label: 'Departments' },
  { key: 'specialties', label: 'Specialties' },
];

export default function SettingsPage() {
  const toast = useToast();
  const [tab, setTab] = useState('departments');
  const [departments, setDepartments] = useState(null);
  const [specialties, setSpecialties] = useState(null);
  const [newDepartment, setNewDepartment] = useState('');
  const [newSpecialty, setNewSpecialty] = useState('');
  const [toDelete, setToDelete] = useState(null);

  const fail = (err) => {
    console.error(err);
    toast.error(describeError(err));
  };

  const loadDepartments = () => api.get('/departments').then((res) => setDepartments(res.data)).catch(fail);
  const loadSpecialties = () => api.get('/specialties').then((res) => setSpecialties(res.data)).catch(fail);

  useEffect(() => {
    loadDepartments();
    loadSpecialties();
  }, []);

  const editDepartment = (id, field, value) =>
    setDepartments(departments.map((row) => (row.id === id ? { ...row, [field]: value, dirty: true } : row)));
  const editSpecialty = (id, field, value) =>
    setSpecialties(specialties.map((row) => (row.id === id ? { ...row, [field]: value, dirty: true } : row)));

  const saveDepartment = async (row) => {
    try {
      await api.put(`/departments/${row.id}`, { name: row.name, floor: row.floor, phone_ext: row.phone_ext });
      toast.success('Department saved');
      loadDepartments();
    } catch (err) {
      fail(err);
    }
  };

  const addDepartment = async (ev) => {
    ev.preventDefault();
    try {
      await api.post('/departments', { name: newDepartment });
      setNewDepartment('');
      toast.success('Department added');
      loadDepartments();
    } catch (err) {
      fail(err);
    }
  };

  const saveSpecialty = async (row) => {
    try {
      await api.put(`/specialties/${row.id}`, { name: row.name, description: row.description });
      toast.success('Specialty saved');
      loadSpecialties();
    } catch (err) {
      fail(err);
    }
  };

  const addSpecialty = async (ev) => {
    ev.preventDefault();
    try {
      await api.post('/specialties', { name: newSpecialty });
      setNewSpecialty('');
      toast.success('Specialty added');
      loadSpecialties();
    } catch (err) {
      fail(err);
    }
  };

  const confirmDelete = async () => {
    const { kind, row } = toDelete;
    try {
      if (kind === 'departments') {
        await api.delete(`/departments/${row.id}`);
        loadDepartments();
      } else {
        await api.delete(`/specialties/${row.id}`);
        loadSpecialties();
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
      {tab === 'departments' && (
        <section className="card">
          {!departments ? (
            <Spinner />
          ) : (
            <table className="table">
              <thead>
                <tr><th>Name</th><th>Floor</th><th>Phone ext.</th><th className="num">Doctors</th><th /></tr>
              </thead>
              <tbody>
                {departments.map((row) => (
                  <tr key={row.id}>
                  <td><input className="cell-input" type="text" value={row.name ?? ''} onChange={(ev) => editDepartment(row.id, 'name', ev.target.value)} /></td>
                  <td><input className="cell-input" type="number" value={row.floor ?? ''} onChange={(ev) => editDepartment(row.id, 'floor', ev.target.value)} /></td>
                  <td><input className="cell-input" type="text" value={row.phone_ext ?? ''} onChange={(ev) => editDepartment(row.id, 'phone_ext', ev.target.value)} /></td>
                    <td className="num">{row.doctors_count}</td>
                    <td className="row-actions">
                      <button className="btn btn-sm btn-primary" disabled={!row.dirty} onClick={() => saveDepartment(row)}>Save</button>
                      <button className="btn btn-sm btn-danger-ghost" disabled={row.doctors_count > 0} onClick={() => setToDelete({ kind: 'departments', row })}>Delete</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
          <form className="inline-add" onSubmit={addDepartment}>
            <input placeholder="New department name" value={newDepartment} onChange={(ev) => setNewDepartment(ev.target.value)} required />
            <button className="btn btn-primary" type="submit">Add department</button>
          </form>
        </section>
      )}
      {tab === 'specialties' && (
        <section className="card">
          {!specialties ? (
            <Spinner />
          ) : (
            <table className="table">
              <thead>
                <tr><th>Name</th><th>Description</th><th className="num">Doctors</th><th /></tr>
              </thead>
              <tbody>
                {specialties.map((row) => (
                  <tr key={row.id}>
                  <td><input className="cell-input" type="text" value={row.name ?? ''} onChange={(ev) => editSpecialty(row.id, 'name', ev.target.value)} /></td>
                  <td><input className="cell-input" type="text" value={row.description ?? ''} onChange={(ev) => editSpecialty(row.id, 'description', ev.target.value)} /></td>
                    <td className="num">{row.doctors_count}</td>
                    <td className="row-actions">
                      <button className="btn btn-sm btn-primary" disabled={!row.dirty} onClick={() => saveSpecialty(row)}>Save</button>
                      <button className="btn btn-sm btn-danger-ghost" onClick={() => setToDelete({ kind: 'specialties', row })}>Delete</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
          <form className="inline-add" onSubmit={addSpecialty}>
            <input placeholder="New specialty name" value={newSpecialty} onChange={(ev) => setNewSpecialty(ev.target.value)} required />
            <button className="btn btn-primary" type="submit">Add specialty</button>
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
