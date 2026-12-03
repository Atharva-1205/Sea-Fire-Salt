import { useEffect, useRef, useState } from 'react';
import {
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  Instagram,
  Play,
  X,
} from 'lucide-react';
import { Reveal } from './Reveal';
import charcoalPrawnsImg from '../assets/photos/charcoal-prawns.jpg';
import barCocktailMoodyImg from '../assets/photos/bar-cocktail-moody.jpg';
import seekhKebabsImg from '../assets/photos/seekh-kebabs.jpg';
import coastalSurmaiImg from '../assets/photos/coastal-surmai-feast.jpg';
import restaurantLiveKitchenImg from '../assets/photos/restaurant-live-kitchen.webp';
import handiBiryaniImg from '../assets/photos/handi-biryani.jpg';
import './InstagramReelsSection.css';

const INSTAGRAM_PROFILE_URL = 'https://www.instagram.com/';

interface ReelItem {
  id: string;
  title: string;
  category: string;
  duration: string;
  views: string;
  poster: string;
  alt: string;
  caption: string;
  reelUrl: string;
  videoSrc?: string;
}

const REEL_ITEMS: ReelItem[] = [
  {
    id: 'charcoal-prawns',
    title: 'Live Charcoal Prawns',
    category: 'From the Fire',
    duration: '0:18',
    views: '32.1K',
    poster: charcoalPrawnsImg,
    alt: 'Skewered prawns searing over glowing charcoal embers at SEA.FIRE.SALT.',
    caption: 'Fresh catch kissed by live charcoal embers and house coastal spices.',
    reelUrl: INSTAGRAM_PROFILE_URL,
  },
  {
    id: 'smoked-cocktails',
    title: 'Signature Smoked Sips',
    category: 'The Bar',
    duration: '0:22',
    views: '18.7K',
    poster: barCocktailMoodyImg,
    alt: 'Amber signature cocktail garnished with charred citrus and rosemary',
    caption: 'Crafted pours and smoked botanicals from our evening bar service.',
    reelUrl: INSTAGRAM_PROFILE_URL,
  },
  {
    id: 'tandoor-seekh',
    title: 'Tandoor Skewers',
    category: 'Live Kitchen',
    duration: '0:15',
    views: '45.9K',
    poster: seekhKebabsImg,
    alt: 'Charcoal-seared seekh kebabs smoking on iron skewers',
    caption: 'Hand-minced kebabs straight off the roaring clay tandoor.',
    reelUrl: INSTAGRAM_PROFILE_URL,
  },
  {
    id: 'konkan-surmai',
    title: 'Konkan Surmai Platter',
    category: 'Coastal Special',
    duration: '0:24',
    views: '28.3K',
    poster: coastalSurmaiImg,
    alt: 'Coastal kingfish steak plated over saffron rice with prawns and chutneys',
    caption: 'Crisp masala-seared surmai served with saffron rice and coastal chutneys.',
    reelUrl: INSTAGRAM_PROFILE_URL,
  },
  {
    id: 'evening-service',
    title: 'Evening Service',
    category: 'Ambience',
    duration: '0:20',
    views: '12.6K',
    poster: restaurantLiveKitchenImg,
    alt: 'SEA.FIRE.SALT. dining hall with warm lanterns and live kitchen window',
    caption: 'Warm lantern light, bustling tables, and a clear view into the live kitchen.',
    reelUrl: INSTAGRAM_PROFILE_URL,
  },
  {
    id: 'dum-handi-biryani',
    title: 'Brass Handi Dum',
    category: 'Regional Craft',
    duration: '0:19',
    views: '30.8K',
    poster: handiBiryaniImg,
    alt: 'Saffron and herb-garnished dum biryani served in brass handi',
    caption: 'Slow-cooked saffron dum biryani unsealed tableside.',
    reelUrl: INSTAGRAM_PROFILE_URL,
  },
];

function ReelClapperIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <rect
        x="3"
        y="3"
        width="18"
        height="18"
        rx="5"
        stroke="currentColor"
        strokeWidth="1.9"
      />
      <path d="M3 9H21" stroke="currentColor" strokeWidth="1.7" />
      <path d="M9 3L7 9" stroke="currentColor" strokeWidth="1.7" />
      <path d="M15 3L13 9" stroke="currentColor" strokeWidth="1.7" />
      <path d="M10.5 12.2L15 14.8L10.5 17.4V12.2Z" fill="currentColor" />
    </svg>
  );
}

