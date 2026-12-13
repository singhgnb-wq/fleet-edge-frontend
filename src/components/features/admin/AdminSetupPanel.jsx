import React, { useEffect, useMemo, useState } from "react";
import { Badge } from "../../Badge.jsx";
import { LoadingIndicator } from "../../LoadingIndicator.jsx";
import { PagedTableFooter } from "../../PagedTableFooter.jsx";
import { apiRequest } from "../../../services/authService.js";

const setupTabs = [
  ["employees", "Employees"],
  ["employeeTypes", "Employee Types"],
  ["customers", "Customers"],
  ["vendors", "Vendors"],
  ["trucks", "Trucks"],
  ["trailers", "Trailers"],
  ["loadTypes", "Load Types"],
  ["unitTypes", "Unit Types"],
  ["serviceTypes", "Service Types"]
];

const payStyleLabels = { per_mile: "Per mile", hourly: "Hourly", annual: "Annual" };
const emptyPages = {
  employees: null,
  employeeTypes: null,
  customers: null,
  vendors: null,
  trucks: null,
  trailers: null,
  loadTypes: null,
  unitTypes: null,
  serviceTypes: null
};

export function AdminSetupPanel({ app, setApp, initialTab = "employees", allowedTabs = null, showTabs = true }) {
  const allowedTabsKey = allowedTabs ? allowedTabs.join("|") : "";
  const visibleSetupTabs = useMemo(() => {
    const allowedSet = allowedTabs ? new Set(allowedTabs) : null;
    return setupTabs.filter(([id]) => !allowedSet || allowedSet.has(id));
  }, [allowedTabsKey]);
  const firstVisibleTab = visibleSetupTabs[0]?.[0] || "employees";
  const [activeTab, setActiveTab] = useState(() => visibleSetupTabs.some(([id]) => id === initialTab) ? initialTab : firstVisibleTab);
  const [status, setStatus] = useState("");
  const [loading, setLoading] = useState(false);
  const [pages, setPages] = useState(emptyPages);
  const [setupModal, setSetupModal] = useState("");
  const [employeeDraft, setEmployeeDraft] = useState(defaultEmployee(app.employeeTypes));
  const [employeeTypeDraft, setEmployeeTypeDraft] = useState(defaultEmployeeType());
  const [customerDraft, setCustomerDraft] = useState(defaultCustomer());
  const [addressDraft, setAddressDraft] = useState(defaultAddress());
  const [vendorDraft, setVendorDraft] = useState(defaultVendor());
  const [trailerDraft, setTrailerDraft] = useState(defaultTrailer());
  const [loadTypeDraft, setLoadTypeDraft] = useState(defaultNameStatus());
  const [unitTypeDraft, setUnitTypeDraft] = useState(defaultNameStatus());
  const [serviceTypeDraft, setServiceTypeDraft] = useState(defaultServiceType());
  const activeEmployeeTypes = (app.employeeTypes || []).filter((type) => type.status !== "inactive");
  const employeeTypesById = useMemo(() => new Map((app.employeeTypes || []).map((type) => [type.id, type])), [app.employeeTypes]);

  useEffect(() => {
    refreshAll();
  }, [allowedTabsKey]);

  useEffect(() => {
    if (!visibleSetupTabs.some(([id]) => id === activeTab)) {
      setActiveTab(firstVisibleTab);
    }
  }, [activeTab, firstVisibleTab, visibleSetupTabs]);

  async function refreshAll() {
    await Promise.all(visibleSetupTabs.map(([resource]) => loadPage(resource)));
  }

  async function loadPage(resource, cursor = "") {
    const config = resourceConfig(resource);
    setLoading(true);
    try {
      const separator = config.path.includes("?") ? "&" : "?";
      const result = await apiRequest(`${config.path}${separator}limit=10${cursor ? `&cursor=${encodeURIComponent(cursor)}` : ""}`);
      const rows = result[config.key] || [];
      setPages((current) => ({ ...current, [resource]: result.pageInfo || null }));
      setApp((current) => ({ ...current, [config.stateKey]: cursor ? [...(current[config.stateKey] || []), ...rows] : rows }));
    } catch (error) {
      setStatus(error.message);
    } finally {
      setLoading(false);
    }
  }

  async function submitEmployeeType(event) {
    event.preventDefault();
    const saved = await saveReference(employeeTypeDraft, "/api/employee-types", "employeeTypes");
    setEmployeeTypeDraft(defaultEmployeeType());
    setSetupModal("");
    setStatus(`${saved.name} saved.`);
  }

  async function submitEmployee(event) {
    event.preventDefault();
    const payload = { ...employeeDraft, payRate: Number(employeeDraft.payRate || 0), userId: employeeDraft.userId || null, email: employeeDraft.email || null };
    if (!payload.id) delete payload.id;
    const existing = (app.employees || []).find((item) => item.id === payload.id);
    const saved = existing
      ? await apiRequest(`/api/employees/${encodeURIComponent(existing.id)}`, { method: "PATCH", body: JSON.stringify(payload) })
      : await apiRequest("/api/employees", { method: "POST", body: JSON.stringify(payload) });
    upsertState("employees", saved);
    setEmployeeDraft(defaultEmployee(app.employeeTypes));
    setSetupModal("");
    setStatus(`${saved.name} saved.`);
  }

  async function submitCustomer(event) {
    event.preventDefault();
    const payload = { ...customerDraft };
    if (!payload.id) delete payload.id;
    const existing = (app.customers || []).find((item) => item.id === customerDraft.id);
    const saved = existing
      ? await apiRequest(`/api/customers/${encodeURIComponent(existing.id)}`, { method: "PATCH", body: JSON.stringify(payload) })
      : await apiRequest("/api/customers", { method: "POST", body: JSON.stringify(payload) });
    upsertState("customers", saved);
    setCustomerDraft(defaultCustomer());
    setAddressDraft(defaultAddress(saved.id));
    setSetupModal("");
    setStatus(`${saved.name} saved.`);
  }

  async function submitCustomerAddress(event) {
    event.preventDefault();
    const customerId = addressDraft.customerId || customerDraft.id || (app.customers || [])[0]?.id;
    if (!customerId) {
      setStatus("Create or select a customer before adding an address.");
      return;
    }
    const customer = (app.customers || []).find((item) => item.id === customerId);
    const existing = (customer?.addresses || []).find((item) => item.id === addressDraft.id);
    const payload = { ...addressDraft, customerId };
    if (!payload.id) delete payload.id;
    const savedCustomer = existing
      ? await apiRequest(`/api/customers/${encodeURIComponent(customerId)}/addresses/${encodeURIComponent(existing.id)}`, { method: "PATCH", body: JSON.stringify(payload) })
      : await apiRequest(`/api/customers/${encodeURIComponent(customerId)}/addresses`, { method: "POST", body: JSON.stringify(payload) });
    upsertState("customers", savedCustomer);
    setAddressDraft(defaultAddress(customerId));
    setSetupModal("");
    setStatus(`Address saved for ${savedCustomer.name}.`);
  }

  async function submitTrailer(event) {
    event.preventDefault();
    const payload = { ...trailerDraft };
    if (!payload.id) delete payload.id;
    const existing = (app.trailers || []).find((item) => item.id === trailerDraft.id);
    const saved = existing
      ? await apiRequest(`/api/fleet/trailers/${encodeURIComponent(existing.id)}`, { method: "PATCH", body: JSON.stringify(payload) })
      : await apiRequest("/api/fleet/trailers", { method: "POST", body: JSON.stringify(payload) });
    upsertState("trailers", saved);
    setTrailerDraft(defaultTrailer());
    setSetupModal("");
    setStatus(`${saved.id} saved.`);
  }

  async function submitVendor(event) {
    event.preventDefault();
    const payload = { ...vendorDraft, balance: Number(vendorDraft.balance || 0) };
    if (!payload.id) delete payload.id;
    const existing = (app.vendors || []).find((item) => item.id === vendorDraft.id);
    const saved = existing
      ? await apiRequest(`/api/vendors/${encodeURIComponent(existing.id)}`, { method: "PATCH", body: JSON.stringify(payload) })
      : await apiRequest("/api/vendors", { method: "POST", body: JSON.stringify(payload) });
    upsertState("vendors", saved);
    setVendorDraft(defaultVendor());
    setSetupModal("");
    setStatus(`${saved.name} saved.`);
  }

  async function submitLoadType(event) {
    event.preventDefault();
    const saved = await saveReference(loadTypeDraft, "/api/load-types", "loadTypes");
    setLoadTypeDraft(defaultNameStatus());
    setSetupModal("");
    setStatus(`${saved.name} saved.`);
  }

  async function submitUnitType(event) {
    event.preventDefault();
    const saved = await saveReference(unitTypeDraft, "/api/unit-types", "unitTypes");
    setUnitTypeDraft(defaultNameStatus());
    setSetupModal("");
    setStatus(`${saved.name} saved.`);
  }

  async function submitServiceType(event) {
    event.preventDefault();
    const saved = await saveReference(serviceTypeDraft, "/api/service-types", "serviceTypes");
    setServiceTypeDraft(defaultServiceType());
    setSetupModal("");
    setStatus(`${saved.name} saved.`);
  }

  async function saveReference(draft, basePath, stateKey) {
    const existing = (app[stateKey] || []).find((item) => item.id === draft.id);
    const payload = { ...draft, status: draft.status || "active" };
    if (!payload.id) delete payload.id;
    const saved = existing
      ? await apiRequest(`${basePath}/${encodeURIComponent(existing.id)}`, { method: "PATCH", body: JSON.stringify(payload) })
      : await apiRequest(basePath, { method: "POST", body: JSON.stringify(payload) });
    upsertState(stateKey, saved);
    return saved;
  }

  async function deactivate(basePath, stateKey, item) {
    const saved = await apiRequest(`${basePath}/${encodeURIComponent(item.id)}/deactivate`, { method: "PATCH", body: JSON.stringify({}) });
    upsertState(stateKey, saved);
    setStatus(`${item.name || item.id} deactivated.`);
  }

  function upsertState(stateKey, saved) {
    setApp((current) => {
      const rows = current[stateKey] || [];
      const exists = rows.some((item) => item.id === saved.id);
      return { ...current, [stateKey]: exists ? rows.map((item) => item.id === saved.id ? saved : item) : [saved, ...rows] };
    });
  }

  function openCreate(resource) {
    setStatus("");
    if (resource === "employees") setEmployeeDraft(defaultEmployee(app.employeeTypes));
    if (resource === "employeeTypes") setEmployeeTypeDraft(defaultEmployeeType());
    if (resource === "customers") setCustomerDraft(defaultCustomer());
    if (resource === "customerAddresses") setAddressDraft(defaultAddress((app.customers || [])[0]?.id || ""));
    if (resource === "vendors") setVendorDraft(defaultVendor());
    if (resource === "trailers") setTrailerDraft(defaultTrailer());
    if (resource === "loadTypes") setLoadTypeDraft(defaultNameStatus());
    if (resource === "unitTypes") setUnitTypeDraft(defaultNameStatus());
    if (resource === "serviceTypes") setServiceTypeDraft(defaultServiceType());
    setSetupModal(resource);
  }

  function openEdit(resource, item) {
    setStatus("");
    if (resource === "employees") setEmployeeDraft(item);
    if (resource === "employeeTypes") setEmployeeTypeDraft(item);
    if (resource === "customers") {
      setCustomerDraft(item);
      setAddressDraft(defaultAddress(item.id));
    }
    if (resource === "customerAddresses") setAddressDraft(item);
    if (resource === "vendors") setVendorDraft(item);
    if (resource === "trailers") setTrailerDraft(item);
    if (resource === "loadTypes") setLoadTypeDraft(item);
    if (resource === "unitTypes") setUnitTypeDraft(item);
    if (resource === "serviceTypes") setServiceTypeDraft(item);
    setSetupModal(resource);
  }

  return (
    <div className="admin-tab-panel">
      {showTabs && (
        <div className="admin-tabs compact-tabs" role="tablist" aria-label="Setup sections">
          {visibleSetupTabs.map(([id, label]) => <button key={id} type="button" className={activeTab === id ? "active" : ""} onClick={() => setActiveTab(id)}>{label}</button>)}
        </div>
      )}
      {status && <p className="auth-status neutral">{status}</p>}
      {loading && <LoadingIndicator label="Loading setup data" />}
      {activeTab === "employees" && renderEmployees()}
      {activeTab === "employeeTypes" && renderEmployeeTypes()}
      {activeTab === "customers" && renderCustomers()}
      {activeTab === "vendors" && renderVendors()}
      {activeTab === "trucks" && renderTrucks()}
      {activeTab === "trailers" && renderTrailers()}
      {activeTab === "loadTypes" && renderReferences("Load Types", "loadTypes", loadTypeDraft, setLoadTypeDraft, submitLoadType, "/api/load-types")}
      {activeTab === "unitTypes" && renderReferences("Unit Types", "unitTypes", unitTypeDraft, setUnitTypeDraft, submitUnitType, "/api/unit-types")}
      {activeTab === "serviceTypes" && renderServiceTypes()}
    </div>
  );

  function renderEmployees() {
    return (
      <>
        <div className="setup-actions"><button className="primary-button" type="button" onClick={() => openCreate("employees")}>Create Employee</button></div>
        {setupModal === "employees" && (
          <SetupModal title={employeeDraft.id ? "Update Employee" : "Create Employee"} onClose={() => setSetupModal("")}>
        <form className="admin-form setup-form" onSubmit={submitEmployee}>
          <div className="panel-header"><h3>{employeeDraft.id ? "Update Employee" : "Create Employee"}</h3><Badge status="No delete" /></div>
          <div className="form-grid">
            <GeneratedIdField value={employeeDraft.id} />
            <label>Name<input required maxLength="255" value={employeeDraft.name} onChange={(event) => setEmployeeDraft({ ...employeeDraft, name: event.target.value })} /></label>
            <label>Employee Type<select value={employeeDraft.employeeTypeId} onChange={(event) => setEmployeeDraft({ ...employeeDraft, employeeTypeId: event.target.value })}>{activeEmployeeTypes.map((type) => <option key={type.id} value={type.id}>{type.name}</option>)}</select></label>
            <label>User ID<input maxLength="80" value={employeeDraft.userId || ""} onChange={(event) => setEmployeeDraft({ ...employeeDraft, userId: event.target.value })} /></label>
            <label>Email<input type="email" maxLength="255" value={employeeDraft.email || ""} onChange={(event) => setEmployeeDraft({ ...employeeDraft, email: event.target.value })} /></label>
            <label>Position<input maxLength="255" value={employeeDraft.position || ""} onChange={(event) => setEmployeeDraft({ ...employeeDraft, position: event.target.value })} /></label>
            <label>Pay Rate<input type="number" min="0" step="0.01" value={employeeDraft.payRate} onChange={(event) => setEmployeeDraft({ ...employeeDraft, payRate: event.target.value })} /></label>
            <label>Status<select value={employeeDraft.status} onChange={(event) => setEmployeeDraft({ ...employeeDraft, status: event.target.value })}><option value="active">Active</option><option value="inactive">Inactive</option></select></label>
          </div>
          <button className="primary-button" type="submit">Save Employee</button>
        </form>
          </SetupModal>
        )}
        {renderEmployeeTable()}
      </>
    );
  }

  function renderEmployeeTypes() {
    return (
      <>
        <div className="setup-actions"><button className="primary-button" type="button" onClick={() => openCreate("employeeTypes")}>Create Employee Type</button></div>
        {setupModal === "employeeTypes" && (
          <SetupModal title={employeeTypeDraft.id ? "Update Employee Type" : "Create Employee Type"} onClose={() => setSetupModal("")}>
        <form className="admin-form setup-form" onSubmit={submitEmployeeType}>
          <div className="panel-header"><h3>{employeeTypeDraft.id ? "Update Employee Type" : "Create Employee Type"}</h3><Badge status="No delete" /></div>
          <div className="form-grid">
            <GeneratedIdField value={employeeTypeDraft.id} />
            <label>Name<input required maxLength="120" value={employeeTypeDraft.name} onChange={(event) => setEmployeeTypeDraft({ ...employeeTypeDraft, name: event.target.value })} /></label>
            <label>Pay Style<select value={employeeTypeDraft.payStyle} onChange={(event) => setEmployeeTypeDraft({ ...employeeTypeDraft, payStyle: event.target.value })}><option value="per_mile">Per mile</option><option value="hourly">Hourly</option><option value="annual">Annual</option></select></label>
            <label>Status<select value={employeeTypeDraft.status} onChange={(event) => setEmployeeTypeDraft({ ...employeeTypeDraft, status: event.target.value })}><option value="active">Active</option><option value="inactive">Inactive</option></select></label>
          </div>
          <button className="primary-button" type="submit">Save Employee Type</button>
        </form>
          </SetupModal>
        )}
        {renderReferenceTable("employeeTypes", ["name", "payStyle", "status"], (item) => openEdit("employeeTypes", item), (item) => deactivate("/api/employee-types", "employeeTypes", item))}
      </>
    );
  }

  function renderTrailers() {
    return (
      <>
        <div className="setup-actions"><button className="primary-button" type="button" onClick={() => openCreate("trailers")}>Create Trailer</button></div>
        {setupModal === "trailers" && (
          <SetupModal title={trailerDraft.id ? "Save Trailer" : "Create Trailer"} onClose={() => setSetupModal("")}>
        <form className="admin-form setup-form" onSubmit={submitTrailer}>
          <div className="panel-header"><h3>{trailerDraft.id ? "Save Trailer" : "Create Trailer"}</h3><Badge status="Fleet API" /></div>
          <div className="form-grid">
            <GeneratedIdField label="Trailer ID" value={trailerDraft.id} />
            <label>Type<input maxLength="80" value={trailerDraft.type} onChange={(event) => setTrailerDraft({ ...trailerDraft, type: event.target.value })} placeholder="Dry Van" /></label>
            <label>Status<select value={trailerDraft.status} onChange={(event) => setTrailerDraft({ ...trailerDraft, status: event.target.value })}><option value="Ready">Ready</option><option value="Inspection Due">Inspection Due</option><option value="inactive">Inactive</option></select></label>
          </div>
          <button className="primary-button" type="submit">Save Trailer</button>
        </form>
          </SetupModal>
        )}
        {renderReferenceTable("trailers", ["type", "status"], (item) => openEdit("trailers", item), (item) => deactivate("/api/fleet/trailers", "trailers", item))}
      </>
    );
  }

  function renderTrucks() {
    return (
      <section className="table-panel">
        <div className="panel-header"><h3>Trucks</h3><Badge status={`${(app.trucks || []).length} loaded`} /></div>
        <div className="table-wrap">
          <table>
            <thead><tr><th>Truck</th><th>VIN</th><th>Odometer</th><th>Provider Asset</th></tr></thead>
            <tbody>{(app.trucks || []).map((truck) => <tr key={truck.id}><td><strong>{truck.id}</strong></td><td>{truck.vin || ""}</td><td>{Number(truck.odometer || 0).toLocaleString()}</td><td>{truck.providerAssetId || ""}</td></tr>)}</tbody>
          </table>
        </div>
      </section>
    );
  }

  function renderCustomers() {
    const selectedCustomer = (app.customers || []).find((item) => item.id === (addressDraft.customerId || customerDraft.id)) || (app.customers || [])[0];
    const addresses = selectedCustomer?.addresses || [];
    return (
      <>
        <div className="setup-actions">
          <button className="primary-button" type="button" onClick={() => openCreate("customers")}>Create Customer</button>
          <button className="ghost-button" type="button" onClick={() => openCreate("customerAddresses")} disabled={!selectedCustomer}>Add Address</button>
        </div>
        {setupModal === "customers" && (
          <SetupModal title={customerDraft.id ? "Update Customer" : "Create Customer"} onClose={() => setSetupModal("")}>
        <form className="admin-form setup-form" onSubmit={submitCustomer}>
          <div className="panel-header"><h3>{customerDraft.id ? "Update Customer" : "Create Customer"}</h3><Badge status="Unique name" /></div>
          <div className="form-grid">
            <GeneratedIdField value={customerDraft.id} />
            <label>Customer Name<input required maxLength="255" value={customerDraft.name} onChange={(event) => setCustomerDraft({ ...customerDraft, name: event.target.value })} /></label>
            <label>Contact Person<input maxLength="255" value={customerDraft.contactPerson || ""} onChange={(event) => setCustomerDraft({ ...customerDraft, contactPerson: event.target.value })} /></label>
            <label>Phone<input maxLength="40" value={customerDraft.phone || ""} onChange={(event) => setCustomerDraft({ ...customerDraft, phone: event.target.value })} /></label>
            <label>Email<input type="email" maxLength="255" value={customerDraft.email || ""} onChange={(event) => setCustomerDraft({ ...customerDraft, email: event.target.value })} /></label>
            <label>Customer Reference<input maxLength="120" value={customerDraft.customerReference || ""} onChange={(event) => setCustomerDraft({ ...customerDraft, customerReference: event.target.value })} /></label>
            <label>Status<select value={customerDraft.status} onChange={(event) => setCustomerDraft({ ...customerDraft, status: event.target.value })}><option value="active">Active</option><option value="inactive">Inactive</option></select></label>
          </div>
          <button className="primary-button" type="submit">Save Customer</button>
        </form>
          </SetupModal>
        )}

        {setupModal === "customerAddresses" && (
          <SetupModal title={addressDraft.id ? "Update Address" : "Add Address"} onClose={() => setSetupModal("")}>
        <form className="admin-form setup-form" onSubmit={submitCustomerAddress}>
          <div className="panel-header"><h3>{addressDraft.id ? "Update Address" : "Add Address"}</h3><Badge status="US / CA" /></div>
          <div className="form-grid">
            <label>Customer<select required value={addressDraft.customerId || selectedCustomer?.id || ""} onChange={(event) => setAddressDraft(defaultAddress(event.target.value))}>{(app.customers || []).filter((customer) => customer.status !== "inactive").map((customer) => <option key={customer.id} value={customer.id}>{customer.name}</option>)}</select></label>
            <GeneratedIdField label="Address ID" value={addressDraft.id} />
            <label>Name<input required maxLength="120" value={addressDraft.addressName} onChange={(event) => setAddressDraft({ ...addressDraft, addressName: event.target.value })} /></label>
            <label>Type<select value={addressDraft.addressType} onChange={(event) => setAddressDraft({ ...addressDraft, addressType: event.target.value })}><option value="shipping">Shipping</option><option value="billing">Billing</option><option value="both">Both</option></select></label>
            <label>Address Line 1<input required maxLength="255" value={addressDraft.addressLine1} onChange={(event) => setAddressDraft({ ...addressDraft, addressLine1: event.target.value })} /></label>
            <label>Address Line 2<input maxLength="255" value={addressDraft.addressLine2} onChange={(event) => setAddressDraft({ ...addressDraft, addressLine2: event.target.value })} /></label>
            <label>City<input required maxLength="120" value={addressDraft.city} onChange={(event) => setAddressDraft({ ...addressDraft, city: event.target.value })} /></label>
            <label>State<input required maxLength="80" value={addressDraft.state} onChange={(event) => setAddressDraft({ ...addressDraft, state: event.target.value.toUpperCase() })} /></label>
            <label>Postal Code<input required maxLength="20" value={addressDraft.postalCode} onChange={(event) => setAddressDraft({ ...addressDraft, postalCode: event.target.value.toUpperCase() })} /></label>
            <label>Country Code<select value={addressDraft.countryCode} onChange={(event) => setAddressDraft({ ...addressDraft, countryCode: event.target.value })}><option value="US">US</option><option value="CA">CA</option></select></label>
            <label>Status<select value={addressDraft.status} onChange={(event) => setAddressDraft({ ...addressDraft, status: event.target.value })}><option value="active">Active</option><option value="inactive">Inactive</option></select></label>
          </div>
          <button className="primary-button" type="submit">Save Address</button>
        </form>
          </SetupModal>
        )}

        <section className="table-panel">
          <div className="panel-header"><h3>Customers</h3><Badge status={`${(app.customers || []).length} loaded`} /></div>
          <div className="table-wrap">
            <table>
              <thead><tr><th>Customer</th><th>Contact</th><th>Reference</th><th>Addresses</th><th>Status</th><th>Actions</th></tr></thead>
              <tbody>{(app.customers || []).map((customer) => <tr key={customer.id}><td><strong>{customer.name}</strong><br /><span className="route">{customer.id}</span></td><td>{customer.contactPerson || ""}<br /><span className="route">{[customer.phone, customer.email].filter(Boolean).join(" / ")}</span></td><td>{customer.customerReference || ""}</td><td>{(customer.addresses || []).length}</td><td><Badge status={customer.status} /></td><td><div className="row-actions"><button className="ghost-button" type="button" onClick={() => openEdit("customers", customer)}>Edit</button>{customer.status !== "inactive" && <button className="ghost-button" type="button" onClick={() => deactivate("/api/customers", "customers", customer)}>Deactivate</button>}</div></td></tr>)}</tbody>
            </table>
          </div>
          <PagedTableFooter count={(app.customers || []).length} pageInfo={pages.customers} loading={loading} onReset={() => loadPage("customers")} onNext={() => loadPage("customers", pages.customers?.nextCursor)} />
        </section>

        {selectedCustomer && (
          <section className="table-panel">
            <div className="panel-header"><h3>{selectedCustomer.name} Addresses</h3><Badge status={`${addresses.length} saved`} /></div>
            <div className="table-wrap">
              <table>
                <thead><tr><th>Name</th><th>Address</th><th>Country</th><th>Status</th><th>Actions</th></tr></thead>
                <tbody>{addresses.map((address) => <tr key={address.id}><td><strong>{address.addressName}</strong><br /><span className="route">{address.addressType}</span></td><td>{formatAddress(address)}</td><td>{address.countryCode}</td><td><Badge status={address.status} /></td><td><div className="row-actions"><button className="ghost-button" type="button" onClick={() => openEdit("customerAddresses", address)}>Edit</button>{address.status !== "inactive" && <button className="ghost-button" type="button" onClick={() => deactivateAddress(selectedCustomer.id, address)}>Deactivate</button>}</div></td></tr>)}</tbody>
              </table>
            </div>
          </section>
        )}
      </>
    );
  }

  function renderVendors() {
    return (
      <>
        <div className="setup-actions"><button className="primary-button" type="button" onClick={() => openCreate("vendors")}>Create Vendor</button></div>
        {setupModal === "vendors" && (
          <SetupModal title={vendorDraft.id ? "Update Vendor" : "Create Vendor"} onClose={() => setSetupModal("")}>
        <form className="admin-form setup-form" onSubmit={submitVendor}>
          <div className="panel-header"><h3>{vendorDraft.id ? "Update Vendor" : "Create Vendor"}</h3><Badge status="No delete" /></div>
          <div className="form-grid">
            <GeneratedIdField value={vendorDraft.id} />
            <label>Name<input required maxLength="255" value={vendorDraft.name} onChange={(event) => setVendorDraft({ ...vendorDraft, name: event.target.value })} /></label>
            <label>Category<input maxLength="120" value={vendorDraft.category} onChange={(event) => setVendorDraft({ ...vendorDraft, category: event.target.value })} placeholder="Repair shop" /></label>
            <label>Terms<input maxLength="120" value={vendorDraft.terms} onChange={(event) => setVendorDraft({ ...vendorDraft, terms: event.target.value })} placeholder="Net 30" /></label>
            <label>Balance<input type="number" min="0" step="0.01" value={vendorDraft.balance} onChange={(event) => setVendorDraft({ ...vendorDraft, balance: event.target.value })} /></label>
            <label>Status<select value={vendorDraft.status} onChange={(event) => setVendorDraft({ ...vendorDraft, status: event.target.value })}><option value="active">Active</option><option value="inactive">Inactive</option></select></label>
          </div>
          <button className="primary-button" type="submit">Save Vendor</button>
        </form>
          </SetupModal>
        )}
        {renderReferenceTable("vendors", ["name", "category", "terms", "balance", "status"], (item) => openEdit("vendors", item), (item) => deactivate("/api/vendors", "vendors", item))}
      </>
    );
  }

  function renderReferences(title, stateKey, draft, setDraft, submit, basePath) {
    return (
      <>
        <div className="setup-actions"><button className="primary-button" type="button" onClick={() => openCreate(stateKey)}>Create {title.slice(0, -1)}</button></div>
        {setupModal === stateKey && (
          <SetupModal title={draft.id ? `Update ${title.slice(0, -1)}` : `Create ${title.slice(0, -1)}`} onClose={() => setSetupModal("")}>
        <form className="admin-form setup-form" onSubmit={submit}>
          <div className="panel-header"><h3>{title}</h3><Badge status="No delete" /></div>
          <div className="form-grid">
            <GeneratedIdField value={draft.id} />
            <label>Name<input required maxLength="120" value={draft.name} onChange={(event) => setDraft({ ...draft, name: event.target.value })} /></label>
            <label>Status<select value={draft.status} onChange={(event) => setDraft({ ...draft, status: event.target.value })}><option value="active">Active</option><option value="inactive">Inactive</option></select></label>
          </div>
          <button className="primary-button" type="submit">Save</button>
        </form>
          </SetupModal>
        )}
        {renderReferenceTable(stateKey, ["name", "status"], (item) => openEdit(stateKey, item), (item) => deactivate(basePath, stateKey, item))}
      </>
    );
  }

  function renderServiceTypes() {
    return (
      <>
        <div className="setup-actions"><button className="primary-button" type="button" onClick={() => openCreate("serviceTypes")}>Create Service Type</button></div>
        {setupModal === "serviceTypes" && (
          <SetupModal title={serviceTypeDraft.id ? "Update Service Type" : "Create Service Type"} onClose={() => setSetupModal("")}>
        <form className="admin-form setup-form" onSubmit={submitServiceType}>
          <div className="panel-header"><h3>Service Types</h3><Badge status="Maintenance" /></div>
          <div className="form-grid">
            <GeneratedIdField value={serviceTypeDraft.id} />
            <label>Name<input required maxLength="120" value={serviceTypeDraft.name} onChange={(event) => setServiceTypeDraft({ ...serviceTypeDraft, name: event.target.value })} /></label>
            <label>Category<input maxLength="120" value={serviceTypeDraft.category} onChange={(event) => setServiceTypeDraft({ ...serviceTypeDraft, category: event.target.value })} /></label>
            <label>Status<select value={serviceTypeDraft.status} onChange={(event) => setServiceTypeDraft({ ...serviceTypeDraft, status: event.target.value })}><option value="active">Active</option><option value="inactive">Inactive</option></select></label>
          </div>
          <button className="primary-button" type="submit">Save Service Type</button>
        </form>
          </SetupModal>
        )}
        {renderReferenceTable("serviceTypes", ["name", "category", "status"], (item) => openEdit("serviceTypes", item), (item) => deactivate("/api/service-types", "serviceTypes", item))}
      </>
    );
  }

  function renderEmployeeTable() {
    return (
      <section className="table-panel">
        <div className="panel-header"><h3>Employees</h3><Badge status={`${(app.employees || []).length} loaded`} /></div>
        <div className="table-wrap">
          <table>
            <thead><tr><th>Employee</th><th>Type</th><th>User</th><th>Pay</th><th>Status</th><th>Actions</th></tr></thead>
            <tbody>{(app.employees || []).map((employee) => {
              const type = employeeTypesById.get(employee.employeeTypeId);
              return <tr key={employee.id}><td><strong>{employee.name}</strong><br /><span className="route">{employee.id}</span></td><td>{type?.name || employee.employeeTypeId}</td><td>{employee.userId || "No user"}</td><td>{payStyleLabels[type?.payStyle] || type?.payStyle || ""} {employee.payRate || 0}</td><td><Badge status={employee.status} /></td><td><div className="row-actions"><button className="ghost-button" type="button" onClick={() => openEdit("employees", employee)}>Edit</button>{employee.status !== "inactive" && <button className="ghost-button" type="button" onClick={() => deactivate("/api/employees", "employees", employee)}>Deactivate</button>}</div></td></tr>;
            })}</tbody>
          </table>
        </div>
        <PagedTableFooter count={(app.employees || []).length} pageInfo={pages.employees} loading={loading} onReset={() => loadPage("employees")} onNext={() => loadPage("employees", pages.employees?.nextCursor)} />
      </section>
    );
  }

  function renderReferenceTable(stateKey, columns, edit, disable) {
    const rows = app[stateKey] || [];
    return (
      <section className="table-panel">
        <div className="panel-header"><h3>{resourceConfig(stateKey).label}</h3><Badge status={`${rows.length} loaded`} /></div>
        <div className="table-wrap">
          <table>
            <thead><tr><th>ID</th>{columns.map((column) => <th key={column}>{column}</th>)}<th>Actions</th></tr></thead>
            <tbody>{rows.map((item) => <tr key={item.id}><td><strong>{item.id}</strong></td>{columns.map((column) => <td key={column}>{column === "payStyle" ? (payStyleLabels[item[column]] || item[column]) : String(item[column] ?? "")}</td>)}<td><div className="row-actions"><button className="ghost-button" type="button" onClick={() => edit(item)}>Edit</button>{item.status !== "inactive" && <button className="ghost-button" type="button" onClick={() => disable(item)}>Deactivate</button>}</div></td></tr>)}</tbody>
          </table>
        </div>
        <PagedTableFooter count={rows.length} pageInfo={pages[stateKey]} loading={loading} onReset={() => loadPage(stateKey)} onNext={() => loadPage(stateKey, pages[stateKey]?.nextCursor)} />
      </section>
    );
  }

  async function deactivateAddress(customerId, address) {
    const savedCustomer = await apiRequest(`/api/customers/${encodeURIComponent(customerId)}/addresses/${encodeURIComponent(address.id)}/deactivate`, { method: "PATCH", body: JSON.stringify({}) });
    upsertState("customers", savedCustomer);
    setStatus(`${address.addressName || address.id} deactivated.`);
  }
}

