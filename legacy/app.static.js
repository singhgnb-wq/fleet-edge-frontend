const state = {
  filter: "All",
  selectedTripId: "TR-24019",
  extractedLoad: null,
  extractedRepairInvoice: null,
  invoices: [],
  drivers: [
    { id: "D-104", name: "Luis Moreno", hos: 8.4, shift: 10.2, duty: "On Duty", dvir: "Passed", status: "Compliant", payPerMile: 0.64 },
    { id: "D-217", name: "Maya Johnson", hos: 1.1, shift: 2.0, duty: "Driving", dvir: "Passed", status: "Low Hours", payPerMile: 0.68 },
    { id: "D-311", name: "Omar Patel", hos: 6.8, shift: 8.5, duty: "Off Duty", dvir: "Open Defect", status: "DVIR Hold", payPerMile: 0.62 },
    { id: "D-422", name: "Renee Carter", hos: 9.0, shift: 11.0, duty: "Sleeper", dvir: "Passed", status: "Compliant", payPerMile: 0.66 }
  ],
  trucks: [
    { id: "T-118", vin: "1FUJGLDR1DLFA1180", odometer: 412880, providerAssetId: "SAM-VEH-118" },
    { id: "T-204", vin: "3AKJHHDR5LSLA2040", odometer: 289140, providerAssetId: "SAM-VEH-204" },
    { id: "T-077", vin: "4V4NC9EH6GN970077", odometer: 531020, providerAssetId: "SAM-VEH-077" },
    { id: "T-315", vin: "1XKYD49X2LJLT3150", odometer: 180530, providerAssetId: "SAM-VEH-315" }
  ],
  trailers: [
    { id: "TRL-501", type: "Reefer", status: "Ready" },
    { id: "TRL-620", type: "Dry Van", status: "Ready" },
    { id: "TRL-744", type: "Flatbed", status: "Inspection Due" },
    { id: "TRL-812", type: "Dry Van", status: "Ready" }
  ],
  trips: [
    {
      id: "TR-24018",
      customer: "Northline Produce",
      driver: "Luis Moreno",
      truck: "T-118",
      trailer: "TRL-501",
      pickup: "Fresno, CA",
      drop: "Denver, CO",
      pickupAppt: "Apr 27, 2026 09:00",
      deliveryAppt: "Apr 29, 2026 15:30",
      status: "In Transit",
      loadedMiles: 1184,
      deadheadMiles: 36,
      rate: 2.92,
      extras: 175,
      docs: "POD pending",
      pod: ["BOL signed at pickup", "Temperature log attached"]
    },
    {
      id: "TR-24019",
      customer: "Acme Foods",
      driver: "Maya Johnson",
      truck: "T-204",
      trailer: "TRL-620",
      pickup: "Chicago, IL",
      drop: "Atlanta, GA",
      pickupAppt: "Apr 28, 2026 11:00",
      deliveryAppt: "Apr 29, 2026 08:00",
      status: "Scheduled",
      loadedMiles: 716,
      deadheadMiles: 22,
      rate: 2.65,
      extras: 0,
      docs: "Ready",
      pod: ["Load confirmation received"]
    },
    {
      id: "TR-24020",
      customer: "Summit Retail",
      driver: "Renee Carter",
      truck: "T-315",
      trailer: "TRL-812",
      pickup: "Dallas, TX",
      drop: "Phoenix, AZ",
      pickupAppt: "Apr 24, 2026 07:30",
      deliveryAppt: "Apr 25, 2026 17:00",
      status: "Delivered",
      loadedMiles: 1064,
      deadheadMiles: 42,
      rate: 2.75,
      extras: 150,
      docs: "POD uploaded",
      pod: ["POD-TR-24020.pdf", "Lumper receipt.jpg"]
    }
  ],
  expenses: [
    { type: "Fuel", trip: "TR-24018", amount: 892, owner: "T-118", note: "Pilot card" },
    { type: "Tolls", trip: "TR-24019", amount: 144, owner: "T-204", note: "I-90 and I-65" },
    { type: "Lumper", trip: "TR-24020", amount: 230, owner: "Renee Carter", note: "Receipt uploaded" },
    { type: "Parking", trip: "TR-24018", amount: 38, owner: "Luis Moreno", note: "Driver reimbursement" }
  ],
  repairs: [
    { unit: "T-077", issue: "Failed DVIR: air leak", vendor: "Metro Truck Repair", status: "In Repair", cost: 1240 },
    { unit: "T-118", issue: "PM service due in 1,200 miles", vendor: "FleetCare Service", status: "Scheduled", cost: 520 },
    { unit: "T-315", issue: "Tire replacement", vendor: "Roadside Tire Co.", status: "Completed", cost: 860 }
  ],
  vendors: [
    { name: "Metro Truck Repair", category: "Repair shop", balance: 1240, terms: "Net 15" },
    { name: "Pilot Fleet", category: "Fuel", balance: 892, terms: "Weekly draft" },
    { name: "Roadside Tire Co.", category: "Tires", balance: 860, terms: "Net 30" },
    { name: "Fast Factoring", category: "Factoring", balance: 0, terms: "Same day" }
  ]
};

const currency = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 });

function tripRevenue(trip) {
  return Math.round(trip.loadedMiles * trip.rate + Number(trip.extras || 0));
}

function tripTotalMiles(trip) {
  return Number(trip.loadedMiles || 0) + Number(trip.deadheadMiles || 0);
}

function driverPayEstimate(trip) {
  const driver = driverForTrip(trip);
  return Math.round(tripTotalMiles(trip) * (driver ? driver.payPerMile : 0.64));
}

function fuelEstimate(trip) {
  return Math.round((tripTotalMiles(trip) / 6.5) * 4.1);
}

function otherCostEstimate(trip) {
  return state.expenses
    .filter((expense) => expense.trip === trip.id)
    .reduce((total, expense) => total + Number(expense.amount || 0), 0);
}

