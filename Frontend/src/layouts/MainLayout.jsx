import React, { useState } from 'react';
import { NavLink, Outlet } from 'react-router-dom';
import { 
  LayoutDashboard, 
  Car, 
  Zap, 
  ShoppingBag, 
  Award, 
  Menu,
  X,
  Leaf,
  LogOut,
  User,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useCarbonData } from '../hooks/useCarbonData';
import './MainLayout.css';

const MainLayout = () => {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const { user, logout } = useAuth();
  const { summary } = useCarbonData();

  const toggleMenu = () => setIsMobileMenuOpen(!isMobileMenuOpen);
  const closeMenu = () => setIsMobileMenuOpen(false);

  const navItems = [
    { name: 'Dashboard', path: '/', icon: LayoutDashboard },
    { name: 'Travel', path: '/travel', icon: Car },
    { name: 'Energy', path: '/energy', icon: Zap },
    { name: 'Consumption', path: '/consumption', icon: ShoppingBag },
    { name: 'Goals & Badges', path: '/goals', icon: Award },
    { name: 'AI Advisor', path: '/ai', icon: Leaf },
  ];

  return (
    <div className="app-container">
      {/* Mobile Top Header */}
      <div className="mobile-header">
        <div className="logo">
          <Leaf className="logo-icon" size={24} />
          <span>EcoTrack</span>
        </div>
        <button className="mobile-menu-btn" onClick={toggleMenu} aria-label="Toggle menu">
          {isMobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
        </button>
      </div>

      {/* Sidebar Navigation */}
      <aside className={`sidebar glass-panel ${isMobileMenuOpen ? 'open' : ''}`}>
        <div className="sidebar-logo">
          <Leaf className="logo-icon" size={32} />
          <h2>EcoTrack</h2>
        </div>

        <nav className="sidebar-nav">
          {navItems.map((item) => (
            <NavLink
              key={item.name}
              to={item.path}
              className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
              onClick={closeMenu}
            >
              <item.icon size={20} className="nav-icon" />
              <span>{item.name}</span>
            </NavLink>
          ))}
        </nav>

        <div className="sidebar-footer">
          <div className="user-score" style={{ marginBottom: '1rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.75rem' }}>
              <User size={16} />
              <strong>{user?.username ?? 'Guest'}</strong>
            </div>
            <div className="score-label">Total Emissions</div>
            <div className="score-value text-primary">{Math.round(summary?.totals?.total ?? 0)} kg</div>
            <div className="score-subtitle">
              {summary?.totals?.total <= 0 ? 'Start logging activities' : 'Keep going!' }
            </div>
          </div>
          <button className="logout-button" type="button" onClick={logout}>
            <LogOut size={16} style={{ marginRight: '0.5rem' }} />
            Log out
          </button>
        </div>
      </aside>

      {/* Overlay for mobile */}
      {isMobileMenuOpen && (
        <div className="sidebar-overlay" onClick={closeMenu}></div>
      )}

      {/* Main Content Area */}
      <main className="main-content">
        <Outlet />
      </main>
    </div>
  );
};

export default MainLayout;
