import React from "react";
import { Badge } from "../../Badge.jsx";
import { Icon } from "../../Icon.jsx";
import { currency } from "../../../utils/format.js";
import { tripRevenue, tripTotalMiles } from "../../../utils/trips.js";

function Summary({ title, action, onClick, children }) {
  return (
    <section className="panel summary">
      <div className="panel-header">
        <h2>{title}</h2>
        <button className="summary-link" onClick={onClick}>{action}<Icon name="arrow" size={16} /></button>
      </div>
      {children}
    </section>
  );
}

export function DashboardView({ app, canAccess, setView, openLoad }) {
  const dispatch = canAccess("dispatch");
  const tracking = canAccess("tracking");
  const maintenance = canAccess("maintenance");
  const alerts = app.drivers.filter((driver) => driver.status !== "Compliant");
  const repairs = app.repairs.filter((repair) => repair.status !== "Completed");
  const metrics = [
    dispatch && ["trucks", "Active trips", app.trips.filter((trip) => trip.status !== "Delivered").length],
    dispatch && ["payroll", "Projected revenue", currency.format(app.trips.reduce((total, trip) => total + tripRevenue(trip), 0))],
    tracking && ["compliance", "Compliance alerts", alerts.length],
    maintenance && ["maintenance", "Open repairs", repairs.length]
  ].filter(Boolean);

  return (
    <section className="view active" data-module="dashboard">
      {!metrics.length && <p className="panel">Choose a module from the navigation to get started.</p>}
      <div className="metric-grid">
        {metrics.map(([icon, label, value]) => (
          <div className="metric" key={label}>
            <span><Icon name={icon} />{label}</span>
            <strong>{value}</strong>
          </div>
        ))}
      </div>
      <div className={dispatch && (tracking || maintenance) ? "two-column" : ""}>
        {dispatch && (
          <Summary title="Loads" action="Open Dispatch" onClick={() => setView("dispatch")}>
            {!app.trips.length && <p className="summary-empty">No loads to display.</p>}
            {app.trips.map((trip) => (
              <button className="summary-load" key={trip.id} onClick={() => openLoad(trip.id)}>
                <span className="summary-row">
                  <strong>#{trip.id} · {trip.customer}</strong>
                  <Badge status={trip.status} />
                </span>
                <span className="load-route">{trip.pickup} <Icon name="arrow" size={16} /> {trip.drop}</span>
                <span className="route">{trip.driver || "Unassigned"} · {tripTotalMiles(trip).toLocaleString()} mi</span>
              </button>
            ))}
          </Summary>
        )}
        <div className="summary-stack">
          {tracking && (
            <Summary title="Compliance" action="Tracking" onClick={() => setView("tracking")}>
              {!alerts.length && <p className="summary-empty">{app.drivers.length ? "No active alerts." : "No driver records to display."}</p>}
              {alerts.map((driver) => (
                <div className="summary-row" key={driver.id}>
                  <div>
                    <strong>{driver.name}</strong>
                    {driver.status === "Low Hours" && <p className="route">{driver.hos} driving hours left</p>}
                    {driver.status === "DVIR Hold" && <p className="route">Review the inspection report</p>}
                  </div>
                  <Badge status={driver.status} />
                </div>
              ))}
            </Summary>
          )}
          {maintenance && (
            <Summary title="Maintenance" action="Work orders" onClick={() => setView("maintenance")}>
              {!repairs.length && <p className="summary-empty">No open repairs to display.</p>}
              {repairs.map((repair) => (
                <div className="summary-row" key={repair.id}>
                  <div><strong>{repair.unitType} {repair.unit}</strong><p className="route">{repair.issue || repair.serviceType}</p></div>
                  <Badge status={repair.status} />
                </div>
              ))}
            </Summary>
          )}
        </div>
      </div>
    </section>
  );
}
