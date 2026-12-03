import { useEffect, useState } from 'react';
import { LiquidMetalButton } from './LiquidMetalButton';
import { PhysicsStickerWall } from './PhysicsStickerWall';
import restaurantDiningWideImg from '../assets/photos/restaurant-dining-wide.webp';
import coastalSurmaiImg from '../assets/photos/coastal-surmai-feast.jpg';
import tandooriPomfretImg from '../assets/photos/tandoori-pomfret.jpg';
import handiBiryaniImg from '../assets/photos/handi-biryani.jpg';
import thaliOverheadImg from '../assets/photos/thali-overhead.jpg';
import './HeroSection.css';

const ROTATING_DISHES = [
  {
    name: 'Coastal Surmai Feast',
    image: coastalSurmaiImg,
    alt: 'Coastal kingfish steak plated over spiced saffron rice and prawns',
  },
  {
    name: 'Whole Tandoori Pomfret',
    image: tandooriPomfretImg,
    alt: 'Whole tandoori pomfret served with mint chutney and pickled onions',
  },
  {
    name: 'Royal Dum Biryani',
    image: handiBiryaniImg,
    alt: 'Saffron and herb-garnished dum biryani served in brass handi',
  },
  {
    name: 'Signature Veg Thali',
    image: thaliOverheadImg,
    alt: 'Traditional Indian thali with naan, curries, basmati rice, and dessert',
  },
];

const DISH_CYCLE_MS = 4500;

export function HeroSection() {
  const [activeDishIndex, setActiveDishIndex] = useState(0);
  const [isPlatePaused, setIsPlatePaused] = useState(false);

  useEffect(() => {
    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (motionQuery.matches || isPlatePaused) return undefined;

    const timer = window.setInterval(() => {
      setActiveDishIndex((prev) => (prev + 1) % ROTATING_DISHES.length);
    }, DISH_CYCLE_MS);

    return () => window.clearInterval(timer);
  }, [isPlatePaused]);

  return (
    <section className="hero-aveline" aria-labelledby="hero-headline">
      {/* SVG ClipPath for the sweeping convex paper curve */}
      <svg className="hero-aveline__defs" width="0" height="0" aria-hidden="true">
        <defs>
          <clipPath id="heroPaperCurve" clipPathUnits="objectBoundingBox">
            <path d="M 0,0 L 0.465,0 C 0.415,0.28 0.415,0.68 0.46,1 L 0,1 Z" />
          </clipPath>
        </defs>
      </svg>

      {/* Right Side: High-Resolution Restaurant Interior Photo (No Mask) */}
      <div className="hero-aveline__photo" aria-hidden="true">
        <img
          src={restaurantDiningWideImg}
          alt="SEA.FIRE.SALT. dining hall with timber ceiling beams, glowing hanging lanterns, and evening table settings"
          width={1200}
          height={800}
          fetchPriority="high"
          decoding="async"
        />
      </div>

      {/* Left Side: Textured Alabaster Paper Panel with Curved Edge */}
      <div className="hero-aveline__paper" aria-hidden="true">
        <div className="hero-aveline__grain" />
      </div>

      {/* Foreground Content */}
      <div className="container hero-aveline__container">
        <div className="hero-aveline__left">
          <p className="hero-aveline__lead hero-stagger hero-stagger--1">
            Authentic Konkan coastal catch, bold Marathi spices and live-fire dining at Oracle Business Hub, Wagle Estate, Thane West.
          </p>

          <div className="hero-aveline__headline-wrap hero-stagger hero-stagger--2">
            <h1 id="hero-headline" className="hero-cinema__title hero-aveline__title">
              <span>KONKAN SEA,</span>
              <span>MARATHI SPICE</span>
              <span>
                &amp; LIVE <em className="hero-aveline__fire">FIRE.</em>
              </span>
            </h1>

            <LiquidMetalButton to="/menu" label="Explore Our Menu" />
          </div>
        </div>
      </div>

      {/* Centerpiece Floating Porcelain Plate with Rotating Signature Dishes */}
      <div
        className="hero-aveline__plate-wrap hero-stagger hero-stagger--3"
        onMouseEnter={() => setIsPlatePaused(true)}
        onMouseLeave={() => setIsPlatePaused(false)}
        onFocus={() => setIsPlatePaused(true)}
        onBlur={() => setIsPlatePaused(false)}
      >
        <div className="hero-aveline__plate-rim">
          <div className="hero-aveline__plate-well">
            <div className={`hero-aveline__plate-spinner ${isPlatePaused ? 'is-paused' : ''}`}>
              {ROTATING_DISHES.map((dish, idx) => (
                <img
                  key={dish.name}
                  src={dish.image}
                  alt={dish.alt}
                  width={800}
                  height={800}
                  loading={idx === 0 ? 'eager' : 'lazy'}
                  decoding="async"
                  className={`hero-aveline__dish ${idx === activeDishIndex ? 'is-active' : ''}`}
                />
              ))}
            </div>
          </div>
        </div>

        <div className="hero-aveline__plate-dots" role="tablist" aria-label="Featured dishes">
          {ROTATING_DISHES.map((dish, idx) => (
            <button
              key={dish.name}
              type="button"
              role="tab"
              aria-selected={idx === activeDishIndex}
              aria-label={`Show ${dish.name}`}
              className={`hero-aveline__dot ${idx === activeDishIndex ? 'is-active' : ''}`}
              onClick={() => setActiveDishIndex(idx)}
            />
          ))}
        </div>
      </div>

      {/* Bottom-left Falling Food Tags (Green Veg + Red Non-Veg) */}
      <PhysicsStickerWall />
    </section>
  );
}
