import React from "react";
import { Badge } from "../../Badge.jsx";

export function ComplianceTrackingView({ app, syncTracking }) {
  return (
    <section className="view active" data-module="compliance">
      <div className="map-band"><div className="map-road"></div><div className="truck-pin pin-a">T-118</div><div className="truck-pin pin-b">T-204</div><div className="truck-pin pin-c">T-077</div></div>
      <div className="table-panel">
        <div className="panel-header"><h2>Driver HOS and Compliance</h2><button className="ghost-button" type="button" onClick={() => syncTracking()}>Refresh</button></div>
        <div className="table-wrap">
          <table>
            <thead><tr><th>Driver</th><th>Truck</th><th>Duty</th><th>Drive Left</th><th>Shift Left</th><th>DVIR</th><th>Status</th></tr></thead>
            <tbody>
              {app.drivers.map((driver, index) => {
                const truck = app.trucks[index] || app.trucks[0];
                return <tr key={driver.id}><td><strong>{driver.name}</strong><br /><span className="route">{driver.id}</span></td><td>{truck.id}<br /><span className="route">{truck.providerAssetId}</span></td><td>{driver.duty}</td><td>{driver.hos} hrs</td><td>{driver.shift} hrs</td><td><Badge status={driver.dvir} /></td><td><Badge status={driver.status} /></td></tr>;
              })}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}
