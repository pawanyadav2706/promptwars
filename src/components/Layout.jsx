import Navigation from './Navigation'
import Footer from './Footer'

export default function Layout({ page, user, onNavigate, onNotify, onLogout, children }) {
  return (
    <div className="app-shell">
      <aside className="sidebar">
        <button className="brand" onClick={() => onNavigate('landing')}>
          <span className="brand-mark">A</span>
          <span><strong>AI Safety Route</strong><small>RISK ASSESSOR v2.4</small></span>
        </button>
        <Navigation page={page} onNavigate={onNavigate} />
        <div className="sidebar-status"><span className="status-dot" />All systems operational<div className="mono">LAST SYNC 04:32:18 UTC</div></div>
        <div className="profile"><div className="avatar">{user?.initials || 'CU'}</div><span><strong>{user?.name || 'Console User'}</strong><small>{user?.email || 'Authenticated operator'}</small></span><button className="logout-button" onClick={onLogout} title="Log out">↪</button></div>
      </aside>
      <main className="workspace">
        <header className="topbar">
          <div className="mobile-brand">AI SAFETY ROUTE</div>
          <div className="search"><span>⌕</span><input placeholder="Search logs, policies..." /></div>
          <div className="top-actions"><button onClick={() => onNotify('No new alerts')}>♢</button><button onClick={() => onNotify('Settings are up to date')}>⚙</button><button onClick={() => onNotify('Help center opened')}>?</button><button className="top-user" onClick={onLogout} title="Log out"><div className="avatar small">{user?.initials || 'CU'}</div></button></div>
        </header>
        <div className="content">{children}<Footer /></div>
      </main>
    </div>
  )
}
