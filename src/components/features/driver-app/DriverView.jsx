import React from "react";
import { Badge } from "../../Badge.jsx";
import { CardLine } from "../../CardLine.jsx";
import { currency } from "../../../utils/format.js";
import { tripTotalMiles } from "../../../utils/trips.js";

export function DriverView({ app, driverForTrip, driverExpenseStatus, submitDriverExpense, repairMessage, setRepairMessage, repairLanguage, setRepairLanguage, repairEmailStatus, startRepairVoiceNote, translateRepairMessage, sendRepairEmail }) {
  const trip = app.trips[0];
  if (!trip) return <section className="panel">No trips to display.</section>;
  const driver = driverForTrip(trip);
  const driverExpenses = app.expenses.filter((expense) => expense.owner === trip.driver || expense.trip === trip.id);

  return (
    <section className="view active" data-module="driver-app">
      <div className="phone-layout">
        <div className="phone-frame">
          <div className="phone-top"></div>
          <div id="driverApp">
            <p className="eyebrow">Driver app</p>
            <h2>{trip.driver}</h2>
            <div className="driver-tabs"><button className="active" type="button">Trip</button><button type="button">Expenses</button><button type="button">Maintenance</button></div>
            <div className="driver-card">
              <div className="panel-header"><h3>{trip.id}</h3><Badge status={trip.status} /></div>
              <p className="route">{trip.customer}</p>
              <CardLine label="Pickup" value={trip.pickup} /><CardLine label="Drop" value={trip.drop} /><CardLine label="Total miles" value={tripTotalMiles(trip)} />
              <div className="driver-actions"><button>Arrived</button><button>Picked Up</button><button>Delivered</button><button>Upload POD</button></div>
            </div>
            <div className="driver-card"><h3>Compliance</h3><CardLine label="Drive left" value={`${driver?.hos || 0} hrs`} /><CardLine label="DVIR" value={driver?.dvir || "Unknown"} /><CardLine label="Documents" value={trip.docs} /></div>
            <div className="driver-card"><h3>Quick Uploads</h3><div className="driver-actions"><button>BOL</button><button>Receipt</button><button>Service Photo</button><button>Delay Note</button></div></div>
            <form className="driver-card" onSubmit={submitDriverExpense}>
              <h3>Expense Entry</h3>
              <div className="driver-expense-form">
                <label>Type<select name="type"><option>Fuel</option><option>Tolls</option><option>Parking</option><option>Lumper</option><option>Scale Ticket</option><option>Maintenance</option><option>Other</option></select></label>
                <label>Amount<input name="amount" type="number" min="0" step="0.01" defaultValue="85" /></label>
                <label>Note<input name="note" defaultValue="Receipt uploaded from driver app" /></label>
              </div>
              <button className="primary-button full-button" type="submit">Submit Expense</button>
              <p className="route">{driverExpenseStatus || `Trip ${trip.id} - ${trip.truck}`}</p>
            </form>
            <div className="driver-card"><h3>My Submitted Expenses</h3><div className="mini-list">{driverExpenses.length ? driverExpenses.map((expense, index) => <div key={`${expense.trip}-${expense.type}-${index}`}><strong>{expense.type}</strong><span>{currency.format(expense.amount)} - {expense.note}</span></div>) : <p className="route">No expenses submitted yet.</p>}</div></div>
            <form className="driver-card" onSubmit={sendRepairEmail}>
              <h3>Maintenance Message</h3>
              <div className="driver-expense-form">
                <label>Send To<select name="to"><option>maintenance@dispatchfleet.local</option><option>service@metrotruckrepair.local</option><option>roadside@roadside-tire.local</option></select></label>
                <label>Language<select value={repairLanguage} onChange={(event) => setRepairLanguage(event.target.value)}><option value="English">English</option><option value="Spanish">Spanish</option><option value="Punjabi">Punjabi</option><option value="Hindi">Hindi</option><option value="Urdu">Urdu</option></select></label>
                <label>Voice / Maintenance Message<textarea rows="4" placeholder="Describe the issue, or tap Voice Note if your browser supports it." value={repairMessage} onChange={(event) => setRepairMessage(event.target.value)}></textarea></label>
              </div>
              <div className="driver-actions"><button type="button" onClick={startRepairVoiceNote}>Voice Note</button><button type="button" onClick={translateRepairMessage}>Translate</button></div>
              <button className="primary-button full-button" type="submit">Send Maintenance Email</button>
              <p className="route">{repairEmailStatus || `Message will include trip ${trip.id}, truck ${trip.truck}, and trailer ${trip.trailer || "not assigned"}.`}</p>
            </form>
          </div>
        </div>
        <div className="panel">
          <h2>Driver Workflow</h2>
          <div className="workflow-list">
            <div><strong>1</strong><span>Driver sees assigned trip and pickup details.</span></div>
            <div><strong>2</strong><span>Driver updates pickup, transit, and delivery status.</span></div>
            <div><strong>3</strong><span>Driver uploads POD, BOL, receipts, and service photos.</span></div>
            <div><strong>4</strong><span>Payroll and invoicing use approved miles and documents.</span></div>
          </div>
        </div>
      </div>
    </section>
  );
}
