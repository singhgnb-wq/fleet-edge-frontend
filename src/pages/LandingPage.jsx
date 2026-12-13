import React, { useState } from "react";
import { AuthView } from "../components/features/auth/AuthView.jsx";
import "../styles/landing.css";
import { heroHighway, distributionYard, driverCab } from "./landingImages.js";

const modules = {
  tracking: {
    label: "Live Tracking",
    title: "See every vehicle, in real time",
    text: "GPS positions, routes, and ETAs in one live view, so dispatch answers from facts — not phone calls.",
    items: ["Live fleet map", "Route and ETA view", "Geofence and idle alerts", "Trip history per vehicle"]
  },
  maintenance: {
    label: "Maintenance",
    title: "Service work, never missed",
    text: "Service schedules, inspections, and work orders live on the vehicle record, with reminders before work is due.",
    items: ["Service reminders", "Digital inspections", "Work orders and approvals", "Full history per vehicle"]
  },
  dispatch: {
    label: "Dispatch & Loads",
    title: "Plan loads without the chaos",
    text: "Create loads, assign drivers and equipment, and follow each trip from booking to delivery in one dispatch view.",
    items: ["Load planning and assignment", "Driver and equipment matching", "Status from booking to delivery", "Documents with the load"]
  },
  payroll: {
    label: "Payroll & Invoicing",
    title: "Pay and billing from real work",
    text: "Driver pay, expenses, and customer invoicing prepared from the loads and records already in the system.",
    items: ["Driver payroll preparation", "Expense tracking", "Customer invoicing", "Vendor cost records"]
  }
};

const reasons = [
  ["Less chasing. More knowing.", "Dispatch, operations, and finance work from the same live picture — no spreadsheet wrangling."],
  ["Alerts that matter, only", "Geofence, idle, service-due, and compliance alerts tuned so your team stops ignoring them."],
  ["Compliance without paperwork piles", "Inspections and driver records captured in the app and filed automatically for audit."],
  ["Made for the people in the cab", "A clear driver experience for assignments, documents, and updates from the road."]
];

const steps = [
  ["01", "Create your account", "Sign up with Google, Apple, or your work email. A company admin approves new access."],
  ["02", "Set up your operation", "Add vehicles, drivers, customers, and the modules your team uses every day."],
  ["03", "Run from one dashboard", "Dispatch, tracking, maintenance, and payroll stay connected as work moves."]
];

const faqs = [
  ["Who is Fleet Edge for?", "Logistics and transportation teams that manage drivers, loads, fleet maintenance, payroll, and related operations."],
  ["How much does Fleet Edge cost?", "Rates are not listed publicly. Please contact our support team and we will discuss pricing for your fleet and the modules you need."],
  ["How do I get access?", "Sign in with Google, Apple, or your work email. New accounts are approved by a company admin before access."],
  ["I already use Fleet Edge. Has anything changed?", "No. Your account, data, and sign-in remain the same."]
];

function DashboardPreview() {
  return (
    <div className="landing-preview" aria-hidden="true">
      <div className="landing-preview-bar"><span /><span /><span /><strong>Live Fleet — Command Center</strong></div>
      <div className="landing-map">
        <svg viewBox="0 0 560 300" role="presentation">
          <defs>
            <linearGradient id="rb-route" x1="0" x2="1">
              <stop offset="0%" stopColor="#2563eb" />
              <stop offset="100%" stopColor="#22d3ee" />
            </linearGradient>
          </defs>
          <path className="landing-map-grid" d="M0 60H560M0 120H560M0 180H560M0 240H560M80 0V300M170 0V300M260 0V300M350 0V300M440 0V300" />
          <path className="landing-map-road" d="M-20 250C110 210 150 120 280 132C410 144 430 70 580 42" />
          <path className="landing-map-route" d="M42 248C150 222 196 146 292 150C388 154 424 92 516 70" />
          <circle cx="42" cy="248" r="9" /><circle cx="292" cy="150" r="9" /><circle cx="516" cy="70" r="9" />
        </svg>
        <span className="landing-map-label label-start">Depot</span>
        <span className="landing-map-label label-mid">In transit</span>
        <span className="landing-map-label label-end">Delivery</span>
      </div>
      <div className="landing-preview-cards">
        <span><strong>Dispatch</strong>Loads & assignments</span>
        <span><strong>Maintenance</strong>Service & repairs</span>
        <span><strong>Payroll</strong>Driver pay & expenses</span>
      </div>
    </div>
  );
}