function profitEstimate(trip) {
  return tripRevenue(trip) - driverPayEstimate(trip) - fuelEstimate(trip) - otherCostEstimate(trip);
}

function driverForTrip(trip) {
  return state.drivers.find((driver) => driver.name === trip.driver);
}

function statusBadge(status) {
  const type = status === "Compliant" || status === "Delivered" || status === "Passed" || status === "Completed"
    ? "good"
    : status === "Low Hours" || status === "Scheduled" || status === "In Repair"
      ? "warn"
      : status === "DVIR Hold" || status === "Open Defect"
        ? "bad"
        : "neutral";
  return `<span class="badge ${type}">${status}</span>`;
}

function confirmationChecks(trip) {
  const driver = driverForTrip(trip);
  const totalMiles = tripTotalMiles(trip);
  const neededHours = Math.max(1, Math.round((totalMiles / 55) * 10) / 10);
  const checks = [
    {
      label: "Driver compliance",
      detail: driver && driver.status === "Compliant"
        ? `${driver.name} is clear in tracking compliance.`
        : `${trip.driver} needs dispatcher review before confirmation.`,
      level: driver && driver.status === "Compliant" ? "good" : "bad"
    },
    {
      label: "Hours available",
      detail: driver && driver.hos >= Math.min(neededHours, 8)
        ? `${driver.hos} drive hours available for a ${totalMiles}-mile load.`
        : `${driver ? driver.hos : 0} drive hours available; route plan or relay may be needed.`,
      level: driver && driver.hos >= Math.min(neededHours, 8) ? "good" : "warn"
    },
    {
      label: "Mileage and rate",
      detail: `${trip.loadedMiles} loaded + ${trip.deadheadMiles} deadhead miles at ${currency.format(trip.rate)} per mile.`,
      level: "good"
    },
    {
      label: "Documents",
      detail: trip.docs === "POD uploaded" || trip.docs === "Ready"
        ? `${trip.docs}.`
        : `${trip.docs}; confirm missing paperwork before closing the trip.`,
      level: trip.docs === "POD uploaded" || trip.docs === "Ready" ? "good" : "warn"
    }
  ];
  return checks;
}

function aiConfirmationText(trip) {
  const driver = driverForTrip(trip);
  const checks = confirmationChecks(trip);
  const hasBlocker = checks.some((check) => check.level === "bad");
  const hasWarning = checks.some((check) => check.level === "warn");
  const decision = hasBlocker ? "Do not auto-confirm" : hasWarning ? "Confirm with review" : "Ready to confirm";

  return {
    decision,
    tone: hasBlocker ? "bad" : hasWarning ? "warn" : "good",
    message: `${decision}: ${trip.id} for ${trip.customer}, ${trip.pickup} to ${trip.drop}. Assigned to ${trip.driver} in ${trip.truck}. Planned miles are ${tripTotalMiles(trip)} and projected revenue is ${currency.format(tripRevenue(trip))}. Compliance status: ${driver ? driver.status : "not matched"}.`
  };
}

function renderMetrics() {
  const activeTrips = state.trips.filter((trip) => trip.status !== "Delivered").length;
  const revenue = state.trips.reduce((total, trip) => total + tripRevenue(trip), 0);
  const openRepairs = state.repairs.filter((repair) => repair.status !== "Completed").length;
  const complianceIssues = state.drivers.filter((driver) => driver.status !== "Compliant").length;

  document.querySelector("#metrics").innerHTML = [
    ["Active Trips", activeTrips],
    ["Projected Revenue", currency.format(revenue)],
    ["Compliance Holds", complianceIssues],
    ["Open Repairs", openRepairs]
  ].map(([label, value]) => `<div class="metric"><span>${label}</span><strong>${value}</strong></div>`).join("");
}

function renderDashboardTrips() {
  document.querySelector("#dashboardTrips").innerHTML = state.trips.map((trip) => `
    <article class="trip-row">
      <div>
        <strong>${trip.id} - ${trip.customer}</strong>
        <p class="route">${trip.pickup} to ${trip.drop} - ${tripTotalMiles(trip)} miles - ${trip.driver}</p>
      </div>
      <div class="row-actions">
        ${statusBadge(trip.status)}
        <button class="ghost-button" data-open-load="${trip.id}" type="button">Open</button>
      </div>
    </article>
  `).join("");
}

function renderComplianceAlerts() {
  const alerts = state.drivers
    .filter((driver) => driver.status !== "Compliant")
    .map((driver) => {
      const message = driver.status === "Low Hours"
        ? `${driver.name} has ${driver.hos} drive hours left. Review before assigning a long load.`
        : `${driver.name} has an open DVIR defect. Create or review repair ticket before dispatch.`;
      return `<div class="alert-row">${statusBadge(driver.status)}<p class="route">${message}</p></div>`;
    });

  document.querySelector("#complianceAlerts").innerHTML = alerts.join("") || `<div class="alert-row">${statusBadge("Compliant")}<p class="route">No active compliance alerts.</p></div>`;
}

function renderDispatch() {
  const trips = state.filter === "All" ? state.trips : state.trips.filter((trip) => trip.status === state.filter);
  document.querySelector("#dispatchGrid").innerHTML = trips.map((trip) => {
    const driver = driverForTrip(trip);
    return `
      <article class="trip-card ${trip.id === state.selectedTripId ? "selected" : ""}">
        <div class="panel-header">
          <h3>${trip.id}</h3>
          ${statusBadge(trip.status)}
        </div>
        <p class="route">${trip.customer}</p>
        <div class="card-line"><span>Pickup</span><strong>${trip.pickup}</strong></div>
        <div class="card-line"><span>Drop</span><strong>${trip.drop}</strong></div>
        <div class="card-line"><span>Driver</span><strong>${trip.driver}</strong></div>
        <div class="card-line"><span>Truck</span><strong>${trip.truck}</strong></div>
        <div class="card-line"><span>Miles</span><strong>${tripTotalMiles(trip)}</strong></div>
        <div class="card-line"><span>Revenue</span><strong>${currency.format(tripRevenue(trip))}</strong></div>
        <div class="card-line"><span>Samsara</span><strong>${driver ? driver.status : "Not matched"}</strong></div>
        <button class="primary-button full-button" data-open-load="${trip.id}">Load Detail</button>
        <button class="ghost-button full-button" data-confirm-trip="${trip.id}">AI Confirm</button>
      </article>
    `;
  }).join("");
  renderAiConfirmation();
  bindDispatchButtons();
}

