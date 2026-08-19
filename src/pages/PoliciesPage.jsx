import { useEffect, useState } from 'react'
import { getPolicies } from '../services/workspaceApi'

export default function PoliciesPage({ onAction }) {
  const [policies, setPolicies] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    getPolicies().then(setPolicies).catch((requestError) => setError(requestError.message))
  }, [])

  const enforcedCount = policies?.filter((policy) => policy.status === 'ENFORCED' || policy.status === 'enforced').length || 0
  const compliance = policies?.length ? Math.round((enforcedCount / policies.length) * 100) : 0

  return (
    <div className="policy-grid">
      <section className="panel policy-list">
        <div className="panel-head"><div><span className="panel-kicker">ACTIVE RULESETS</span><h2>Policy controls</h2></div><button className="button light" onClick={() => onAction('Policy version history opened')}>↻ History</button></div>
        {error && <p className="assessment-error">{error}</p>}
        {!error && policies?.length === 0 && <p className="dashboard-empty">No policies have been stored yet.</p>}
        {policies?.map((policy) => (
          <div className="policy-row" key={policy.name}>
            <div className="policy-symbol">◫</div>
            <span><strong>{policy.name}</strong><small>{policy.description}</small></span>
            <span className={`tag ${policy.tone === 'gold' ? 'gold-tag' : ''}`}>{policy.status}</span>
            <button className="kebab" onClick={() => onAction(`${policy.name} options opened`)}>···</button>
          </div>
        ))}
      </section>
      <section className="panel compliance">
        <div className="panel-kicker">COMPLIANCE HEALTH</div>
        <div className="compliance-score">{compliance}<span>%</span></div>
        <p>Policy coverage from stored rulesets</p>
        <div className="progress"><i style={{ width: `${compliance}%` }} /></div>
        <button className="button dark full" onClick={() => onAction('Compliance report exported')}>⇩ Export compliance report</button>
      </section>
    </div>
  )
}
