import React from "react";
import { AuthView } from "../components/features/auth/AuthView.jsx";
import "../styles/landing.css";

const capabilities = [
  "Dispatch",
  "Live Tracking",
  "Fleet",
  "Maintenance",
  "Payroll",
  "Compliance",
  "Driver App",
  "Invoicing"
];

const platformAreas = [
  {
    title: "Dispatch & Loads",
    text: "Plan loads, assign drivers and equipment, and keep every trip moving from one clear dispatch view."
  },
  {
    title: "Tracking & Compliance",
    text: "Follow fleet activity and keep compliance records organised alongside the work they belong to."
  },
  {
    title: "Fleet & Maintenance",
    text: "Keep vehicles, service work, repairs, and vendors connected so nothing important is chased across spreadsheets."
  },
  {
    title: "Payroll & Invoicing",
    text: "Bring driver pay, expenses, and customer invoicing closer to the loads that created them."
  }
];

const audiences = [
  {
    title: "For dispatch",
    text: "See loads, drivers, and equipment together, then act on what needs attention first."
  },
  {
    title: "For drivers",
    text: "A focused driver experience for the day's work, documents, and updates from the road."
  },
  {
    title: "For operations & finance",
    text: "Maintenance, payroll, expenses, and invoicing in the same operational picture as dispatch."
  }
];

const steps = [
  {
    title: "Sign in securely",
    text: "Use Google, Apple, or your work email. New accounts are approved by a company admin before access."
  },
  {
    title: "Set up your operation",
    text: "Add your fleet, drivers, customers, and loads in the modules your team uses every day."
  },
  {
    title: "Run the day from one dashboard",
    text: "Dispatch, tracking, maintenance, and payroll stay connected as work moves."
  }
];

const faqs = [
  {
    question: "Who is Fleet Edge for?",
    answer:
      "Fleet Edge is built for logistics and transportation teams that manage drivers, loads, fleet maintenance, payroll, and related operations."
  },
  {
    question: "How do I get access?",
    answer:
      "Sign in with Google, Apple, or your work email. If you create a new account, a company admin must approve access before you can sign in."
  },
  {
    question: "What can I manage in Fleet Edge?",
    answer:
      "Dispatch and loads, tracking, fleet and maintenance, compliance, driver workflows, payroll, expenses, vendors, and invoicing."
  },
  {
    question: "How much does Fleet Edge cost?",
    answer:
      "Rates are not listed publicly. Please contact our support team and we will discuss pricing for your fleet and the modules you need."
  },
  {
    question: "I already use Fleet Edge. Where do I sign in?",
    answer: "Use the sign-in panel on this page. Your existing account and data are unchanged."
  }
];

function DashboardPreview() {
  return (
    <div className="landing-preview" aria-hidden="true">
      <div className="landing-preview-bar">
        <span />
        <span />
        <span />
        <strong>Fleet Edge Command Center</strong>
      </div>
      <div className="landing-preview-body">
        <div className="landing-preview-nav">
          <span className="is-active">Dashboard</span>
          <span>Dispatch</span>
          <span>Tracking</span>
          <span>Fleet</span>
          <span>Payroll</span>
        </div>
        <div className="landing-preview-main">
          <div className="landing-map">
            <svg viewBox="0 0 560 300" role="presentation">
              <defs>
                <linearGradient id="landing-route" x1="0" x2="1">
                  <stop offset="0%" stopColor="#2dd4bf" />
                  <stop offset="100%" stopColor="#f59e0b" />
                </linearGradient>
              </defs>
              <path className="landing-map-grid" d="M0 60H560M0 120H560M0 180H560M0 240H560M80 0V300M170 0V300M260 0V300M350 0V300M440 0V300" />
              <path className="landing-map-road" d="M-20 250C110 210 150 120 280 132C410 144 430 70 580 42" />
              <path className="landing-map-route" d="M42 248C150 222 196 146 292 150C388 154 424 92 516 70" />
              <circle cx="42" cy="248" r="9" />
              <circle cx="292" cy="150" r="9" />
              <circle cx="516" cy="70" r="9" />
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
      </div>
    </div>
  );
}

