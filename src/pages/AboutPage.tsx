import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ArrowUpRight, X } from 'lucide-react';
import { RESTAURANT } from '../data/restaurant';
import { BotanicalCorner, BotanicalDivider } from '../components/BotanicalAccent';
import { LocationSection } from '../components/LocationSection';
import { Reveal } from '../components/Reveal';

import diningWideImg from '../assets/photos/restaurant-dining-wide.webp';
import restaurantTablesImg from '../assets/photos/restaurant-tables.jpg';
import restaurantLiveKitchenImg from '../assets/photos/restaurant-live-kitchen.webp';
import restaurantBarImg from '../assets/photos/restaurant-bar.webp';
import coastalSurmaiImg from '../assets/photos/coastal-surmai-feast.jpg';
import charcoalPrawnsImg from '../assets/photos/charcoal-prawns.jpg';
import curriesFeastImg from '../assets/photos/curries-feast.jpg';
import tandooriPomfretImg from '../assets/photos/tandoori-pomfret.jpg';
import handiBiryaniImg from '../assets/photos/handi-biryani.jpg';
import barMoodyImg from '../assets/photos/bar-cocktail-moody.jpg';

import './AboutPage.css';

const GALLERY_ITEMS = [
  {
    src: restaurantLiveKitchenImg,
    category: 'Hospitality & Live Kitchen',
    caption: 'Double-height dining room overlooking the live kitchen window at Wagle Estate',
    alt: 'Main dining room with timber ceiling beams, glass lanterns, hanging greenery, and live kitchen window',
    span: 'wide',
  },
  {
    src: tandooriPomfretImg,
    category: 'Food',
    caption: 'Whole tandoori pomfret with fresh mint chutney and pickled onions',
    alt: 'Whole tandoori pomfret garnished with coriander on black slate',
    span: 'standard',
  },
  {
    src: restaurantTablesImg,
    category: 'Dining Tables',
    caption: 'Evening table settings beside tall French-pane windows and checkered marble floors',
    alt: 'Dining tables and upholstered booths at SEA.FIRE.SALT.',
    span: 'standard',
  },
  {
    src: restaurantBarImg,
    category: 'Bar Ambience',
    caption: 'Marble-topped bar counter with backlit bottle display and suspended greenery',
    alt: 'SEA.FIRE.SALT. bar counter interior',
    span: 'standard',
  },
  {
    src: handiBiryaniImg,
    category: 'Food',
    caption: "Aromatic dum biryani finished with saffron, cardamom, and fresh herbs",
    alt: 'Brass handi biryani served on dark background',
    span: 'standard',
  },
  {
    src: barMoodyImg,
    category: 'Bar Ambience',
    caption: 'Crafted pours and evening cocktails served beside coastal plates',
    alt: 'Cocktail garnished with rosemary and dried citrus on a timber tray',
    span: 'wide',
  },
  {
    src: diningWideImg,
    category: 'Restaurant Interiors',
    caption: 'Warm lantern lighting and timber beams crafted for unhurried dining',
    alt: 'Wide interior view of SEA.FIRE.SALT. restaurant',
    span: 'standard',
  },
];

interface GalleryLightboxItem {
  src: string;
  category: string;
  caption: string;
  alt: string;
  span?: string;
}

