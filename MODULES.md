# Module Separation Plan

The system should stay modular. Each module owns its own screens, data rules, permissions, and future API endpoints. Modules can share IDs, but one module should not directly control another module's workflow.

## 1. Dispatch Module

Owns:
- Dispatch board
- New trip creation
- AI load confirmation intake
- Driver/truck assignment checks before dispatch
- Trip status movement

Shared data it can read:
- Driver availability from Driver module
- HOS/compliance from Samsara module
- Equipment status from Fleet module

Should create:
- Load record
- Initial assignment
- Planned miles

## 2. Loads Module

Owns:
- `/loads/:id` detail screen
- Stops timeline
- Pickup/delivery appointments
- Loaded miles and deadhead miles
- POD document viewer
- Load-level profit calculation
- Invoice creation button

Shared data it can read:
- Expenses
- Driver pay rules
- Fuel estimate rules
- Repair cost allocations

Should create:
- Invoice draft request
- Load audit history

## 3. Samsara Compliance Module

Owns:
- Samsara driver sync
- Samsara vehicle sync
- HOS status
- DVIR defects
- GPS and odometer updates
- Dispatch compliance warning rules

Should not own:
- Payroll
- Repair invoices
- Customer invoices

It should only provide compliance data to other modules.

## 4. Driver App Module

Owns:
- Driver trip list
- Pickup/delivery status updates
- POD/BOL/receipt upload
- Breakdown and issue reporting
- Driver-facing payroll summary

Should create:
- Trip event updates
- Uploaded documents
- Driver repair requests

## 5. Payroll Module

Owns:
- Driver pay rules
- Trip pay calculation
- Bonuses, detention, layover, extra stop pay
- Deductions
- Payroll reports

Shared data it can read:
- Approved load miles
- Trip status
- Driver assignments
- Driver reimbursements from expenses

Should not edit:
- Dispatch assignments
- Repair records

## 6. Expenses Module

Owns:
- Fuel, tolls, parking, lumper, scale tickets
- Driver reimbursements
- Expense receipts
- Trip, truck, driver, or vendor cost tagging

Shared data it can read:
- Trips
- Drivers
- Trucks
- Vendors

Should feed:
- Load profit calculator
- Payroll reimbursements
- Vendor balances when applicable

## 7. Repairs Module

Owns:
- Repair tickets
- Preventive maintenance
- DVIR repair follow-up
- Email-based vendor invoice AI reader
- Repair cost approval and posting

Shared data it can read:
- Samsara DVIR defects
- Truck/trailer profiles
- Vendor profiles

Should create:
- Repair record
- Vendor invoice posting
- Maintenance history

## 8. Vendors Module

Owns:
- Vendor profiles
- Vendor payment terms
- Vendor balances
- Vendor invoice records
- Vendor contact/document info

Shared data it can read:
- Repair invoices
- Expense invoices
- Fuel providers

Should not own:
- Repair diagnosis
- Payroll
- Dispatch decisions

## 9. Invoicing Module

Owns:
- Customer invoice drafts
- Invoice status
- Invoice export/send workflow
- Missing POD checks

Shared data it can read:
- Load rate
- POD status
- Customer/broker details
- Accessorial charges

Should be triggered by:
- Load detail invoice button
- Batch invoice workflow later

## 10. Fleet Module

Owns:
- Trucks
- Trailers
- Odometer
- Equipment status
- Maintenance schedule base data

Shared data it can read:
- Samsara odometer
- Repair status
- Dispatch assignments

## Folder Structure

```text
src/
  components/
    features/
      admin/
      auth/
      dashboard/
      dispatch/
      loads/
      compliance-tracking/
      driver-app/
      payroll/
      expenses/
      repairs/
      vendors/
      invoicing/
      fleet/
  config/
  data/
  layouts/
  services/
  styles/
  utils/
```

## Database Boundary Rule

Each module should have its own main tables. Shared links should use IDs, not copied data.

Example:

```text
loads.driver_id -> drivers.id
loads.truck_id -> fleet_trucks.id
repair_invoices.vendor_id -> vendors.id
payroll_lines.load_id -> loads.id
expenses.load_id -> loads.id
invoices.load_id -> loads.id
```

## API Boundary Rule

Each module should have its own API group.

```text
/api/dispatch
/api/loads
/api/compliance/tracking
/api/driver
/api/payroll
/api/expenses
/api/repairs
/api/vendors
/api/invoices
/api/fleet
```

## Current Prototype

The current frontend is a Vite/React app. Module screens live under `src/components/features/`, shared UI lives under `src/components/`, and mock backend behavior lives under `src/services/` until the REST API is designed.
