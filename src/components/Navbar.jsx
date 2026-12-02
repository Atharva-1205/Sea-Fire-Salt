import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { Menu, X, ArrowUpRight } from 'lucide-react';
import { RESTAURANT } from '../data/restaurant';
import './Navbar.css';

export function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const { pathname } = useLocation();

  // Home and About Us feature dark-scrimmed full-bleed heroes; Menu opens on Warm Ivory.
  const hasDarkHero = pathname === '/' || pathname === '/about-us';

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 40);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [pathname]);

  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!mobileOpen) return;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setMobileOpen(false);
    };
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [mobileOpen]);

  const isLightText = hasDarkHero && !scrolled && !mobileOpen;

  return (
    <>
      <header
        className={`site-header ${scrolled || !hasDarkHero ? 'is-solid' : 'is-transparent'} ${
          isLightText ? 'is-light-ink' : 'is-dark-ink'
        }`}
      >
        <div className="container site-header__inner">
          <Link to="/" className="brand-lockup" aria-label="SEA.FIRE.SALT. Home">
            <span className="brand-lockup__wordmark">SEA.FIRE.SALT.</span>
            <span className="brand-lockup__sub">Live Kitchen &amp; Bar</span>
          </Link>

          <nav className="site-nav" aria-label="Primary Navigation">
            <ul className="site-nav__list">
              <li>
                <NavLink
                  to="/"
                  end
                  className={({ isActive }) =>
                    `site-nav__link ${isActive ? 'is-active' : ''}`
                  }
                >
                  Home
                </NavLink>
              </li>
              <li>
                <NavLink
                  to="/menu"
                  className={({ isActive }) =>
                    `site-nav__link ${isActive ? 'is-active' : ''}`
                  }
                >
                  Menu
                </NavLink>
              </li>
              <li>
                <NavLink
                  to="/order-menu"
                  className={({ isActive }) =>
                    `site-nav__link ${isActive ? 'is-active' : ''}`
                  }
                >
                  Order Menu
                </NavLink>
              </li>
              <li>
                <NavLink
                  to="/about-us"
                  className={({ isActive }) =>
                    `site-nav__link ${isActive ? 'is-active' : ''}`
                  }
                >
                  About Us
                </NavLink>
              </li>
            </ul>

            <a
              href={RESTAURANT.getWhatsAppUrl()}
              target="_blank"
              rel="noopener noreferrer"
              className={`btn btn--sm ${
                isLightText ? 'btn--ivory' : 'btn--plum'
              } site-nav__cta`}
            >
              Reserve a Table
            </a>
          </nav>

          <button
            type="button"
            className="mobile-menu-toggle"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
            aria-controls="mobile-nav-drawer"
            onClick={() => setMobileOpen((prev) => !prev)}
          >
            {mobileOpen ? <X size={24} strokeWidth={1.6} /> : <Menu size={24} strokeWidth={1.6} />}
          </button>
        </div>
      </header>

      <div
        id="mobile-nav-drawer"
        className={`mobile-drawer ${mobileOpen ? 'is-open' : ''}`}
        aria-hidden={!mobileOpen}
      >
        <div className="mobile-drawer__content container">
          <nav aria-label="Mobile Navigation">
            <ul className="mobile-drawer__list">
              <li>
                <NavLink
                  to="/"
                  end
                  className={({ isActive }) =>
                    `mobile-drawer__link ${isActive ? 'is-active' : ''}`
                  }
                >
                  <span className="mobile-drawer__num">01</span>
                  <span>Home</span>
                </NavLink>
              </li>
              <li>
                <NavLink
                  to="/menu"
                  className={({ isActive }) =>
                    `mobile-drawer__link ${isActive ? 'is-active' : ''}`
                  }
                >
                  <span className="mobile-drawer__num">02</span>
                  <span>Menu</span>
                </NavLink>
              </li>
              <li>
                <NavLink
                  to="/order-menu"
                  className={({ isActive }) =>
                    `mobile-drawer__link ${isActive ? 'is-active' : ''}`
                  }
                >
                  <span className="mobile-drawer__num">03</span>
                  <span>Order Menu</span>
                </NavLink>
              </li>
              <li>
                <NavLink
                  to="/about-us"
                  className={({ isActive }) =>
                    `mobile-drawer__link ${isActive ? 'is-active' : ''}`
                  }
                >
                  <span className="mobile-drawer__num">04</span>
                  <span>About Us</span>
                </NavLink>
              </li>
            </ul>
          </nav>

          <div className="mobile-drawer__footer">
            <a
              href={RESTAURANT.getWhatsAppUrl()}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn--plum mobile-drawer__cta"
            >
              Reserve a Table via WhatsApp
              <ArrowUpRight size={16} />
            </a>
            <p className="mobile-drawer__address">
              {RESTAURANT.address.line1} {RESTAURANT.address.line2} {RESTAURANT.address.line3}
            </p>
          </div>
        </div>
      </div>
    </>
  );
}