function sampleExtractedLoad(fileName) {
  const samples = [
    {
      broker: "Coyote Logistics",
      customer: "Coyote Logistics",
      reference: "COY-774219",
      pickup: "Laredo, TX",
      drop: "Memphis, TN",
      rate: 2850,
      ratePerMile: 2.41,
      loadedMiles: 1182,
      deadheadMiles: 18,
      pickupAppt: "Apr 29, 2026 08:00",
      deliveryAppt: "Apr 30, 2026 16:00",
      confidence: 92
    },
    {
      broker: "Echo Global Logistics",
      customer: "Echo Global Logistics",
      reference: "ECHO-581430",
      pickup: "Columbus, OH",
      drop: "Jacksonville, FL",
      rate: 2450,
      ratePerMile: 2.72,
      loadedMiles: 901,
      deadheadMiles: 26,
      pickupAppt: "Apr 28, 2026 13:30",
      deliveryAppt: "Apr 29, 2026 18:00",
      confidence: 88
    }
  ];
  const selected = samples[fileName.length % samples.length];
  return { ...selected, fileName };
}

function renderExtractionReview() {
  const target = document.querySelector("#extractionReview");
  const load = state.extractedLoad;
  if (!load) {
    target.innerHTML = `<p class="route">Upload a document to extract pickup, delivery, broker, rate, and reference numbers.</p>`;
    return;
  }

  target.innerHTML = `
    <div class="panel-header">
      <div>
        <h3>${load.reference}</h3>
        <p class="route">${load.fileName}</p>
      </div>
      <span class="badge ${load.confidence >= 90 ? "good" : "warn"}">${load.confidence}% confidence</span>
    </div>
    <div class="confidence-bar"><span style="width: ${load.confidence}%"></span></div>
    <div class="review-grid">
      <label>Broker
        <input id="reviewBroker" value="${load.broker}">
      </label>
      <label>Reference #
        <input id="reviewReference" value="${load.reference}">
      </label>
      <label>Pickup
        <input id="reviewPickup" value="${load.pickup}">
      </label>
      <label>Delivery
        <input id="reviewDrop" value="${load.drop}">
      </label>
      <label>Pickup Appointment
        <input id="reviewPickupAppt" value="${load.pickupAppt}">
      </label>
      <label>Delivery Appointment
        <input id="reviewDeliveryAppt" value="${load.deliveryAppt}">
      </label>
      <label>Total Rate
        <input id="reviewRate" type="number" value="${load.rate}">
      </label>
      <label>Loaded Miles
        <input id="reviewMiles" type="number" value="${load.loadedMiles}">
      </label>
    </div>
    <div class="alert-row">
      ${statusBadge("Confirm with review")}
      <p class="route">AI drafted this load from the document. Dispatcher must review and confirm before saving.</p>
    </div>
    <button class="primary-button" id="confirmExtractedLoad" type="button">Confirm and Save Load</button>
  `;

  document.querySelector("#confirmExtractedLoad").addEventListener("click", confirmExtractedLoad);
}

function confirmExtractedLoad() {
  const rate = Number(document.querySelector("#reviewRate").value || 0);
  const miles = Number(document.querySelector("#reviewMiles").value || 1);
  const trip = {
    id: `TR-${24021 + state.trips.length}`,
    customer: document.querySelector("#reviewBroker").value,
    broker: document.querySelector("#reviewBroker").value,
    reference: document.querySelector("#reviewReference").value,
    driver: state.drivers[0].name,
    truck: state.trucks[0].id,
    trailer: state.trailers[0].id,
    pickup: document.querySelector("#reviewPickup").value,
    drop: document.querySelector("#reviewDrop").value,
    pickupAppt: document.querySelector("#reviewPickupAppt").value,
    deliveryAppt: document.querySelector("#reviewDeliveryAppt").value,
    status: "Scheduled",
    loadedMiles: miles,
    deadheadMiles: Number(state.extractedLoad.deadheadMiles || 0),
    rate: Math.round((rate / miles) * 100) / 100,
    extras: 0,
    docs: "AI confirmed load",
    source: "AI document intake",
    pod: ["Original load confirmation"]
  };
  state.trips.unshift(trip);
  state.selectedTripId = trip.id;
  state.extractedLoad = null;
  renderAll();
  setView("dispatch");
}

function renderAiConfirmation() {
  const trip = state.trips.find((item) => item.id === state.selectedTripId) || state.trips[0];
  if (!trip) {
    document.querySelector("#aiConfirmation").innerHTML = `<div class="ai-note">Select a trip to generate a confirmation.</div>`;
    return;
  }
  const confirmation = aiConfirmationText(trip);
  const checks = confirmationChecks(trip);
  document.querySelector("#aiConfirmation").innerHTML = `
    <div class="ai-result">
      ${statusBadge(confirmation.decision)}
      <div class="ai-note">${confirmation.message}</div>
      <div class="check-list">
        ${checks.map((check) => `
          <div class="check-row">
            <span class="check-icon ${check.level === "warn" ? "warn-icon" : check.level === "bad" ? "bad-icon" : ""}">${check.level === "good" ? "Y" : "!"}</span>
            <span><strong>${check.label}</strong><br>${check.detail}</span>
          </div>
        `).join("")}
      </div>
      <button class="primary-button" id="approveConfirmation">Approve Confirmation</button>
    </div>
  `;
  document.querySelector("#approveConfirmation").addEventListener("click", () => {
    trip.docs = trip.docs === "POD pending" ? "Confirmation approved; POD pending" : "Confirmation approved";
    renderAll();
  });
}

