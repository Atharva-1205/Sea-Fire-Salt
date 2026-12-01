import { MapPin, Phone, ArrowUpRight, MessageCircle } from 'lucide-react';
import { RESTAURANT } from '../data/restaurant';
import facadePhoto from '../assets/photos/restaurant-facade.jpg';
import { Reveal } from './Reveal';
import './LocationSection.css';

export function LocationSection() {
  return (
    <section id="find-us" className="location-section">
      <div className="container">
        <div className="location-section__grid">
          <Reveal className="location-section__info">
            <span className="eyebrow">Visit Us</span>
            <h2 className="location-section__heading">
              Find Us in Wagle Estate, Thane West
            </h2>

            <div className="location-section__card">
              <div className="location-section__block">
                <MapPin size={18} className="location-section__icon" aria-hidden="true" />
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

              <div className="location-section__block">
                <Phone size={18} className="location-section__icon" aria-hidden="true" />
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
                className="btn btn--plum"
              >
                Get Directions
                <ArrowUpRight size={15} />
              </a>
              <a
                href={RESTAURANT.getWhatsAppUrl()}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn--outline-forest"
              >
                <MessageCircle size={15} />
                WhatsApp Enquiry
              </a>
            </div>
          </Reveal>

          <Reveal delay={120} className="location-section__visual">
            <div className="location-section__frame">
              <img
                src={facadePhoto}
                alt="Evening exterior view of SEA.FIRE.SALT. – Live Kitchen & Bar at Oracle Business Hub, Thane West"
                loading="lazy"
              />
              <div className="location-section__caption">
                <span>Oracle Business Hub · Road No. 16/Z · Thane West</span>
              </div>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}

