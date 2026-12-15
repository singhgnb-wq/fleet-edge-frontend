import React, { useEffect, useMemo, useState } from "react";
import { Icon } from "../../Icon.jsx";
import { Badge } from "../../Badge.jsx";
import { LoadingIndicator } from "../../LoadingIndicator.jsx";
import { PagedTableFooter } from "../../PagedTableFooter.jsx";
import { apiRequest } from "../../../services/authService.js";
import { currency } from "../../../utils/format.js";
import { tripRevenue } from "../../../utils/trips.js";

const fallbackLoadTypes = ["FTL: Full Truckload"];

const defaultColumns = [
  ["id", "Load #"],
  ["orderNumber", "Order #"],
  ["rateTotal", "Rate"],
  ["status", "Status"],
  ["customer", "Customer"],
  ["shipperCity", "Shipper City"],
  ["shipperState", "Shipper State"],
  ["shipDate", "Ship Date"],
  ["shipTime", "Time"],
  ["receiverCity", "Receiver City"],
  ["receiverState", "Receiver State"],
  ["receiveDate", "Receive Date"],
  ["receiveTime", "Time"],
  ["truck", "Truck"],
  ["trailer", "Trailer"],
  ["driver", "Driver/Carrier"],
  ["booked", "Booked"],
  ["entry", "Entry"]
];

function splitLocation(location = "") {
  const [city = "", state = ""] = String(location).split(",").map((part) => part.trim());
  return { city, state };
}

function splitAppointment(value = "") {
  const parts = String(value).split(" ");
  return { date: parts.slice(0, 3).join(" "), time: parts.slice(3).join(" ") };
}

function tripValue(trip, key) {
  const pickup = splitLocation(trip.pickup);
  const drop = splitLocation(trip.drop);
  const pickupAppt = splitAppointment(trip.pickupAppt);
  const deliveryAppt = splitAppointment(trip.deliveryAppt);
  const values = {
    id: trip.id,
    orderNumber: trip.orderNumber || trip.reference || "Unassigned",
    rateTotal: currency.format(tripRevenue(trip)),
    status: trip.status,
    customer: trip.customer,
    shipperCity: pickup.city,
    shipperState: pickup.state,
    shipDate: pickupAppt.date || "TBD",
    shipTime: pickupAppt.time || "TBD",
    receiverCity: drop.city,
    receiverState: drop.state,
    receiveDate: deliveryAppt.date || "TBD",
    receiveTime: deliveryAppt.time || "TBD",
    truck: trip.truck,
    trailer: trip.trailer,
    driver: trip.driver,
    booked: trip.booked || "Yes",
    entry: trip.source || "Manual"
  };
  return values[key] || "";
}