function bindDispatchButtons() {
  document.querySelectorAll("[data-confirm-trip]").forEach((button) => {
    button.addEventListener("click", () => {
      state.selectedTripId = button.dataset.confirmTrip;
      renderDispatch();
    });
  });
  document.querySelectorAll("[data-open-load]").forEach((button) => {
    button.addEventListener("click", () => {
      state.selectedTripId = button.dataset.openLoad;
      setView("loadDetail");
    });
  });
}

function stopTimeline(trip) {
  return [
    { label: "Pickup", place: trip.pickup, time: trip.pickupAppt || "Appointment needed", status: trip.status === "Scheduled" ? "Pending" : "Complete" },
    { label: "In Transit", place: `${trip.loadedMiles} loaded miles`, time: `${trip.deadheadMiles} deadhead miles`, status: trip.status === "Scheduled" ? "Pending" : trip.status === "Delivered" ? "Complete" : "Active" },
    { label: "Delivery", place: trip.drop, time: trip.deliveryAppt || "Appointment needed", status: trip.status === "Delivered" ? "Complete" : "Pending" }
  ];
}

function renderLoadDetail() {
  const trip = state.trips.find((item) => item.id === state.selectedTripId) || state.trips[0];
  const target = document.querySelector("#loadDetailContent");
  if (!trip) {
    target.innerHTML = `<section class="panel"><p class="route">No load selected.</p></section>`;
    return;
  }
  const invoice = state.invoices.find((item) => item.tripId === trip.id);
  const stops = stopTimeline(trip);
  target.innerHTML = `
    <div class="load-hero">
      <div>
        <button class="ghost-button" id="backToDispatch" type="button">Back to Dispatch</button>
        <p class="eyebrow">/loads/${trip.id}</p>
        <h2>${trip.customer} - ${trip.pickup} to ${trip.drop}</h2>
        <p class="route">${trip.reference || "No broker ref yet"} - ${trip.status} - ${trip.docs}</p>
      </div>
      <div class="load-actions">
        ${invoice ? statusBadge("Invoice Created") : ""}
        <button class="primary-button" id="createInvoiceButton" type="button">${invoice ? "View Invoice" : "Create Invoice"}</button>
      </div>
    </div>

    <div class="detail-grid">
      <section class="panel">
        <div class="panel-header">
          <h2>Full Load Info</h2>
          ${statusBadge(trip.status)}
        </div>
        <div class="card-line"><span>Broker / Customer</span><strong>${trip.broker || trip.customer}</strong></div>
        <div class="card-line"><span>Reference #</span><strong>${trip.reference || "Add reference"}</strong></div>
        <div class="card-line"><span>Rate</span><strong>${currency.format(tripRevenue(trip))}</strong></div>
        <div class="card-line"><span>Route</span><strong>${trip.pickup} to ${trip.drop}</strong></div>
        <div class="card-line"><span>Source</span><strong>${trip.source || "Manual dispatch"}</strong></div>
      </section>

      <section class="panel">
        <h2>Assign Equipment</h2>
        <div class="assignment-grid">
          <label>Driver
            <select id="detailDriver">${state.drivers.map((driver) => `<option ${driver.name === trip.driver ? "selected" : ""}>${driver.name}</option>`).join("")}</select>
          </label>
          <label>Truck
            <select id="detailTruck">${state.trucks.map((truck) => `<option ${truck.id === trip.truck ? "selected" : ""}>${truck.id}</option>`).join("")}</select>
          </label>
          <label>Trailer
            <select id="detailTrailer">${state.trailers.map((trailer) => `<option ${trailer.id === trip.trailer ? "selected" : ""}>${trailer.id}</option>`).join("")}</select>
          </label>
        </div>
        <button class="primary-button full-button" id="saveAssignmentButton" type="button">Save Assignment</button>
      </section>

      <section class="panel">
        <h2>Stops Timeline</h2>
        <div class="timeline">
          ${stops.map((stop) => `
            <div class="timeline-item">
              <span class="timeline-dot"></span>
              <div>
                <strong>${stop.label}</strong>
                <p class="route">${stop.place}<br>${stop.time}</p>
              </div>
              ${statusBadge(stop.status)}
            </div>
          `).join("")}
        </div>
      </section>

      <section class="panel">
        <h2>Mileage Calculation</h2>
        <div class="assignment-grid">
          <label>Loaded Miles
            <input id="detailLoadedMiles" type="number" value="${trip.loadedMiles}">
          </label>
          <label>Deadhead Miles
            <input id="detailDeadheadMiles" type="number" value="${trip.deadheadMiles}">
          </label>
        </div>
        <div class="card-line"><span>Total miles</span><strong>${tripTotalMiles(trip)}</strong></div>
      </section>

      <section class="panel">
        <h2>Profit Calculator</h2>
        <div class="card-line"><span>Rate</span><strong>${currency.format(tripRevenue(trip))}</strong></div>
        <div class="card-line"><span>Driver pay</span><strong>${currency.format(driverPayEstimate(trip))}</strong></div>
        <div class="card-line"><span>Fuel estimate</span><strong>${currency.format(fuelEstimate(trip))}</strong></div>
        <div class="card-line"><span>Other costs</span><strong>${currency.format(otherCostEstimate(trip))}</strong></div>
        <div class="card-line profit-line"><span>Estimated profit</span><strong>${currency.format(profitEstimate(trip))}</strong></div>
      </section>

      <section class="panel">
        <div class="panel-header">
          <h2>POD Documents</h2>
          <span class="badge neutral">${(trip.pod || []).length} files</span>
        </div>
        <div class="doc-viewer">
          ${(trip.pod || ["No documents uploaded"]).map((doc) => `<div class="doc-tile"><strong>${doc}</strong><span>${trip.docs}</span></div>`).join("")}
        </div>
      </section>

      <section class="panel">
        <div class="panel-header">
          <h2>Invoice</h2>
          ${invoice ? statusBadge(invoice.status) : statusBadge("Pending")}
        </div>
        ${invoice ? `
          <div class="card-line"><span>Invoice #</span><strong>${invoice.id}</strong></div>
          <div class="card-line"><span>Customer</span><strong>${invoice.customer}</strong></div>
          <div class="card-line"><span>Amount</span><strong>${currency.format(invoice.amount)}</strong></div>
        ` : `<p class="route">Create invoice will use the approved load rate and attach this load reference.</p>`}
      </section>
    </div>
  `;

  document.querySelector("#backToDispatch").addEventListener("click", () => setView("dispatch"));
  document.querySelector("#saveAssignmentButton").addEventListener("click", () => {
    trip.driver = document.querySelector("#detailDriver").value;
    trip.truck = document.querySelector("#detailTruck").value;
    trip.trailer = document.querySelector("#detailTrailer").value;
    trip.loadedMiles = Number(document.querySelector("#detailLoadedMiles").value || trip.loadedMiles);
    trip.deadheadMiles = Number(document.querySelector("#detailDeadheadMiles").value || trip.deadheadMiles);
    renderAll();
    setView("loadDetail");
  });
  document.querySelector("#createInvoiceButton").addEventListener("click", () => {
    if (!state.invoices.some((item) => item.tripId === trip.id)) {
      state.invoices.push({
        id: `INV-${1001 + state.invoices.length}`,
        tripId: trip.id,
        customer: trip.customer,
        amount: tripRevenue(trip),
        status: "Draft"
      });
      trip.docs = trip.docs.includes("invoice") ? trip.docs : `${trip.docs}; invoice draft`;
    }
    renderAll();
    setView("loadDetail");
  });
}

