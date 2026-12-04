import { Calendar, LogOut, Menu } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function DashboardLayout({
  title,
  navSections,
  activeTab,
  onSelectTab,
  topAction,
  children,
}) {
  const { user, logout } = useAuth();

  const today = new Date().toLocaleDateString('km-KH', {
    weekday: 'short',
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });

  return (
    <div className="dash-shell">
      <aside className="sidebar">
        <div className="sidebar-brand">
          <img src="/camp-logo.webp" alt="Romdoul Hotel" className="sidebar-logo" />
          <div>
            <div style={{ fontWeight: 700, fontSize: 15, color: '#fff' }}>CAMP. Hotel</div>
            <div style={{ fontSize: 11, color: '#c99e52' }}>Staff Front Desk</div>
          </div>
        </div>

        <nav className="sidebar-nav">
          {navSections.map((section) => (
            <div key={section.label}>
              <div className="sidebar-section">{section.label}</div>
              {section.items.map((item) => {
                const Icon = item.icon;
                return (
                  <button
                    key={item.id}
                    className={`sidebar-link ${activeTab === item.id ? 'active' : ''}`}
                    onClick={() => onSelectTab(item.id)}
                  >
                    <Icon size={17} />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </div>
          ))}
        </nav>

        <div className="sidebar-footer">
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, minWidth: 0 }}>
            <img
              src={user?.avatarUrl || '/camp-logo.webp'}
              alt={user?.username}
              style={{
                width: 36,
                height: 36,
                borderRadius: '50%',
                objectFit: 'cover',
                border: '1.5px solid #c99e52',
              }}
            />
            <div style={{ minWidth: 0 }}>
              <div style={{ fontSize: 13, fontWeight: 600, color: '#fff', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                {user?.username}
              </div>
              <div style={{ fontSize: 11, color: '#b7a9a2' }}>{user?.role}</div>
            </div>
          </div>
          <button
            onClick={logout}
            title="ចាកចេញ (Logout)"
            style={{ background: 'rgba(255,255,255,0.08)', border: 'none', color: '#fff', padding: 8, borderRadius: 8, cursor: 'pointer' }}
          >
            <LogOut size={16} />
          </button>
        </div>
      </aside>

      <div className="dash-main">
        <header className="topbar">
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <Menu size={20} color="#78665f" />
            <h1 style={{ fontSize: 18, fontWeight: 700 }}>{title}</h1>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, background: '#f6f2ef', padding: '7px 12px', borderRadius: 10, fontSize: 13, color: '#5c4d47' }}>
              <Calendar size={15} />
              <span>{today}</span>
            </div>
            {topAction}
          </div>
        </header>
        <main className="dash-content">{children}</main>
      </div>
    </div>
  );
}
