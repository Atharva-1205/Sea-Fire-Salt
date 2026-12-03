import { Link } from 'react-router-dom';
import { ArrowUpRight, Instagram, MapPin, MessageCircle, Phone } from 'lucide-react';
import { RESTAURANT } from '../data/restaurant';
import brandLogoImg from '../assets/photos/Sea.Fire.Salt Logo with Yellow Tagline.png';
import './Footer.css';

export function Footer() {
  return (
    <footer className="snap-footer">
      <div className="snap-footer__container">
        {/* Top Editorial Grid: Brand + 3 Structured Columns */}
        <div className="snap-footer__top">
          <div className="snap-footer__brand">
            <Link to="/" className="snap-footer__logo-link" aria-label="SEA.FIRE.SALT. Home">
              <img
                src={brandLogoImg}
                alt="SEA.FIRE.SALT. – Live Kitchen & Bar"
                width={2172}
                height={724}
                className="snap-footer__logo-img"
                loading="lazy"
                decoding="async"
              />
            </Link>
            <p className="snap-footer__desc">
              Coastal seafood, live-fire charcoal grills, regional Indian mains, and a vibrant bar experience in the heart of Wagle Estate, Thane West.
            </p>
            <p className="snap-footer__note">{RESTAURANT.serviceNote}</p>
          </div>

          <div className="snap-footer__cols">
            {/* Column 1: Explore */}
            <div className="snap-footer__col">
              <h2 className="snap-footer__col-title">Explore</h2>
              <ul className="snap-footer__list">
                <li>
                  <Link to="/" className="snap-footer__link">
                    Home
                  </Link>
                </li>
                <li>
                  <Link to="/menu" className="snap-footer__link">
                    Menu
                  </Link>
                </li>
                <li>
                  <Link to="/order-menu" className="snap-footer__link">
                    Order Online
                  </Link>
                </li>
                <li>
                  <Link to="/about-us" className="snap-footer__link">
                    About Us
                  </Link>
                </li>
              </ul>
            </div>

            {/* Column 2: Visit */}
            <div className="snap-footer__col">
              <h2 className="snap-footer__col-title">Visit</h2>
              <ul className="snap-footer__list">
                <li className="snap-footer__address-item">
                  <MapPin size={15} strokeWidth={1.7} className="snap-footer__icon" aria-hidden="true" />
                  <span>
                    {RESTAURANT.address.line1}
                    <br />
                    {RESTAURANT.address.line2}
                    <br />
                    {RESTAURANT.address.line3}
                  </span>
                </li>
                <li>
                  <a
                    href={RESTAURANT.googleMapsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="snap-footer__link snap-footer__link--accent"
                  >
                    <span>Get Directions</span>
                    <ArrowUpRight size={14} aria-hidden="true" />
                  </a>
                </li>
              </ul>
            </div>

            {/* Column 3: Connect */}
            <div className="snap-footer__col">
              <h2 className="snap-footer__col-title">Connect</h2>
              <ul className="snap-footer__list">
                <li>
                  <a href={RESTAURANT.phoneHref} className="snap-footer__link">
                    <Phone size={14} strokeWidth={1.7} className="snap-footer__icon" aria-hidden="true" />
                    <span>{RESTAURANT.phoneDisplay}</span>
                  </a>
                </li>
                <li>
                  <a
                    href={RESTAURANT.getWhatsAppUrl()}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="snap-footer__link"
                  >
                    <MessageCircle size={14} strokeWidth={1.7} className="snap-footer__icon" aria-hidden="true" />
                    <span>Reserve via WhatsApp</span>
                    <ArrowUpRight size={13} aria-hidden="true" />
                  </a>
                </li>
                <li>
                  <a
                    href="https://www.instagram.com/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="snap-footer__link"
                  >
                    <Instagram size={14} strokeWidth={1.7} className="snap-footer__icon" aria-hidden="true" />
                    <span>Instagram</span>
                    <ArrowUpRight size={13} aria-hidden="true" />
                  </a>
                </li>
              </ul>
            </div>
          </div>
        </div>

        {/* Oversized Snapshot Wordmark */}
        <div className="snap-footer__wordmark-wrap" aria-hidden="true">
          <span className="snap-footer__wordmark">SEA.FIRE.SALT.</span>
        </div>

        {/* Bottom Legal & Location Bar */}
        <div className="snap-footer__bottom">
          <p className="snap-footer__copy">
            &copy; {new Date().getFullYear()} {RESTAURANT.fullName}. All rights reserved.
          </p>
          <p className="snap-footer__loc">Wagle Estate · Thane West, Maharashtra</p>
        </div>
      </div>
    </footer>
  );
}