function renderHosTable() {
  document.querySelector("#hosTable").innerHTML = state.drivers.map((driver, index) => {
    const truck = state.trucks[index] || state.trucks[0];
    return `
      <tr>
        <td><strong>${driver.name}</strong><br><span class="route">${driver.id}</span></td>
        <td>${truck.id}<br><span class="route">${truck.providerAssetId}</span></td>
        <td>${driver.duty}</td>
        <td>${driver.hos} hrs</td>
        <td>${driver.shift} hrs</td>
        <td>${statusBadge(driver.dvir)}</td>
        <td>${statusBadge(driver.status)}</td>
      </tr>
    `;
  }).join("");
}

function renderDriverApp() {
  const trip = state.trips[0];
  document.querySelector("#driverApp").innerHTML = `
    <p class="eyebrow">Driver app</p>
    <h2>${trip.driver}</h2>
    <div class="driver-tabs">
      <button class="active" type="button">Trip</button>
      <button type="button">Expenses</button>
      <button type="button">Repair</button>
    </div>
    <div class="driver-card">
      <div class="panel-header">
        <h3>${trip.id}</h3>
        ${statusBadge(trip.status)}
      </div>
      <p class="route">${trip.customer}</p>
      <div class="card-line"><span>Pickup</span><strong>${trip.pickup}</strong></div>
      <div class="card-line"><span>Drop</span><strong>${trip.drop}</strong></div>
      <div class="card-line"><span>Total miles</span><strong>${tripTotalMiles(trip)}</strong></div>
      <div class="driver-actions">
        <button>Arrived</button>
        <button>Picked Up</button>
        <button>Delivered</button>
        <button>Upload POD</button>
      </div>
    </div>
    <div class="driver-card">
      <h3>Compliance</h3>
      <div class="card-line"><span>Drive left</span><strong>${driverForTrip(trip).hos} hrs</strong></div>
      <div class="card-line"><span>DVIR</span><strong>${driverForTrip(trip).dvir}</strong></div>
      <div class="card-line"><span>Documents</span><strong>${trip.docs}</strong></div>
    </div>
    <div class="driver-card">
      <h3>Quick Uploads</h3>
      <div class="driver-actions">
        <button>BOL</button>
        <button>Receipt</button>
        <button>Repair Photo</button>
        <button>Delay Note</button>
      </div>
    </div>
    <div class="driver-card">
      <h3>Expense Entry</h3>
      <div class="driver-expense-form">
        <label>Type
          <select id="driverExpenseType">
            <option>Fuel</option>
            <option>Tolls</option>
            <option>Parking</option>
            <option>Lumper</option>
            <option>Scale Ticket</option>
            <option>Repair</option>
            <option>Other</option>
          </select>
        </label>
        <label>Amount
          <input id="driverExpenseAmount" type="number" min="0" step="0.01" value="85">
        </label>
        <label>Note
          <input id="driverExpenseNote" value="Receipt uploaded from driver app">
        </label>
      </div>
      <button class="primary-button full-button" id="submitDriverExpense" type="button">Submit Expense</button>
      <p class="route" id="driverExpenseStatus">Trip ${trip.id} - ${trip.truck}</p>
    </div>
    <div class="driver-card">
      <h3>My Submitted Expenses</h3>
      <div class="mini-list">
        ${state.expenses
          .filter((expense) => expense.owner === trip.driver || expense.trip === trip.id)
          .map((expense) => `<div><strong>${expense.type}</strong><span>${currency.format(expense.amount)} - ${expense.note}</span></div>`)
          .join("") || "<p class=\"route\">No expenses submitted yet.</p>"}
      </div>
    </div>
    <div class="driver-card">
      <h3>Repair Message</h3>
      <div class="driver-expense-form">
        <label>Send To
          <select id="repairEmailTo">
            <option>maintenance@dispatchfleet.local</option>
            <option>repairs@metrotruckrepair.local</option>
            <option>roadside@roadside-tire.local</option>
          </select>
        </label>
        <label>Language
          <select id="repairLanguage">
            <option value="English">English</option>
            <option value="Spanish">Spanish</option>
            <option value="Punjabi">Punjabi</option>
            <option value="Hindi">Hindi</option>
            <option value="Urdu">Urdu</option>
          </select>
        </label>
        <label>Voice / Repair Message
          <textarea id="repairVoiceMessage" rows="4" placeholder="Describe the issue, or tap Voice Note if your browser supports it."></textarea>
        </label>
      </div>
      <div class="driver-actions">
        <button id="startVoiceRepair" type="button">Voice Note</button>
        <button id="translateRepairMessage" type="button">Translate</button>
      </div>
      <button class="primary-button full-button" id="sendRepairEmail" type="button">Send Repair Email</button>
      <p class="route" id="repairEmailStatus">Message will include trip ${trip.id}, truck ${trip.truck}, and trailer ${trip.trailer || "not assigned"}.</p>
    </div>
  `;
  document.querySelector("#submitDriverExpense").addEventListener("click", submitDriverExpense);
  document.querySelector("#startVoiceRepair").addEventListener("click", startRepairVoiceNote);
  document.querySelector("#translateRepairMessage").addEventListener("click", translateRepairMessage);
  document.querySelector("#sendRepairEmail").addEventListener("click", sendRepairEmail);
}

