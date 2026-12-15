import React, { useMemo, useState } from "react";
import { Badge } from "../../Badge.jsx";
import { CardLine } from "../../CardLine.jsx";
import { LoadingIndicator } from "../../LoadingIndicator.jsx";
import { currency } from "../../../utils/format.js";
import { tripRevenue } from "../../../utils/trips.js";

const trackingTabs = ["Map", "Cards", "Yard Ops", "Table", "Quick Lookup", "Apps"];
const defaultTrackingProviders = [
  { id: "samsara", name: "Samsara", category: "tracking", status: "active" },
  { id: "geotab", name: "Geotab", category: "tracking", status: "active" },
  { id: "motive", name: "Motive", category: "tracking", status: "active" },
  { id: "fleet_complete", name: "Fleet Complete", category: "tracking", status: "active" },
  { id: "keeptruckin", name: "KeepTruckin", category: "tracking", status: "active" }
];

export function TrackingView({ app, setApp, syncTracking, loading = false }) {
  const [tab, setTab] = useState(app.selectedTrackingTab || "Map");
  const [lookup, setLookup] = useState("");
  const configuredApps = (app.integrationConfigs || []).filter((config) => config.status === "active");
  const fallbackApps = ((app.integrationProviders || []).length ? app.integrationProviders : defaultTrackingProviders)
    .filter((provider) => provider.category === "tracking" && provider.status !== "inactive")
    .map((provider) => ({ providerId: provider.id, displayName: provider.name }));
  const trackingApps = configuredApps.length ? configuredApps : fallbackApps;
  const selectedApp = app.selectedTrackingApp || trackingApps[0]?.providerId || "";
  const selectedAppLabel = trackingApps.find((item) => item.providerId === selectedApp)?.displayName || selectedApp;
  const selectedLoad = app.trips.find((trip) => trip.id === app.selectedTripId) || app.trips[0];
  const lookupRows = useMemo(() => {
    const query = lookup.trim().toLowerCase();
    if (!query) return app.trips;
    return app.trips.filter((trip) => [trip.id, trip.customer, trip.driver, trip.truck, trip.pickup, trip.drop].join(" ").toLowerCase().includes(query));
  }, [app.trips, lookup]);

  function chooseTab(nextTab) {
    setTab(nextTab);
    setApp((current) => ({ ...current, selectedTrackingTab: nextTab }));
  }

  return (
    <section className="view active" data-module="tracking">
      <div className="toolbar">
        <div className="segmented" role="tablist" aria-label="Tracking tabs">
          {trackingTabs.map((item) => <button key={item} className={`segment ${tab === item ? "active" : ""}`} onClick={() => chooseTab(item)}>{item}</button>)}
        </div>
      </div>
      {loading && <LoadingIndicator label="Loading tracking data" />}

      {tab === "Map" && (
        <div className="tracking-map-layout">
          <section className="tracking-map">
            <div className="map-route"></div>
            {app.trips.map((trip, index) => (
              <button key={trip.id} className={`vehicle-pin pin-${index + 1}`} onClick={() => setApp((current) => ({ ...current, selectedTripId: trip.id }))}>{trip.truck}</button>
            ))}
            {selectedLoad ? <div className="load-popup">
              <strong>{selectedLoad.id} - {selectedLoad.customer}</strong>
              <span>{selectedLoad.pickup} to {selectedLoad.drop}</span>
              <Badge status={selectedLoad.status} />
            </div> : <p className="load-popup">No loads to display.</p>}
          </section>
          <aside className="panel vehicle-panel">
            <div className="panel-header"><h2>Vehicles</h2><Badge status="Live" /></div>
            <div className="segmented compact-tabs">
              {["Company", "Carriers", "Drivers"].map((item) => <button className="segment" key={item}>{item}</button>)}
            </div>
            <div className="mini-list">
              {app.trucks.map((truck, index) => (
                <div key={truck.id}>
                  <strong>{truck.id}</strong>
                  <span>{app.drivers[index]?.name || "Unassigned"} - {truck.odometer?.toLocaleString() ?? "—"} miles</span>
                </div>
              ))}
            </div>
          </aside>
        </div>
      )}

      {tab === "Cards" && (
        <div className="cards-grid">
          {app.trips.map((trip) => (
            <article className="info-card" key={trip.id}>
              <div className="panel-header"><h3>{trip.id}</h3><Badge status={trip.status} /></div>
              <p className="route">{trip.customer}</p>
              <CardLine label="Route" value={`${trip.pickup} to ${trip.drop}`} />
              <CardLine label="Driver" value={trip.driver} />
              <CardLine label="Truck" value={trip.truck} />
            </article>
          ))}
        </div>
      )}

      {tab === "Yard Ops" && (
        <div className="metric-grid">
          <div className="metric"><span>Trailers Ready</span><strong>{app.trailers.filter((trailer) => trailer.status === "Ready").length}</strong></div>
          <div className="metric"><span>Inspection Due</span><strong>{app.trailers.filter((trailer) => trailer.status !== "Ready").length}</strong></div>
          <div className="metric"><span>Booked Loads</span><strong>{app.trips.filter((trip) => trip.status !== "Delivered").length}</strong></div>
          <div className="metric"><span>Drivers Available</span><strong>{app.drivers.filter((driver) => driver.status === "Compliant").length}</strong></div>
        </div>
      )}

      {tab === "Table" && <TrackingTable app={app} />}

      {tab === "Quick Lookup" && (
        <section className="table-panel">
          <div className="panel-header"><h2>Quick Lookup</h2><input className="lookup-input" value={lookup} onChange={(event) => setLookup(event.target.value)} placeholder="Search load, customer, driver, truck, city..." /></div>
          <TrackingTable app={{ ...app, trips: lookupRows }} />
        </section>
      )}

      {tab === "Apps" && (
        <section className="table-panel">
          <div className="panel-header">
            <div><p className="eyebrow">Third-party tracking</p><h2>Driver HOS and Compliance</h2></div>
            <div className="row-actions">
              <select value={selectedApp} onChange={(event) => setApp((current) => ({ ...current, selectedTrackingApp: event.target.value }))}>{trackingApps.map((item) => <option key={item.providerId} value={item.providerId}>{item.displayName || item.providerId}</option>)}</select>
              <button className="ghost-button" onClick={() => syncTracking(selectedApp)}>Refresh</button>
            </div>
          </div>
          <p className="route">Showing compliance data for {selectedAppLabel}. Configure providers once from Admin.</p>
          <div className="table-wrap">
            <table>
              <thead><tr><th>Webhook</th><th>Provider</th><th>Event</th><th>Vehicle</th><th>Received</th></tr></thead>
              <tbody>{(app.webhookEvents || []).map((event) => {
                const payload = event.normalizedPayload || {};
                return <tr key={event.id}><td><strong>{event.id}</strong></td><td>{event.providerId}</td><td>{event.eventType}</td><td>{payload.vehicleName || payload.vehicleId || ""}</td><td>{event.receivedAt || "Just now"}</td></tr>;
              })}</tbody>
            </table>
          </div>
          <div className="table-wrap">
            <table>
              <thead><tr><th>Driver</th><th>Truck</th><th>Duty</th><th>Drive Left</th><th>Shift Left</th><th>DVIR</th><th>Status</th></tr></thead>
              <tbody>
                {app.drivers.map((driver, index) => {
                  const truck = app.trucks[index] || app.trucks[0];
                  return <tr key={driver.id}><td><strong>{driver.name}</strong><br /><span className="route">{driver.id}</span></td><td>{truck?.id ?? "Unassigned"}<br /><span className="route">{truck?.providerAssetId}</span></td><td>{driver.duty}</td><td>{driver.hos} hrs</td><td>{driver.shift} hrs</td><td><Badge status={driver.dvir} /></td><td><Badge status={driver.status} /></td></tr>;
                })}
              </tbody>
            </table>
          </div>
        </section>
      )}
    </section>
  );
}

function TrackingTable({ app }) {
  return (
    <div className="table-wrap">
      <table>
        <thead><tr><th>Load</th><th>Customer</th><th>Route</th><th>Driver</th><th>Truck</th><th>Status</th><th>Revenue</th></tr></thead>
        <tbody>{app.trips.map((trip) => <tr key={trip.id}><td><strong>{trip.id}</strong></td><td>{trip.customer}</td><td>{trip.pickup} to {trip.drop}</td><td>{trip.driver}</td><td>{trip.truck}</td><td><Badge status={trip.status} /></td><td>{currency.format(tripRevenue(trip))}</td></tr>)}</tbody>
      </table>
    </div>
  );
}
