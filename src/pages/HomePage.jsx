import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ArrowUpRight, Sparkles } from 'lucide-react';
import { RESTAURANT } from '../data/restaurant';
import { SIGNATURE_PREVIEW_DISHES } from '../data/menuData';
import { BotanicalCorner, BotanicalDivider } from '../components/BotanicalAccent';
import { ReservationCTA } from '../components/ReservationCTA';
import { LocationSection } from '../components/LocationSection';
import { Reveal } from '../components/Reveal';

import heroFireImg from '../assets/photos/hero-fire-grill.jpg';
import diningWideImg from '../assets/photos/restaurant-dining-wide.webp';
import curriesFeastImg from '../assets/photos/curries-feast.jpg';
import coastalSurmaiImg from '../assets/photos/coastal-surmai-feast.jpg';
import tandooriPomfretImg from '../assets/photos/tandoori-pomfret.jpg';
import charcoalPrawnsImg from '../assets/photos/charcoal-prawns.jpg';
import seekhKebabsImg from '../assets/photos/seekh-kebabs.jpg';
import handiBiryaniImg from '../assets/photos/handi-biryani.jpg';
import thaliFeastImg from '../assets/photos/thali-feast.jpg';
import restaurantTablesImg from '../assets/photos/restaurant-tables.jpg';
import restaurantBarImg from '../assets/photos/restaurant-bar.webp';
import restaurantLiveKitchenImg from '../assets/photos/restaurant-live-kitchen.webp';

import './HomePage.css';

