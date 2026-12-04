import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Sparkles } from 'lucide-react';
import type { SignaturePreviewDish } from '../types/menu';
import { HeroSection } from '../components/HeroSection';
import { StepsFlow } from '../components/StepsFlow';
import { InstagramReelsSection } from '../components/InstagramReelsSection';
import { LocationSection } from '../components/LocationSection';
import { Reveal } from '../components/Reveal';

import coastalSurmaiImg from '../assets/photos/coastal-surmai-feast.jpg';
import charcoalPrawnsImg from '../assets/photos/charcoal-prawns.jpg';
import coastalFishFryImg from '../assets/photos/coastal-fish-fry.jpg';
import handiBiryaniImg from '../assets/photos/handi-biryani.jpg';
import thaliFeastImg from '../assets/photos/thali-feast.jpg';

import './HomePage.css';

const SIGNATURE_PREVIEW_DISHES: SignaturePreviewDish[] = [
  {
    name: 'Tandoori Rangeen Kolmi',
    category: 'Seafood Specialities',
    price: '₹589',
    diet: 'non-veg',
    isChefSpecial: true,
    description: 'Our speciality of tiger prawns with three marinations.',
    image: charcoalPrawnsImg,
    imageAlt: 'Tandoori prawns over charcoal',
  },
  {
    name: 'Paplet Chi Amti',
    category: 'Seafood Specialities',
    price: '₹749',
    diet: 'non-veg',
    isChefSpecial: true,
    description: 'Pomfret curry in thick coconut gravy with a mesmerizing taste.',
    image: coastalSurmaiImg,
    imageAlt: 'Coastal fish preparation with spices and chutneys',
  },
  {
    name: 'Bharlele Paplet',
    category: 'Seafood Specialities',
    price: '₹999',
    diet: 'non-veg',
    isChefSpecial: true,
    description:
      'Medium pomfret stuffed with green chutney, tiny shrimps and crumb fried.',
    image: coastalFishFryImg,
    imageAlt: 'Crispy spiced coastal pomfret fry',
  },
  {
    name: 'Shahalyachi Chicken Biryani',
    category: 'Biryani, Thali & Rice',
    price: '₹429',
    diet: 'non-veg',
    isChefSpecial: true,
    description:
      "Aromatic Basmati rice cooked on 'Dum' with saffron, cardamom and mint, served with raita.",
    image: handiBiryaniImg,
    imageAlt: 'Traditional handi biryani garnished with fresh herbs',
  },
  {
    name: 'Dalimbi Misal',
    category: 'Vegetarian Main Course',
    price: '₹389',
    diet: 'veg',
    isChefSpecial: true,
    description:
      'Traditional bitter bean curry with burnt garlic, sevai noodles, green chilies and brown onion.',
  },
  {
    name: 'Sizzling Puranpoli',
    category: 'Desserts',
    price: '₹279',
    diet: 'veg',
    isChefSpecial: true,
    description: 'Chef invented sizzling Puranpoli with orange sauce.',
  },
];

const CULINARY_PILLARS = [
  {
    tag: 'Sea',
    title: 'From the Sea',
    text: 'Coastal-inspired creations celebrating fresh catch—from crisp Mumbai-style Bombaa and Bharlele Paplet to Tandoori Rangeen Kolmi, Sankheshwari Chilli Crab, and coconut-rich Malwani & Malabar curries.',
    to: '/menu#seafood-specialities',
    linkLabel: 'Explore Seafood Specialities',
    image: coastalSurmaiImg,
    imageAlt:
      'Coastal kingfish steak plated over spiced saffron rice and prawns with green and red chutneys',
  },
  {
    tag: 'Fire',
    title: 'From the Fire',
    text: 'Live clay-oven roasts and open charcoal grills—featuring smoky Tandoori Komdi, Tangdi Cha Gho, Peeli Mirch Ka Jhinga, Mutton Boti Kebab, and fresh catch seared to order with house marinations.',
    to: '/menu#non-vegetarian-starters',
    linkLabel: 'Explore Grills & Kebabs',
    image: charcoalPrawnsImg,
    imageAlt: 'Skewered prawns grilling over glowing charcoal embers',
  },
  {
    tag: 'Salt & Craft',
    title: 'Beyond the Ordinary',
    text: 'Hearty regional Indian mains, aromatic dum biryanis, complete Maharashtrian thalis, vegetarian favourites like Dalimbi Misal and Bharli Wangi, and house desserts including Sizzling Puranpoli.',
    to: '/menu#biryani-thali-and-rice',
    linkLabel: 'Explore Mains, Biryani & Desserts',
    image: thaliFeastImg,
    imageAlt:
      'Traditional Indian meal spread with breads, dal, curries, and rice',
  },
];

export function HomePage() {
  useEffect(() => {
    document.title = 'SEA.FIRE.SALT. – Live Kitchen & Bar | Thane West';
  }, []);

  const featuredVisualDishes = SIGNATURE_PREVIEW_DISHES.slice(0, 4);
  const featuredLedgerDishes = SIGNATURE_PREVIEW_DISHES.slice(4);

  return (
    <div className="home-page">
      {/* 1. Full-Screen Cinematic Hero */}
      <HeroSection />

      {/* 2. Signature Menu Preview */}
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

      {/* 3. Dining Experiences: Three Culinary Pillars (StepsFlow) */}
      <section className="experiences-section">
        <div className="container">
          <Reveal className="experiences-section__header">
            <span className="eyebrow">Three Culinary Pillars</span>
            <h2 className="experiences-section__title">Dining Experiences</h2>
          </Reveal>

          <StepsFlow steps={CULINARY_PILLARS} />
        </div>
      </section>

      {/* 4. Instagram Reels Horizontal Slider */}
      <InstagramReelsSection />

      {/* Location Preview */}
      <LocationSection />
    </div>
  );
}

