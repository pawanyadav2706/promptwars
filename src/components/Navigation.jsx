import { navItems } from '../data/appData'

export default function Navigation({ page, onNavigate }) {
  return (
    <>
      <p className="nav-label">WORKSPACE</p>
      <nav>
        {navItems.map((item) => (
          <button key={item.id} className={page === item.id ? 'nav-item active' : 'nav-item'} onClick={() => onNavigate(item.id)}>
            <span className="nav-icon">{item.icon}</span>
            {item.label}
          </button>
        ))}
      </nav>
    </>
  )
}
