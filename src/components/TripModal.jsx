import React, { useState } from "react";
import { Badge } from "./Badge.jsx";

const steps = ["Customer", "Shipper", "Receiver", "Review", "Assignment", "Notes / Audit"];
const supportedExtensions = [".pdf", ".csv", ".jpg", ".jpeg", ".png"];
const fallbackLoadTypes = ["FTL: Full Truckload"];

function hasValue(value) {
  return String(value ?? "").trim().length > 0;
}

function stepIsComplete(step, form) {
  if (step === "Customer") {
    return hasValue(form.customerId) && hasValue(form.customer) && Number(form.rate) > 0 && Number(form.loadedMiles) >= 0 && Number(form.deadheadMiles) >= 0;
  }
  if (step === "Shipper") return hasValue(form.pickup) && hasValue(form.loadType);
  if (step === "Receiver") return hasValue(form.drop);
  if (step === "Review") return ["Customer", "Shipper", "Receiver"].every((item) => stepIsComplete(item, form));
  if (step === "Assignment") return hasValue(form.driver) && hasValue(form.truck) && hasValue(form.trailer);
  return true;
}

function firstIncompleteIndex(form) {
  const index = steps.findIndex((step) => !stepIsComplete(step, form));
  return index === -1 ? steps.length - 1 : index;
}

function parseCsv(text) {
  const values = {};
  text.split(/\r?\n/).forEach((line) => {
    const [rawKey, ...rawValue] = line.split(",");
    if (!rawKey || !rawValue.length) return;
    const key = rawKey.trim().toLowerCase();
    values[key] = rawValue.join(",").trim();
  });
  return {
    shipmentId: values["load confirmation shipment id"] || values["shipment id"] || "",
    customer: values["name on confirmation"] || values["customer"] || "",
    pickup: values["pickup address"] || values["pickup"] || "",
    pickupAppt: values["pickup date/time"] || values["pickup appointment"] || "",
    drop: values["delivery address"] || values["delivery"] || "",
    deliveryAppt: values["delivery date/time"] || values["delivery appointment"] || "",
    instructions: values["instructions if any"] || values["instructions"] || ""
  };
}

