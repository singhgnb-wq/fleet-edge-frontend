import React from "react";
import { AuthView } from "../components/features/auth/AuthView.jsx";
import "../styles/landing.css";

const modules = [
  ["Dispatch & Loads", "Create loads, assign drivers and equipment, and follow each trip from booking to delivery."],
  ["Live Tracking", "See where your fleet is and what needs attention, without calling around for updates."],
  ["Fleet & Maintenance", "Keep vehicles, service schedules, repairs, and vendors in one organised record."],
  ["Compliance", "Keep driver and fleet compliance documents together with the operation they belong to."],
  ["Payroll & Expenses", "Prepare driver pay and expenses from the work already recorded in the system."],
  ["Invoicing & Vendors", "Invoice customers and manage vendor costs alongside dispatch and maintenance."]
];

const roles = [
  ["Dispatchers", "Plan the day, assign work, and react quickly when plans change."],
  ["Drivers", "A clear driver view for assignments, documents, and updates from the road."],
  ["Managers & Finance", "Maintenance, payroll, expenses, and invoicing in the same picture as operations."]
];

const steps = [
  ["1", "Create your account", "Sign up with Google, Apple, or your work email. A company admin approves new access."],
  ["2", "Set up your fleet", "Add drivers, equipment, customers, and the modules your team uses."],
  ["3", "Run operations daily", "Dispatch loads, track progress, maintain vehicles, and close out pay and invoices."]
];

const faqs = [
  ["Who is Fleet Edge for?", "Logistics and transportation companies that manage drivers, loads, fleet maintenance, payroll, and related operations."],
  ["How much does Fleet Edge cost?", "Rates are not listed publicly. Please contact our support team and we will discuss pricing for your fleet and the modules you need."],
  ["How do I get access?", "Sign in with Google, Apple, or your work email. New accounts are approved by a company admin before access is granted."],
  ["I already use Fleet Edge. Has anything changed?", "No. Your account, data, and sign-in remain the same. This page simply makes sign-in easier to find."]
];

export function LandingPage({ onAuthenticated }) {
  return (
    <main className="landing-page">
      <header className="landing-header">
        <a className="landing-logo" href="#top" aria-label="Fleet Edge home">
          <span className="landing-logo-mark">FE</span>
          <span>Fleet Edge</span>
        </a>
        <nav className="landing-nav" aria-label="Main">
          <a href="#features">Features</a>
          <a href="#how-it-works">How it works</a>
          <a href="#pricing">Pricing</a>
          <a href="#faq">FAQ</a>
        </nav>
        <a className="landing-btn landing-btn-outline" href="#sign-in">Sign in</a>
      </header>

      <section className="landing-hero" id="top">
        <div className="landing-hero-text">
          <p className="landing-kicker">Fleet management software</p>
          <h1>Run your fleet operations from one clear workspace.</h1>
          <p className="landing-intro">
            Fleet Edge brings dispatch, tracking, maintenance, compliance,
            payroll, and invoicing together — built for transportation teams
            that need accurate information, fast.
          </p>
          <div className="landing-hero-actions">
            <a className="landing-btn" href="#sign-in">Sign in to Fleet Edge</a>
            <a className="landing-btn landing-btn-ghost" href="#features">See features</a>
          </div>
          <ul className="landing-checks">
            <li>Dispatch, drivers, and equipment together</li>
            <li>Maintenance and compliance kept organised</li>
            <li>Payroll and invoicing connected to real work</li>
          </ul>
        </div>
        <div className="landing-signin-card" id="sign-in">
          <AuthView onAuthenticated={onAuthenticated} />
        </div>
      </section>

      <section className="landing-section" id="features">
        <div className="landing-section-head">
          <p className="landing-kicker">Features</p>
          <h2>Everything your operation needs, in one place</h2>
          <p>Each module shares the same fleet, driver, and load records, so information is entered once and used everywhere.</p>
        </div>
        <div className="landing-grid landing-grid-3">
          {modules.map(([title, text]) => (
            <article className="landing-card" key={title}>
              <h3>{title}</h3>
              <p>{text}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="landing-section landing-section-grey">
        <div className="landing-section-head">
          <p className="landing-kicker">Built for your team</p>
          <h2>Clear for every role</h2>
        </div>
        <div className="landing-grid landing-grid-3">
          {roles.map(([title, text]) => (
            <article className="landing-role" key={title}>
              <h3>{title}</h3>
              <p>{text}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="landing-section" id="how-it-works">
        <div className="landing-section-head">
          <p className="landing-kicker">Getting started</p>
          <h2>Up and running in three steps</h2>
        </div>
        <div className="landing-grid landing-grid-3">
          {steps.map(([number, title, text]) => (
            <article className="landing-step" key={number}>
              <span>{number}</span>
              <h3>{title}</h3>
              <p>{text}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="landing-pricing" id="pricing">
        <div>
          <p className="landing-kicker">Pricing</p>
          <h2>Talk to our support team about rates</h2>
          <p>
            Every fleet is different, so we do not publish rates on this page.
            Contact our support team and we will discuss pricing based on your
            fleet size and the modules you need.
          </p>
        </div>
        <a className="landing-btn" href="#sign-in">Sign in to get started</a>
      </section>

      <section className="landing-section" id="faq">
        <div className="landing-section-head">
          <p className="landing-kicker">FAQ</p>
          <h2>Common questions</h2>
        </div>
        <div className="landing-faq">
          {faqs.map(([question, answer]) => (
            <details key={question}>
              <summary>{question}</summary>
              <p>{answer}</p>
            </details>
          ))}
        </div>
      </section>

      <footer className="landing-footer">
        <span><strong>Fleet Edge</strong> — transportation operations, organised.</span>
        <nav aria-label="Footer">
          <a href="#features">Features</a>
          <a href="#how-it-works">How it works</a>
          <a href="#pricing">Pricing</a>
          <a href="#faq">FAQ</a>
          <a href="#sign-in">Sign in</a>
        </nav>
      </footer>
    </main>
  );
}