export function LandingPage({ onAuthenticated }) {
  const [active, setActive] = useState("tracking");
  const module = modules[active];
  return (
    <main className="landing-page">
      <header className="landing-header">
        <a className="landing-logo" href="#top"><span className="landing-logo-mark">FE</span><span>Fleet Edge</span></a>
        <nav className="landing-nav" aria-label="Main">
          <a href="#platform">Platform</a><a href="#why">Why Fleet Edge</a>
          <a href="#how-it-works">How it works</a><a href="#pricing">Pricing</a><a href="#faq">FAQ</a>
        </nav>
        <a className="landing-btn landing-btn-small" href="#sign-in">Sign in</a>
      </header>

      <section className="landing-hero" id="top">
        <div>
          <p className="landing-kicker">Fleet management platform</p>
          <h1>Every vehicle.<br />Every route.<br /><em>Under control.</em></h1>
          <p className="landing-intro">
            Fleet Edge brings dispatch, live tracking, maintenance, compliance,
            payroll, and invoicing into one calm, clear dashboard — so your
            whole operation works from the same picture.
          </p>
          <div className="landing-actions">
            <a className="landing-btn" href="#sign-in">Sign in to Fleet Edge</a>
            <a className="landing-btn landing-btn-ghost" href="#platform">See the platform</a>
          </div>
          <p className="landing-note">For dispatch, drivers, operations, and finance teams.</p>
        </div>
        <div className="landing-hero-visual">
          <img className="landing-hero-photo" src={heroHighway}
            alt="Aerial view of semi-trucks travelling on a multi-lane highway at sunset" />
          <DashboardPreview />
        </div>
      </section>

      <section className="landing-strip" aria-label="Capabilities">
        {["Dispatch", "Live Tracking", "Fleet", "Maintenance", "Compliance", "Driver App", "Payroll", "Invoicing"].map((c) => <span key={c}>{c}</span>)}
      </section>

      <section className="landing-photo-band">
        <img src={distributionYard}
          alt="Aerial night view of a distribution yard with trucks docked at loading bays" />
        <div>
          <p className="landing-kicker">Around the clock</p>
          <h2>Built for yards that never really sleep</h2>
          <p>From a local fleet to units across provinces — the same dashboard, the same clarity, at 2pm or 2am.</p>
        </div>
      </section>

      <section className="landing-section" id="platform">
        <p className="landing-kicker">The platform</p>
        <h2>One system for the whole operation</h2>
        <p className="landing-lede">Not five disconnected tools. Pick a module — everything feeds the same live record for each vehicle and driver.</p>
        <div className="landing-tabs" role="tablist" aria-label="Platform modules">
          {Object.entries(modules).map(([key, m]) => (
            <button key={key} role="tab" aria-selected={active === key}
              className={active === key ? "is-active" : ""} onClick={() => setActive(key)}>{m.label}</button>
          ))}
        </div>
        <article className="landing-module">
          <h3>{module.title}</h3>
          <p>{module.text}</p>
          <ul>{module.items.map((i) => <li key={i}>{i}</li>)}</ul>
        </article>
      </section>

      <section className="landing-section" id="why">
        <p className="landing-kicker">Why teams switch</p>
        <h2>Less chasing. More knowing.</h2>
        <div className="landing-driver">
          <img src={driverCab}
            alt="A Fleet Edge driver at the wheel of a semi-truck on the highway, using the in-cab display" />
          <div>
            <h3>Made for the people in the cab</h3>
            <p>A clear driver experience for assignments, inspections, documents, and updates from the road — so drivers spend less time on paperwork and more time driving safely.</p>
          </div>
        </div>
        <div className="landing-grid">
          {reasons.map(([title, text]) => (
            <article className="landing-card" key={title}><h3>{title}</h3><p>{text}</p></article>
          ))}
        </div>
      </section>

      <section className="landing-section" id="how-it-works">
        <p className="landing-kicker">Getting started</p>
        <h2>From sign-in to dispatch in three steps</h2>
        <div className="landing-grid landing-grid-3">
          {steps.map(([n, title, text]) => (
            <article className="landing-step" key={n}><span>{n}</span><h3>{title}</h3><p>{text}</p></article>
          ))}
        </div>
      </section>

      <section className="landing-signin" id="sign-in">
        <div>
          <p className="landing-kicker">Secure access</p>
          <h2>See your fleet the way it should look</h2>
          <p>Sign in with Google, Apple, or your work email to open your operations dashboard. New here? Create an account and a company admin will approve your access.</p>
        </div>
        <div className="landing-auth"><AuthView onAuthenticated={onAuthenticated} /></div>
      </section>

      <section className="landing-pricing" id="pricing">
        <p className="landing-kicker">Pricing</p>
        <h2>Talk to our support team about rates</h2>
        <p>Every fleet is different, so we do not publish rates on this page. Contact our support team and we will discuss pricing based on your fleet size and the modules you need.</p>
        <a className="landing-btn" href="#sign-in">Sign in to get started</a>
      </section>

      <section className="landing-section" id="faq">
        <p className="landing-kicker">Questions</p>
        <h2>Before you ask</h2>
        <div className="landing-faq">
          {faqs.map(([q, a]) => <details key={q}><summary>{q}</summary><p>{a}</p></details>)}
        </div>
      </section>

      <footer className="landing-footer">
        <span><strong>Fleet Edge</strong> — transportation operations, under control.</span>
        <nav aria-label="Footer">
          <a href="#platform">Platform</a><a href="#how-it-works">How it works</a>
          <a href="#pricing">Pricing</a><a href="#faq">FAQ</a><a href="#sign-in">Sign in</a>
        </nav>
      </footer>
    </main>
  );
}
