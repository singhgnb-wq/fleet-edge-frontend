# Project Skills

This file lists practical skills and workflows useful when extending the fleet command prototype.

## Fleet Workflow Modeling

Use `MODULES.md` as the source of truth for operational boundaries. Dispatch, loads, Samsara compliance, driver app, payroll, expenses, repairs, vendors, invoicing, and fleet each own different workflows.

When adding a workflow:

- Identify the owning module first.
- Read shared data by ID instead of copying ownership.
- Keep cross-module actions explicit and traceable.
- Add audit-friendly labels, statuses, and timestamps where useful.

## React Frontend Development

The current app is a Vite/React frontend with mock services for backend behavior that has not been designed yet.

Useful habits:

- Add module screens under `src/components/features/<module>/`.
- Keep visual patterns in `src/styles/global.css` consistent with existing buttons, panels, tables, and status chips.
- Add shared mock API behavior under `src/services/`.
- Use `PROJECT_STRUCTURE.md` when adding or moving React/Vite files.
- Prefer browser-native APIs over new dependencies.

## Transportation Domain Details

Use realistic fleet terms and data:

- Trips, loads, stops, appointments, POD, BOL, detention, layover, lumper, deadhead miles, loaded miles.
- Driver HOS, duty status, DVIR, compliance holds, truck and trailer assignment.
- Repair tickets, vendor invoices, preventive maintenance, odometer, defects.
- Payroll miles, bonuses, deductions, reimbursements, and accessorial charges.

## AI Intake Prototypes

For simulated AI features, keep outputs explainable and editable.

Good prototype patterns:

- Show extracted fields before creating records.
- Mark confidence, missing data, or warnings when helpful.
- Keep final user action explicit, such as creating a trip, repair ticket, or invoice draft.
- Avoid implying a real external integration exists unless it has been implemented.

## Quality Checklist

Before finishing a change:

- Verify the changed module still opens and renders.
- Test the main click path for the updated workflow.
- Check responsive behavior for sidebar, tables, cards, and modals.
- Keep placeholder data internally consistent.
- Update `MODULES.md`, `AGENTS.md`, or this file when architecture or workflow rules change.
