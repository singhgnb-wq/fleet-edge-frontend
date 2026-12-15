import React, { useEffect, useMemo, useRef, useState } from "react";
import { TripModal } from "./components/TripModal.jsx";
import { moduleCatalogToNavItems, moduleCatalogToOptions, navItems } from "./config/navigation.js";
import { initialState } from "./data/initialState.js";
import { AdminAccessView } from "./components/features/admin/AdminAccessView.jsx";
import { AdminSetupPanel } from "./components/features/admin/AdminSetupPanel.jsx";
import { LandingPage } from "./pages/LandingPage.jsx";
import { DashboardView } from "./components/features/dashboard/DashboardView.jsx";
import { DispatchView } from "./components/features/dispatch/DispatchView.jsx";
import { DriverView } from "./components/features/driver-app/DriverView.jsx";
import { LoadDetailView } from "./components/features/loads/LoadDetailView.jsx";
import { MoreView } from "./components/features/more/MoreView.jsx";
import { PayrollView } from "./components/features/payroll/PayrollView.jsx";
import { RepairsView } from "./components/features/repairs/RepairsView.jsx";
import { TrackingView } from "./components/features/tracking/TrackingView.jsx";
import { AppShell } from "./layouts/AppShell.jsx";
import { apiRequest, clearStoredSession, completeAuthorizationCodeRedirect, getAccessibleModules, getIntegrationSnapshot, getModules, getStoredSession } from "./services/authService.js";
import { currency } from "./utils/format.js";
import { sampleExtractedLoad, sampleRepairInvoice } from "./utils/intake.js";
import { logger } from "./utils/logger.js";
import { tripRevenue, tripTotalMiles } from "./utils/trips.js";