function VerifiedBadge() {
  return (
    <svg
      className="reels-verified"
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      aria-label="Verified account"
    >
      <circle cx="12" cy="12" r="10" fill="#1D9BF0" />
      <path
        d="M8.5 12.2L10.8 14.5L15.8 9.5"
        stroke="#FFFFFF"
        strokeWidth="2.1"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function InstagramReelsSection() {
  const trackRef = useRef<HTMLDivElement | null>(null);
  const [activeReelIdx, setActiveReelIdx] = useState<number | null>(null);

  useEffect(() => {
    if (activeReelIdx === null) return undefined;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setActiveReelIdx(null);
      if (e.key === 'ArrowRight') {
        setActiveReelIdx((prev) => (prev === null ? 0 : (prev + 1) % REEL_ITEMS.length));
      }
      if (e.key === 'ArrowLeft') {
        setActiveReelIdx((prev) =>
          prev === null ? 0 : (prev - 1 + REEL_ITEMS.length) % REEL_ITEMS.length
        );
      }
    };
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [activeReelIdx]);

  const activeReel = activeReelIdx !== null ? REEL_ITEMS[activeReelIdx] : null;

  return (
    <section className="reels-section" aria-label="Instagram Reels">
      <div className="reels-section__glow" aria-hidden="true" />

      <div className="reels-section__container">
        {/* Instagram Profile Bar */}
        <Reveal delay={80} className="reels-profile-bar">
          <div className="reels-profile">
            <div className="reels-avatar-ring" aria-hidden="true">
              <div className="reels-avatar-inner">
                <svg
                  className="reels-avatar-flame"
                  width="18"
                  height="18"
                  viewBox="0 0 32 32"
                  fill="none"
                >
                  <path
                    d="M19.5 4C14.8 8.1 13.6 12.2 15.8 15.6C12.4 14.3 11.4 11.1 12.1 7.9C7.7 11.1 6.4 16.9 9.5 21.6C12.1 25.6 17.5 27.3 21.8 24.9C26.2 22.4 27.6 16.6 24.6 11.9C23.4 10.1 21.6 8.8 20.6 7.2C20.1 6.2 19.7 5.1 19.5 4Z"
                    fill="currentColor"
                  />
                </svg>
                <span className="reels-avatar-mono">S.F.S.</span>
              </div>
            </div>

            <div className="reels-profile__meta">
              <div className="reels-profile__handle-row">
                <span className="reels-profile__handle">sea.fire.salt</span>
                <VerifiedBadge />
              </div>
              <div className="reels-profile__stats">
                <span>
                  <strong>342</strong> Posts
                </span>
                <span>
                  <strong>18.4K</strong> Followers
                </span>
                <span>
                  <strong>12</strong> Following
                </span>
              </div>
            </div>
          </div>

          <a
            href={INSTAGRAM_PROFILE_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="reels-follow-btn"
          >
            <Instagram size={15} strokeWidth={1.8} aria-hidden="true" />
            <span>Follow on Instagram</span>
            <ArrowUpRight size={14} strokeWidth={1.8} aria-hidden="true" />
          </a>
        </Reveal>

        {/* Horizontal Sliding 6-Card Reels Row */}
        <div
          ref={trackRef}
          className="reels-track"
          tabIndex={0}
          aria-label="Instagram reels carousel"
        >
          {REEL_ITEMS.map((reel, idx) => (
            <button
              key={reel.id}
              type="button"
              className="reel-card"
              onClick={() => setActiveReelIdx(idx)}
              aria-label={`Play reel: ${reel.title}`}
            >
              <img
                src={reel.poster}
                alt={reel.alt}
                loading="lazy"
                decoding="async"
                className="reel-card__media"
              />
              <div className="reel-card__scrim" aria-hidden="true" />

              <div className="reel-card__top">
                <span className="reel-card__reel-icon">
                  <ReelClapperIcon />
                </span>
                <span className="reel-card__duration">{reel.duration}</span>
              </div>

              <div className="reel-card__bottom">
                <span className="reel-card__views">
                  <Play size={11} fill="currentColor" strokeWidth={1.5} aria-hidden="true" />
                  <span>{reel.views}</span>
                </span>
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Reel Preview Lightbox */}
      {activeReel && (
        <div
          className="reel-modal"
          role="dialog"
          aria-modal="true"
          aria-label={activeReel.title}
          onClick={() => setActiveReelIdx(null)}
        >
          <div className="reel-modal__dialog" onClick={(e) => e.stopPropagation()}>
            <button
              type="button"
              className="reel-modal__close"
              onClick={() => setActiveReelIdx(null)}
              aria-label="Close reel preview"
            >
              <X size={20} strokeWidth={1.8} />
            </button>

            <div className="reel-modal__frame">
              {activeReel.videoSrc ? (
                <video
                  src={activeReel.videoSrc}
                  poster={activeReel.poster}
                  autoPlay
                  loop
                  playsInline
                  controls
                />
              ) : (
                <img src={activeReel.poster} alt={activeReel.alt} />
              )}
              <div className="reel-modal__scrim" aria-hidden="true" />

              <div className="reel-modal__info">
                <span className="reel-modal__cat">{activeReel.category}</span>
                <h3 className="reel-modal__title">{activeReel.title}</h3>
                <p className="reel-modal__caption">{activeReel.caption}</p>
                <a
                  href={activeReel.reelUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="reel-modal__ig-btn"
                >
                  <Instagram size={15} strokeWidth={1.8} aria-hidden="true" />
                  <span>Watch on Instagram</span>
                  <ArrowUpRight size={14} strokeWidth={1.8} aria-hidden="true" />
                </a>
              </div>
            </div>

            <div className="reel-modal__nav">
              <button
                type="button"
                className="reel-modal__step"
                onClick={() =>
                  setActiveReelIdx((prev) =>
                    prev === null ? 0 : (prev - 1 + REEL_ITEMS.length) % REEL_ITEMS.length
                  )
                }
                aria-label="Previous reel"
              >
                <ChevronLeft size={18} />
              </button>
              <button
                type="button"
                className="reel-modal__step"
                onClick={() =>
                  setActiveReelIdx((prev) => (prev === null ? 0 : (prev + 1) % REEL_ITEMS.length))
                }
                aria-label="Next reel"
              >
                <ChevronRight size={18} />
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
