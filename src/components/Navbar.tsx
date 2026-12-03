import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { RESTAURANT } from '../data/restaurant';
import {
  MotionOverlayMenu,
  type OverlayNavLink,
  type OverlaySecondaryLink,
} from './MotionOverlayMenu';
import { MetalRimButton } from './MetalRimButton';
import brandLogoImg from '../assets/photos/Sea.Fire.Salt Logo with Yellow Tagline.png';
import './Navbar.css';

const NAV_LINKS: OverlayNavLink[] = [
  { label: 'Home', to: '/' },
  { label: 'Menu', to: '/menu' },
  { label: 'Order Online', to: '/order-menu' },
  { label: 'About Us', to: '/about-us' },
];

const SECONDARY_LINKS: OverlaySecondaryLink[] = [
  { label: 'Reserve via WhatsApp', href: RESTAURANT.getWhatsAppUrl(), newTab: true },
  { label: 'Call Restaurant', href: RESTAURANT.phoneHref, newTab: false },
  { label: 'Directions', href: RESTAURANT.googleMapsUrl, newTab: true },
];

export function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const { pathname } = useLocation();

  // Home uses the Aveline-style light-paper left / dark-photo right split hero.
  // About Us uses a full-bleed dark hero.
  const isHome = pathname === '/';
  const isDarkFullHero = pathname === '/about-us';

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 36);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [pathname]);

  const isLightInk = isDarkFullHero && !scrolled;
  const isLightMenuTrigger = isDarkFullHero && !scrolled;

  const headerStateClass = scrolled
    ? 'is-solid'
    : isHome
      ? 'is-split-hero'
      : isDarkFullHero
        ? 'is-transparent'
        : 'is-solid';

  return (
    <header
      className={`site-header ${headerStateClass} ${
        isLightInk ? 'is-light-ink' : 'is-dark-ink'
      }`}
    >
      <div className="container site-header__inner">
        <Link to="/" className="brand-lockup" aria-label="SEA.FIRE.SALT. Home">
          <img
            src={brandLogoImg}
            alt="SEA.FIRE.SALT. – Live Kitchen & Bar"
            width={2172}
            height={724}
            className="brand-lockup__logo"
            fetchPriority="high"
            decoding="async"
          />
        </Link>

        <div className="site-header__center">
          <MotionOverlayMenu
            links={NAV_LINKS}
            secondary={SECONDARY_LINKS}
            note={`${RESTAURANT.address.line1} ${RESTAURANT.address.line2}`}
            menuLabel="Menu"
            closeLabel="Close"
            showNumbers
            isLightSurface={!isLightMenuTrigger}
          />
        </div>

        <MetalRimButton
          href={RESTAURANT.getWhatsAppUrl()}
          label="Reserve a Table"
          variant={isHome && !scrolled ? 'light' : isLightInk ? 'light' : 'dark'}
          className="mrb-nav-cta"
        />
      </div>
    </header>
  );
}
