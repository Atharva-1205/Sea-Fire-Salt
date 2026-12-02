import { Link } from 'react-router-dom';
import { MapPin, Phone, MessageCircle, ArrowUpRight } from 'lucide-react';
import { RESTAURANT } from '../data/restaurant';
import './Footer.css';

export function Footer() {
  return (
    <footer className="site-footer">
      <div className="container">
        <div className="site-footer__grid">
          <div className="site-footer__brand">
            <Link to="/" className="site-footer__logo">
              <span>SEA.FIRE.SALT.</span>
              <small>Live Kitchen &amp; Bar</small>
            </Link>
            <p className="site-footer__desc">
              Coastal seafood, charcoal grills, regional Indian mains, and a warm live kitchen &amp; bar experience in Wagle Estate, Thane West.
            </p>
            <p className="site-footer__service-note">{RESTAURANT.serviceNote}</p>
          </div>

          <div className="site-footer__col">
            <h2 className="site-footer__heading">Navigation</h2>
            <ul className="site-footer__links">
              <li>
                <Link to="/">Home</Link>
              </li>
              <li>
                <Link to="/menu">Menu</Link>
              </li>
              <li>
                <Link to="/order-menu">Order Menu</Link>
              </li>
              <li>
                <Link to="/about-us">About Us</Link>
              </li>
            </ul>
          </div>

          <div className="site-footer__col">
            <h2 className="site-footer__heading">Visit &amp; Reserve</h2>
            <ul className="site-footer__contact">
              <li>
                <MapPin size={16} className="site-footer__icon" aria-hidden="true" />
                <span>
                  {RESTAURANT.address.line1}
                  <br />
                  {RESTAURANT.address.line2}
                  <br />
                  {RESTAURANT.address.line3}
                </span>
              </li>
              <li>
                <Phone size={16} className="site-footer__icon" aria-hidden="true" />
                <a href={RESTAURANT.phoneHref}>{RESTAURANT.phoneDisplay}</a>
              </li>
              <li>
                <MessageCircle size={16} className="site-footer__icon" aria-hidden="true" />
                <a
                  href={RESTAURANT.getWhatsAppUrl()}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Reserve via WhatsApp
                  <ArrowUpRight size={13} />
                </a>
              </li>
            </ul>

            <a
              href={RESTAURANT.googleMapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="site-footer__directions"
            >
              Google Maps Directions
              <ArrowUpRight size={14} />
            </a>
          </div>
        </div>

        <div className="site-footer__bottom">
          <p>
            &copy; {new Date().getFullYear()} {RESTAURANT.fullName}. All rights reserved.
          </p>
          <p className="site-footer__location-tag">Thane West · Maharashtra</p>
        </div>
      </div>
    </footer>
  );
}

