import React, { useState } from "react";
import { tripRevenue } from "../../../utils/trips.js";
import { Badge } from "../../Badge.jsx";
import { CardLine } from "../../CardLine.jsx";
import { apiRequest } from "../../../services/authService.js";
import { currency } from "../../../utils/format.js";

export function LoadDetailView({ app, trip, setView, setApp, openEditLoad, driverPayEstimate, fuelEstimate, otherCostEstimate, profitEstimate }) {
  const [assignment, setAssignment] = useState({ driver: trip.driver, truck: trip.truck, trailer: trip.trailer, loadedMiles: trip.loadedMiles, deadheadMiles: trip.deadheadMiles });
  const invoice = app.invoices.find((item) => item.tripId === trip.id);
  const stops = [
    { label: "Pickup", place: trip.pickup, time: trip.pickupAppt || "Appointment needed", status: trip.status === "Scheduled" ? "Pending" : "Complete" },
    { label: "In Transit", place: `${trip.loadedMiles} loaded miles`, time: `${trip.deadheadMiles} deadhead miles`, status: trip.status === "Scheduled" ? "Pending" : trip.status === "Delivered" ? "Complete" : "Active" },
    { label: "Delivery", place: trip.drop, time: trip.deliveryAppt || "Appointment needed", status: trip.status === "Delivered" ? "Complete" : "Pending" }
  ];

  async function saveAssignment() {
    const patch = { ...assignment, loadedMiles: Number(assignment.loadedMiles), deadheadMiles: Number(assignment.deadheadMiles) };
    const savedTrip = await apiRequest(`/api/dispatch/trips/${encodeURIComponent(trip.id)}`, {
      method: "PATCH",
      body: JSON.stringify(patch)
    });
    setApp((current) => ({
      ...current,
      trips: current.trips.map((item) => item.id === trip.id ? savedTrip : item)
    }));
  }

  async function createInvoice() {
    const savedInvoice = await apiRequest(`/api/loads/${encodeURIComponent(trip.id)}/invoice`, {
      method: "POST",
      body: JSON.stringify({})
    });
    setApp((current) => ({
      ...current,
      invoices: current.invoices.some((item) => item.tripId === savedInvoice.tripId)
        ? current.invoices.map((item) => item.tripId === savedInvoice.tripId ? savedInvoice : item)
        : [savedInvoice, ...current.invoices],
      trips: current.trips.map((item) => item.id === trip.id ? { ...item, docs: item.docs.includes("invoice") ? item.docs : `${item.docs}; invoice draft` } : item)
    }));
  }

  return (
    <section className="view active" data-module="loads">
      <div className="load-hero">
        <div>
          <button className="ghost-button" type="button" onClick={() => setView("dispatch")}>Back to Dispatch</button>
          <p className="eyebrow">/loads/{trip.id}</p>
          <h2>{trip.customer} - {trip.pickup} to {trip.drop}</h2>
          <p className="route">{trip.reference || "No broker ref yet"} - {trip.status} - {trip.docs}</p>
        </div>
        <div className="load-actions">
          {invoice && <Badge status="Invoice Created" />}
          <button className="ghost-button" type="button" onClick={() => openEditLoad(trip.id)}>Edit Load</button>
          <button className="primary-button" type="button" onClick={createInvoice}>{invoice ? "View Invoice" : "Create Invoice"}</button>
        </div>
      </div>
      <div className="detail-grid">
        <section className="panel">
          <div className="panel-header"><h2>Full Load Info</h2><Badge status={trip.status} /></div>
          <CardLine label="Broker / Customer" value={trip.broker || trip.customer} />
          <CardLine label="Reference #" value={trip.reference || "Add reference"} />
          <CardLine label="Rate" value={currency.format(tripRevenue(trip))} />
          <CardLine label="Route" value={`${trip.pickup} to ${trip.drop}`} />
          <CardLine label="Source" value={trip.source || "Manual dispatch"} />
        </section>
        <section className="panel">
          <h2>Assign Equipment</h2>
          <div className="assignment-grid">
            <label>Driver<select value={assignment.driver} onChange={(event) => setAssignment({ ...assignment, driver: event.target.value })}>{app.drivers.map((driver) => <option key={driver.id}>{driver.name}</option>)}</select></label>
            <label>Truck<select value={assignment.truck} onChange={(event) => setAssignment({ ...assignment, truck: event.target.value })}>{app.trucks.map((truck) => <option key={truck.id}>{truck.id}</option>)}</select></label>
            <label>Trailer<select value={assignment.trailer} onChange={(event) => setAssignment({ ...assignment, trailer: event.target.value })}>{app.trailers.map((trailer) => <option key={trailer.id}>{trailer.id}</option>)}</select></label>
          </div>
          <button className="primary-button full-button" type="button" onClick={saveAssignment}>Save Assignment</button>
        </section>
        <section className="panel">
          <h2>Stops Timeline</h2>
          <div className="timeline">{stops.map((stop) => <div className="timeline-item" key={stop.label}><span className="timeline-dot"></span><div><strong>{stop.label}</strong><p className="route">{stop.place}<br />{stop.time}</p></div><Badge status={stop.status} /></div>)}</div>
        </section>
        <section className="panel">
          <h2>Mileage Calculation</h2>
          <div className="assignment-grid">
            <label>Loaded Miles<input type="number" value={assignment.loadedMiles} onChange={(event) => setAssignment({ ...assignment, loadedMiles: event.target.value })} /></label>
            <label>Deadhead Miles<input type="number" value={assignment.deadheadMiles} onChange={(event) => setAssignment({ ...assignment, deadheadMiles: event.target.value })} /></label>
          </div>
          <CardLine label="Total miles" value={Number(assignment.loadedMiles || 0) + Number(assignment.deadheadMiles || 0)} />
        </section>
        <section className="panel">
          <h2>Profit Calculator</h2>
          <CardLine label="Rate" value={currency.format(tripRevenue(trip))} />
          <CardLine label="Driver pay" value={currency.format(driverPayEstimate(trip))} />
          <CardLine label="Fuel estimate" value={currency.format(fuelEstimate(trip))} />
          <CardLine label="Other costs" value={currency.format(otherCostEstimate(trip))} />
          <CardLine label="Estimated profit" value={currency.format(profitEstimate(trip))} className="profit-line" />
        </section>
        <section className="panel">
          <div className="panel-header"><h2>POD Documents</h2><span className="badge neutral">{(trip.pod || []).length} files</span></div>
          <div className="doc-viewer">{(trip.pod?.length ? trip.pod : ["No documents uploaded"]).map((doc) => <div className="doc-tile" key={doc}><strong>{doc}</strong><span>{trip.docs}</span></div>)}</div>
        </section>
        <section className="panel">
          <div className="panel-header"><h2>Invoice</h2>{invoice ? <Badge status={invoice.status} /> : <Badge status="Pending" />}</div>
          {invoice ? <><CardLine label="Invoice #" value={invoice.id} /><CardLine label="Customer" value={invoice.customer} /><CardLine label="Amount" value={currency.format(invoice.amount)} /></> : <p className="route">Create invoice will use the approved load rate and attach this load reference.</p>}
        </section>
      </div>
    </section>
  );
}