export function LandingPage({ onAuthenticated }) {
  return (
    <main className="landing-page">
      <header className="landing-nav">
        <a className="landing-brand" href="#top" aria-label="Fleet Edge home">
          <span className="landing-brand-mark">FE</span>
          <span>
            <strong>Fleet Edge</strong>
            <small>Transportation operations</small>
          </span>
        </a>
        <nav aria-label="Fleet Edge">
          <a href="#platform">Platform</a>
          <a href="#operations">Operations</a>
          <a href="#how-it-works">How it works</a>
          <a href="#pricing">Pricing</a>
          <a href="#faq">FAQ</a>
        </nav>
        <a className="landing-button landing-button-small" href="#sign-in">Sign in</a>
      </header>

      <section className="landing-hero" id="top">
        <div className="landing-hero-copy">
          <p className="landing-eyebrow">Fleet management platform</p>
          <h1>Every vehicle. Every route. <em>Under control.</em></h1>
          <p className="landing-lede">
            Fleet Edge brings dispatch, tracking, maintenance, payroll, and compliance
            into one calm, clear dashboard — so your whole operation works from the same picture.
          </p>
          <div className="landing-actions">
            <a className="landing-button" href="#sign-in">Sign in to Fleet Edge</a>
            <a className="landing-button landing-button-ghost" href="#platform">Explore the platform</a>
          </div>
          <p className="landing-hero-note">For dispatch, drivers, operations, and finance teams.</p>
        </div>
        <DashboardPreview />
      </section>

      <section className="landing-strip" aria-label="Fleet Edge capabilities">
        {capabilities.map((capability) => (
          <span key={capability}>{capability}</span>
        ))}
      </section>

      <section className="landing-section" id="platform">
        <p className="landing-eyebrow">The platform</p>
        <h2>One system for the whole operation</h2>
        <p className="landing-section-lede">
          Not five disconnected tools. Each module shares the same fleet, driver, and load records.
        </p>
        <div className="landing-grid landing-grid-four">
          {platformAreas.map((area) => (
            <article className="landing-card" key={area.title}>
              <h3>{area.title}</h3>
              <p>{area.text}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="landing-section landing-section-alt" id="operations">
        <p className="landing-eyebrow">Built for the team</p>
        <h2>Less chasing. More knowing.</h2>
        <div className="landing-grid landing-grid-three">
          {audiences.map((audience) => (
            <article className="landing-card" key={audience.title}>
              <h3>{audience.title}</h3>
              <p>{audience.text}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="landing-section" id="how-it-works">
        <p className="landing-eyebrow">Getting started</p>
        <h2>From sign-in to dispatch in three steps</h2>
        <div className="landing-grid landing-grid-three">
          {steps.map((step, index) => (
            <article className="landing-step" key={step.title}>
              <span>{String(index + 1).padStart(2, "0")}</span>
              <h3>{step.title}</h3>
              <p>{step.text}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="landing-signin" id="sign-in">
        <div className="landing-signin-copy">
          <p className="landing-eyebrow">Secure access</p>
          <h2>Welcome back to Fleet Edge</h2>
          <p>
            Sign in with Google, Apple, or your work email to open your operations dashboard.
            New here? Create an account and a company admin will approve your access.
          </p>
        </div>
        <div className="landing-auth">
          <AuthView onAuthenticated={onAuthenticated} />
        </div>
      </section>

      <section className="landing-section landing-pricing" id="pricing">
        <p className="landing-eyebrow">Pricing</p>
        <h2>Pricing by conversation, not a price list</h2>
        <p className="landing-section-lede">
          Every fleet is different, so we do not publish rates here. Contact our support team
          and we will discuss pricing based on your fleet size and the modules you need.
        </p>
      </section>

      <section className="landing-section" id="faq">
        <p className="landing-eyebrow">Questions</p>
        <h2>Before you ask</h2>
        <div className="landing-faq">
          {faqs.map((faq) => (
            <details key={faq.question}>
              <summary>{faq.question}</summary>
              <p>{faq.answer}</p>
            </details>
          ))}
        </div>
      </section>

      <footer className="landing-footer">
        <div className="landing-brand">
          <span className="landing-brand-mark">FE</span>
          <span>
            <strong>Fleet Edge</strong>
            <small>Transportation operations, under control.</small>
          </span>
        </div>
        <nav aria-label="Footer">
          <a href="#platform">Platform</a>
          <a href="#how-it-works">How it works</a>
          <a href="#pricing">Pricing</a>
          <a href="#faq">FAQ</a>
          <a href="#sign-in">Sign in</a>
        </nav>
      </footer>
    </main>
  );
}
