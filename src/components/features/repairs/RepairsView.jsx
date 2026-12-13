import React, { useEffect, useMemo, useState } from "react";
import { Badge } from "../../Badge.jsx";
import { CardLine } from "../../CardLine.jsx";
import { LoadingIndicator } from "../../LoadingIndicator.jsx";
import { PagedTableFooter } from "../../PagedTableFooter.jsx";
import { apiRequest } from "../../../services/authService.js";
import { currency } from "../../../utils/format.js";

const maintenanceTabs = [
  ["history", "Service History"],
  ["catalog", "Repair Catalog"]
];

const fallbackUnitTypes = [
  { id: 1, name: "Truck", status: "active" },
  { id: 2, name: "Trailer", status: "active" }
];

const fallbackServiceTypes = [
  { id: 1, name: "General Work Order", category: "Work Order", status: "active" }
];

export function RepairsView({ app, setApp, repairFileRef, repairEmailBodyRef, repairReview, extractRepairInvoice, postRepairInvoice }) {
  const unitTypeOptions = useMemo(() => activeReferences(app.unitTypes, fallbackUnitTypes), [app.unitTypes]);
  const serviceTypeOptions = useMemo(() => activeReferences(app.serviceTypes, fallbackServiceTypes), [app.serviceTypes]);
  const vendorOptions = useMemo(() => activeVendors(app.vendors), [app.vendors]);
  const [activeTab, setActiveTab] = useState("history");
  const [unitTypeId, setUnitTypeId] = useState(unitTypeOptions[0]?.id || 1);
  const [repairPageInfo, setRepairPageInfo] = useState(null);
  const [loadingRepairs, setLoadingRepairs] = useState(false);
  const [loadingReferences, setLoadingReferences] = useState(false);
  const [workOrderModalOpen, setWorkOrderModalOpen] = useState(false);
  const [invoiceModalOpen, setInvoiceModalOpen] = useState(false);
  const selectedUnitType = unitTypeOptions.find((type) => type.id === unitTypeId) || unitTypeOptions[0] || fallbackUnitTypes[0];
  const selectedUnitTypeName = selectedUnitType?.name || selectedUnitType?.id || "Truck";
  const units = unitRecordsForType(selectedUnitTypeName, app).filter((unit) => unit.status !== "inactive");
  const openCount = app.repairs.filter((item) => item.status !== "Completed").length;
  const completedCount = app.repairs.filter((item) => item.status === "Completed").length;

  useEffect(() => {
    loadReferenceData();
    loadRepairPage();
  }, []);

  useEffect(() => {
    if (repairReview) setInvoiceModalOpen(true);
  }, [repairReview]);

  useEffect(() => {
    if (unitTypeOptions.length && !unitTypeOptions.some((type) => type.id === unitTypeId)) {
      setUnitTypeId(unitTypeOptions[0].id);
    }
  }, [unitTypeOptions, unitTypeId]);

  async function loadReferenceData() {
    setLoadingReferences(true);
    try {
      const [unitTypes, serviceTypes, vendors] = await Promise.all([
        apiRequest("/api/unit-types?limit=100").catch(() => ({})),
        apiRequest("/api/service-types?limit=100").catch(() => ({})),
        apiRequest("/api/vendors?limit=100").catch(() => ({}))
      ]);
      setApp((current) => ({
        ...current,
        unitTypes: Array.isArray(unitTypes.unitTypes) ? unitTypes.unitTypes : current.unitTypes,
        serviceTypes: Array.isArray(serviceTypes.serviceTypes) ? serviceTypes.serviceTypes : current.serviceTypes,
        vendors: Array.isArray(vendors.vendors) ? vendors.vendors : current.vendors
      }));
    } finally {
      setLoadingReferences(false);
    }
  }

  async function loadRepairPage(cursor = "") {
    setLoadingRepairs(true);
    try {
      const result = await apiRequest(`/api/repairs?limit=25${cursor ? `&cursor=${encodeURIComponent(cursor)}` : ""}`);
      const nextRepairs = Array.isArray(result.repairs) ? result.repairs : [];
      setRepairPageInfo(result.pageInfo || null);
      setApp((current) => ({ ...current, repairs: cursor ? mergeById(current.repairs, nextRepairs) : nextRepairs }));
    } finally {
      setLoadingRepairs(false);
    }
  }

  async function createWorkOrder(event) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const serviceType = form.get("serviceType");
    const vendorName = form.get("vendor");
    const workOrder = {
      unitType: selectedUnitTypeName,
      unit: form.get("unit"),
      serviceType,
      mechanic: form.get("mechanic"),
      status: form.get("status"),
      serviceDate: form.get("serviceDate"),
      odometer: Number(form.get("odometer") || 0),
      cost: Number(form.get("cost") || 0),
      issue: serviceType,
      vendor: vendorName,
      notes: form.get("notes") || "Work order created by maintenance."
    };
    const savedWorkOrder = await apiRequest("/api/repairs", {
      method: "POST",
      body: JSON.stringify(workOrder)
    });
    setApp((current) => ({ ...current, repairs: [savedWorkOrder, ...current.repairs] }));
    event.currentTarget.reset();
    setUnitTypeId(unitTypeOptions[0]?.id || 1);
    setWorkOrderModalOpen(false);
  }

  async function submitRepairInvoice(event) {
    await postRepairInvoice(event);
    setInvoiceModalOpen(false);
  }

  return (
    <section className="view active" data-module="maintenance">
      <div className="metric-grid">
        <div className="metric"><span>Open Work Orders</span><strong>{openCount}</strong></div>
        <div className="metric"><span>Completed Services</span><strong>{completedCount}</strong></div>
        <div className="metric"><span>Service Spend</span><strong>{currency.format(app.repairs.reduce((total, item) => total + Number(item.cost || 0), 0))}</strong></div>
        <div className="metric"><span>Catalog Items</span><strong>{serviceTypeOptions.length}</strong></div>
      </div>
      {(loadingReferences || loadingRepairs) && <LoadingIndicator label={loadingRepairs ? "Loading service history" : "Loading maintenance setup data"} />}

      <div className="two-column">
        <section className="table-panel">
          <div className="panel-header"><div><p className="eyebrow">Mechanic desk</p><h2>Work Orders</h2></div><Badge status="Maintenance" /></div>
          <p className="route">Create service requests for trucks and trailers from the maintenance desk.</p>
          <div className="setup-actions">
            <button className="primary-button" type="button" onClick={() => setWorkOrderModalOpen(true)}>Create Work Order</button>
          </div>
          {workOrderModalOpen && (
            <MaintenanceModal title="Create Work Order" onClose={() => setWorkOrderModalOpen(false)}>
          <form onSubmit={createWorkOrder}>
            <div className="form-grid">
              <label>Unit Type<select name="unitTypeId" value={unitTypeId} onChange={(event) => setUnitTypeId(event.target.value)}>{unitTypeOptions.map((type) => <option key={type.id} value={type.id}>{type.name || type.id}</option>)}</select></label>
              <label>Unit<select name="unit" required>{units.map((unit) => <option key={unit.id} value={unit.id}>{unit.id}</option>)}</select></label>
              <label>Service Type<select name="serviceType" required>{serviceTypeOptions.map((type) => <option key={type.id} value={type.name || type.id}>{type.name || type.id}</option>)}</select></label>
              <label>Vendor<select name="vendor" required>{vendorOptions.map((vendor) => <option key={vendor.id} value={vendor.name}>{vendor.name}</option>)}</select></label>
              <label>Mechanic<input name="mechanic" maxLength="255" defaultValue="Maintenance Team" /></label>
              <label>Status<select name="status"><option>Open</option><option>Scheduled</option><option>In Repair</option><option>Completed</option></select></label>
              <label>Service Date<input name="serviceDate" type="date" /></label>
              <label>Odometer / Hub Miles<input name="odometer" type="number" min="0" /></label>
              <label>Estimated Cost<input name="cost" type="number" min="0" /></label>
            </div>
            <label>Work Notes<textarea name="notes" maxLength="1000" placeholder="Describe the service request, parts, and mechanic notes."></textarea></label>
            <div className="modal-actions"><button className="primary-button" type="submit" disabled={!units.length}>Create Work Order</button></div>
          </form>
            </MaintenanceModal>
          )}
        </section>

        <section className="table-panel">
          <div className="panel-header"><div><p className="eyebrow">AI maintenance intake</p><h2>Maintenance Invoice Reader</h2></div><span className="badge neutral">Review before posting</span></div>
          <div className="upload-zone">
            <input ref={repairFileRef} type="file" accept=".pdf,image/*,.eml,.txt" />
            <label>Email Body<textarea ref={repairEmailBodyRef} rows="5" placeholder="Paste vendor invoice email text here..."></textarea></label>
            <button className="primary-button" type="button" onClick={extractRepairInvoice}>Read Invoice</button>
          </div>
          <div className="review-card maintenance-review">
            {repairReview ? (
              <>
                <div className="panel-header"><div><h3>{repairReview.invoiceNumber}</h3><p className="route">{repairReview.source}</p></div><span className={`badge ${repairReview.confidence >= 90 ? "good" : "warn"}`}>{repairReview.confidence}% confidence</span></div>
                <button className="primary-button" type="button" onClick={() => setInvoiceModalOpen(true)}>Review Invoice</button>
              </>
            ) : <p className="route">Upload an invoice or paste an email to post costs into Maintenance work orders and vendor balances.</p>}
          </div>
          {repairReview && invoiceModalOpen && (
            <MaintenanceModal title="Review Maintenance Invoice" onClose={() => setInvoiceModalOpen(false)}>
              <form onSubmit={submitRepairInvoice}>
                <div className="panel-header"><div><h3>{repairReview.invoiceNumber}</h3><p className="route">{repairReview.source}</p></div><span className={`badge ${repairReview.confidence >= 90 ? "good" : "warn"}`}>{repairReview.confidence}% confidence</span></div>
                <div className="review-grid">
                  <label>Vendor<select name="vendor" defaultValue={vendorDefaultValue(repairReview.vendor, vendorOptions)}>{vendorSelectOptions(repairReview.vendor, vendorOptions).map((vendor) => <option key={vendor.id} value={vendor.name}>{vendor.name}</option>)}</select></label>
                  <label>Invoice #<input name="invoiceNumber" defaultValue={repairReview.invoiceNumber} /></label>
                  <label>Unit<input name="unit" defaultValue={repairReview.unit} /></label>
                  <label>Category<input name="category" defaultValue={repairReview.category} /></label>
                  <label>Due Date<input name="dueDate" defaultValue={repairReview.dueDate} /></label>
                  <label>Cost<input name="cost" type="number" defaultValue={repairReview.cost} /></label>
                </div>
                <label>Work Notes<textarea name="issue" rows="3" defaultValue={repairReview.issue}></textarea></label>
                <div className="modal-actions"><button className="primary-button" type="submit">Post to Maintenance</button></div>
              </form>
            </MaintenanceModal>
          )}
        </section>
      </div>

      <section className="table-panel intake-panel">
        <div className="panel-header"><div><p className="eyebrow">Maintenance records</p><h2>{activeTab === "history" ? "Service History" : "Repair Catalog"}</h2></div><Badge status={activeTab === "history" ? `${app.repairs.length} loaded` : `${serviceTypeOptions.length} services`} /></div>
        <div className="admin-tabs compact-tabs" role="tablist" aria-label="Maintenance tables">
          {maintenanceTabs.map(([id, label]) => <button key={id} type="button" className={activeTab === id ? "active" : ""} onClick={() => setActiveTab(id)}>{label}</button>)}
        </div>
        {activeTab === "history" ? renderServiceHistory() : renderRepairCatalog()}
      </section>

      <div className="cards-grid">
        {app.repairs.map((item, index) => (
          <article className="info-card" key={`${item.unit}-${item.issue}-${index}`}>
            <div className="panel-header"><h3>{item.unit}</h3><Badge status={item.status} /></div>
            <p className="route">{item.issue}</p>
            <CardLine label="Service" value={item.serviceType || item.category || "General Work Order"} />
            <CardLine label="Mechanic" value={item.mechanic || item.vendor} />
            <CardLine label="Cost" value={currency.format(item.cost || 0)} />
          </article>
        ))}
      </div>
    </section>
  );

  function renderServiceHistory() {
    return (
      <>
        <div className="table-wrap">
          <table>
            <thead><tr><th>Unit</th><th>Type</th><th>Service</th><th>Mechanic</th><th>Date</th><th>Miles</th><th>Status</th><th>Cost</th></tr></thead>
            <tbody>{app.repairs.map((item, index) => <tr key={`${item.id || item.unit}-${item.serviceType}-${index}`}><td><strong>{item.unit}</strong></td><td>{item.unitType || "Truck"}</td><td>{item.serviceType || item.category || "General Work Order"}</td><td>{item.mechanic || item.vendor}</td><td>{item.serviceDate || "TBD"}</td><td>{Number(item.odometer || 0).toLocaleString()}</td><td><Badge status={item.status} /></td><td>{currency.format(item.cost || 0)}</td></tr>)}</tbody>
          </table>
        </div>
        <PagedTableFooter count={app.repairs.length} pageInfo={repairPageInfo} loading={loadingRepairs} onReset={() => loadRepairPage()} onNext={() => loadRepairPage(repairPageInfo?.nextCursor)} />
      </>
    );
  }

  function renderRepairCatalog() {
    return (
      <div className="table-wrap">
        <table>
          <thead><tr><th>ID</th><th>Service</th><th>Category</th><th>Status</th></tr></thead>
          <tbody>{(app.serviceTypes || []).map((type) => <tr key={type.id}><td><strong>{type.id}</strong></td><td>{type.name}</td><td>{type.category || "General"}</td><td><Badge status={type.status} /></td></tr>)}</tbody>
        </table>
      </div>
    );
  }
}