function SetupModal({ title, onClose, children }) {
  return (
    <div className="modal-backdrop" role="presentation">
      <div className="modal-card setup-modal-card" role="dialog" aria-modal="true" aria-labelledby="setup-modal-title">
        <div className="modal-header">
          <div><p className="eyebrow">Setup</p><h2 id="setup-modal-title">{title}</h2></div>
          <button className="icon-button" type="button" title="Close" onClick={onClose}>X</button>
        </div>
        {children}
      </div>
    </div>
  );
}

function resourceConfig(resource) {
  const config = {
    employees: { path: "/api/employees", key: "employees", stateKey: "employees", label: "Employees" },
    employeeTypes: { path: "/api/employee-types", key: "employeeTypes", stateKey: "employeeTypes", label: "Employee Types" },
    customers: { path: "/api/customers", key: "customers", stateKey: "customers", label: "Customers" },
    vendors: { path: "/api/vendors", key: "vendors", stateKey: "vendors", label: "Vendors" },
    trucks: { path: "/api/fleet/trucks", key: "trucks", stateKey: "trucks", label: "Trucks" },
    trailers: { path: "/api/fleet/trailers", key: "trailers", stateKey: "trailers", label: "Trailers" },
    loadTypes: { path: "/api/load-types", key: "loadTypes", stateKey: "loadTypes", label: "Load Types" },
    unitTypes: { path: "/api/unit-types", key: "unitTypes", stateKey: "unitTypes", label: "Unit Types" },
    serviceTypes: { path: "/api/service-types", key: "serviceTypes", stateKey: "serviceTypes", label: "Service Types" }
  };
  return config[resource] || config.employees;
}

