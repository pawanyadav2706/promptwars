import { useEffect, useState } from 'react'
import { getDashboardData } from '../services/dashboardApi'

export default function DashboardPage({ refreshKey, onAction }) {
  const [dashboard, setDashboard] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true

    const loadDashboard = async () => {
      try {
        const data = await getDashboardData()
        if (active) {
          setDashboard(data)
          setError('')
        }
      } catch (requestError) {
        if (active) setError(requestError.message || 'Start the API server to receive live dashboard updates.')
      }
    }

    loadDashboard()
    const interval = window.setInterval(loadDashboard, 5000)

    return () => {
      active = false
      window.clearInterval(interval)
    }
  }, [refreshKey])

  useEffect(() => {
    const exportDashboard = () => {
      if (!dashboard) {
        onAction('Load dashboard data before exporting')
        return
      }
      const report = { exportedAt: new Date().toISOString(), source: dashboard.source, dashboard }
      const blob = new Blob([JSON.stringify(report, null, 2)], { type: 'application/json' })
      const url = URL.createObjectURL(blob)
      const link = document.createElement('a')
      link.href = url
      link.download = `ai-safety-dashboard-${new Date().toISOString().slice(0, 10)}.json`
      link.click()
      URL.revokeObjectURL(url)
      onAction('Dashboard report downloaded')
    }

    window.addEventListener('dashboard:export', exportDashboard)
    return () => window.removeEventListener('dashboard:export', exportDashboard)
  }, [dashboard, onAction])

  if (!dashboard) {
    return <div className="panel dashboard-loading">{error || 'Connecting to live safety data...'}</div>
  }

  return (
    <>
      <div className="live-dashboard-bar"><span className="status-dot" />Live data connected · {dashboard.source || 'API'} <span>Updated {new Date(dashboard.updatedAt).toLocaleTimeString()}</span></div>
      <div className="metrics">
        {dashboard.metrics.map((metric) => (
          <div className="metric" key={metric.label}>
            <div className="metric-label">{metric.label}<span className={`metric-icon ${metric.color}`}>◌</span></div>
            <strong>{metric.value}</strong>
            <small className={metric.delta.startsWith('-') ? 'negative' : 'positive'}>{metric.delta} <span>vs last 30 days</span></small>
          </div>
        ))}
      </div>
      <div className="dashboard-grid">
        <section className="panel chart-panel">
          <div className="panel-head"><div><span className="panel-kicker">REQUEST VOLUME</span><h2>Traffic & intervention rate</h2></div><select><option>Last 30 days</option><option>Last 7 days</option></select></div>
          <div className="chart"><div className="chart-axis"><span>100%</span><span>50%</span><span>0</span></div>{dashboard.chartValues.length ? <div className="bars">{dashboard.chartValues.map((height, index) => <i key={index} style={{ height: `${height}%` }} className={index > dashboard.chartValues.length - 8 ? 'bar hot' : 'bar'} />)}</div> : <div className="chart-empty">No request data recorded in the last 30 days.</div>}</div>
          <div className="chart-legend"><span><i className="legend-blue" /> Requests</span><span><i className="legend-red" /> Interventions</span></div>
        </section>
        <section className="panel">
          <div className="panel-head"><div><span className="panel-kicker">RISK DISTRIBUTION</span><h2>Current exposure</h2></div><button className="kebab" onClick={() => onAction('Risk distribution menu opened')}>···</button></div>
          <div className="donut-wrap"><div className="donut" style={{ background: `conic-gradient(var(--green) 0 ${dashboard.risk.compliant}%, #d3a347 ${dashboard.risk.compliant}% ${dashboard.risk.compliant + dashboard.risk.medium}%, #bd6662 ${dashboard.risk.compliant + dashboard.risk.medium}% 100%)` }}><strong>{dashboard.risk.compliant}<small>%</small></strong><span>compliant</span></div><div className="risk-list"><span><i className="dot green" />Low <b>{dashboard.risk.low}%</b></span><span><i className="dot gold" />Medium <b>{dashboard.risk.medium}%</b></span><span><i className="dot red" />High <b>{dashboard.risk.high}%</b></span></div></div>
        </section>
        <section className="panel activity">
          <div className="panel-head"><div><span className="panel-kicker">RECENT ACTIVITY</span><h2>Intervention log</h2></div><button className="link-button" onClick={() => onAction('Opening full intervention log')}>View all →</button></div>
          {dashboard.activityItems.length ? dashboard.activityItems.map((item, index) => <div className="activity-row" key={`${item.title}-${index}`}><span className={`activity-icon ${item.status === 'BLOCKED' ? 'red' : 'blue'}`}>{item.status === 'BLOCKED' ? '!' : '✓'}</span><span><strong>{item.title}</strong><small>{item.route} · {item.time}</small></span><b className={item.status === 'BLOCKED' ? 'tag red-tag' : 'tag'}>{item.status}</b></div>) : <p className="dashboard-empty">No safety events recorded yet.</p>}
        </section>
      </div>
    </>
  )
}
