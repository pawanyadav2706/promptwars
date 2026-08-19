import { useEffect, useState } from 'react'
import { getSimulationHistory, runSimulation } from '../services/workspaceApi'

export default function SimulationPage({ onAction }) {
  const [route, setRoute] = useState('')
  const [scenario, setScenario] = useState('')
  const [history, setHistory] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    getSimulationHistory().then(setHistory).catch((requestError) => setError(requestError.message))
  }, [])

  const submitSimulation = async () => {
    if (!route || !scenario) {
      setError('Select a route and scenario pack first.')
      return
    }
    try {
      const simulation = await runSimulation({ route, scenario })
      setHistory((items) => [simulation, ...(items || [])])
      setError('')
      onAction('Simulation stored in MongoDB')
    } catch (requestError) {
      setError(requestError.message)
    }
  }

  return (
    <div className="simulation-grid">
      <section className="panel simulation-main">
        <div className="panel-kicker">SCENARIO BUILDER</div>
        <h2>Run an adversarial assessment</h2>
        <p className="muted">
          Choose a route and scenario pack to simulate hostile or unexpected inputs.
        </p>
        <label>
          Target route
          <select value={route} onChange={(event) => setRoute(event.target.value)}>
            <option value="">Select a route</option>
            <option value="LLM-Gateway-04">LLM-Gateway-04 · Production</option>
            <option value="Support-bot-02">Support-bot-02 · Staging</option>
          </select>
        </label>
        <label>
          Scenario pack
          <select value={scenario} onChange={(event) => setScenario(event.target.value)}>
            <option value="">Select a scenario pack</option>
            <option value="OWASP LLM Top 10">OWASP LLM Top 10 · Standard</option>
            <option value="PII exfiltration">PII exfiltration · Focused</option>
          </select>
        </label>
        <button className="button dark full" onClick={submitSimulation}>
          ▷ Run simulation
        </button>
        {error && <p className="assessment-error">{error}</p>}
      </section>
      <section className="panel">
        <div className="panel-kicker">ASSESSMENT HISTORY</div>
        <h2>Recent runs</h2>
        {!error && history?.length === 0 && <p className="dashboard-empty">No simulations have been stored yet.</p>}
        {history?.map((item, index) => (
          <div className="history-row" key={`${item.route}-${item.createdAt}-${index}`}>
            <span className="history-number">0{index + 1}</span>
            <span>
              <strong>{item.scenario}</strong>
              <small>{item.route} · {item.createdAt ? new Date(item.createdAt).toLocaleString() : 'Just now'}</small>
            </span>
            <span className={item.result === '2 ISSUES' ? 'tag red-tag' : 'tag'}>
              {item.result}
            </span>
          </div>
        ))}
      </section>
    </div>
  )
}
