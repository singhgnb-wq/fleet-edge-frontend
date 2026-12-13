import React from "react";
import { Badge } from "../../Badge.jsx";
import { currency } from "../../../utils/format.js";
import { tripRevenue, tripTotalMiles } from "../../../utils/trips.js";

export function DashboardView({ app, setView, openLoad }) {
  const metrics = [
    ["Active Trips", app.trips.filter((trip) => trip.status !== "Delivered").length],
    ["Projected Revenue", currency.format(app.trips.reduce((total, trip) => total + tripRevenue(trip), 0))],
    ["Compliance Holds", app.drivers.filter((driver) => driver.status !== "Compliant").length],
    ["Open Maintenance", app.repairs.filter((repair) => repair.status !== "Completed").length]
  ];
  const alerts = app.drivers.filter((driver) => driver.status !== "Compliant");

  return (
    <section className="view active" data-module="dashboard">
      <section className="command-hero">
        <div className="hero-copy">
          <p className="eyebrow">Fleet command center</p>
          <h2>Dispatch, compliance, maintenance, payroll, and driver workflows in one clean operating view.</h2>
          <div className="hero-actions">
            <button className="primary-button" onClick={() => setView("dispatch")}>Open Dispatch</button>
            <button className="ghost-button" onClick={() => setView("maintenance")}>Maintenance</button>
          </div>
        </div>
        <div className="hero-visual" aria-hidden="true">
          <div className="route-card route-card-a"><strong>TR-24018</strong><span>Fresno to Denver</span></div>
          <div className="route-card route-card-b"><strong>HOS</strong><span>2 alerts</span></div>
          <div className="route-line"></div>
          <div className="route-node node-a"></div>
          <div className="route-node node-b"></div>
          <div className="route-node node-c"></div>
        </div>
      </section>
      <div className="metric-grid">
        {metrics.map(([label, value]) => <div className="metric" key={label}><span>{label}</span><strong>{value}</strong></div>)}
      </div>
      <div className="two-column">
        <section className="panel">
          <div className="panel-header"><h2>Live Dispatch</h2><button className="ghost-button" onClick={() => setView("dispatch")}>Open</button></div>
          <div className="trip-list">
            {app.trips.map((trip) => (
              <article className="trip-row" key={trip.id}>
                <div><strong>{trip.id} - {trip.customer}</strong><p className="route">{trip.pickup} to {trip.drop} - {tripTotalMiles(trip)} miles - {trip.driver}</p></div>
                <div className="row-actions"><Badge status={trip.status} /><button className="ghost-button" onClick={() => openLoad(trip.id)}>Open</button></div>
              </article>
            ))}
          </div>
        </section>
        <section className="panel">
          <div className="panel-header"><h2>Compliance Alerts</h2><button className="ghost-button" onClick={() => setView("tracking")}>Open</button></div>
          <div className="alert-list">
            {alerts.length ? alerts.map((driver) => (
              <div className="alert-row" key={driver.id}>
                <Badge status={driver.status} />
                <p className="route">{driver.status === "Low Hours" ? `${driver.name} has ${driver.hos} drive hours left. Review before assigning a long load.` : `${driver.name} has an open DVIR defect. Create or review maintenance ticket before dispatch.`}</p>
              </div>
            )) : <div className="alert-row"><Badge status="Compliant" /><p className="route">No active compliance alerts.</p></div>}
          </div>
        </section>
      </div>
    </section>
  );
}
