import type { ReactNode } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { RESTAURANT } from '../data/restaurant';
import { BotanicalCorner } from './BotanicalAccent';
import { Reveal } from './Reveal';
import './ReservationCTA.css';

interface ReservationCTAProps {
  eyebrow?: string;
  heading?: string;
  text?: string;
  primaryLabel?: string;
  primaryHref?: string;
  secondaryAction?: ReactNode;
}

export function ReservationCTA({
  eyebrow = 'Table Reservations',
  heading = 'Your Table Awaits.',
  text = 'Make your next dining experience memorable.',
  primaryLabel = 'Reserve a Table',
  primaryHref,
  secondaryAction = null,
}: ReservationCTAProps) {
  const whatsappUrl = primaryHref || RESTAURANT.getWhatsAppUrl();

  return (
    <section className="reservation-cta">
      <BotanicalCorner position="top-right" className="reservation-cta__botanical-tr" />
      <BotanicalCorner position="bottom-left" className="reservation-cta__botanical-bl" />
      <div className="container">
        <Reveal className="reservation-cta__inner">
          <span className="eyebrow eyebrow--light">{eyebrow}</span>
          <h2 className="reservation-cta__heading">{heading}</h2>
          <p className="reservation-cta__text">{text}</p>
          <div className="reservation-cta__actions">
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn--ivory"
            >
              {primaryLabel}
              <ArrowUpRight size={15} />
            </a>
            {secondaryAction}
          </div>
          <p className="reservation-cta__meta">
            Direct WhatsApp reservation desk · {RESTAURANT.phoneDisplay}
          </p>
        </Reveal>
      </div>
    </section>
  );
}