function submitDriverExpense() {
  const trip = state.trips[0];
  const amount = Number(document.querySelector("#driverExpenseAmount").value || 0);
  if (!amount) {
    document.querySelector("#driverExpenseStatus").textContent = "Enter an amount before submitting.";
    return;
  }
  state.expenses.unshift({
    type: document.querySelector("#driverExpenseType").value,
    trip: trip.id,
    amount,
    owner: trip.driver,
    note: document.querySelector("#driverExpenseNote").value || "Submitted from driver app"
  });
  renderAll();
  setView("driver");
}

function startRepairVoiceNote() {
  const status = document.querySelector("#repairEmailStatus");
  const message = document.querySelector("#repairVoiceMessage");
  const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!SpeechRecognition) {
    message.value = message.value || "Truck has an air leak and needs inspection before next load.";
    status.textContent = "Voice is not supported in this browser, so a sample repair note was added.";
    return;
  }
  const recognition = new SpeechRecognition();
  recognition.lang = "en-US";
  recognition.interimResults = false;
  recognition.onresult = (event) => {
    message.value = event.results[0][0].transcript;
    status.textContent = "Voice note captured. Review before sending.";
  };
  recognition.onerror = () => {
    status.textContent = "Voice note could not be captured. Type the message instead.";
  };
  status.textContent = "Listening...";
  recognition.start();
}

function translateRepairMessage() {
  const language = document.querySelector("#repairLanguage").value;
  const message = document.querySelector("#repairVoiceMessage");
  const original = message.value || "Truck has a repair issue and needs service.";
  const samples = {
    English: original,
    Spanish: `Spanish translation: ${original}`,
    Punjabi: `Punjabi translation: ${original}`,
    Hindi: `Hindi translation: ${original}`,
    Urdu: `Urdu translation: ${original}`
  };
  message.value = samples[language];
  document.querySelector("#repairEmailStatus").textContent = `Translated to ${language}. Review before sending.`;
}

function sendRepairEmail() {
  const trip = state.trips[0];
  const to = document.querySelector("#repairEmailTo").value;
  const message = document.querySelector("#repairVoiceMessage").value || "Driver reported a repair issue.";
  state.repairs.unshift({
    unit: trip.truck,
    issue: `Driver email to ${to}: ${message}`,
    vendor: to.includes("metro") ? "Metro Truck Repair" : "Maintenance Team",
    status: "Driver Reported",
    cost: 0,
    source: "Driver app repair email"
  });
  document.querySelector("#repairEmailStatus").textContent = `Repair email drafted to ${to} and posted to Repairs.`;
  renderRepairs();
}

function renderPayroll() {
  const byDriver = state.drivers.map((driver) => {
    const trips = state.trips.filter((trip) => trip.driver === driver.name);
    const miles = trips.reduce((total, trip) => total + tripTotalMiles(trip), 0);
    const base = Math.round(miles * driver.payPerMile);
    const extras = trips.reduce((total, trip) => total + Number(trip.extras || 0), 0);
    const deductions = driver.status === "DVIR Hold" ? 75 : 0;
    return { driver, trips, miles, base, extras, deductions, net: base + extras - deductions };
  });

  document.querySelector("#payrollTable").innerHTML = byDriver.map((row) => `
    <tr>
      <td><strong>${row.driver.name}</strong></td>
      <td>${row.trips.length}</td>
      <td>${row.miles}</td>
      <td>${currency.format(row.base)}</td>
      <td>${currency.format(row.extras)}</td>
      <td>${currency.format(row.deductions)}</td>
      <td><strong>${currency.format(row.net)}</strong></td>
    </tr>
  `).join("");
}

function renderCards(selector, items, template) {
  document.querySelector(selector).innerHTML = items.map(template).join("");
}

function renderExpenses() {
  renderCards("#expenseCards", state.expenses, (expense) => `
    <article class="info-card">
      <div class="panel-header">
        <h3>${expense.type}</h3>
        <span class="badge neutral">${currency.format(expense.amount)}</span>
      </div>
      <div class="card-line"><span>Trip</span><strong>${expense.trip}</strong></div>
      <div class="card-line"><span>Owner</span><strong>${expense.owner}</strong></div>
      <div class="card-line"><span>Note</span><strong>${expense.note}</strong></div>
    </article>
  `);
}

function renderRepairs() {
  renderCards("#repairCards", state.repairs, (repair) => `
    <article class="info-card">
      <div class="panel-header">
        <h3>${repair.unit}</h3>
        ${statusBadge(repair.status)}
      </div>
      <p class="route">${repair.issue}</p>
      <div class="card-line"><span>Vendor</span><strong>${repair.vendor}</strong></div>
      <div class="card-line"><span>Cost</span><strong>${currency.format(repair.cost)}</strong></div>
    </article>
  `);
}

