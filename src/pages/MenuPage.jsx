import { useEffect } from 'react';
import { BotanicalCorner } from '../components/BotanicalAccent';
import { MenuFlipbook } from '../components/MenuFlipbook';
import { ReservationCTA } from '../components/ReservationCTA';
import { RESTAURANT } from '../data/restaurant';
import './MenuPage.css';

export function MenuPage() {
  useEffect(() => {
    document.title = 'Menu | SEA.FIRE.SALT. – Live Kitchen & Bar';
  }, []);

  return (
    <div className="menu-page">
      <section className="menu-flipbook-hero">
        <BotanicalCorner position="top-right" className="menu-flipbook-hero__botanical" />
        <BotanicalCorner position="bottom-left" className="menu-flipbook-hero__botanical-bl" />

        <div className="container menu-flipbook-hero__container">
          <header className="menu-flipbook-header">
            <span className="eyebrow">SEA.FIRE.SALT. · Live Kitchen &amp; Bar</span>
            <h1 className="menu-flipbook-header__title">Explore Our Menu</h1>
            <p className="menu-flipbook-header__sub">
              Turn the pages. Discover the flavours.
            </p>
            <p className="menu-flipbook-header__note">{RESTAURANT.serviceNote}</p>
          </header>

          <MenuFlipbook />
        </div>
      </section>

      <ReservationCTA
        eyebrow="Dine With Us"
        heading="Your Table Awaits."
        text="Make your next dining experience memorable."
        primaryLabel="Reserve a Table"
      />
    </div>
  );
}
