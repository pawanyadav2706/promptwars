const titles = {
  dashboard: ['Executive Overview', 'Real-time analysis of safety protocols and risk vectors.'],
  location: ['Live Location Watch', 'Context-aware tracking, route deviation detection, and prioritized safety check-ins.'],
  analyzer: ['Route Risk Analyzer', 'Trace request paths and inspect every safety intervention.'],
  simulation: ['Assessment & Simulation', 'Stress-test your routes against adversarial prompts.'],
  policies: ['Policy Management', 'Configure active safety protocols and compliance controls.'],
}

export default function PageHeader({ page, onAction, onRefresh, onExport }) {
  const [title, description] = titles[page] || titles.dashboard

  return (
    <div className="page-heading">
      <div>
        <div className="eyebrow">SAFETY PROTOCOL ENGINE / 04</div>
        <h1>{title}</h1>
        <p>{description}</p>
      </div>
      <div className="heading-actions">
        <button className="button light" onClick={onExport}>⇩ <span>Export report</span></button>
        <button className="button dark" onClick={onRefresh}>＋ <span>{page === 'policies' ? 'New policy' : 'Force refresh'}</span></button>
      </div>
    </div>
  )
}