export function HomePage() {
  useEffect(() => {
    document.title = 'SEA.FIRE.SALT. – Live Kitchen & Bar | Thane West';
  }, []);

  const featuredVisualDishes = SIGNATURE_PREVIEW_DISHES.slice(0, 4);
  const featuredLedgerDishes = SIGNATURE_PREVIEW_DISHES.slice(4);

  return (
    <div className="home-page">
      {/* 1. Full-Screen Cinematic Hero */}
      <section className="hero">
        <div className="hero__media" aria-hidden="true">
          <img
            src={heroFireImg}
            alt="Chargrilled tandoori preparations sizzling over live flames at SEA.FIRE.SALT."
            fetchPriority="high"
          />
          <div className="hero__scrim" />
        </div>

        <div className="container hero__content">
          <div className="hero__text-group">
            <span className="eyebrow eyebrow--light">
              Oracle Business Hub · Wagle Estate, Thane West
            </span>
            <h1 className="hero__title">Where Flavour Meets Fire.</h1>
            <p className="hero__subtitle">
              An experience worth savouring. Discover exceptional flavours, vibrant dining and unforgettable moments at Sea.Fire.Salt.
            </p>
            <div className="hero__actions">
              <Link to="/menu" className="btn btn--ivory">
                Explore Our Menu
                <ArrowRight size={15} />
              </Link>
              <a
                href={RESTAURANT.getWhatsAppUrl()}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn--plum"
              >
                Reserve a Table
                <ArrowUpRight size={15} />
              </a>
            </div>
          </div>

          <div className="hero__footer-strip">
            <span>SEA.FIRE.SALT. · Live Kitchen &amp; Bar</span>
            <span className="hero__service-pill">Great Service, No Service Charge</span>
          </div>
        </div>
      </section>

      {/* 2. Introduction Split Layout */}
      <section className="intro-section">
        <BotanicalCorner position="top-right" className="intro-section__botanical" />
        <div className="container">
          <div className="intro-section__grid">
            <Reveal className="intro-section__copy">
              <span className="eyebrow">Live Kitchen &amp; Bar</span>
              <h2 className="intro-section__heading">
                The Art of Exceptional Dining
              </h2>
              <p className="intro-section__lead">
                Created to bring together thoughtful cuisine, attentive hospitality, and a vibrant dining atmosphere, Sea.Fire.Salt. pairs coastal inspirations with live clay-oven craft and regional Indian flavours.
              </p>
              <p className="intro-section__body">
                From fresh seafood selections and charcoal-kissed kebabs to slow-simmered curries, aromatic dum biryanis, traditional thalis, and a full bar, every dish is prepared to be shared and savoured at leisure in the heart of Wagle Estate.
              </p>
              <div className="intro-section__note">
                <BotanicalDivider />
                <p>
                  &ldquo;We believe in great service, not in service charge.&rdquo;
                </p>
              </div>
              <div>
                <Link to="/about-us" className="btn btn--outline-forest">
                  Discover Our Story
                  <ArrowRight size={15} />
                </Link>
              </div>
            </Reveal>

            <Reveal delay={120} className="intro-section__media">
              <div className="intro-media-stack">
                <figure className="intro-media-stack__primary">
                  <img
                    src={diningWideImg}
                    alt="SEA.FIRE.SALT. dining room with timber beams, hanging glass lanterns, and live kitchen window"
                  />
                </figure>
                <figure className="intro-media-stack__inset">
                  <img
                    src={curriesFeastImg}
                    alt="Regional curries, tandoori specialties, basmati rice, and house chutneys"
                  />
                </figure>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* 3. Dining Experiences: Three Distinct Editorial Sections */}
      <section className="experiences-section">
        <div className="container">
          <Reveal className="experiences-section__header">
            <span className="eyebrow">Three Culinary Pillars</span>
            <h2 className="experiences-section__title">Dining Experiences</h2>
          </Reveal>
        </div>

        {/* Experience 1: From the Sea */}
        <article className="exp-band exp-band--sea">
          <div className="container exp-band__grid">
            <Reveal className="exp-band__media exp-band__media--pair">
              <figure className="exp-band__img-main">
                <img
                  src={coastalSurmaiImg}
                  alt="Coastal kingfish steak plated over spiced saffron rice and prawns with green and red chutneys"
                  loading="lazy"
                />
              </figure>
              <figure className="exp-band__img-sub">
                <img
                  src={tandooriPomfretImg}
                  alt="Whole tandoori pomfret served on slate with mint chutney and pickled onions"
                  loading="lazy"
                />
              </figure>
            </Reveal>

            <Reveal delay={100} className="exp-band__copy">
              <span className="exp-band__index">01 / Sea</span>
              <h3 className="exp-band__heading">From the Sea</h3>
              <p className="exp-band__text">
                Coastal-inspired creations celebrating fresh catch—from crisp Mumbai-style Bombaa and Bharlele Paplet to Tandoori Rangeen Kolmi, Sankheshwari Chilli Crab, and coconut-rich Malwani &amp; Malabar curries.
              </p>
              <Link to="/menu#seafood-specialities" className="exp-band__link">
                Explore Seafood Specialities
                <ArrowRight size={15} />
              </Link>
            </Reveal>
          </div>
        </article>

        {/* Experience 2: From the Fire */}
        <article className="exp-band exp-band--fire">
          <div className="container exp-band__grid exp-band__grid--reversed">
            <Reveal delay={100} className="exp-band__copy">
              <span className="exp-band__index exp-band__index--light">02 / Fire</span>
              <h3 className="exp-band__heading exp-band__heading--light">From the Fire</h3>
              <p className="exp-band__text exp-band__text--light">
                Live clay-oven roasts and open charcoal grills—featuring smoky Tandoori Komdi, Tangdi Cha Gho, Peeli Mirch Ka Jhinga, Mutton Boti Kebab, and fresh catch seared to order with house marinations.
              </p>
              <Link to="/menu#non-vegetarian-starters" className="exp-band__link exp-band__link--light">
                Explore Grills &amp; Kebabs
                <ArrowRight size={15} />
              </Link>
            </Reveal>

            <Reveal className="exp-band__media exp-band__media--pair-portrait">
              <figure className="exp-band__img-tall">
                <img
                  src={charcoalPrawnsImg}
                  alt="Skewered prawns grilling over glowing charcoal embers"
                  loading="lazy"
                />
              </figure>
              <figure className="exp-band__img-tall">
                <img
                  src={seekhKebabsImg}
                  alt="Charcoal-seared seekh kebabs smoking on iron skewers"
                  loading="lazy"
                />
              </figure>
            </Reveal>
          </div>
        </article>

        {/* Experience 3: Beyond the Ordinary */}
        <article className="exp-band exp-band--beyond">
          <div className="container exp-band__grid">
            <Reveal className="exp-band__media exp-band__media--pair">
              <figure className="exp-band__img-main">
                <img
                  src={thaliFeastImg}
                  alt="Traditional Indian meal spread with breads, dal, curries, and rice"
                  loading="lazy"
                />
              </figure>
              <figure className="exp-band__img-sub">
                <img
                  src={handiBiryaniImg}
                  alt="Saffron and herb-garnished dum biryani served in brass handis"
                  loading="lazy"
                />
              </figure>
            </Reveal>

            <Reveal delay={100} className="exp-band__copy">
              <span className="exp-band__index">03 / Salt &amp; Craft</span>
              <h3 className="exp-band__heading">Beyond the Ordinary</h3>
              <p className="exp-band__text">
                Hearty regional Indian mains, aromatic dum biryanis, complete Maharashtrian thalis, vegetarian favourites like Dalimbi Misal and Bharli Wangi, and house desserts including Sizzling Puranpoli.
              </p>
              <Link to="/menu#biryani-thali-and-rice" className="exp-band__link">
                Explore Mains, Biryani &amp; Desserts
                <ArrowRight size={15} />
              </Link>
            </Reveal>
          </div>
        </article>
      </section>

      {/* 4. Signature Menu Preview */}
      <section className="signature-section">
        <div className="container">
          <Reveal className="signature-section__header">
            <div>
              <span className="eyebrow">Curated Selections</span>
              <h2 className="signature-section__heading">Signature Menu Preview</h2>
              <p className="signature-section__sub">
                Selected favourites directly from our kitchen menu—coastal signatures, slow-cooked regional mains, and house desserts.
              </p>
            </div>
            <Link to="/menu" className="btn btn--plum">
              View Full Menu
              <ArrowRight size={15} />
            </Link>
          </Reveal>

          <div className="signature-grid">
            {featuredVisualDishes.map((dish, idx) => (
              <Reveal key={dish.name} delay={idx * 70} className="signature-card">
                <div className="signature-card__media">
                  <img src={dish.image} alt={dish.imageAlt} loading="lazy" />
                </div>
                <div className="signature-card__body">
                  <div className="signature-card__meta">
                    <span className="signature-card__cat">{dish.category}</span>
                    <span
                      className={`diet-mark diet-mark--${dish.diet}`}
                      title={dish.diet === 'veg' ? 'Vegetarian' : 'Non-Vegetarian'}
                    />
                  </div>
                  <div className="signature-card__row">
                    <h3 className="signature-card__name">{dish.name}</h3>
                    <span className="signature-card__price">{dish.price}</span>
                  </div>
                  <p className="signature-card__desc">{dish.description}</p>
                </div>
              </Reveal>
            ))}
          </div>

          <Reveal className="signature-ledger">
            {featuredLedgerDishes.map((dish) => (
              <div key={dish.name} className="signature-ledger__item">
                <div className="signature-ledger__left">
                  <span
                    className={`diet-mark diet-mark--${dish.diet}`}
                    title={dish.diet === 'veg' ? 'Vegetarian' : 'Non-Vegetarian'}
                  />
                  <div>
                    <div className="signature-ledger__title-line">
                      <h3 className="signature-ledger__name">{dish.name}</h3>
                      {dish.isChefSpecial && (
                        <span className="chef-badge">
                          <Sparkles size={11} />
                          Chef&apos;s Special
                        </span>
                      )}
                    </div>
                    <p className="signature-ledger__desc">{dish.description}</p>
                  </div>
                </div>
                <span className="signature-ledger__price">{dish.price}</span>
              </div>
            ))}
          </Reveal>
        </div>
      </section>

      {/* 5. Restaurant Ambience */}
      <section className="ambience-section">
        <div className="container">
          <Reveal className="ambience-section__header">
            <span className="eyebrow">The Space</span>
            <h2 className="ambience-section__heading">More Than Just a Meal.</h2>
            <p className="ambience-section__text">
              An atmosphere designed for memorable dining experiences.
            </p>
          </Reveal>

          <div className="ambience-mosaic">
            <Reveal className="ambience-mosaic__hero">
              <img
                src={restaurantLiveKitchenImg}
                alt="High-ceilinged dining room at SEA.FIRE.SALT. featuring hanging greenery, lantern lighting, and glass view into the live kitchen"
                loading="lazy"
              />
              <span className="ambience-mosaic__tag">Dining Hall &amp; Live Kitchen Window</span>
            </Reveal>

            <Reveal delay={90} className="ambience-mosaic__side">
              <figure className="ambience-mosaic__tile">
                <img
                  src={restaurantTablesImg}
                  alt="Warm evening table settings and upholstered booths beside tall French-pane windows"
                  loading="lazy"
                />
                <figcaption>Evening Table Settings</figcaption>
              </figure>
              <figure className="ambience-mosaic__tile">
                <img
                  src={restaurantBarImg}
                  alt="Backlit marble and timber bar counter with hanging brass greenery racks at SEA.FIRE.SALT."
                  loading="lazy"
                />
                <figcaption>The Bar Counter</figcaption>
              </figure>
            </Reveal>
          </div>
        </div>
      </section>

      {/* 6. Reservation CTA */}
      <ReservationCTA
        heading="Your Table Awaits."
        text="Make your next dining experience memorable."
        primaryLabel="Reserve a Table"
      />

      {/* 7. Location Preview */}
      <LocationSection />
    </div>
  );
}

