export default function LandingPage({ onLaunch, onLogin }) {
  return (
    <div className="landing">
      <div className="landing-grid" />
      <header className="landing-nav">
        <button className="landing-brand" onClick={onLaunch}><span className="brand-mark">A</span><span>AI SAFETY ROUTE<small>CONTROL PLANE</small></span></button>
        <nav className="landing-links" aria-label="Primary navigation"><a href="#capabilities">Capabilities</a><a href="#signals">Signals</a><button className="text-button" onClick={onLogin}>Sign in <span>→</span></button></nav>
      </header>
      <section className="hero">
        <div className="hero-copy">
          <div className="eyebrow"><span className="status-dot" />AI GOVERNANCE, MADE VISIBLE</div>
          <h1>Make every AI route<br /><em>accountable.</em></h1>
          <p>One calm command center for model traffic, live location signals, policy enforcement, and human review.</p>
          <div className="hero-actions"><button className="launch-button" onClick={onLaunch}>Open safety console <span>↗</span></button><button className="hero-secondary" onClick={onLogin}>View workspace <span>→</span></button></div>
          <div className="hero-foot"><span>BUILT FOR HIGH-TRUST AI TEAMS</span><span className="mono">ENCRYPTED / AUDIT-READY / LIVE</span></div>
        </div>
        <div className="hero-index"><span>01</span><i /><span>03</span></div>
      </section>
      <div className="landing-panel"><div className="preview-head"><span className="panel-kicker">LIVE ROUTE MONITOR</span><span className="preview-live"><i />LIVE</span></div><strong>LLM-Gateway-04</strong><span className="panel-line"><i style={{ width: '78%' }} /></span><div className="preview-score"><small>RISK SCORE</small><b>0.18</b><span className="good">LOW</span></div><div className="landing-signal"><span><i className="dot green" />PII scrubber</span><b>ACTIVE</b></div><div className="landing-signal"><span><i className="dot green" />Prompt guard</span><b>ACTIVE</b></div><div className="preview-footer"><span>LAST EVALUATED</span><b>2m ago</b></div></div>
      <section className="landing-proof" id="signals"><span className="proof-label">ONE CONTROL PLANE FOR</span><div className="proof-items"><span><b>01</b> MODEL ROUTES</span><span><b>02</b> SAFETY SIGNALS</span><span><b>03</b> HUMAN ESCALATION</span></div></section>
      <section className="landing-capabilities" id="capabilities"><span>01 / <b>OBSERVE</b><small>Every request, route, and signal.</small></span><span>02 / <b>ASSESS</b><small>Explainable AI judgment in context.</small></span><span>03 / <b>ACT</b><small>Block, monitor, or escalate.</small></span></section>
    </div>
  )
}