function App() {
  const [authSession, setAuthSession] = useState(() => getStoredSession());
  const [app, setApp] = useState(initialState);
  const [tripModalOpen, setTripModalOpen] = useState(false);
  const [editingTripId, setEditingTripId] = useState("");
  const [trackingLoading, setTrackingLoading] = useState(false);
  const [dashboardReady, setDashboardReady] = useState(false);
  const [moduleCatalog, setModuleCatalog] = useState([]);
  const [loadReview, setLoadReview] = useState(null);
  const [repairReview, setRepairReview] = useState(null);
  const [driverExpenseStatus, setDriverExpenseStatus] = useState("");
  const [repairEmailStatus, setRepairEmailStatus] = useState("");
  const [repairMessage, setRepairMessage] = useState("");
  const [repairLanguage, setRepairLanguage] = useState("English");
  const loadFileRef = useRef(null);
  const repairFileRef = useRef(null);
  const repairEmailBodyRef = useRef(null);
  const hasValidSession = Boolean(authSession?.token && authSession?.user?.email && authSession?.user?.role);

  const selectedTrip = app.trips.find((trip) => trip.id === app.selectedTripId) || app.trips[0];
  const moduleNavItems = useMemo(() => {
    const dbItems = moduleCatalogToNavItems(moduleCatalog);
    return dbItems.length ? dbItems : navItems;
  }, [moduleCatalog]);
  const accessibleModules = useMemo(() => {
    const userRoles = authSession?.user?.roles?.length ? authSession.user.roles : [authSession?.user?.role].filter(Boolean);
    if (userRoles.some((role) => role === "Admin" || role === "Super User")) {
      return moduleNavItems.map(([id]) => id);
    }
    return authSession?.user?.modules?.length ? authSession.user.modules : getAccessibleModules(authSession?.user?.role);
  }, [authSession, moduleNavItems]);
  const roleModuleOptions = useMemo(() => moduleCatalogToOptions(moduleCatalog), [moduleCatalog]);
  const allAccessibleNavItems = useMemo(() => moduleNavItems.filter(([id]) => accessibleModules.includes(id)), [moduleNavItems, accessibleModules]);
  const { visibleNavItems, overflowNavItems, hasOverflow: hasNavOverflow } = useResponsiveNavItems(allAccessibleNavItems);
  const canAccess = (moduleId) => {
    if (moduleId === "loadDetail") return accessibleModules.includes("dispatch");
    if (moduleId === "more") return accessibleModules.includes("more") || hasNavOverflow;
    return accessibleModules.includes(moduleId);
  };
  const driversByName = useMemo(() => new Map(app.drivers.map((driver) => [driver.name, driver])), [app.drivers]);
  const driverForTrip = (trip) => driversByName.get(trip?.driver);
  const otherCostEstimate = (trip) => app.expenses.filter((expense) => expense.trip === trip.id).reduce((total, expense) => total + Number(expense.amount || 0), 0);
  const driverPayEstimate = (trip) => Math.round(tripTotalMiles(trip) * (driverForTrip(trip)?.payPerMile || 0.64));
  const fuelEstimate = (trip) => Math.round((tripTotalMiles(trip) / 6.5) * 4.1);
  const profitEstimate = (trip) => tripRevenue(trip) - driverPayEstimate(trip) - fuelEstimate(trip) - otherCostEstimate(trip);

  useEffect(() => {
    if (hasValidSession) return;
    const params = new URLSearchParams(window.location.search);
    if (!params.get("code")) return;
    let cancelled = false;
    completeAuthorizationCodeRedirect()
      .then((session) => {
        if (!cancelled && session?.token) setAuthSession(session);
      })
      .catch((error) => logger.error("Authorization code callback failed", { error }));
    return () => {
      cancelled = true;
    };
  }, [hasValidSession]);

  useEffect(() => {
    if (hasValidSession) return undefined;
    if (new URLSearchParams(window.location.search).get("code")) return undefined;
    if (authSession) {
      clearStoredSession();
      setAuthSession(null);
    }
    // Preserve the landing page anchors and browser history for public pages.
    if (window.location.search) {
      window.history.replaceState({}, document.title, window.location.pathname + window.location.hash);
    }
  }, [authSession, hasValidSession]);

  useEffect(() => {
    if (!hasValidSession) return;
    const currentModule = app.activeView === "loadDetail" ? "loadDetail" : app.activeView;
    if (canAccess(currentModule)) return;
    setApp((current) => ({ ...current, activeView: visibleNavItems[0]?.[0] || allAccessibleNavItems[0]?.[0] || "driver" }));
  }, [app.activeView, hasValidSession, visibleNavItems, allAccessibleNavItems, accessibleModules, hasNavOverflow]);

  useEffect(() => {
    if (!hasValidSession) { setDashboardReady(false); return; }
    let cancelled = false;
    const canLoadAny = (moduleIds) => moduleIds.some((moduleId) => accessibleModules.includes(moduleId));
    const requestIfAllowed = (moduleIds, path, fallback = {}) => canLoadAny(Array.isArray(moduleIds) ? moduleIds : [moduleIds])
      ? apiRequest(path).catch(() => fallback)
      : Promise.resolve(fallback);
    Promise.all([
      getModules().catch(() => []),
      requestIfAllowed("admin", "/api/integrations"),
      requestIfAllowed("dispatch", "/api/dispatch/trips?limit=25"),
      requestIfAllowed(["trucks", "dispatch", "tracking", "maintenance"], "/api/fleet/trucks?limit=25"),
      requestIfAllowed(["trailers", "dispatch", "tracking", "maintenance"], "/api/fleet/trailers?limit=25"),
      requestIfAllowed("tracking", "/api/compliance/tracking"),
      requestIfAllowed("maintenance", "/api/repairs?limit=25"),
      requestIfAllowed("payroll", "/api/expenses?limit=25", []),
      requestIfAllowed(["vendors", "maintenance", "payroll"], "/api/vendors?limit=25", []),
      requestIfAllowed("payroll", "/api/invoices?limit=25", []),
      requestIfAllowed(["admin", "employees"], "/api/employees/snapshot"),
      requestIfAllowed(["dispatch", "loadTypes"], "/api/load-types?limit=25"),
      requestIfAllowed(["maintenance", "admin", "unitTypes"], "/api/unit-types?limit=25"),
      requestIfAllowed(["maintenance", "admin", "serviceTypes"], "/api/service-types?limit=25"),
      requestIfAllowed(["customers", "dispatch"], "/api/customers?limit=25"),
      requestIfAllowed("admin", "/api/integrations/webhook-events?limit=25")
    ])
      .then(([
        modules,
        integrations,
        trips,
        fleetTrucks,
        fleetTrailers,
        tracking,
        repairs,
        expenses,
        vendors,
        invoices,
        employeeSnapshot,
        loadTypes,
        unitTypes,
        serviceTypes,
        customers,
        webhookEvents
      ]) => {
        if (cancelled) return;
        if (modules.length) {
          setModuleCatalog((current) => JSON.stringify(current) === JSON.stringify(modules) ? current : modules);
        }
        setDashboardReady(true);
        const serverState = {};
        const nextTrips = collection(trips, "trips");
        const nextEmployees = collection(employeeSnapshot, "employees");
        const nextEmployeeTypes = collection(employeeSnapshot, "employeeTypes");
        const nextDrivers = collection(tracking, "drivers").length
          ? collection(tracking, "drivers")
          : nextEmployees.filter((employee) => employee.employeeTypeId === "driver").map(employeeToDriver);
        setApp((current) => ({
          ...current,
          ...serverState,
          integrationProviders: integrations.integrationProviders || current.integrationProviders,
          integrationConfigs: integrations.integrationConfigs || current.integrationConfigs,
          trips: nextTrips,
          trucks: collection(fleetTrucks, "trucks").length ? collection(fleetTrucks, "trucks") : collection(tracking, "trucks"),
          trailers: collection(fleetTrailers, "trailers"),
          drivers: nextDrivers,
          repairs: collection(repairs, "repairs"),
          expenses: collection(expenses, "expenses"),
          vendors: collection(vendors, "vendors"),
          invoices: collection(invoices, "invoices"),
          employees: nextEmployees,
          employeeTypes: nextEmployeeTypes,
          loadTypes: collection(loadTypes, "loadTypes"),
          unitTypes: collection(unitTypes, "unitTypes"),
          serviceTypes: collection(serviceTypes, "serviceTypes"),
          customers: collection(customers, "customers"),
          webhookEvents: collection(webhookEvents, "webhookEvents"),
          activeView: current.activeView,
          filter: current.filter,
          selectedTripId: nextTrips.some((trip) => trip.id === current.selectedTripId)
            ? current.selectedTripId
            : nextTrips[0]?.id || current.selectedTripId,
          selectedMoreItem: current.selectedMoreItem,
          selectedTrackingTab: current.selectedTrackingTab,
          selectedTrackingApp: current.selectedTrackingApp,
          extractedLoad: current.extractedLoad,
          extractedRepairInvoice: current.extractedRepairInvoice
        }));
      })
      .catch((error) => logger.error("Failed to load backend app state", { error }))
    return () => {
      cancelled = true;
    };
  }, [hasValidSession, authSession?.token, accessibleModules]);

  useEffect(() => {
    if (!hasValidSession) return undefined;
    let cancelled = false;
    const refreshWebhookEvents = () => {
      apiRequest("/api/integrations/webhook-events?limit=25")
        .then((result) => {
          if (!cancelled) setApp((current) => ({ ...current, webhookEvents: collection(result, "webhookEvents") }));
        })
        .catch((error) => logger.debug("Webhook event refresh failed", { error }));
    };
    const timer = window.setInterval(refreshWebhookEvents, 10000);
    return () => {
      cancelled = true;
      window.clearInterval(timer);
    };
  }, [hasValidSession, authSession?.token]);

  useEffect(() => {
    if (app.activeView === "admin" && tripModalOpen) {
      closeTripModal();
    }
  }, [app.activeView, tripModalOpen]);

  function setView(activeView) {
    if (!canAccess(activeView)) return;
    setApp((current) => ({ ...current, activeView }));
  }

  function signOut() {
    clearStoredSession();
    setAuthSession(null);
    window.history.replaceState({}, document.title, `${window.location.origin}${window.location.pathname}`);
  }

  function handleAuthenticated(session) {
    setAuthSession(session);
    window.history.replaceState({}, document.title, `${window.location.origin}${window.location.pathname}`);
  }

  function updateTrip(tripId, updater) {
    setApp((current) => ({
      ...current,
      trips: current.trips.map((trip) => trip.id === tripId ? { ...trip, ...updater(trip) } : trip)
    }));
  }

  function openLoad(tripId) {
    if (!canAccess("loadDetail")) return;
    setApp((current) => ({ ...current, selectedTripId: tripId, activeView: "loadDetail" }));
  }

  function openNewTripModal() {
    setEditingTripId("");
    setTripModalOpen(true);
  }

  function openEditTrip(tripId) {
    if (!canAccess("dispatch")) return;
    setEditingTripId(tripId);
    setTripModalOpen(true);
  }

  function closeTripModal() {
    setTripModalOpen(false);
    setEditingTripId("");
  }

  function confirmationChecks(trip) {
    const driver = driverForTrip(trip);
    const totalMiles = tripTotalMiles(trip);
    const neededHours = Math.max(1, Math.round((totalMiles / 55) * 10) / 10);
    return [
      {
        label: "Driver compliance",
        detail: driver?.status === "Compliant" ? `${driver.name} is clear in tracking compliance.` : `${trip.driver} needs dispatcher review before confirmation.`,
        level: driver?.status === "Compliant" ? "good" : "bad"
      },
      {
        label: "Hours available",
        detail: driver?.hos >= Math.min(neededHours, 8) ? `${driver.hos} drive hours available for a ${totalMiles}-mile load.` : `${driver?.hos || 0} drive hours available; route plan or relay may be needed.`,
        level: driver?.hos >= Math.min(neededHours, 8) ? "good" : "warn"
      },
      {
        label: "Mileage and rate",
        detail: `${trip.loadedMiles} loaded + ${trip.deadheadMiles} deadhead miles at ${currency.format(trip.rate)} per mile.`,
        level: "good"
      },
      {
        label: "Documents",
        detail: trip.docs === "POD uploaded" || trip.docs === "Ready" ? `${trip.docs}.` : `${trip.docs}; confirm missing paperwork before closing the trip.`,
        level: trip.docs === "POD uploaded" || trip.docs === "Ready" ? "good" : "warn"
      }
    ];
  }

  function aiConfirmationText(trip) {
    const driver = driverForTrip(trip);
    const checks = confirmationChecks(trip);
    const hasBlocker = checks.some((check) => check.level === "bad");
    const hasWarning = checks.some((check) => check.level === "warn");
    const decision = hasBlocker ? "Do not auto-confirm" : hasWarning ? "Confirm with review" : "Ready to confirm";
    return {
      decision,
      message: `${decision}: ${trip.id} for ${trip.customer}, ${trip.pickup} to ${trip.drop}. Assigned to ${trip.driver} in ${trip.truck}. Planned miles are ${tripTotalMiles(trip)} and projected revenue is ${currency.format(tripRevenue(trip))}. Compliance status: ${driver ? driver.status : "not matched"}.`
    };
  }

  async function syncTracking(providerId = app.selectedTrackingApp) {
    setTrackingLoading(true);
    try {
      const snapshot = await apiRequest("/api/compliance/tracking/sync", { method: "POST", body: JSON.stringify({ providerId }) });
      setApp((current) => ({ ...current, ...snapshot }));
    } finally {
      setTrackingLoading(false);
    }
  }

  function extractLoad() {
    const file = loadFileRef.current?.files?.[0];
    const extracted = sampleExtractedLoad(file ? file.name : "sample-load-confirmation.pdf");
    setApp((current) => ({ ...current, extractedLoad: extracted }));
    setLoadReview(extracted);
  }

  async function createManualTrip(form) {
    if (hasDuplicateLoadConfirmation(form)) {
      throw new Error("A load with this Load Confirmation Shipment ID already exists for this customer.");
    }
    const trip = tripPayloadFromForm(form, { create: true });
    const savedTrip = await apiRequest("/api/dispatch/trips", { method: "POST", body: JSON.stringify(trip) });
    setApp((current) => ({ ...current, trips: [savedTrip, ...current.trips], selectedTripId: savedTrip.id, activeView: "dispatch" }));
    closeTripModal();
  }

  async function updateManualTrip(tripId, form) {
    if (hasDuplicateLoadConfirmation(form, tripId)) {
      throw new Error("A load with this Load Confirmation Shipment ID already exists for this customer.");
    }
    const savedTrip = await apiRequest(`/api/dispatch/trips/${encodeURIComponent(tripId)}`, {
      method: "PATCH",
      body: JSON.stringify(tripPayloadFromForm(form))
    });
    setApp((current) => ({
      ...current,
      trips: current.trips.map((trip) => trip.id === savedTrip.id ? savedTrip : trip),
      selectedTripId: savedTrip.id,
      activeView: current.activeView === "loadDetail" ? "loadDetail" : "dispatch"
    }));
    closeTripModal();
  }

  function hasDuplicateLoadConfirmation(form, ignoredTripId = "") {
    return app.trips.some((trip) => {
      if (ignoredTripId && trip.id === ignoredTripId) return false;
      const sameReference = String(trip.reference || "").trim().toLowerCase() === String(form.shipmentId || "").trim().toLowerCase();
      const sameCustomer = trip.customerId && form.customerId
        ? String(trip.customerId).trim().toLowerCase() === String(form.customerId).trim().toLowerCase()
        : String(trip.customer || "").trim().toLowerCase() === String(form.customer || "").trim().toLowerCase();
      return form.shipmentId && sameReference && sameCustomer;
    });
  }

  function tripPayloadFromForm(form, { create = false } = {}) {
    const payload = {
      reference: form.shipmentId || `LC-${Date.now()}`,
      customer: form.customer,
      customerId: form.customerId,
      broker: form.customer,
      driver: form.driver,
      truck: form.truck,
      trailer: form.trailer,
      pickup: form.pickup,
      drop: form.drop,
      pickupAppt: form.pickupAppt,
      deliveryAppt: form.deliveryAppt,
      loadType: String(form.loadType || "FTL: Full Truckload").replace(/^.*: /, ""),
      loadedMiles: Number(form.loadedMiles || 0),
      deadheadMiles: Number(form.deadheadMiles || 0),
      rate: Number(form.rate || 0),
      extras: Number(form.extras || 0),
      pod: String(form.instructions || "").split(/\r?\n/).map((line) => line.trim()).filter(Boolean)
    };
    if (create) {
      payload.status = "Scheduled";
      payload.docs = "Needs BOL";
      payload.booked = "Yes";
      payload.source = "New Load";
    }
    return payload;
  }

  function extractRepairInvoice() {
    const file = repairFileRef.current?.files?.[0];
    const body = repairEmailBodyRef.current?.value || "";
    const buildReview = (text) => {
      const invoice = sampleRepairInvoice(file ? file.name : "Pasted email", text);
      setApp((current) => ({ ...current, extractedRepairInvoice: invoice }));
      setRepairReview(invoice);
    };
    if (body.trim()) {
      buildReview(body);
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
  }

  async function postRepairInvoice(event) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const vendorName = form.get("vendor");
    const cost = Number(form.get("cost") || 0);
    const repair = {
      unitType: String(form.get("unit")).startsWith("TRL") ? "Trailer" : "Truck",
      unit: form.get("unit"),
      serviceType: form.get("category") || "General Work Order",
      issue: `${form.get("issue")} (${form.get("invoiceNumber")})`,
      vendor: vendorName,
      mechanic: vendorName,
      status: "Invoice Posted",
      cost,
      category: form.get("category"),
      dueDate: form.get("dueDate"),
      serviceDate: form.get("dueDate"),
      odometer: 0,
      notes: form.get("issue"),
      source: "Maintenance invoice reader"
    };
    const savedRepair = await apiRequest("/api/repairs", { method: "POST", body: JSON.stringify(repair) });
    const existingVendor = app.vendors.find((vendor) => vendor.name.toLowerCase() === vendorName.toLowerCase());
    const savedVendor = existingVendor
      ? await apiRequest(`/api/vendors/${encodeURIComponent(existingVendor.id)}`, {
          method: "PATCH",
          body: JSON.stringify({ balance: Number(existingVendor.balance || 0) + cost })
        })
      : await apiRequest("/api/vendors", {
          method: "POST",
          body: JSON.stringify({ name: vendorName, category: repair.category, balance: cost, terms: "Review" })
        });
    setApp((current) => ({
      ...current,
      repairs: [savedRepair, ...current.repairs],
      vendors: existingVendor
        ? current.vendors.map((vendor) => vendor.id === savedVendor.id ? savedVendor : vendor)
        : [savedVendor, ...current.vendors],
      extractedRepairInvoice: null,
      activeView: "maintenance"
    }));
    setRepairReview(null);
    if (repairEmailBodyRef.current) repairEmailBodyRef.current.value = "";
  }

  async function submitDriverExpense(event) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const trip = app.trips[0];
    const amount = Number(form.get("amount") || 0);
    if (!amount) {
      setDriverExpenseStatus("Enter an amount before submitting.");
      return;
    }
    const expense = {
      type: form.get("type"),
      trip: trip.id,
      amount,
      owner: trip.driver,
      note: form.get("note") || "Submitted from driver app"
    };
    const savedExpense = await apiRequest("/api/driver/expenses", { method: "POST", body: JSON.stringify(expense) });
    setApp((current) => ({ ...current, expenses: [savedExpense, ...current.expenses], activeView: "driver" }));
    setDriverExpenseStatus(`Submitted ${currency.format(amount)} for ${trip.id}.`);
  }

  function startRepairVoiceNote() {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      setRepairMessage((current) => current || "Truck has an air leak and needs inspection before next load.");
      setRepairEmailStatus("Voice is not supported in this browser, so a sample maintenance note was added.");
      return;
    }
    const recognition = new SpeechRecognition();
    recognition.lang = "en-US";
    recognition.interimResults = false;
    recognition.onresult = (event) => {
      setRepairMessage(event.results[0][0].transcript);
      setRepairEmailStatus("Voice note captured. Review before sending.");
    };
    recognition.onerror = () => setRepairEmailStatus("Voice note could not be captured. Type the message instead.");
    setRepairEmailStatus("Listening...");
    recognition.start();
  }

  function translateRepairMessage() {
    const original = repairMessage || "Truck has a maintenance issue and needs service.";
    const samples = {
      English: original,
      Spanish: `Spanish translation: ${original}`,
      Punjabi: `Punjabi translation: ${original}`,
      Hindi: `Hindi translation: ${original}`,
      Urdu: `Urdu translation: ${original}`
    };
    setRepairMessage(samples[repairLanguage]);
    setRepairEmailStatus(`Translated to ${repairLanguage}. Review before sending.`);
  }

  async function sendRepairEmail(event) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const trip = app.trips[0];
    const to = form.get("to");
    const message = repairMessage || "Driver reported a maintenance issue.";
    const repair = {
      unitType: "Truck",
      unit: trip.truck,
      serviceType: "General Work Order",
      issue: `Driver email to ${to}: ${message}`,
      vendor: String(to).includes("metro") ? "Metro Truck Repair" : "Maintenance Team",
      mechanic: "Maintenance Team",
      status: "Driver Reported",
      cost: 0,
      source: "Driver app maintenance email"
    };
    const savedRepair = await apiRequest("/api/driver/repairs", { method: "POST", body: JSON.stringify(repair) });
    setApp((current) => ({ ...current, repairs: [savedRepair, ...current.repairs] }));
    setRepairEmailStatus(`Maintenance email drafted to ${to} and posted to Maintenance.`);
  }

  const viewTitle = app.activeView === "loadDetail" ? "Load Detail" : moduleNavItems.find(([id]) => id === app.activeView)?.[2] || "Dashboard";

  if (!hasValidSession) {
    return <LandingPage onAuthenticated={handleAuthenticated} />;
  }

  if (app.activeView === "dispatch" && canAccess("dispatch")) {
    return (
      <>
        <DispatchView
          app={app}
          openLoad={openLoad}
          openEditLoad={openEditTrip}
          setApp={setApp}
          setTripModalOpen={openNewTripModal}
          onBackToDashboard={() => setView("dashboard")}
        />
        {tripModalOpen && <TripModal app={app} createManualTrip={createManualTrip} updateManualTrip={updateManualTrip} editingTrip={app.trips.find((trip) => trip.id === editingTripId)} close={closeTripModal} />}
      </>
    );
  }

  return (
    <>
      <AppShell
        app={app}
        viewTitle={viewTitle}
        authSession={authSession}
        navItems={visibleNavItems}
        overflowNavItems={overflowNavItems}
        canAccess={canAccess}
        setView={setView}
        syncTracking={syncTracking}
        trackingLoading={trackingLoading}
        openTripModal={openNewTripModal}
        signOut={signOut}
      >
        {app.activeView === "dashboard" && canAccess("dashboard") && (
          dashboardReady
            ? <DashboardView app={app} canAccess={canAccess} setView={setView} openLoad={openLoad} />
            : <p role="status">Loading dashboard…</p>
        )}
        {app.activeView === "loadDetail" && selectedTrip && canAccess("loadDetail") && (
          <LoadDetailView
            app={app}
            trip={selectedTrip}
            setView={setView}
            setApp={setApp}
            openEditLoad={openEditTrip}
            driverPayEstimate={driverPayEstimate}
            fuelEstimate={fuelEstimate}
            otherCostEstimate={otherCostEstimate}
            profitEstimate={profitEstimate}
          />
        )}
        {app.activeView === "tracking" && canAccess("tracking") && <TrackingView app={app} setApp={setApp} syncTracking={syncTracking} loading={trackingLoading} />}
        {app.activeView === "driver" && canAccess("driver") && (
          <DriverView
            app={app}
            driverForTrip={driverForTrip}
            driverExpenseStatus={driverExpenseStatus}
            submitDriverExpense={submitDriverExpense}
            repairMessage={repairMessage}
            setRepairMessage={setRepairMessage}
            repairLanguage={repairLanguage}
            setRepairLanguage={setRepairLanguage}
            repairEmailStatus={repairEmailStatus}
            startRepairVoiceNote={startRepairVoiceNote}
            translateRepairMessage={translateRepairMessage}
            sendRepairEmail={sendRepairEmail}
          />
        )}
        {app.activeView === "payroll" && canAccess("payroll") && <PayrollView app={app} />}
        {app.activeView === "maintenance" && canAccess("maintenance") && (
          <RepairsView
            app={app}
            setApp={setApp}
            repairFileRef={repairFileRef}
            repairEmailBodyRef={repairEmailBodyRef}
            repairReview={repairReview}
            extractRepairInvoice={extractRepairInvoice}
            postRepairInvoice={postRepairInvoice}
          />
        )}
        {app.activeView === "customers" && canAccess("customers") && <AdminSetupPanel app={app} setApp={setApp} initialTab="customers" allowedTabs={["customers"]} showTabs={false} />}
        {app.activeView === "vendors" && canAccess("vendors") && <AdminSetupPanel app={app} setApp={setApp} initialTab="vendors" allowedTabs={["vendors"]} showTabs={false} />}
        {app.activeView === "trucks" && canAccess("trucks") && <AdminSetupPanel app={app} setApp={setApp} initialTab="trucks" allowedTabs={["trucks"]} showTabs={false} />}
        {app.activeView === "trailers" && canAccess("trailers") && <AdminSetupPanel app={app} setApp={setApp} initialTab="trailers" allowedTabs={["trailers"]} showTabs={false} />}
        {app.activeView === "employees" && canAccess("employees") && <AdminSetupPanel app={app} setApp={setApp} initialTab="employees" allowedTabs={["employees", "employeeTypes"]} showTabs={false} />}
        {app.activeView === "employeeTypes" && canAccess("employeeTypes") && <AdminSetupPanel app={app} setApp={setApp} initialTab="employeeTypes" allowedTabs={["employeeTypes"]} showTabs={false} />}
        {app.activeView === "loadTypes" && canAccess("loadTypes") && <AdminSetupPanel app={app} setApp={setApp} initialTab="loadTypes" allowedTabs={["loadTypes"]} showTabs={false} />}
        {app.activeView === "unitTypes" && canAccess("unitTypes") && <AdminSetupPanel app={app} setApp={setApp} initialTab="unitTypes" allowedTabs={["unitTypes"]} showTabs={false} />}
        {app.activeView === "serviceTypes" && canAccess("serviceTypes") && <AdminSetupPanel app={app} setApp={setApp} initialTab="serviceTypes" allowedTabs={["serviceTypes"]} showTabs={false} />}
        {app.activeView === "more" && canAccess("more") && <MoreView app={app} setApp={setApp} setView={setView} overflowItems={overflowNavItems} canAccess={canAccess} />}
        {app.activeView === "admin" && canAccess("admin") && <AdminAccessView app={app} setApp={setApp} authSession={authSession} onSessionUpdated={setAuthSession} moduleOptions={roleModuleOptions} />}
      </AppShell>

      {tripModalOpen && canAccess("dispatch") && app.activeView !== "admin" && <TripModal app={app} createManualTrip={createManualTrip} updateManualTrip={updateManualTrip} editingTrip={app.trips.find((trip) => trip.id === editingTripId)} close={closeTripModal} />}
    </>
  );
}

