import React from "react";
import { CardsView } from "../../CardsView.jsx";
import { Badge } from "../../Badge.jsx";

const moreItems = [
  ["Customer", "Customer profiles and shipper contacts", "customers"],
  ["Vendors", "Repair, fuel, factoring, and service vendors", "vendors"],
  ["Truck", "Power unit profiles", "trucks"],
  ["Trailer", "Trailer equipment", "trailers"],
  ["Compliance", "HOS and app compliance", "tracking-apps"],
  ["QuickBooks", "Accounting connection", "quickbooks"],
  ["Reporting", "Operations reports", "reporting"],
  ["User Permissions", "Roles and access", "admin"],
  ["Payroll Taxes", "Tax setup", "payroll-taxes"],
  ["Accounts Payable", "Bills and vendor balances", "ap"],
  ["Compliance Hub", "Tracking app compliance center", "tracking-apps"],
  ["Maintenance", "Service records and work orders", "maintenance"]
];

export function MoreView({ app, setApp, setView, overflowItems = [], canAccess = () => true }) {
  const selected = app.selectedMoreItem === "employees" ? null : app.selectedMoreItem;
  const overflowIds = new Set(overflowItems.map(([id]) => id));
  const overflowCards = overflowItems.map(([id, icon, label]) => [label, `Open ${label}`, id, icon, true]);
  const displayItems = [
    ...overflowCards,
    ...moreItems.filter((item) => !overflowIds.has(item[2]) && moreItemAllowed(item, canAccess))
  ];

  function openItem(item) {
    const target = item[2];
    if (item[4]) {
      setView(target);
      return;
    }
    if (target === "tracking-apps") {
      setApp((current) => ({ ...current, selectedTrackingTab: "Apps" }));
      setView("tracking");
      return;
    }
    if (target === "maintenance") {
      setView("maintenance");
      return;
    }
    if (target === "admin") {
      setView("admin");
      return;
    }
    if (["customers", "vendors", "trucks", "trailers"].includes(target)) {
      setView(target);
      return;
    }
    setApp((current) => ({ ...current, selectedMoreItem: target }));
  }

  return (
    <section className="view active" data-module="more">
      <div className="more-grid">
        {displayItems.map((item) => (
          <button className={`more-card ${item[4] ? "overflow-card" : ""}`} key={`${item[2]}-${item[0]}`} onClick={() => openItem(item)}>
            <span>{item[3] || item[0].slice(0, 2).toUpperCase()}</span>
            <strong>{item[0]}</strong>
            <em>{item[1]}</em>
          </button>
        ))}
      </div>

      {selected === "vendors" && <CardsView items={(app.vendors || []).filter((vendor) => vendor.status !== "inactive")} type="vendors" />}
      {selected === "trucks" && <SimpleTable title="Truck" rows={app.trucks} columns={["id", "vin", "odometer", "providerAssetId"]} />}
      {selected === "trailers" && <SimpleTable title="Trailer" rows={app.trailers} columns={["id", "type", "status"]} />}
      {selected === "customers" && (
        <div className="cards-grid">
          {(app.customers || []).map((customer) => <article className="info-card" key={customer.id}><h3>{customer.name}</h3><p className="route">{(customer.addresses || []).length} saved addresses</p><Badge status={customer.status} /></article>)}
        </div>
      )}
      {selected && !["vendors", "trucks", "trailers", "customers"].includes(selected) && (
        <section className="panel intake-panel"><div className="panel-header"><h2>{moreItems.find((item) => item[2] === selected)?.[0]}</h2><Badge status="Ready" /></div><p className="route">This workspace is ready for the next backend-connected workflow.</p></section>
      )}
    </section>
  );
}

function moreItemAllowed(item, canAccess) {
  const moduleTargets = {
    admin: "admin",
    customers: "customers",
    maintenance: "maintenance",
    trailers: "trailers",
    tracking: "tracking",
    "tracking-apps": "tracking",
    trucks: "trucks",
    vendors: "vendors"
  };
  const moduleId = moduleTargets[item[2]];
  return moduleId ? canAccess(moduleId) : true;
}

function SimpleTable({ title, rows, columns }) {
  return (
    <section className="table-panel intake-panel">
      <div className="panel-header"><h2>{title}</h2><span className="badge neutral">{rows.length} records</span></div>
      <div className="table-wrap">
        <table>
          <thead><tr>{columns.map((column) => <th key={column}>{column}</th>)}</tr></thead>
          <tbody>{rows.map((row) => <tr key={row.id}>{columns.map((column) => <td key={column}>{String(row[column] ?? "")}</td>)}</tr>)}</tbody>
        </table>
      </div>
    </section>
  );
}
