import React from "react";
import { currency } from "../../../utils/format.js";
import { tripTotalMiles } from "../../../utils/trips.js";

export function PayrollView({ app }) {
  const rows = app.drivers.map((driver) => {
    const trips = app.trips.filter((trip) => trip.driver === driver.name);
    const miles = trips.reduce((total, trip) => total + tripTotalMiles(trip), 0);
    const base = Math.round(miles * driver.payPerMile);
    const extras = trips.reduce((total, trip) => total + Number(trip.extras || 0), 0);
    const expenses = app.expenses.filter((expense) => expense.owner === driver.name || trips.some((trip) => trip.id === expense.trip)).reduce((total, expense) => total + Number(expense.amount || 0), 0);
    const deductions = driver.status === "DVIR Hold" ? 75 : 0;
    return { driver, trips, miles, base, extras, expenses, deductions, net: base + extras + expenses - deductions };
  });

  return (
    <section className="view active" data-module="payroll">
      <div className="table-panel">
        <div className="panel-header"><h2>Payroll Run</h2><span className="badge good">Weekly</span></div>
        <div className="table-wrap">
          <table>
            <thead><tr><th>Driver</th><th>Trips</th><th>Miles</th><th>Base Pay</th><th>Extras</th><th>Expenses</th><th>Deductions</th><th>Net Pay</th></tr></thead>
            <tbody>{rows.map((row) => <tr key={row.driver.id}><td><strong>{row.driver.name}</strong></td><td>{row.trips.length}</td><td>{row.miles}</td><td>{currency.format(row.base)}</td><td>{currency.format(row.extras)}</td><td>{currency.format(row.expenses)}</td><td>{currency.format(row.deductions)}</td><td><strong>{currency.format(row.net)}</strong></td></tr>)}</tbody>
          </table>
        </div>
      </div>
      <section className="table-panel intake-panel">
        <div className="panel-header"><h2>Driver Expense Reimbursements</h2><span className="badge neutral">{app.expenses.length} items</span></div>
        <div className="table-wrap">
          <table>
            <thead><tr><th>Type</th><th>Load</th><th>Driver / Owner</th><th>Note</th><th>Amount</th></tr></thead>
            <tbody>{app.expenses.map((expense, index) => <tr key={`${expense.trip}-${expense.type}-${index}`}><td>{expense.type}</td><td>{expense.trip}</td><td>{expense.owner}</td><td>{expense.note}</td><td><strong>{currency.format(expense.amount)}</strong></td></tr>)}</tbody>
          </table>
        </div>
      </section>
    </section>
  );
}
