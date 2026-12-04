import { useEffect } from 'react';
import { BotanicalCorner } from '../components/BotanicalAccent';
import { MenuFlipbook } from '../components/MenuFlipbook';
import { SyncedPublicMenu } from '../components/SyncedPublicMenu';
import { ReservationCTA } from '../components/ReservationCTA';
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
          <MenuFlipbook />
        </div>
      </section>

      <SyncedPublicMenu />

      <ReservationCTA
        eyebrow="Dine With Us"
        heading="Your Table Awaits."
        text="Make your next dining experience memorable."
        primaryLabel="Reserve a Table"
      />
    </div>
  );
}
