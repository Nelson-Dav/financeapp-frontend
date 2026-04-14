import { NavLink, useNavigate } from 'react-router-dom';
import { LayoutDashboard, ArrowLeftRight, Target, CreditCard, LogOut, Tag, BarChart2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const navItems = [
  { to: '/',            label: 'Dashboard',   icon: LayoutDashboard },
  { to: '/transactions', label: 'Transactions', icon: ArrowLeftRight },
  { to: '/categories',   label: 'Catégories',   icon: Tag },
  { to: '/budgets',      label: 'Budgets',      icon: Target },
  { to: '/debts',        label: 'Dettes',       icon: CreditCard },
  { to: '/reports',      label: 'Rapports',      icon: BarChart2 },
];

export default function Layout({ children }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => { 
    logout(); 
    navigate('/login'); 
  };

  return (
    <div style={s.wrapper}>
      {/* Sidebar */}
      <aside style={s.sidebar}>
        <div style={s.header}>
          <div style={s.logo}>FinanceApp</div>
          <div style={s.company}>{user?.company_name || user?.username}</div>
        </div>

        <nav style={s.nav}>
          {navItems.map(({ to, label, icon: Icon }) => (
            <NavLink 
              key={to} 
              to={to} 
              end={to === '/'} 
              style={({ isActive }) => ({
                ...s.navItem,
                ...(isActive ? s.navActive : {}),
              })}
            >
              <Icon size={20} strokeWidth={2} />
              <span style={s.navLabel}>{label}</span>
            </NavLink>
          ))}
        </nav>

        <div style={s.footer}>
          <button onClick={handleLogout} style={s.logout}>
            <LogOut size={20} strokeWidth={2} />
            <span>Déconnexion</span>
          </button>
        </div>
      </aside>

      {/* Contenu principal */}
      <main style={s.main}>
        <div style={s.contentContainer}>
          {children}
        </div>
      </main>
    </div>
  );
}

const s = {
  wrapper: { 
    display: 'flex', 
    minHeight: '100vh', 
    width: '100vw', 
    background: '#f1f5f9', 
    fontFamily: '"Inter", system-ui, sans-serif' 
  },
  sidebar: { 
    width: '260px', 
    minWidth: '260px', 
    background: '#0f172a', // Bleu ardoise très foncé
    color: 'white', 
    display: 'flex', 
    flexDirection: 'column', 
    position: 'fixed', 
    height: '100vh', 
    top: 0, 
    left: 0, 
    zIndex: 100,
    boxShadow: '4px 0 10px rgba(0,0,0,0.05)'
  },
  header: {
    padding: '2rem 1.5rem',
  },
  logo: { 
    fontSize: '1.5rem', 
    fontWeight: '800', 
    color: '#3b82f6', 
    letterSpacing: '-0.025em',
    marginBottom: '0.25rem'
  },
  company: { 
    fontSize: '0.8rem', 
    color: '#94a3b8', 
    overflow: 'hidden', 
    textOverflow: 'ellipsis', 
    whiteSpace: 'nowrap',
    fontWeight: '500'
  },
  nav: { 
    flex: 1, 
    display: 'flex', 
    flexDirection: 'column', 
    gap: '0.5rem', 
    padding: '0 1rem' 
  },
  navItem: { 
    display: 'flex', 
    alignItems: 'center', 
    gap: '1rem', 
    padding: '0.85rem 1rem', 
    borderRadius: '10px', 
    color: '#94a3b8', 
    textDecoration: 'none', 
    fontSize: '0.95rem', 
    fontWeight: '500',
    transition: 'all 0.2s ease' 
  },
  navLabel: {
    marginTop: '2px'
  },
  navActive: { 
    background: '#1d4ed8', 
    color: 'white',
    boxShadow: '0 4px 12px rgba(29, 78, 216, 0.2)'
  },
  footer: {
    padding: '1.5rem',
    borderTop: '1px solid #1e293b'
  },
  logout: { 
    display: 'flex', 
    alignItems: 'center', 
    gap: '1rem', 
    width: '100%',
    padding: '0.75rem 1rem', 
    background: 'none', 
    border: 'none', 
    color: '#f87171', // Rouge doux pour la déconnexion
    cursor: 'pointer', 
    fontSize: '0.95rem',
    fontWeight: '500',
    borderRadius: '10px',
    transition: 'background 0.2s',
    textAlign: 'left'
  },
  main: { 
    marginLeft: '260px', 
    flex: 1, 
    minHeight: '100vh', 
    width: 'calc(100vw - 260px)',
  },
  contentContainer: {
    padding: '2.5rem',
    maxWidth: '1200px',
    margin: '0 auto'
  }
};