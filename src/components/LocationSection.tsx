import { ArrowUpRight, Building2, MapPin, MessageCircle, Navigation, Phone } from 'lucide-react';
import { RESTAURANT } from '../data/restaurant';
import facadePhoto from '../assets/photos/restaurant-facade.jpg';
import { Reveal } from './Reveal';
import './LocationSection.css';

export function LocationSection() {
  return (
    <section id="find-us" className="location-section" aria-labelledby="visit-us-heading">
      <div className="location-section__container">
        <div className="location-section__grid">
          {/* Left Column (42%): Editorial Content & Contact Panel */}
          <Reveal className="location-section__info">
            <h2 id="visit-us-heading" className="location-section__heading">
              <span className="location-section__line">Find Us in Wagle Estate,</span>
              <span className="location-section__highlight-wrap">
                <em className="location-section__highlight">Thane West.</em>
                <svg
                  className="location-section__underline"
                  viewBox="0 0 210 14"
                  fill="none"
                  aria-hidden="true"
                >
                  <path
                    d="M3 10 C 64 2, 146 2, 207 9"
                    stroke="#A65D32"
                    strokeWidth="2"
                    strokeLinecap="round"
                    opacity="0.72"
                  />
                </svg>
              </span>
            </h2>

            <p className="location-section__desc">
              Discover exceptional dining in the heart of Wagle Estate.
            </p>

            <div className="location-section__panel">
              <div className="location-section__block">
                <span className="location-section__icon-wrap" aria-hidden="true">
                  <MapPin size={18} strokeWidth={1.7} />
                </span>
                <div>
                  <p className="location-section__name">{RESTAURANT.fullName}</p>
                  <p className="location-section__address">
                    {RESTAURANT.address.line1}
                    <br />
                    {RESTAURANT.address.line2}
                    <br />
                    {RESTAURANT.address.line3}
                  </p>
                </div>
              </div>

              <div className="location-section__divider" role="separator" />

              <div className="location-section__block">
                <span className="location-section__icon-wrap" aria-hidden="true">
                  <Phone size={18} strokeWidth={1.7} />
                </span>
                <div>
                  <p className="location-section__label">Reservations &amp; Enquiries</p>
                  <a href={RESTAURANT.phoneHref} className="location-section__phone">
                    {RESTAURANT.phoneDisplay}
                  </a>
                </div>
              </div>
            </div>

            <div className="location-section__actions">
              <a
                href={RESTAURANT.googleMapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="location-btn location-btn--primary"
              >
                <Navigation size={15} strokeWidth={1.8} aria-hidden="true" />
                <span>Get Directions</span>
                <ArrowUpRight size={15} strokeWidth={1.8} aria-hidden="true" />
              </a>

              <a
                href={RESTAURANT.getWhatsAppUrl()}
                target="_blank"
                rel="noopener noreferrer"
                className="location-btn location-btn--secondary"
              >
                <MessageCircle size={16} strokeWidth={1.75} aria-hidden="true" />
                <span>WhatsApp Enquiry</span>
              </a>
            </div>
          </Reveal>

          {/* Right Column (58%): Restaurant Exterior Photography */}
          <Reveal delay={120} className="location-section__visual">
            <div className="location-section__frame">
              <img
                src={facadePhoto}
                alt="Evening exterior view of SEA.FIRE.SALT. – Live Kitchen & Bar at Oracle Business Hub, Thane West"
                width={1080}
                height={809}
                loading="lazy"
                decoding="async"
              />
              <div className="location-section__scrim" aria-hidden="true" />

              <div className="location-section__overlay-bar">
                <div className="location-section__glass-pill">
                  <Building2 size={15} strokeWidth={1.75} aria-hidden="true" />
                  <span>Oracle Business Hub · Road No. 16/Z · Thane West</span>
                </div>

                <a
                  href={RESTAURANT.googleMapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="location-section__pin-btn"
                  aria-label="Open SEA.FIRE.SALT. location in Google Maps"
                >
                  <MapPin size={19} strokeWidth={1.85} aria-hidden="true" />
                </a>
              </div>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