export function TripModal({ app, createManualTrip, updateManualTrip, editingTrip, close }) {
  const activeLoadTypes = activeReferenceNames(app.loadTypes, fallbackLoadTypes);
  const activeCustomers = (app.customers || []).filter((customer) => customer.status !== "inactive");
  const firstCustomer = activeCustomers[0];
  const isEditing = Boolean(editingTrip);
  const [activeStepIndex, setActiveStepIndex] = useState(0);
  const [dragStatus, setDragStatus] = useState(isEditing ? "Review and update the load fields in order." : "Drop a PDF, CSV, JPG, JPEG, or PNG here.");
  const [stepStatus, setStepStatus] = useState("");
  const [form, setForm] = useState(() => buildInitialForm({ app, activeLoadTypes, firstCustomer, editingTrip }));
  const driver = app.drivers.find((item) => item.name === form.driver) || app.drivers[0];
  const activeStep = steps[activeStepIndex];
  const finalStepIndex = steps.length - 1;
  const currentStepComplete = stepIsComplete(activeStep, form);
  const priorStepsComplete = steps.slice(0, activeStepIndex).every((step) => stepIsComplete(step, form));
  const canCreateLoad = steps.slice(0, finalStepIndex).every((step) => stepIsComplete(step, form));
  const orderNumber = editingTrip?.orderNumber || "";

  function update(field, value) {
    setStepStatus("");
    setForm((current) => ({ ...current, [field]: value }));
  }

  function chooseCustomer(customerId) {
    const customer = activeCustomers.find((item) => item.id === customerId);
    setStepStatus("");
    setForm((current) => ({
      ...current,
      customerId,
      customer: customer?.name || ""
    }));
  }

  function canOpenStep(index) {
    return index === 0 || steps.slice(0, index).every((step) => stepIsComplete(step, form));
  }

  function openStep(index) {
    if (canOpenStep(index)) {
      setActiveStepIndex(index);
      setStepStatus("");
      return;
    }
    setStepStatus(`Complete ${steps[firstIncompleteIndex(form)]} before continuing.`);
  }

  function goNext() {
    if (!priorStepsComplete || !currentStepComplete) {
      setStepStatus(`Complete ${activeStep} before continuing.`);
      return;
    }
    setActiveStepIndex((current) => Math.min(current + 1, finalStepIndex));
    setStepStatus("");
  }

  function goBack() {
    setActiveStepIndex((current) => Math.max(current - 1, 0));
    setStepStatus("");
  }

  async function handleDrop(event) {
    event.preventDefault();
    const file = event.dataTransfer.files?.[0];
    if (!file) return;
    const lowerName = file.name.toLowerCase();
    const supported = supportedExtensions.some((extension) => lowerName.endsWith(extension));
    if (!supported) {
      setDragStatus("That file type is not supported.");
      return;
    }
    if (lowerName.endsWith(".csv")) {
      const text = await file.text();
      const extracted = parseCsv(text);
      const mappedValues = Object.fromEntries(Object.entries(extracted).filter(([, value]) => value));
      const nextForm = { ...form, ...mappedValues };
      setForm(nextForm);
      setDragStatus("CSV read and mapped into the load form. Target confidence: 100%.");
      setActiveStepIndex(firstIncompleteIndex(nextForm));
      return;
    }
    setDragStatus("File received. PDF and image OCR need a backend review service for true 100% accuracy.");
  }

  async function submit(event) {
    event.preventDefault();
    if (activeStepIndex !== finalStepIndex) {
      goNext();
      return;
    }
    if (!canCreateLoad) {
      setActiveStepIndex(firstIncompleteIndex(form));
      setStepStatus("Complete each step in order before creating the load.");
      return;
    }
    try {
      if (isEditing) {
        await updateManualTrip(editingTrip.id, form);
      } else {
        await createManualTrip(form);
      }
    } catch (error) {
      const message = error.message || "Load could not be created.";
      setStepStatus(message);
      window.alert(message);
    }
  }

  return (
    <div className="modal-backdrop" role="presentation">
      <form className="modal-card load-modal-card" role="dialog" aria-modal="true" aria-labelledby="load-modal-title" onSubmit={submit}>
        <div className="modal-header">
          <div><p className="eyebrow">Dispatch</p><h2 id="load-modal-title">{isEditing ? "Edit Load" : "New Load"}</h2></div>
          <button className="icon-button" type="button" title="Close" onClick={close}>X</button>
        </div>
        <div className="modal-tabs modal-stepper" role="tablist" aria-label="New load steps">
          {steps.map((step, index) => {
            const complete = stepIsComplete(step, form);
            const locked = !canOpenStep(index);
            return (
              <button
                type="button"
                key={step}
                className={`segment ${activeStep === step ? "active" : ""} ${complete ? "complete" : ""}`}
                onClick={() => openStep(index)}
                disabled={locked}
                aria-current={activeStep === step ? "step" : undefined}
              >
                <span className="step-number">{index + 1}</span>
                {step}
              </button>
            );
          })}
        </div>
        {stepStatus && <p className="auth-status neutral">{stepStatus}</p>}

        <div className="reader-dropzone" onDragOver={(event) => event.preventDefault()} onDrop={handleDrop}>
          <strong>OCR / AI Reader</strong>
          <span>{dragStatus}</span>
          <Badge status="Target confidence 100%" />
        </div>

        {activeStep === "Customer" && (
          <div className="form-grid">
            <label>Load Confirmation Shipment ID<input value={form.shipmentId} onChange={(event) => update("shipmentId", event.target.value)} /></label>
            <label>Order #<input value={orderNumber} readOnly disabled placeholder="Generated after save" title="Generated by database identity" /></label>
            <label>Customer<select required value={form.customerId} onChange={(event) => chooseCustomer(event.target.value)}>{activeCustomers.map((customer) => <option key={customer.id} value={customer.id}>{customer.name}</option>)}</select></label>
            <label>Name on Confirmation<input required value={form.customer} onChange={(event) => update("customer", event.target.value)} /></label>
            <label>Rate Per Mile<input type="number" min="0" step="0.01" value={form.rate} onChange={(event) => update("rate", event.target.value)} /></label>
            <label>Loaded Miles<input type="number" min="0" value={form.loadedMiles} onChange={(event) => update("loadedMiles", event.target.value)} /></label>
            <label>Deadhead Miles<input type="number" min="0" value={form.deadheadMiles} onChange={(event) => update("deadheadMiles", event.target.value)} /></label>
          </div>
        )}
        {activeStep === "Shipper" && (
          <div className="form-grid">
            <label>Shipper Address<input required value={form.pickup} onChange={(event) => update("pickup", event.target.value)} placeholder="Enter shipper pickup address" /></label>
            <label>Pickup Date / Time<input type="datetime-local" value={form.pickupAppt} onChange={(event) => update("pickupAppt", event.target.value)} /></label>
            <label>Load Type<select value={form.loadType} onChange={(event) => update("loadType", event.target.value)}>{activeLoadTypes.map((type) => <option key={type}>{type}</option>)}</select></label>
          </div>
        )}
        {activeStep === "Receiver" && (
          <div className="form-grid">
            <label>Receiver Address<input required value={form.drop} onChange={(event) => update("drop", event.target.value)} placeholder="Enter receiver delivery address" /></label>
            <label>Delivery Date / Time<input type="datetime-local" value={form.deliveryAppt} onChange={(event) => update("deliveryAppt", event.target.value)} /></label>
            <label>Extra Pay<input type="number" min="0" value={form.extras} onChange={(event) => update("extras", event.target.value)} /></label>
          </div>
        )}
        {activeStep === "Review" && (
          <div className="review-card">
            <h3>{form.shipmentId || "New load"} - {form.customer || "Customer needed"}</h3>
            <p className="route">{form.pickup || "Pickup needed"} to {form.drop || "Delivery needed"}</p>
            <div className="confidence-bar"><span style={{ width: "100%" }}></span></div>
            <p className="route">CSV can be mapped in the browser. PDF and image OCR are prepared for a backend OCR service when guaranteed accuracy is required.</p>
          </div>
        )}
        {activeStep === "Assignment" && (
          <div className="form-grid">
            <label>Driver / Carrier<select value={form.driver} onChange={(event) => update("driver", event.target.value)}>{app.drivers.map((item) => <option key={item.id}>{item.name}</option>)}</select></label>
            <label>Truck<select value={form.truck} onChange={(event) => update("truck", event.target.value)}>{app.trucks.map((truck) => <option key={truck.id}>{truck.id}</option>)}</select></label>
            <label>Trailer<select value={form.trailer} onChange={(event) => update("trailer", event.target.value)}>{app.trailers.map((trailer) => <option key={trailer.id}>{trailer.id}</option>)}</select></label>
            <div className="alert-row"><Badge status={driver?.status || "Unknown"} /><p className="route">{driver?.name} has {driver?.hos} drive hours available.</p></div>
          </div>
        )}
        {activeStep === "Notes / Audit" && (
          <label>Instructions / Audit Notes<textarea value={form.instructions} onChange={(event) => update("instructions", event.target.value)} placeholder="Instructions from the confirmation will save into the load notes." /></label>
        )}

        <div className="modal-actions">
          <button className="ghost-button" type="button" onClick={close}>Cancel</button>
          {activeStepIndex > 0 && <button className="ghost-button" type="button" onClick={goBack}>Back</button>}
          {activeStepIndex < finalStepIndex && <button className="primary-button" type="submit" disabled={!currentStepComplete}>Next</button>}
          {activeStepIndex === finalStepIndex && <button className="primary-button" type="submit" disabled={!canCreateLoad}>{isEditing ? "Save Load" : "Create Load"}</button>}
        </div>
      </form>
    </div>
  );
}

