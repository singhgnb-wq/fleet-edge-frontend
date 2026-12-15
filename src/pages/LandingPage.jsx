import React, { useEffect, useRef, useState } from "react";
import { AuthView } from "../components/features/auth/AuthView.jsx";
import { FleetBrand } from "../components/FleetBrand.jsx";
import { Icon } from "../components/Icon.jsx";
import highway from "../assets/images/fleet-highway.webp";
import poster from "../assets/images/heroHighway.webp";
import yard from "../assets/images/distributionYard.webp";
import driver from "../assets/images/driverCab.webp";
import truck from "../assets/images/fleet-road.webp";
import "../styles/landing.css";

const links = [
  ["platform", "Platform"], ["why", "Why Fleet Edge"], ["how-it-works", "How it works"],
  ["pricing", "Pricing"], ["faq", "FAQ"]
];

const modules = [
  {
    id: "tracking", label: "Live tracking", title: "Connect your tracking systems",
    copy: "Bring GPS and electronic logging device (ELD) data into Fleet Edge. Dispatchers can check a truck’s location and the driver’s available hours before assigning the next load.",
    items: ["Vehicle locations and routes", "Driver hours and inspection alerts", "Trip history by vehicle"]
  },
  {
    id: "dispatch", label: "Dispatch & loads", title: "Follow each load from pickup to delivery",
    copy: "Assign a driver, truck and trailer to each load. Keep appointment times and shipping documents with the trip so the next dispatcher can pick up where you left off.",
    items: ["Pickup and delivery appointments", "Driver and equipment assignments", "Load status and proof of delivery"],
    image: yard, alt: "Trucks parked at loading bays in a distribution yard"
  },
  {
    id: "maintenance", label: "Maintenance", title: "Plan service around your loads",
    copy: "See open defects, upcoming service and repairs for each truck and trailer. Check the equipment record before sending a unit back on the road.",
    items: ["Inspection reports", "Work orders and service dates", "Repair costs by vehicle"],
    image: truck, alt: "A tractor-trailer on a mountain highway"
  },
  {
    id: "payroll", label: "Payroll & invoicing", title: "Turn completed trips into payroll and invoices",
    copy: "Review mileage and expenses against each load. Use those records to prepare driver pay and customer invoices.",
    items: ["Driver mileage and pay", "Expense reimbursements", "Invoice drafts by load"],
    image: driver, alt: "A driver at the wheel of a truck"
  }
];

const steps = [
  ["Create an account", "Sign up with your work email, Google or Apple. Your company admin approves access."],
  ["Set up your fleet", "Add trucks, trailers, drivers and customers. Choose which tools each team member can use."],
  ["Dispatch a load", "Assign equipment, follow the trip and review the paperwork when the load arrives."]
];

const faqs = [
  ["Who is Fleet Edge for?", "Fleet Edge helps dispatchers, drivers, fleet managers and finance teams coordinate freight from booking through invoicing."],
  ["Can I use my existing GPS or ELD system?", "Fleet Edge supports connections to tracking providers. Check with your company admin to see which providers are configured for your fleet."],
  ["How does pricing work?", "Pricing depends on your fleet size and the modules you need. Contact the Fleet Edge support team for a quote."],
  ["How do I get access?", "Choose Get started to create an account. A company admin must approve new access. If you already use Fleet Edge, sign in with your existing account."]
];

function Header({ account }) {
  const [open, setOpen] = useState(false);
  const toggle = useRef(null);
  function close() { setOpen(false); }

  return (
    <header className="site-header" onKeyDown={(event) => {
      if (event.key === "Escape" && open) { close(); toggle.current.focus(); }
    }} onBlur={(event) => { if (!event.currentTarget.contains(event.relatedTarget)) close(); }}>
      <div className="site-width header-row">
        <a href="#top" aria-label="Fleet Edge home" onClick={close}><FleetBrand /></a>
        {account ? <a className="home-link" href="#top"><Icon name="back" size={17} />Back to home</a> : (
          <>
            <a className="site-button header-signin" href="#sign-in" onClick={close}>Sign in <Icon name="arrow" size={17} /></a>
            <button className="site-menu" aria-label={open ? "Close menu" : "Open menu"}
              aria-expanded={open} aria-controls="site-navigation" onClick={() => setOpen(!open)} ref={toggle}>
              <Icon name={open ? "close" : "menu"} size={24} />
            </button>
            <nav id="site-navigation" className={open ? "is-open" : ""} aria-label="Main">
              {links.map(([id, label]) => <a key={id} href={"#" + id} onClick={close}>{label}</a>)}
            </nav>
          </>
        )}
      </div>
    </header>
  );
}

function HighwayVideo() {
  const [failed, setFailed] = useState(false);
  if (failed) return (
    <>
      <img src={poster} alt="Trucks travelling along a highway at sunrise" />
      <span className="video-notice" role="status">Video unavailable</span>
    </>
  );
  return (
    <video muted playsInline loop controls preload="none" poster={poster} aria-label="Trucks travelling on a highway"
      src="https://assets.mixkit.co/videos/39943/39943-720.mp4" onError={() => setFailed(true)} />
  );
}