function MaintenanceModal({ title, onClose, children }) {
  return (
    <div className="modal-backdrop" role="presentation">
      <div className="modal-card setup-modal-card" role="dialog" aria-modal="true" aria-labelledby="maintenance-modal-title">
        <div className="modal-header">
          <div><p className="eyebrow">Maintenance</p><h2 id="maintenance-modal-title">{title}</h2></div>
          <button className="icon-button" type="button" title="Close" onClick={onClose}>X</button>
        </div>
        {children}
      </div>
    </div>
  );
}

function activeReferences(items = [], fallback = []) {
  const rows = (items || []).filter((item) => item.status !== "inactive");
  return rows.length ? rows : fallback;
}

function activeVendors(items = []) {
  const rows = (items || []).filter((item) => item.status !== "inactive");
  return rows.length ? rows : [{ id: 1, name: "Maintenance Team", status: "active" }];
}

function vendorSelectOptions(selectedName, vendors) {
  if (!selectedName || vendors.some((vendor) => vendor.name === selectedName)) return vendors;
  return [{ id: `review-${selectedName}`, name: selectedName, status: "active" }, ...vendors];
}

function vendorDefaultValue(selectedName, vendors) {
  return selectedName && vendorSelectOptions(selectedName, vendors).some((vendor) => vendor.name === selectedName)
    ? selectedName
    : vendors[0]?.name || "Maintenance Team";
}

function unitRecordsForType(unitTypeName, app) {
  const normalized = String(unitTypeName || "").toLowerCase();
  if (normalized.includes("trailer")) return app.trailers || [];
  if (normalized.includes("truck") || normalized.includes("tractor")) return app.trucks || [];
  return [...(app.trucks || []), ...(app.trailers || [])];
}

function mergeById(current = [], next = []) {
  const seen = new Set();
  return [...current, ...next].filter((item) => {
    const id = item?.id || `${item?.unit}-${item?.serviceType}-${item?.serviceDate}`;
    if (!id || seen.has(id)) return false;
    seen.add(id);
    return true;
  });
}