function buildInitialForm({ app, activeLoadTypes, firstCustomer, editingTrip }) {
  if (editingTrip) {
    return {
      shipmentId: editingTrip.reference || "",
      customerId: editingTrip.customerId || firstCustomer?.id || "",
      customer: editingTrip.customer || firstCustomer?.name || "",
      pickup: editingTrip.pickup || "",
      pickupAppt: toDateTimeLocal(editingTrip.pickupAppt),
      drop: editingTrip.drop || "",
      deliveryAppt: toDateTimeLocal(editingTrip.deliveryAppt),
      driver: editingTrip.driver || app.drivers[0]?.name || "",
      truck: editingTrip.truck || app.trucks[0]?.id || "",
      trailer: editingTrip.trailer || app.trailers[0]?.id || "",
      loadType: loadTypeOptionForTrip(editingTrip.loadType, activeLoadTypes),
      rate: String(editingTrip.rate ?? "0"),
      loadedMiles: String(editingTrip.loadedMiles ?? "0"),
      deadheadMiles: String(editingTrip.deadheadMiles ?? "0"),
      extras: String(editingTrip.extras ?? "0"),
      instructions: (editingTrip.pod || []).join("\n")
    };
  }
  return {
    shipmentId: "",
    customerId: firstCustomer?.id || "",
    customer: firstCustomer?.name || "",
    pickup: "",
    pickupAppt: "",
    drop: "",
    deliveryAppt: "",
    driver: app.drivers[0]?.name || "",
    truck: app.trucks[0]?.id || "",
    trailer: app.trailers[0]?.id || "",
    loadType: activeLoadTypes[0] || "FTL: Full Truckload",
    rate: "2.75",
    loadedMiles: "500",
    deadheadMiles: "25",
    extras: "0",
    instructions: ""
  };
}

function loadTypeOptionForTrip(loadType, options) {
  const value = String(loadType || "");
  return options.find((option) => option === value || option.endsWith(`: ${value}`)) || value || options[0] || "FTL: Full Truckload";
}

function toDateTimeLocal(value) {
  if (!value) return "";
  const normalized = String(value).trim().replace(" ", "T");
  return /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}/.test(normalized) ? normalized.slice(0, 16) : "";
}

function activeReferenceNames(items = [], fallback = []) {
  const names = (items || [])
    .filter((item) => item.status !== "inactive")
    .map((item) => item.name || item.id)
    .filter(Boolean);
  return names.length ? names : fallback;
}
