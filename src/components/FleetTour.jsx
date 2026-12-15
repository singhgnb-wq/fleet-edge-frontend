import React, { useRef, useState } from "react";
import poster from "../assets/images/fleet-demo-poster.webp";
import "../styles/fleet-tour.css";

export function FleetTour() {
  const modal = useRef(null);
  const video = useRef(null);
  const transcript = useRef(null);
  const [failed, setFailed] = useState(false);

  function showTour() {
    modal.current.showModal();
    const player = video.current;
    if (failed) {
      setFailed(false);
      player.load();
    }
    // Keep the native controls available if the browser requires a second tap.
    player.play().catch(() => {
      if (player.error) setFailed(true);
    });
  }

  function resetTour() {
    video.current.pause();
    if (video.current.readyState) video.current.currentTime = 0;
    transcript.current.open = false;
  }

  return (
    <>
      <button className="site-button secondary fleet-watch" type="button"
        aria-haspopup="dialog" aria-controls="fleet-tour" onClick={showTour}>
        <svg width="18" height="18" viewBox="0 0 18 18" fill="currentColor" aria-hidden="true">
          <path d="M4 2.9a1.1 1.1 0 0 1 1.66-.94l10.05 6.1a1.1 1.1 0 0 1 0 1.88l-10.05 6.1A1.1 1.1 0 0 1 4 15.1Z" />
        </svg>
        Watch demo <span className="fleet-duration">0:36</span>
      </button>
      <dialog id="fleet-tour" ref={modal} aria-labelledby="fleet-tour-title" onClose={resetTour}
        onClick={e => { if (e.target === e.currentTarget) modal.current.close(); }}>
        <div className="fleet-tour-content">
          <header>
            <strong id="fleet-tour-title">Fleet Edge <span>Overview</span></strong>
            <button type="button" aria-label="Close video" onClick={() => modal.current.close()}>
              <svg viewBox="0 0 24 24" width="22" height="22" stroke="currentColor" strokeWidth="2"
                strokeLinecap="round" aria-hidden="true"><path d="m6 6 12 12M18 6 6 18" /></svg>
            </button>
          </header>
          <video ref={video} src="/media/fleet-edge-demo.mp4" poster={poster} preload="none"
            controls playsInline muted aria-label="Fleet Edge overview, 36 seconds"
            onError={() => setFailed(true)} onPlaying={() => setFailed(false)} />
          {failed && <p role="alert">This browser couldn’t play the video. Read the transcript below.</p>}
          <details ref={transcript}>
            <summary>Video transcript</summary>
            <p>Fleet Edge. From dispatch to delivery.</p>
            <ul>
              <li><b>Dispatch and loads.</b> Assign a driver, truck and trailer.</li>
              <li><b>Live tracking.</b> Check locations and driver hours.</li>
              <li><b>Driver app.</b> Report a problem from the road.</li>
              <li><b>Maintenance.</b> Plan repairs between loads.</li>
              <li><b>Payroll and invoicing.</b> Prepare driver pay and draft invoices.</li>
            </ul>
            <p>Fleet Edge. Manage every load in one place.</p>
          </details>
        </div>
      </dialog>
    </>
  );
}
