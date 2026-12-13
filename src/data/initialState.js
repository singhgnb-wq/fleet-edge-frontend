export const initialState = {
  filter: "All",
  activeView: "dashboard",
  selectedTripId: 24019,
  selectedTrackingTab: "Map",
  selectedTrackingApp: "",
  integrationProviders: [
    { id: "samsara", name: "Samsara", category: "tracking", status: "active" },
    { id: "geotab", name: "Geotab", category: "tracking", status: "active" },
    { id: "motive", name: "Motive", category: "tracking", status: "active" },
    { id: "fleet_complete", name: "Fleet Complete", category: "tracking", status: "active" },
    { id: "keeptruckin", name: "KeepTruckin", category: "tracking", status: "active" }
  ],
  integrationConfigs: [],
  webhookEvents: [],
  selectedMoreItem: null,
  syncTime: "Ready",
  extractedLoad: null,
  extractedRepairInvoice: null,
  invoices: [],
  employeeTypes: [
    { id: 1, name: "Driver", payStyle: "per_mile", status: "active" },
    { id: 2, name: "Dispatcher", payStyle: "hourly", status: "active" },
    { id: 3, name: "Accountant", payStyle: "annual", status: "active" }
  ],
  loadTypes: [
    { id: 1, name: "FTL: Full Truckload", status: "active" },
    { id: 2, name: "LTL: Less Than Truckload", status: "active" },
    { id: 3, name: "Reefer", status: "active" },
    { id: 4, name: "Dry Van", status: "active" },
    { id: 5, name: "Flatbed", status: "active" }
  ],
  unitTypes: [
    { id: 1, name: "Truck", status: "active" },
    { id: 2, name: "Trailer", status: "active" }
  ],
  serviceTypes: [
    { id: 1, name: "Oil Change", category: "Preventive Maintenance", status: "active" },
    { id: 2, name: "Tire", category: "Repair", status: "active" },
    { id: 3, name: "Lube", category: "Preventive Maintenance", status: "active" },
    { id: 4, name: "General Work Order", category: "Work Order", status: "active" }
  ],
  customers: [
    {
      id: 1,
      name: "Northline Produce",
      contactPerson: "Avery Coleman",
      phone: "559-555-0148",
      email: "ops@northline.example",
      customerReference: "NLP-PRIMARY",
      status: "active",
      addresses: [
        { id: 1, customerId: 1, addressName: "Fresno DC", addressType: "shipping", addressLine1: "2150 Produce Row", city: "Fresno", state: "CA", postalCode: "93725", countryCode: "US", status: "active" }
      ]
    },
    {
      id: 2,
      name: "Acme Foods",
      contactPerson: "Jordan Lee",
      phone: "312-555-0182",
      email: "shipping@acme.example",
      customerReference: "ACME-CHI",
      status: "active",
      addresses: [
        { id: 2, customerId: 2, addressName: "Chicago Warehouse", addressType: "shipping", addressLine1: "1200 W Fulton", city: "Chicago", state: "IL", postalCode: "60607", countryCode: "US", status: "active" }
      ]
    }
  ],
  drivers: [
    { id: 104, name: "Luis Moreno", hos: 8.4, shift: 10.2, duty: "On Duty", dvir: "Passed", status: "Compliant", payPerMile: 0.64 },
    { id: 217, name: "Maya Johnson", hos: 1.1, shift: 2.0, duty: "Driving", dvir: "Passed", status: "Low Hours", payPerMile: 0.68 },
    { id: 311, name: "Omar Patel", hos: 6.8, shift: 8.5, duty: "Off Duty", dvir: "Open Defect", status: "DVIR Hold", payPerMile: 0.62 },
    { id: 422, name: "Renee Carter", hos: 9.0, shift: 11.0, duty: "Sleeper", dvir: "Passed", status: "Compliant", payPerMile: 0.66 }
  ],
  employees: [
    { id: 104, name: "Luis Moreno", employeeTypeId: 1, position: "Driver", payRate: 0.64, hos: 8.4, shift: 10.2, duty: "On Duty", dvir: "Passed", status: "active", complianceStatus: "Compliant" },
    { id: 217, name: "Maya Johnson", employeeTypeId: 1, position: "Driver", payRate: 0.68, hos: 1.1, shift: 2.0, duty: "Driving", dvir: "Passed", status: "active", complianceStatus: "Low Hours" },
    { id: 311, name: "Omar Patel", employeeTypeId: 1, position: "Driver", payRate: 0.62, hos: 6.8, shift: 8.5, duty: "Off Duty", dvir: "Open Defect", status: "active", complianceStatus: "DVIR Hold" },
    { id: 422, name: "Renee Carter", employeeTypeId: 1, position: "Driver", payRate: 0.66, hos: 9.0, shift: 11.0, duty: "Sleeper", dvir: "Passed", status: "active", complianceStatus: "Compliant" },
    { id: 501, name: "Nina Hall", employeeTypeId: 2, position: "Dispatcher", payRate: 32, status: "active" },
    { id: 502, name: "Carlos Rivera", employeeTypeId: 3, position: "Accountant", payRate: 78000, status: "active" }
  ],
  trucks: [
    { id: 118, vin: "1FUJGLDR1DLFA1180", odometer: 412880, providerAssetId: "SAM-VEH-118" },
    { id: 204, vin: "3AKJHHDR5LSLA2040", odometer: 289140, providerAssetId: "SAM-VEH-204" },
    { id: 77, vin: "4V4NC9EH6GN970077", odometer: 531020, providerAssetId: "SAM-VEH-077" },
    { id: 315, vin: "1XKYD49X2LJLT3150", odometer: 180530, providerAssetId: "SAM-VEH-315" }
  ],
  trailers: [
    { id: 501, type: "Reefer", status: "Ready" },
    { id: 620, type: "Dry Van", status: "Ready" },
    { id: 744, type: "Flatbed", status: "Inspection Due" },
    { id: 812, type: "Dry Van", status: "Ready" }
  ],
  trips: [
    {
      id: 24018,
      customerId: 1,
      customer: "Northline Produce",
      driver: "Luis Moreno",
      truck: 118,
      trailer: 501,
      pickup: "Fresno, CA",
      drop: "Denver, CO",
      orderNumber: "ORD-8108",
      loadType: "Reefer",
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
      id: 24019,
      customerId: 2,
      customer: "Acme Foods",
      driver: "Maya Johnson",
      truck: 204,
      trailer: 620,
      pickup: "Chicago, IL",
      drop: "Atlanta, GA",
      orderNumber: "ORD-8112",
      loadType: "Dry Van",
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
      id: 24020,
      customer: "Summit Retail",
      driver: "Renee Carter",
      truck: 315,
      trailer: 812,
      pickup: "Dallas, TX",
      drop: "Phoenix, AZ",
      orderNumber: "ORD-8119",
      loadType: "Dedicated",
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
    { id: 1, type: "Fuel", trip: 24018, ownerId: 118, amount: 892, owner: "118", note: "Pilot card" },
    { id: 2, type: "Tolls", trip: 24019, ownerId: 204, amount: 144, owner: "204", note: "I-90 and I-65" },
    { id: 3, type: "Lumper", trip: 24020, owner: "Renee Carter", note: "Receipt uploaded", amount: 230 },
    { id: 4, type: "Parking", trip: 24018, owner: "Luis Moreno", note: "Driver reimbursement", amount: 38 }
  ],
  repairs: [
    { id: 1, unitType: "Truck", unit: 77, serviceType: "General Work Order", issue: "Failed DVIR: air leak", vendor: "Metro Truck Repair", mechanic: "J. Miller", status: "In Repair", serviceDate: "2026-04-28", odometer: 531020, cost: 1240, notes: "Air line inspection and pressure test." },
    { id: 2, unitType: "Truck", unit: 118, serviceType: "Oil Change", issue: "PM service due in 1,200 miles", vendor: "FleetCare Service", mechanic: "A. Singh", status: "Scheduled", serviceDate: "2026-05-01", odometer: 412880, cost: 520, notes: "Oil, filters, lube points." },
    { id: 3, unitType: "Truck", unit: 315, serviceType: "Tire", issue: "Tire replacement", vendor: "Roadside Tire Co.", mechanic: "M. Lopez", status: "Completed", serviceDate: "2026-04-21", odometer: 180530, cost: 860, notes: "Two steer tires replaced." },
    { id: 4, unitType: "Trailer", unit: 744, serviceType: "Lube", issue: "Trailer hub lube service", vendor: "FleetCare Service", mechanic: "A. Singh", status: "Completed", serviceDate: "2026-04-18", odometer: 84000, cost: 180, notes: "Hub miles recorded for trailer service history." }
  ],
  vendors: [
    { id: 1, name: "Metro Truck Repair", category: "Repair shop", balance: 1240, terms: "Net 15", status: "active" },
    { id: 2, name: "Pilot Fleet", category: "Fuel", balance: 892, terms: "Weekly draft", status: "active" },
    { id: 3, name: "Roadside Tire Co.", category: "Tires", balance: 860, terms: "Net 30", status: "active" },
    { id: 4, name: "Fast Factoring", category: "Factoring", balance: 0, terms: "Same day", status: "active" }
  ]
};
