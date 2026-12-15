import React, { useRef, useState } from "react";
import { FleetBrand } from "../components/FleetBrand.jsx";
import { Icon } from "../components/Icon.jsx";

const icons = { customers: "people", employees: "people", vendors: "people", trailers: "trucks", admin: "compliance" };

export function AppShell({ app, viewTitle, authSession, navItems, overflowNavItems = [], canAccess, setView, syncTracking, trackingLoading, openTripModal, signOut, children }) {
  const user = authSession?.user;
  const [open, setOpen] = useState(false);
  const toggle = useRef(null);
  const showNewTrip = canAccess("dispatch") && app.activeView !== "admin";
  const current = app.activeView === "loadDetail" ? "dispatch" : app.activeView;
  const overflowActive = overflowNavItems.some(([id]) => id === current);

  return (
    <div className="app-shell">
      <aside className="sidebar" onKeyDown={(event) => {
        if (event.key === "Escape" && open) { setOpen(false); toggle.current.focus(); }
      }}>
        <div className="brand">
          <FleetBrand />
          <button className="nav-toggle" aria-label={open ? "Close navigation" : "Open navigation"}
            aria-expanded={open} aria-controls="app-navigation" ref={toggle} onClick={() => setOpen(!open)}>
            <Icon name={open ? "close" : "menu"} size={24} />
          </button>
        </div>
        <div className={open ? "nav-body expanded" : "nav-body"} id="app-navigation">
          <nav className="nav-list" aria-label="Main navigation">
            {navItems.map(([id, , label]) => {
              const isMore = id === "more";
              const active = current === id || (isMore && overflowActive);
              return (
                <button key={id} className={active ? "nav-item active" : "nav-item"} title={label}
                  aria-current={active ? "page" : undefined} onClick={() => { setOpen(false); setView(id); }}>
                  <Icon name={icons[id] || id} size={19} />
                  <span className="nav-label">{label}</span>
                  {isMore && overflowNavItems.length > 0 && <span className="nav-count" aria-hidden="true">{overflowNavItems.length}</span>}
                </button>
              );
            })}
          </nav>
          <div className="user-chip" title={user?.email}>
            <span>{user?.name?.slice(0, 1) || "U"}</span>
            <div><strong>{user?.name || "Fleet user"}</strong><em>{user?.role || "Operator"}</em></div>
            <button title="Sign out" aria-label="Sign out" onClick={signOut}><Icon name="logout" /></button>
          </div>
        </div>
      </aside>
      <main className="main">
        <header className="topbar">
          <h1>{viewTitle}</h1>
          <div className="top-actions">
            {canAccess("tracking") && (
              <button className="ghost-button sync-button" aria-label="Sync tracking data" title={"Tracking sync · " + app.syncTime}
                disabled={trackingLoading} onClick={() => syncTracking()}>
                <Icon name="sync" size={17} /><span>{trackingLoading ? "Syncing…" : "Sync tracking"}</span>
              </button>
            )}
            {showNewTrip && <button className="primary-button" onClick={openTripModal}><Icon name="plus" size={18} />New Load</button>}
          </div>
        </header>
        {children}
      </main>
    </div>
  );
}