export function AboutPage() {
  const [lightboxItem, setLightboxItem] = useState<GalleryLightboxItem | null>(null);

  useEffect(() => {
    document.title = 'About Us | SEA.FIRE.SALT. – Live Kitchen & Bar';
  }, []);

  useEffect(() => {
    if (!lightboxItem) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLightboxItem(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [lightboxItem]);

  return (
    <div className="about-page">
      {/* 1. About Hero */}
      <section className="about-hero">
        <div className="about-hero__media" aria-hidden="true">
          <img
            src={diningWideImg}
            alt="Interior dining room of SEA.FIRE.SALT. – Live Kitchen & Bar in Thane West"
            fetchPriority="high"
          />
          <div className="about-hero__scrim" />
        </div>
        <div className="container about-hero__content">
          <span className="eyebrow eyebrow--light">Our Brand &amp; Dining Philosophy</span>
          <h1 className="about-hero__title">
            A Passion for Good Food. A Place for Great Moments.
          </h1>
        </div>
      </section>

      {/* 2. Our Story */}
      <section className="story-section">
        <BotanicalCorner position="top-right" className="story-section__botanical" />
        <div className="container">
          <div className="story-section__grid">
            <Reveal className="story-section__copy">
              <span className="eyebrow">Our Story</span>
              <h2 className="story-section__heading">
                A Live Kitchen &amp; Bar Built Around Flavour and Ambience
              </h2>
              <p className="story-section__lead">
                Sea.Fire.Salt. was created to bring together satisfying food, warm service, and an inviting dining room in Thane West.
              </p>
              <p className="story-section__text">
                From the glass-fronted live kitchen overlooking our checkered dining hall to the backlit bar counter, every detail is shaped around unhurried evenings with family, friends, and colleagues. Our kitchen prepares seafood delicacies, charcoal grills, and regional Indian classics using fresh ingredients and thoughtful spice blends—guided by a simple hospitality ethos: great service, with no service charge.
              </p>
              <BotanicalDivider />
              <div className="story-section__actions">
                <Link to="/menu" className="btn btn--plum">
                  Explore the Menu
                  <ArrowRight size={15} />
                </Link>
              </div>
            </Reveal>

            <Reveal delay={100} className="story-section__media">
              <figure className="story-section__photo">
                <img
                  src={restaurantTablesImg}
                  alt="Upholstered booth seating and warm ambient lights inside SEA.FIRE.SALT."
                  loading="lazy"
                />
              </figure>
            </Reveal>
          </div>
        </div>
      </section>

      {/* 3. The Experience: Sea / Fire / Salt */}
      <section className="pillars-section">
        <div className="container">
          <Reveal className="pillars-section__header">
            <span className="eyebrow eyebrow--plum">The Name, The Craft</span>
            <h2 className="pillars-section__title">The Experience</h2>
            <p className="pillars-section__sub">
              Three words define the rhythm of our kitchen—each shaping a distinct facet of the dining table.
            </p>
          </Reveal>

          <div className="pillars-grid">
            <Reveal className="pillar-card">
              <figure className="pillar-card__media">
                <img
                  src={coastalSurmaiImg}
                  alt="Coastal seafood preparation with herbs and chutneys"
                  loading="lazy"
                />
              </figure>
              <div className="pillar-card__body">
                <span className="pillar-card__num">01</span>
                <h3 className="pillar-card__title">Sea</h3>
                <p className="pillar-card__text">
                  Our appreciation for coastal flavours and seafood creativity—expressed through crisp fries, stuffed pomfret, tangy coastal curries, and delicate coconut gravies.
                </p>
              </div>
            </Reveal>

            <Reveal delay={90} className="pillar-card">
              <figure className="pillar-card__media">
                <img
                  src={charcoalPrawnsImg}
                  alt="Skewered prawns over charcoal embers"
                  loading="lazy"
                />
              </figure>
              <div className="pillar-card__body">
                <span className="pillar-card__num">02</span>
                <h3 className="pillar-card__title">Fire</h3>
                <p className="pillar-card__text">
                  The energy of the live clay oven and open chargrill—bringing smoky depth to tandoori tikkas, flame-seared kebabs, and grilled catch cooked to order.
                </p>
              </div>
            </Reveal>

            <Reveal delay={180} className="pillar-card">
              <figure className="pillar-card__media">
                <img
                  src={curriesFeastImg}
                  alt="Balanced Indian curries, rice, and fresh chutneys"
                  loading="lazy"
                />
              </figure>
              <div className="pillar-card__body">
                <span className="pillar-card__num">03</span>
                <h3 className="pillar-card__title">Salt</h3>
                <p className="pillar-card__text">
                  The patience and balance behind every spice blend—bringing regional recipes from across Maharashtra and North India together in harmony at the table.
                </p>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* 4. Editorial Image Gallery */}
      <section className="gallery-section">
        <div className="container">
          <Reveal className="gallery-section__header">
            <span className="eyebrow">Inside Sea.Fire.Salt.</span>
            <h2 className="gallery-section__title">Atmosphere, Table &amp; Craft</h2>
          </Reveal>

          <div className="gallery-grid">
            {GALLERY_ITEMS.map((item, idx) => (
              <Reveal
                key={`${item.caption}-${idx}`}
                delay={(idx % 3) * 70}
                className={`gallery-tile gallery-tile--${item.span}`}
              >
                <button
                  type="button"
                  className="gallery-tile__btn"
                  onClick={() => setLightboxItem(item)}
                  aria-label={`View image: ${item.caption}`}
                >
                  <img src={item.src} alt={item.alt} loading="lazy" />
                  <div className="gallery-tile__overlay">
                    <span className="gallery-tile__cat">{item.category}</span>
                    <p className="gallery-tile__cap">{item.caption}</p>
                  </div>
                </button>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* 5. Final CTA */}
      <section className="about-cta">
        <BotanicalCorner position="bottom-left" className="about-cta__botanical" />
        <div className="container">
          <Reveal className="about-cta__inner">
            <span className="eyebrow eyebrow--light">Thane West · Live Kitchen &amp; Bar</span>
            <h2 className="about-cta__heading">Come Experience Sea.Fire.Salt.</h2>
            <p className="about-cta__text">
              Explore our menu of coastal specialities, grills, and regional favourites, or find us at Oracle Business Hub in Wagle Estate.
            </p>
            <div className="about-cta__actions">
              <Link to="/menu" className="btn btn--ivory">
                Explore Menu
                <ArrowRight size={15} />
              </Link>
              <a
                href={RESTAURANT.googleMapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn--outline-ivory"
              >
                Find Us
                <ArrowUpRight size={15} />
              </a>
            </div>
          </Reveal>
        </div>
      </section>

      <LocationSection />

      {/* Lightbox Modal */}
      {lightboxItem && (
        <div
          className="lightbox"
          role="dialog"
          aria-modal="true"
          aria-label={lightboxItem.caption}
          onClick={() => setLightboxItem(null)}
        >
          <button
            type="button"
            className="lightbox__close"
            onClick={() => setLightboxItem(null)}
            aria-label="Close image preview"
          >
            <X size={24} />
          </button>
          <div className="lightbox__inner" onClick={(e) => e.stopPropagation()}>
            <img src={lightboxItem.src} alt={lightboxItem.alt} />
            <div className="lightbox__meta">
              <span>{lightboxItem.category}</span>
              <p>{lightboxItem.caption}</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

