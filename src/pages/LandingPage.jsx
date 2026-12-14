import React, { useState } from "react";
import { AuthView } from "../components/features/auth/AuthView.jsx";
import "../styles/landing.css";
import { heroHighway, distributionYard, driverCab } from "./landingImages.js";

const modules = {
  tracking: {
    label: "Live Tracking",
    title: "Easy integration with tracking systems",
    text: "Connect your existing GPS and ELD tracking systems to Fleet Edge and see every vehicle in real time — positions, routes, and ETAs in one live view, so dispatch answers from facts, not phone calls.",
    items: ["Easy integration with tracking systems", "Live fleet map", "Route and ETA view", "Geofence and idle alerts", "Trip history per vehicle"]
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
  ["One source of truth", "Dispatch, operations, and finance work from the same live information — no duplicate entry or spreadsheet wrangling."],
  ["Alerts that matter, only", "Geofence, idle, service-due, and compliance alerts tuned so your team stops ignoring them."],
  ["Compliance without paperwork piles", "Inspections and driver records captured in the app and filed automatically for audit."],
  ["Driver-friendly experience", "A clear driver experience for assignments, documents, and updates from the road."]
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


export function LandingPage({ onAuthenticated }) {
  const [active, setActive] = useState("tracking");
  const [showSignIn, setShowSignIn] = useState(
    () => typeof window !== "undefined" && window.location.hash === "#sign-in"
  );
  const openSignIn = () => {
    setShowSignIn(true);
    window.location.hash = "sign-in";
    window.scrollTo({ top: 0 });
  };
  const closeSignIn = () => {
    setShowSignIn(false);
    window.location.hash = "top";
    window.scrollTo({ top: 0 });
  };
  if (showSignIn) {
    return (
      <main className="landing-page landing-signin-page">
        <header className="landing-header">
          <button className="landing-logo landing-logo-button" onClick={closeSignIn} aria-label="Back to Fleet Edge home">
            <span className="landing-logo-mark">FE</span><span>Fleet Edge</span>
          </button>
          <button className="landing-btn landing-btn-ghost landing-btn-small" onClick={closeSignIn}>← Back to home</button>
        </header>
        <section className="landing-signin-hero">
          <p className="landing-kicker">Welcome back</p>
          <h1>Sign in</h1>
          <p>Choose how you would like to sign in to Fleet Edge.</p>
        </section>
        <div className="landing-auth landing-auth-page">
          <AuthView onAuthenticated={onAuthenticated} />
        </div>
        <p className="landing-signin-note">
          New here? Create an account from the sign-in options above — a company
          admin will approve your access. For pricing, contact our support team.
        </p>
      </main>
    );
  }
  const module = modules[active];
  return (
    <main className="landing-page">
      <header className="landing-header">
        <a className="landing-logo" href="#top"><span className="landing-logo-mark">FE</span><span>Fleet Edge</span></a>
        <nav className="landing-nav" aria-label="Main">
          <a href="#platform">Platform</a><a href="#why">Why Fleet Edge</a>
          <a href="#how-it-works">How it works</a><a href="#pricing">Pricing</a><a href="#faq">FAQ</a>
        </nav>
        <button className="landing-btn landing-btn-small" onClick={openSignIn}>Sign in</button>
      </header>

      <section className="landing-hero" id="top">
        <div>
          <p className="landing-kicker landing-kicker-animated"><span className="landing-live-dot" aria-hidden="true" />Fleet management platform</p>
          <h1 className="landing-headline"><span className="landing-line landing-line-1">Complete fleet management,</span><span className="landing-line landing-line-2"><em>from dispatch to delivery.</em></span></h1>
          <p className="landing-intro">
            Manage loads, drivers, live tracking, maintenance, payroll, and
            invoicing from one connected platform built for transportation
            companies.
          </p>
          <div className="landing-actions">
            <button className="landing-btn" onClick={openSignIn}>Sign in to Fleet Edge</button>
            <a className="landing-btn landing-btn-ghost" href="#platform">See the platform</a>
          </div>
          <p className="landing-note">Built for dispatchers, drivers, operations managers, and finance teams.</p>
          <div className="landing-video-caption">
            <strong>Dispatch · Live tracking · Maintenance</strong>
            <span>Payroll · Invoicing · Compliance — one platform</span>
          </div>
        </div>
        <div className="landing-hero-video-wrap">
          <video className="landing-hero-photo landing-hero-video" autoPlay muted loop playsInline
            poster={heroHighway} aria-label="Aerial video of trucks travelling on a highway">
            <source src="https://assets.mixkit.co/videos/39943/39943-720.mp4" type="video/mp4" />
          </video>
        </div>
      </section>

      <section className="landing-strip" aria-label="Capabilities">
        {["Dispatch", "Live Tracking", "Fleet", "Maintenance", "Compliance", "Driver App", "Payroll", "Invoicing"].map((c) => <span key={c}>{c}</span>)}
      </section>

      <section className="landing-photo-band">
        <img src={distributionYard}
          alt="Aerial night view of a distribution yard with trucks docked at loading bays" />
        <div>
          <p className="landing-kicker">Built for busy yards</p>
          <h2>Designed for operations that run around the clock</h2>
          <p>Whether you manage a local fleet or units across provinces, your team works from the same accurate, up-to-date information — day or night.</p>
        </div>
      </section>

      <section className="landing-section" id="platform">
        <p className="landing-kicker">The platform</p>
        <h2>One connected system for your entire operation</h2>
        <p className="landing-lede">Replace disconnected tools and spreadsheets with integrated modules that share the same vehicle, driver, and load records.</p>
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
        <p className="landing-kicker">Why Fleet Edge</p>
        <h2>Why transportation teams choose Fleet Edge</h2>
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
        <h2>Get started in three simple steps</h2>
        <div className="landing-grid landing-grid-3">
          {steps.map(([n, title, text]) => (
            <article className="landing-step" key={n}><span>{n}</span><h3>{title}</h3><p>{text}</p></article>
          ))}
        </div>
      </section>


      <section className="landing-pricing" id="pricing">
        <p className="landing-kicker">Pricing</p>
        <h2>Talk to our support team about rates</h2>
        <p>Every fleet is different, so we do not publish rates on this page. Contact our support team and we will discuss pricing based on your fleet size and the modules you need.</p>
        <button className="landing-btn" onClick={openSignIn}>Sign in to get started</button>
      </section>

      <section className="landing-section" id="faq">
        <p className="landing-kicker">Questions</p>
        <h2>Frequently asked questions</h2>
        <div className="landing-faq">
          {faqs.map(([q, a]) => <details key={q}><summary>{q}</summary><p>{a}</p></details>)}
        </div>
      </section>

      <footer className="landing-footer">
        <span><strong>Fleet Edge</strong> — complete fleet management, from dispatch to delivery.</span>
        <nav aria-label="Footer">
          <a href="#platform">Platform</a><a href="#how-it-works">How it works</a>
          <a href="#pricing">Pricing</a><a href="#faq">FAQ</a><button className="landing-footer-signin" onClick={openSignIn}>Sign in</button>
        </nav>
      </footer>
    </main>
  );
}