function escapeHtml(value) {
  return String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function matchText(text, patterns, fallback = "") {
  for (const pattern of patterns) {
    const match = text.match(pattern);
    if (match && match[1]) {
      return match[1].trim();
    }
  }
  return fallback;
}

function cleanMoney(value) {
  const amount = String(value || "").replace(/[^0-9.]/g, "");
  return Number(amount || 0);
}

function sampleRepairInvoice(fileName, emailBody) {
  const sourceText = `${emailBody || ""}\n${fileName || ""}`;
  const mentionsTire = /tire|wheel|roadside/i.test(sourceText);
  const vendor = matchText(sourceText, [
    /vendor\s*[:#-]\s*([^\n\r]+)/i,
    /from\s*[:#-]\s*([^\n\r<]+)/i,
    /repair shop\s*[:#-]\s*([^\n\r]+)/i
  ], mentionsTire ? "Roadside Tire Co." : "Metro Truck Repair");
  const invoiceNumber = matchText(sourceText, [
    /invoice\s*(?:number|#|no\.?)?\s*[:#-]\s*([A-Z0-9-]+)/i,
    /\binv(?:oice)?\s*[:#-]\s*([A-Z0-9-]+)/i
  ], mentionsTire ? "RTC-44891" : "MTR-20377");
  const unit = matchText(sourceText, [
    /(?:truck|unit|vehicle)\s*[:#-]\s*([A-Z0-9-]+)/i,
    /\b(T-\d{2,4})\b/i,
    /\b(TRL-\d{2,4})\b/i
  ], mentionsTire ? "T-315" : "T-077").toUpperCase();
  const costMatch = matchText(sourceText, [
    /(?:total|amount due|balance due|invoice amount|cost)\s*[:#-]?\s*\$?\s*([0-9,]+(?:\.[0-9]{2})?)/i,
    /\$\s*([0-9,]+(?:\.[0-9]{2})?)/
  ], "");
  const dueDate = matchText(sourceText, [
    /due date\s*[:#-]\s*([^\n\r]+)/i,
    /due\s*[:#-]\s*([A-Za-z]{3,9}\s+\d{1,2},?\s+\d{4})/i
  ], "May 10, 2026");
  const issue = matchText(sourceText, [
    /(?:description|repair|service|work performed)\s*[:#-]\s*([^\n\r]+)/i,
    /issue\s*[:#-]\s*([^\n\r]+)/i
  ], mentionsTire ? "Drive tire replacement and roadside service" : "Air leak diagnosis, valve repair, and DOT inspection");
  const category = /tire|wheel/i.test(issue) ? "Tires" : /oil|pm|maintenance/i.test(issue) ? "Maintenance" : "Repair";
  const parsedCost = cleanMoney(costMatch);
  const extractedFields = [vendor, invoiceNumber, unit, costMatch, dueDate, issue].filter(Boolean).length;

  return {
    vendor,
    invoiceNumber,
    unit,
    issue,
    category,
    cost: parsedCost || (mentionsTire ? 1185 : 1640),
    dueDate,
    status: "Pending Review",
    confidence: Math.min(97, 72 + extractedFields * 4 + ((emailBody || "").length > 30 ? 5 : 0)),
    source: fileName || "Pasted email"
  };
}

function renderRepairInvoiceReview() {
  const target = document.querySelector("#repairInvoiceReview");
  const invoice = state.extractedRepairInvoice;
  if (!invoice) {
    target.innerHTML = `<p class="route">Upload an invoice or paste an email to extract vendor, unit, repair issue, invoice number, due date, and cost.</p>`;
    return;
  }

  target.innerHTML = `
    <div class="panel-header">
      <div>
        <h3>${escapeHtml(invoice.invoiceNumber)}</h3>
        <p class="route">${escapeHtml(invoice.source)}</p>
      </div>
      <span class="badge ${invoice.confidence >= 90 ? "good" : "warn"}">${invoice.confidence}% confidence</span>
    </div>
    <div class="confidence-bar"><span style="width: ${invoice.confidence}%"></span></div>
    <div class="review-grid">
      <label>Vendor
        <input id="repairReviewVendor" value="${escapeHtml(invoice.vendor)}">
      </label>
      <label>Invoice #
        <input id="repairReviewInvoice" value="${escapeHtml(invoice.invoiceNumber)}">
      </label>
      <label>Truck / Unit
        <input id="repairReviewUnit" value="${escapeHtml(invoice.unit)}">
      </label>
      <label>Category
        <input id="repairReviewCategory" value="${escapeHtml(invoice.category)}">
      </label>
      <label>Due Date
        <input id="repairReviewDueDate" value="${escapeHtml(invoice.dueDate)}">
      </label>
      <label>Cost
        <input id="repairReviewCost" type="number" value="${invoice.cost}">
      </label>
    </div>
    <label>Repair Description
      <textarea id="repairReviewIssue" rows="3">${escapeHtml(invoice.issue)}</textarea>
    </label>
    <div class="alert-row">
      ${statusBadge("Confirm with review")}
      <p class="route">AI read this from an email or invoice. Confirm fields before posting to repairs and vendor balance.</p>
    </div>
    <button class="primary-button" id="postRepairInvoiceButton" type="button">Confirm and Post Invoice</button>
  `;

  document.querySelector("#postRepairInvoiceButton").addEventListener("click", postRepairInvoice);
}

function postRepairInvoice() {
  const vendorName = document.querySelector("#repairReviewVendor").value;
  const cost = Number(document.querySelector("#repairReviewCost").value || 0);
  const repair = {
    unit: document.querySelector("#repairReviewUnit").value,
    issue: `${document.querySelector("#repairReviewIssue").value} (${document.querySelector("#repairReviewInvoice").value})`,
    vendor: vendorName,
    status: "Invoice Posted",
    cost,
    category: document.querySelector("#repairReviewCategory").value,
    dueDate: document.querySelector("#repairReviewDueDate").value,
    source: "AI email invoice reader"
  };
  state.repairs.unshift(repair);

  const vendor = state.vendors.find((item) => item.name.toLowerCase() === vendorName.toLowerCase());
  if (vendor) {
    vendor.balance += cost;
  } else {
    state.vendors.unshift({
      name: vendorName,
      category: repair.category,
      balance: cost,
      terms: "Review"
    });
  }

  state.extractedRepairInvoice = null;
  document.querySelector("#repairEmailBody").value = "";
  renderAll();
  setView("repairs");
}

function renderVendors() {
  renderCards("#vendorCards", state.vendors, (vendor) => `
    <article class="info-card">
      <h3>${vendor.name}</h3>
      <p class="route">${vendor.category}</p>
      <div class="card-line"><span>Balance</span><strong>${currency.format(vendor.balance)}</strong></div>
      <div class="card-line"><span>Terms</span><strong>${vendor.terms}</strong></div>
    </article>
  `);
}

function renderSelects() {
  document.querySelector("#driverSelect").innerHTML = state.drivers.map((driver) => `<option>${driver.name}</option>`).join("");
  document.querySelector("#truckSelect").innerHTML = state.trucks.map((truck) => `<option>${truck.id}</option>`).join("");
}

function updateModalCompliance() {
  const driverName = document.querySelector("#driverSelect").value;
  const driver = state.drivers.find((item) => item.name === driverName);
  const message = driver.status === "Compliant"
    ? `${driver.name} is compliant in tracking compliance with ${driver.hos} drive hours available.`
    : `${driver.name} needs review: ${driver.status}. Dispatcher approval recommended before assignment.`;
  document.querySelector("#modalCompliance").innerHTML = `<div class="alert-row">${statusBadge(driver.status)}<p class="route">${message}</p></div>`;
}

function renderAll() {
  renderMetrics();
  renderDashboardTrips();
  renderComplianceAlerts();
  renderDispatch();
  renderHosTable();
  renderDriverApp();
  renderPayroll();
  renderExpenses();
  renderRepairs();
  renderVendors();
  renderSelects();
  renderExtractionReview();
  renderRepairInvoiceReview();
  renderLoadDetail();
  updateModalCompliance();
}

function setView(viewId) {
  document.querySelectorAll(".view").forEach((view) => view.classList.toggle("active", view.id === viewId));
  document.querySelectorAll(".nav-item").forEach((item) => item.classList.toggle("active", item.dataset.view === viewId));
  const active = document.querySelector(`.nav-item[data-view="${viewId}"] span:last-child`);
  document.querySelector("#viewTitle").textContent = viewId === "loadDetail" ? "Load Detail" : active ? active.textContent : "Dashboard";
  if (viewId === "loadDetail") {
    renderLoadDetail();
  }
}

function syncTracking() {
  const now = new Date();
  document.querySelector("#syncTime").textContent = `Synced ${now.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}`;
  state.trucks.forEach((truck) => {
    truck.odometer += Math.floor(Math.random() * 16);
  });
  renderHosTable();
}

document.querySelectorAll(".nav-item").forEach((button) => {
  button.addEventListener("click", () => setView(button.dataset.view));
});

document.querySelectorAll("[data-view-shortcut]").forEach((button) => {
  button.addEventListener("click", () => setView(button.dataset.viewShortcut));
});

document.querySelectorAll("[data-open-trip]").forEach((button) => {
  button.addEventListener("click", () => {
    document.querySelector("#tripModal").showModal();
    updateModalCompliance();
  });
});

document.querySelectorAll("[data-close-trip]").forEach((button) => {
  button.addEventListener("click", () => {
    document.querySelector("#tripModal").close();
  });
});

document.querySelectorAll("[data-filter]").forEach((button) => {
  button.addEventListener("click", () => {
    state.filter = button.dataset.filter;
    document.querySelectorAll("[data-filter]").forEach((segment) => segment.classList.toggle("active", segment === button));
    renderDispatch();
  });
});

document.querySelector("#driverSelect").addEventListener("change", updateModalCompliance);
document.querySelector("#syncButton").addEventListener("click", syncTracking);
document.querySelector("#refreshCompliance").addEventListener("click", syncTracking);
document.querySelector("#extractLoadButton").addEventListener("click", () => {
  const input = document.querySelector("#loadDocUpload");
  const file = input.files && input.files[0];
  state.extractedLoad = sampleExtractedLoad(file ? file.name : "sample-load-confirmation.pdf");
  renderExtractionReview();
});

document.querySelector("#extractRepairInvoiceButton").addEventListener("click", () => {
  const input = document.querySelector("#repairInvoiceUpload");
  const file = input.files && input.files[0];
  const emailBody = document.querySelector("#repairEmailBody").value;
  const buildReview = (body) => {
    state.extractedRepairInvoice = sampleRepairInvoice(file ? file.name : "Pasted email", body);
    renderRepairInvoiceReview();
  };

  if (emailBody.trim()) {
    buildReview(emailBody);
    return;
  }

  if (file && /\.(txt|eml)$/i.test(file.name)) {
    const reader = new FileReader();
    reader.onload = () => buildReview(String(reader.result || ""));
    reader.onerror = () => buildReview("");
    reader.readAsText(file);
    return;
  }

  buildReview("");
});

document.querySelector("#tripForm").addEventListener("submit", (event) => {
  event.preventDefault();
  const form = new FormData(event.currentTarget);
  const trip = {
    id: `TR-${24021 + state.trips.length}`,
    customer: form.get("customer"),
    driver: form.get("driver"),
    truck: form.get("truck"),
    trailer: state.trailers[0].id,
    pickup: form.get("pickup"),
    drop: form.get("drop"),
    status: "Scheduled",
    loadedMiles: Number(form.get("loadedMiles")),
    deadheadMiles: Number(form.get("deadheadMiles")),
    rate: Number(form.get("rate")),
    extras: Number(form.get("extras")),
    docs: "Needs BOL",
    pod: []
  };
  state.trips.unshift(trip);
  document.querySelector("#tripModal").close();
  renderAll();
  setView("dispatch");
});

renderAll();