export function DispatchView({ app, setApp, openLoad, openEditLoad, setTripModalOpen, onBackToDashboard }) {
  const [filters, setFilters] = useState({});
  const [sort, setSort] = useState({ key: "shipDate", direction: "asc" });
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [visibleColumns, setVisibleColumns] = useState(() => defaultColumns.map(([key]) => key));
  const [selectedLoadId, setSelectedLoadId] = useState(app.selectedTripId);
  const [noteText, setNoteText] = useState("");
  const [loadTypeFilter, setLoadTypeFilter] = useState("All");
  const [pageInfo, setPageInfo] = useState(null);
  const [loadingPage, setLoadingPage] = useState(false);
  const loadTypeOptions = activeReferenceNames(app.loadTypes, fallbackLoadTypes);

  useEffect(() => {
    loadTripPage();
  }, []);

  const rows = useMemo(() => {
    const filtered = app.trips.filter((trip) => {
      if (app.filter !== "All" && trip.status !== app.filter) return false;
      if (loadTypeFilter !== "All" && trip.loadType !== loadTypeFilter.replace(/^.*: /, "")) return false;
      return defaultColumns.every(([key]) => {
        const filter = String(filters[key] || "").trim().toLowerCase();
        if (!filter) return true;
        return String(tripValue(trip, key)).toLowerCase().includes(filter);
      });
    });
    return [...filtered].sort((a, b) => {
      const left = String(tripValue(a, sort.key)).toLowerCase();
      const right = String(tripValue(b, sort.key)).toLowerCase();
      return sort.direction === "asc" ? left.localeCompare(right) : right.localeCompare(left);
    });
  }, [app.trips, app.filter, filters, loadTypeFilter, sort]);

  const selected = rows.find((row) => row.id === selectedLoadId);

  function selectLoad(id) {
    setSelectedLoadId(id);
    setApp((current) => ({ ...current, selectedTripId: id }));
  }

  function toggleSort(key) {
    setSort((current) => ({ key, direction: current.key === key && current.direction === "asc" ? "desc" : "asc" }));
  }

  function clearFilters() {
    setFilters({});
    setLoadTypeFilter("All");
    setApp((current) => ({ ...current, filter: "All" }));
  }

  function addNote() {
    if (!selected || !noteText.trim()) return;
    setApp((current) => ({
      ...current,
      trips: current.trips.map((trip) => trip.id === selectedLoadId
        ? { ...trip, pod: [`Dispatch note: ${noteText.trim()}`, ...(trip.pod || [])] }
        : trip)
    }));
    setNoteText("");
  }

  async function loadTripPage(cursor = "") {
    setLoadingPage(true);
    try {
      const result = await apiRequest(`/api/dispatch/trips?limit=25${cursor ? `&cursor=${encodeURIComponent(cursor)}` : ""}`);
      const nextTrips = Array.isArray(result.trips) ? result.trips : [];
      setPageInfo(result.pageInfo || null);
      setApp((current) => {
        const trips = cursor ? mergeById(current.trips, nextTrips) : nextTrips;
        return {
          ...current,
          trips,
          selectedTripId: trips.some((trip) => trip.id === current.selectedTripId) ? current.selectedTripId : trips[0]?.id || current.selectedTripId
        };
      });
      if (!cursor && nextTrips[0]) setSelectedLoadId(nextTrips[0].id);
    } finally {
      setLoadingPage(false);
    }
  }

  return (
    <section className="dispatch-fullscreen" data-module="dispatch">
      <header className="dispatch-header">
        <div>
          <p className="eyebrow">Dispatch board</p>
          <h1>Load Board</h1>
        </div>
        <div className="dispatch-actions">
          <button className="ghost-button" onClick={onBackToDashboard}><Icon name="back" size={17} />Dashboard</button>
          <button className="primary-button" onClick={() => setTripModalOpen(true)}><Icon name="plus" size={17} />New Load</button>
        </div>
      </header>

      <div className="dispatch-toolbar" aria-label="Load board tools">
        <div className="segmented" role="group" aria-label="Status filters">
          {["All", "Scheduled", "In Transit", "Delivered"].map((filter) => (
            <button key={filter} aria-pressed={app.filter === filter} className={`segment ${app.filter === filter ? "active" : ""}`} onClick={() => setApp((current) => ({ ...current, filter }))}>{filter}</button>
          ))}
        </div>
        <label className="compact-field">Load Type
          <select value={loadTypeFilter} onChange={(event) => setLoadTypeFilter(event.target.value)}>
            <option>All</option>
            {loadTypeOptions.map((type) => <option key={type}>{type}</option>)}
          </select>
        </label>
        <div className="dispatch-actions">
          <button className="ghost-button" onClick={clearFilters}>Clear filters</button>
          <button className="ghost-button" aria-expanded={settingsOpen} onClick={() => setSettingsOpen(!settingsOpen)}>
            <Icon name="columns" size={16} />Columns
          </button>
          <button className="icon-button" title="Refresh board" aria-label="Refresh board" disabled={loadingPage} onClick={() => loadTripPage()}><Icon name="sync" size={17} /></button>
        </div>
      </div>
      {loadingPage && <LoadingIndicator label="Loading load board" />}

      {settingsOpen && (
        <div className="table-settings panel">
          <div className="panel-header"><h2>Table Settings</h2><span className="badge neutral">{visibleColumns.length} columns</span></div>
          <div className="module-check-grid">
            {defaultColumns.map(([key, label]) => (
              <label className="check-card" key={key}>
                <input type="checkbox" disabled={visibleColumns.length === 1 && visibleColumns.includes(key)} checked={visibleColumns.includes(key)} onChange={(event) => {
                  setVisibleColumns((current) => event.target.checked ? [...current, key] : current.filter((item) => item !== key));
                }} />
                {label}
              </label>
            ))}
          </div>
        </div>
      )}

      <div className="note-bar">
        <strong>{selected ? "Load #" + selected.id : "Select a load"}</strong>
        <input disabled={!selected} aria-label="Dispatch note" value={noteText} onChange={(event) => setNoteText(event.target.value)} placeholder="Type a note for the selected load" />
        <button className="ghost-button" disabled={!selected || !noteText.trim()} onClick={addNote}>Add Note</button>
      </div>

      <section className="table-panel dispatch-table-panel">
        <div className="table-wrap">
          <table className="dispatch-table">
            <thead>
              <tr>
                {defaultColumns.filter(([key]) => visibleColumns.includes(key)).map(([key, label]) => (
                  <th key={key}>
                    <button className="th-button" onClick={() => toggleSort(key)}>
                      {label}<span>{sort.key === key ? (sort.direction === "asc" ? "↑" : "↓") : "↕"}</span>
                    </button>
                  </th>
                ))}
              </tr>
              <tr className="filter-row">
                {defaultColumns.filter(([key]) => visibleColumns.includes(key)).map(([key, label]) => (
                  <th key={key}>
                    <input aria-label={`Filter ${label}`} value={filters[key] || ""} onChange={(event) => setFilters((current) => ({ ...current, [key]: event.target.value }))} placeholder="Filter" />
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((trip) => (
                <tr key={trip.id} className={selectedLoadId === trip.id ? "selected-row" : ""}
                  tabIndex={0} aria-label={"Select load " + trip.id} onClick={() => selectLoad(trip.id)}
                  onKeyDown={(event) => {
                    if (event.key === "Enter" || event.key === " ") {
                      event.preventDefault();
                      selectLoad(trip.id);
                    }
                  }}>
                  {defaultColumns.filter(([key]) => visibleColumns.includes(key)).map(([key]) => (
                    <td key={key}>{key === "status" ? <Badge status={trip.status} /> : tripValue(trip, key)}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {!loadingPage && !rows.length && <p className="no-loads">No loads to display. Check your filters or create a new load.</p>}
        <div className="dispatch-footer">
          <span>{rows.length} loads shown</span>
          <button className="ghost-button" disabled={!selected} onClick={() => openEditLoad(selectedLoadId)}>Edit load</button>
          <button className="primary-button" disabled={!selected} onClick={() => openLoad(selectedLoadId)}>Open load</button>
        </div>
        <PagedTableFooter count={app.trips.length} pageInfo={pageInfo} loading={loadingPage} onReset={() => loadTripPage()} onNext={() => loadTripPage(pageInfo?.nextCursor)} />
      </section>
    </section>
  );
}

function activeReferenceNames(items = [], fallback = []) {
  const names = (items || [])
    .filter((item) => item.status !== "inactive")
    .map((item) => item.name || item.id)
    .filter(Boolean);
  return names.length ? names : fallback;
}

function mergeById(current = [], next = []) {
  const seen = new Set();
  return [...current, ...next].filter((item) => {
    const id = item?.id;
    if (!id || seen.has(id)) return false;
    seen.add(id);
    return true;
  });
}
