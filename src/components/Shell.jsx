import React from 'react';

const Shell = ({ children, headerAction }) => {
  return (
    <div className="app-shell">
      <div className="orb orb-a" />
      <div className="orb orb-b" />
      <header className="topbar">
        <div>
          <p className="eyebrow">Temple Management System</p>
          <h1>Devotion, bookings, and donations in one luminous control panel.</h1>
          <p className="topbar-copy">A streamlined frontend for devotees and administrators with live backend integration.</p>
        </div>
        <div className="topbar-actions">{headerAction}</div>
      </header>
      <main className="content-grid">{children}</main>
    </div>
  );
};

export default Shell;