function Platform() {
  const [index, setIndex] = useState(0);
  const selected = modules[index];

  function moveTab(event) {
    const last = modules.length - 1;
    const keys = { ArrowLeft: index ? index - 1 : last, ArrowRight: index === last ? 0 : index + 1, Home: 0, End: last };
    if (!Object.hasOwn(keys, event.key)) return;
    event.preventDefault();
    const next = keys[event.key];
    setIndex(next);
    event.currentTarget.children[next].focus();
  }

  return (
    <section id="platform" aria-label="Platform">
      <div className="platform-bar">
        <div className="site-width platform-tabs" role="tablist" aria-label="Platform modules" onKeyDown={moveTab}>
          {modules.map(({ id, label }, position) => (
            <button key={id} id={"tab-" + id} role="tab" aria-selected={index === position}
              aria-controls="module-panel" tabIndex={index === position ? 0 : -1} onClick={() => setIndex(position)}>
              <Icon name={id} size={25} />{label}
            </button>
          ))}
        </div>
      </div>
      <div className="site-width site-section feature-split" role="tabpanel" tabIndex={0}
        id="module-panel" aria-labelledby={"tab-" + selected.id}>
        <div>
          <p className="site-kicker">{selected.label}</p>
          <h2>{selected.title}</h2>
          <p>{selected.copy}</p>
          <ul className="feature-list">
            {selected.items.map((item) => <li key={item}><Icon name="check" size={18} />{item}</li>)}
          </ul>
        </div>
        <div className="feature-media">
          {selected.image ? <img src={selected.image} alt={selected.alt} loading="lazy" /> : <HighwayVideo />}
        </div>
      </div>
    </section>
  );
}

export function LandingPage({ onAuthenticated }) {
  const [hash, setHash] = useState(() => window.location.hash);
  const account = hash === "#sign-in" || hash === "#sign-up";

  useEffect(() => {
    const onHashChange = () => setHash(window.location.hash);
    window.addEventListener("hashchange", onHashChange);
    return () => window.removeEventListener("hashchange", onHashChange);
  }, []);

  useEffect(() => {
    if (account || !hash || hash === "#top") window.scrollTo(0, 0);
    else document.getElementById(hash.slice(1))?.scrollIntoView();
  }, [hash, account]);

  return (
    <div className="landing-page" id="top">
      <Header account={account} />
      {account ? (
        <main className="account-layout">
          <div className="account-art" />
          <AuthView onAuthenticated={onAuthenticated} isSignUp={hash === "#sign-up"} />
        </main>
      ) : (
        <>
          <main>
            <section className="site-hero">
              <img className="hero-road" src={highway} alt="" fetchPriority="high" />
              <div className="site-width">
                <div className="hero-content">
                  <p className="site-kicker">Fleet management software</p>
                  <h1>From dispatch<br /><em>to delivery.</em></h1>
                  <p className="hero-intro">Plan loads, track trucks and manage maintenance, payroll and invoicing from one dashboard.</p>
                  <div className="hero-links">
                    <a className="site-button" href="#sign-up">Get started <Icon name="arrow" size={19} /></a>
                    <a className="site-button secondary" href="#platform">Explore platform <Icon name="down" size={18} /></a>
                  </div>
                </div>
              </div>
            </section>
            <Platform />
            <section id="why" className="contrast-section">
              <div className="site-width site-section feature-split">
                <div className="feature-media"><img src={driver} alt="Driver in the cab of a semi-truck" loading="lazy" /></div>
                <div>
                  <p className="site-kicker">Why Fleet Edge</p>
                  <h2>One trip record for the whole team</h2>
                  <p>When a customer calls about a delivery, dispatch can check the load, the assigned driver and the latest update together.</p>
                  <p>Drivers can submit expenses and report issues from the road. Maintenance and finance teams can review them against the same trip.</p>
                </div>
              </div>
            </section>
            <section className="site-width site-section" id="how-it-works">
              <p className="site-kicker">How it works</p>
              <h2>Start with your first load</h2>
              <ol className="setup-steps">
                {steps.map(([title, copy], i) => <li key={title}><span>0{i + 1}</span><h3>{title}</h3><p>{copy}</p></li>)}
              </ol>
            </section>
            <section id="pricing" className="pricing-section">
              <div className="site-width">
                <div>
                  <p className="site-kicker">Pricing</p>
                  <h2>Pricing for your fleet</h2>
                  <p>Contact our support team for a quote based on the number of vehicles you manage and the modules your team needs.</p>
                </div>
                <a className="site-button" href="#sign-in">Sign in to Fleet Edge <Icon name="arrow" /></a>
              </div>
            </section>
            <section className="site-width site-section site-faq" id="faq">
              <div><p className="site-kicker">FAQ</p><h2>Frequently asked questions</h2></div>
              <div>
                {faqs.map(([question, answer]) => (
                  <details key={question}>
                    <summary>{question}<Icon name="plus" /></summary>
                    <p>{answer}</p>
                  </details>
                ))}
              </div>
            </section>
          </main>
          <footer className="site-footer">
            <div className="site-width">
              <a href="#top" aria-label="Back to top"><FleetBrand /></a>
              <nav aria-label="Footer">
                {links.map(([id, label]) => <a key={id} href={"#" + id}>{label}</a>)}
                <a href="#sign-in">Sign in</a>
              </nav>
            </div>
          </footer>
        </>
      )}
    </div>
  );
}
