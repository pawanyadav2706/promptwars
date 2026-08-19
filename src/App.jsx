import { useState } from 'react'
import './App.css'
import Layout from './components/Layout'
import PageHeader from './components/PageHeader'
import Toast from './components/Toast'
import LandingPage from './pages/LandingPage'
import LoginPage from './pages/LoginPage'
import DashboardPage from './pages/DashboardPage'
import AnalyzerPage from './pages/AnalyzerPage'
import LocationPage from './pages/LocationPage'
import SimulationPage from './pages/SimulationPage'
import PoliciesPage from './pages/PoliciesPage'

function App() {
  const [page, setPage] = useState('landing')
  const [strict, setStrict] = useState(true)
  const [toast, setToast] = useState('')
  const [user, setUser] = useState(null)
  const [dashboardRefreshKey, setDashboardRefreshKey] = useState(0)

  const notify = (message) => {
    setToast(message)
    window.setTimeout(() => setToast(''), 2200)
  }

  const handleLogout = () => {
    const confirmed = window.confirm('Are you sure you want to log out?')
    if (!confirmed) return

    setUser(null)
    setPage('landing')
    notify('You have been logged out')
  }

  if (page === 'landing') {
    return <LandingPage onLaunch={() => setPage('login')} onLogin={() => setPage('login')} />
  }

  if (page === 'login') {
    return <LoginPage onBack={() => setPage('landing')} onLogin={(authenticatedUser) => {
      setUser(authenticatedUser)
      setPage('dashboard')
    }} onNotify={notify} />
  }

  const content = {
    dashboard: <DashboardPage refreshKey={dashboardRefreshKey} onAction={notify} />,
    location: <LocationPage onAction={notify} />,
    analyzer: <AnalyzerPage strict={strict} setStrict={setStrict} onAction={notify} />,
    simulation: <SimulationPage onAction={notify} />,
    policies: <PoliciesPage onAction={notify} />,
  }

  return (
    <>
      <Layout page={page} user={user} onNavigate={setPage} onNotify={notify} onLogout={handleLogout}>
        <PageHeader
          page={page}
          onAction={notify}
          onRefresh={() => page === 'dashboard' ? setDashboardRefreshKey((key) => key + 1) : notify(page === 'policies' ? 'New policy draft created' : 'Console refreshed')}
          onExport={() => page === 'dashboard' ? window.dispatchEvent(new Event('dashboard:export')) : notify('Report export is available on the dashboard')}
        />
        {content[page]}
      </Layout>
      <Toast message={toast} />
    </>
  )
}

export default App
