import React from 'react';
import { NavLink, Outlet } from 'react-router-dom';

const links = [
  { to: '/', label: 'Dashboard', icon: '▦', end: true },
  { to: '/doctors', label: 'Doctors', icon: '🩺' },
  { to: '/patients', label: 'Patients', icon: '🧑' },
  { to: '/appointments', label: 'Appointments', icon: '📅' },
  { to: '/settings', label: 'Settings', icon: '⚙️' },
];

export default function Layout() {
  return (
    <div className="shell">
      <aside className="sidebar">
        <div className="brand">
          <span className="brand-mark">C</span>
          <div>
            <div className="brand-name">Clinic Desk</div>
            <div className="brand-sub">Outpatient scheduling</div>
          </div>
        </div>
        <nav>
          {links.map((l) => (
            <NavLink key={l.to} to={l.to} end={l.end} className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')}>
              <span className="nav-icon">{l.icon}</span>
              {l.label}
            </NavLink>
          ))}
        </nav>
        <div className="sidebar-foot">v1.2.0 · Staff console</div>
      </aside>
      <main className="content">
        <Outlet />
      </main>
    </div>
  );
}