export default App;

function collection(result, key) {
  if (Array.isArray(result)) return result;
  if (Array.isArray(result?.[key])) return result[key];
  if (Array.isArray(result?.items)) return result.items;
  return [];
}

function employeeToDriver(employee) {
  return {
    id: employee.id,
    name: employee.name,
    hos: employee.hos || 0,
    shift: employee.shift || 0,
    duty: employee.duty || "Off Duty",
    dvir: employee.dvir || "Unknown",
    status: employee.complianceStatus || employee.status || "active",
    payPerMile: employee.payPerMile || employee.payRate || 0
  };
}

function useResponsiveNavItems(items) {
  const [viewport, setViewport] = useState(() => currentViewport());
  const itemKey = items.map(([id, icon, label]) => `${id}:${icon}:${label}`).join("|");

  useEffect(() => {
    function updateViewport() {
      setViewport(currentViewport());
    }
    updateViewport();
    window.addEventListener("resize", updateViewport);
    return () => window.removeEventListener("resize", updateViewport);
  }, []);

  return useMemo(() => {
    const moreItem = items.find(([id]) => id === "more") || navItems.find(([id]) => id === "more") || ["more", "...", "More"];
    const hasExplicitMore = items.some(([id]) => id === "more");
    const primaryItems = items.filter(([id]) => id !== "more");
    const totalItems = primaryItems.length + (hasExplicitMore ? 1 : 0);
    const capacity = navCapacityForViewport(viewport.width, viewport.height, totalItems);

    if (capacity >= totalItems) {
      return {
        visibleNavItems: hasExplicitMore ? [...primaryItems, moreItem] : primaryItems,
        overflowNavItems: [],
        hasOverflow: false
      };
    }

    const visibleSlots = Math.max(1, capacity - 1);
    const visibleNavItems = primaryItems.slice(0, visibleSlots);
    const overflowNavItems = primaryItems.slice(visibleSlots);
    return {
      visibleNavItems: [...visibleNavItems, moreItem],
      overflowNavItems,
      hasOverflow: overflowNavItems.length > 0
    };
  }, [itemKey, viewport.width, viewport.height]);
}

function currentViewport() {
  if (typeof window === "undefined") return { width: 1440, height: 900 };
  return { width: window.innerWidth, height: window.innerHeight };
}

function navCapacityForViewport(width, height, totalItems) {
  if (!totalItems) return 0;
  if (width <= 620) return Math.min(totalItems, 6);
  if (width <= 980) return Math.min(totalItems, 8);
  return Math.max(5, Math.min(totalItems, Math.floor((height - 220) / 43)));
}
