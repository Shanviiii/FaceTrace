import { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import './Navbar.css';

const NAV_LINKS = [
  { to: '/',               label: 'HOME'        },
  { to: '/dashboard',      label: 'DASHBOARD'   },
  { to: '/report',         label: 'REPORT'      },
  { to: '/missing-people', label: 'CASES'       },
  { to: '/locations',      label: 'DETECTIONS'  },
  { to: '/admin',          label: '🔐 Admin'    }, 
];

export default function Navbar() {
  const location = useLocation();
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [time, setTime]         = useState(new Date());

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 10);
    window.addEventListener('scroll', onScroll);
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const t = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(t);
  }, []);

  useEffect(() => { setMenuOpen(false); }, [location]);

  const timeStr = time.toLocaleTimeString('en-US', { hour12: false });
  const dateStr = time.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });

  return (
    <nav className={`navbar ${scrolled ? 'navbar--scrolled' : ''}`}>
      <div className="navbar__inner">

        {/* Logo */}
        <Link to="/" className="navbar__logo">
          <div className="navbar__logo-icon">
            <span className="navbar__logo-diamond">◈</span>
          </div>
          <div className="navbar__logo-text-wrap">
            <span className="navbar__logo-main">FACE<span className="navbar__logo-accent">TRACE</span></span>
            <span className="navbar__logo-sub">SURVEILLANCE SYSTEM v2.0</span>
          </div>
        </Link>

        {/* Links */}
        <ul className="navbar__links">
          {NAV_LINKS.map(({ to, label }) => (
            <li key={to}>
              <Link
                to={to}
                className={`navbar__link ${location.pathname === to ? 'navbar__link--active' : ''}`}
              >
                {label}
                {location.pathname === to && <span className="navbar__link-bar" />}
              </Link>
            </li>
          ))}
        </ul>

        {/* Right actions */}
        <div className="navbar__right">
          <div className="navbar__clock">
            <div className="navbar__clock-time">{timeStr}</div>
            <div className="navbar__clock-date">{dateStr}</div>
          </div>
          <a
            href="http://localhost:8501"
            target="_blank"
            rel="noreferrer"
            className="navbar__live-btn"
          >
            <span className="navbar__live-dot" />
            LIVE
          </a>
        </div>

        {/* Hamburger */}
        <button
          className={`navbar__hamburger ${menuOpen ? 'open' : ''}`}
          onClick={() => setMenuOpen(m => !m)}
        >
          <span /><span /><span />
        </button>
      </div>

      {/* Scanline effect */}
      <div className="navbar__scanline" />

      {/* Mobile menu */}
      <div className={`navbar__mobile ${menuOpen ? 'open' : ''}`}>
        {NAV_LINKS.map(({ to, label }) => (
          <Link
            key={to}
            to={to}
            className={`navbar__mobile-link ${location.pathname === to ? 'active' : ''}`}
          >
            {label}
          </Link>
        ))}
        <a href="http://localhost:8501" target="_blank" rel="noreferrer" className="navbar__mobile-live">
          ● LIVE SURVEILLANCE
        </a>
      </div>
    </nav>
  );
}