function defaultEmployee(employeeTypes = []) {
  return { id: "", name: "", employeeTypeId: employeeTypes.find((type) => type.status !== "inactive")?.id || "", userId: "", email: "", position: "", payRate: "0", status: "active" };
}

function defaultEmployeeType() {
  return { id: "", name: "", payStyle: "hourly", status: "active" };
}

function defaultTrailer() {
  return { id: "", type: "", status: "Ready" };
}

function defaultVendor() {
  return { id: "", name: "", category: "", terms: "", balance: "0", status: "active" };
}

function defaultCustomer() {
  return { id: "", name: "", contactPerson: "", phone: "", email: "", customerReference: "", status: "active" };
}

function defaultAddress(customerId = "") {
  return { id: "", customerId, addressName: "", addressType: "shipping", addressLine1: "", addressLine2: "", city: "", state: "", postalCode: "", countryCode: "US", status: "active" };
}

function formatAddress(address) {
  const region = `${address.state || ""} ${address.postalCode || ""}`;
  return [address.addressLine1, address.addressLine2, `${address.city || ""}, ${region}`].filter(Boolean).join(", ");
}

function defaultNameStatus() {
  return { id: "", name: "", status: "active" };
}

function defaultServiceType() {
  return { id: "", name: "", category: "", status: "active" };
}

function GeneratedIdField({ label = "ID", value }) {
  return (
    <label>
      {label}
      <input value={value || ""} readOnly disabled placeholder="Generated after save" title="Generated by database" />
    </label>
  );
}
