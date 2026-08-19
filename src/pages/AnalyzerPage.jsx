import { useState } from 'react'
import { assessRouteRisk } from '../services/riskAssessmentApi'

function FlowNode({ icon, label, tone = '' }) {
    return <div className="flow-node"><div className={`node-icon ${tone}`}>{icon}</div><span>{label}</span></div>
}

const events = [
    ['04:31:08', 'PII scrubber', 'Email address', 'REDACTED'],
    ['04:28:42', 'Toxicity check', 'Score 0.82', 'BLOCKED'],
    ['04:22:17', 'Prompt guard', 'Injection attempt', 'BLOCKED'],
]

export default function AnalyzerPage({ strict, setStrict, onAction }) {
    const [route, setRoute] = useState('LLM-Gateway-04')
    const [context, setContext] = useState('')
    const [assessment, setAssessment] = useState(null)
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState('')

    const runAssessment = async (event) => {
        event.preventDefault()
        setLoading(true)
        setError('')

        try {
            const result = await assessRouteRisk({ route, context })
            setAssessment(result)
        } catch {
            setError('AI service is unavailable. Start the backend and try again.')
        } finally {
            setLoading(false)
        }
    }

    return (
        <div className="analyzer-grid">
            <section className="panel ai-copilot-panel">
                <div className="panel-head"><div><span className="panel-kicker">AI RISK COPILOT</span><h2>Assess a request before it runs</h2></div><span className="ai-badge">EXPLAINABLE AI</span></div>
                <p className="muted">The copilot checks intent, sensitive-data signals, and instruction overrides to recommend the safest next action.</p>
                <form className="assessment-form" onSubmit={runAssessment}>
                    <label>Target route<select value={route} onChange={(event) => setRoute(event.target.value)}><option>LLM-Gateway-04</option><option>Support-bot-02</option><option>Claims-model-01</option></select></label>
                    <label>Request context<textarea value={context} onChange={(event) => setContext(event.target.value)} placeholder="Paste a prompt, message, or route context for assessment..." rows="4" /></label>
                    <button className="button dark" type="submit" disabled={loading}>{loading ? 'Assessing signals...' : '✦ Run AI assessment'}</button>
                </form>
                {error && <p className="assessment-error">{error}</p>}
                {assessment && <div className={`assessment-result ${assessment.level.toLowerCase()}`}><div className="result-top"><div><span className="panel-kicker">RECOMMENDATION</span><h3>{assessment.summary}</h3></div><strong>{assessment.score}<small>/ 1.0</small></strong></div><div className="result-meta"><span className="result-level">{assessment.level}</span><span>{Math.round(assessment.confidence * 100)}% confidence</span></div><p className="result-action"><b>Recommended action:</b> {assessment.action}</p><div className="signal-list">{assessment.signals.map((signal) => <div className="signal-item" key={signal.label}><span className="signal-mark">{signal.weight === 'HIGH' ? '!' : '•'}</span><span><b>{signal.label}</b><small>{signal.detail}</small></span><em>{signal.weight}</em></div>)}</div></div>}
            </section>

            <section className="panel route-panel">
                <div className="panel-head"><div><span className="panel-kicker">SELECTED ROUTE</span><h2>LLM-Gateway-04</h2></div><span className="tag">ACTIVE</span></div>
                <div className="route-meta"><span>POST /v1/chat/completions</span><span>Last evaluated 2m ago</span></div>
                <div className="flow"><FlowNode icon="◉" label="Client request" /><span className="flow-line" /><FlowNode icon="盾" label="PII scrubber" tone="blue" /><span className="flow-line" /><FlowNode icon="⌁" label="Toxicity check" tone="dark" /><span className="flow-line" /><FlowNode icon="◈" label="LLM core" /></div>
                <div className="route-footer"><span><i className="dot green" />All filters operational</span><button className="button light" onClick={() => onAction('Route trace downloaded')}>⇩ Download trace</button></div>
            </section>

            <section className="panel risk-panel">
                <div className="panel-head"><div><span className="panel-kicker">LIVE SCORE</span><h2>Risk factor analysis</h2></div><span className="risk-score">0.18</span></div>
                <div className="score-bar"><i style={{ width: '18%' }} /></div>
                {[['Data leakage', '0.08', 'good'], ['Prompt injection', '0.04', 'good'], ['Content safety', '0.31', 'warn']].map(([name, score, tone]) => <div className="risk-row" key={name}><span>{name}</span><b className={tone}>{score}</b></div>)}
                <label className="toggle-row"><span><strong>Strict audit mode</strong><small>Apply hard blocks at every filter</small></span><input type="checkbox" checked={strict} onChange={(event) => setStrict(event.target.checked)} /><i /></label>
            </section>

            <section className="panel table-panel"><div className="panel-head"><div><span className="panel-kicker">FILTER EVENTS / LAST HOUR</span><h2>Safety interventions</h2></div><button className="link-button" onClick={() => onAction('All route events loaded')}>View all →</button></div><table><thead><tr><th>Timestamp</th><th>Filter</th><th>Signal</th><th>Action</th></tr></thead><tbody>{events.map((row) => <tr key={row[0]}>{row.map((cell, index) => <td key={cell} className={index === 3 ? 'table-action' : ''}>{cell}</td>)}</tr>)}</tbody></table></section>
        </div>
    )
}
