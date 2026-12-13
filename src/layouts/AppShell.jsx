import React from "react";

export function AppShell({ app, viewTitle, authSession, navItems, overflowNavItems = [], canAccess, setView, syncTracking, openTripModal, signOut, children }) {
  const user = authSession?.user;
  const showNewTrip = canAccess("dispatch") && app.activeView !== "admin";
  const overflowActive = overflowNavItems.some(([id]) => id === app.activeView);

  return (
    <div className="app-shell">
      <aside className="sidebar" aria-label="Main navigation">
        <div className="brand">
          <div className="brand-mark">FE</div>
          <div><strong>Fleet Edge</strong><span>Command center</span></div>
        </div>
        <nav className="nav-list">
          {navItems.map(([id, icon, label]) => {
            const isMore = id === "more";
            const active = app.activeView === id || (isMore && overflowActive);
            return (
              <button key={id} className={`nav-item ${active ? "active" : ""}`} title={label} onClick={() => setView(id)}>
                <span className="icon">{icon}</span>
                <span className="nav-label">{label}</span>
                {isMore && overflowNavItems.length > 0 && <span className="nav-count">{overflowNavItems.length}</span>}
              </button>
            );
          })}
        </nav>
        <div className="sync-panel">
          <span className="status-dot"></span>
          <div><strong>Tracking Sync</strong><span>{app.syncTime}</span></div>
        </div>
      </aside>

      <main className="main">
        <header className="topbar">
          <div>
            <p className="eyebrow">Transportation management</p>
            <h1>{viewTitle}</h1>
          </div>
          <div className="top-actions">
            <div className="user-chip" title={user?.email}>
              <span>{user?.name?.slice(0, 1) || "U"}</span>
              <div><strong>{user?.name || "Fleet user"}</strong><em>{user?.role || "Operator"}</em></div>
            </div>
            <button className="icon-button" title="Sync tracking data" onClick={() => syncTracking()}>↻</button>
            {showNewTrip && <button className="primary-button" onClick={openTripModal}>New Load</button>}
            <button className="ghost-button" onClick={signOut}>Sign out</button>
          </div>
        </header>
        {children}
      </main>
    </div>
  );
}
