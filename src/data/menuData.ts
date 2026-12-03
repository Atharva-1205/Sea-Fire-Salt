import type { KitchenMenuCategory, SignaturePreviewDish } from '../types/menu';

import paneerTikkaImg from '../assets/photos/paneer-tikka.jpg';
import seekhKebabsImg from '../assets/photos/seekh-kebabs.jpg';
import coastalSurmaiImg from '../assets/photos/coastal-surmai-feast.jpg';
import tandooriPomfretImg from '../assets/photos/tandoori-pomfret.jpg';
import coastalFishFryImg from '../assets/photos/coastal-fish-fry.jpg';
import charcoalPrawnsImg from '../assets/photos/charcoal-prawns.jpg';
import curriesFeastImg from '../assets/photos/curries-feast.jpg';
import handiBiryaniImg from '../assets/photos/handi-biryani.jpg';
import thaliOverheadImg from '../assets/photos/thali-overhead.jpg';
import phirneeDessertImg from '../assets/photos/phirnee-dessert.jpg';

export const MENU_CATEGORIES: KitchenMenuCategory[] = [
  {
    id: 'soups-and-starters',
    label: 'Soups & Starters',
    originalTitle: 'SOUP & STARTERS',
    eyebrow: 'First Course',
    intro:
      'Coastal broths, comforting Maharashtrian saar, and slow-simmered stocks to open the palate.',
    items: [
      {
        name: 'Tomato Saar',
        price: '199',
        diet: 'veg',
        description:
          'Classical tomato broth with tempering of mustard curry leaves and fresh coconut',
      },
      {
        name: 'Makai Palak Shorba',
        price: '199',
        diet: 'veg',
        description: 'Combination of corn kernels and Spinach with Spices',
      },
      {
        name: 'Kothimbir Ani Alyacha Chicken Soup',
        price: '209',
        diet: 'non-veg',
        description: 'Chicken mince braised with coriander roots and ginger',
      },
      {
        name: 'Muttonache Alni',
        price: '229',
        diet: 'non-veg',
        description:
          'Nutritious mutton stock full of protein energy flavored with brown onion, coriander and lemon',
      },
      {
        name: 'Crab Cream Soup',
        price: '249',
        diet: 'non-veg',
        description: 'Creamy soup with crab chunks, egg drop and burnt garlic',
      },
      {
        name: "Chef's Special Soup",
        price: '199 / 229 / 249',
        diet: 'both',
        isChefSpecial: true,
        description:
          'Creamy textured subtle soup with choice of vegetable, chicken or prawns',
      },
    ],
  },
  {
    id: 'vegetarian-starters',
    label: 'Vegetarian Starters',
    originalTitle: 'Starter · Veg.',
    eyebrow: 'From the Tandoor & Pan',
    intro:
      'Regional Maharashtrian bites, tandoori paneer, and chargrilled skewers crafted for sharing.',
    image: paneerTikkaImg,
    imageAlt: 'Chargrilled paneer tikka skewers with roasted peppers and chutney',
    items: [
      {
        name: 'Akola Mirchi Wada',
        price: '269',
        diet: 'veg',
        description:
          'Bhavnagri mirch stuffed with crispy potato and chargrilled with besan',
      },
      {
        name: 'Bhendi Sholapuri',
        price: '279',
        diet: 'veg',
        description: 'Tangy and crispy lady finger delicacy',
      },
      {
        name: 'Sigri Ke Khumb',
        price: '349',
        diet: 'veg',
        description:
          'Mushrooms stuffed and marinated in red spicy masala finished in tandoor',
      },
      {
        name: 'Shevga Fry',
        price: '299',
        diet: 'veg',
        isChefSpecial: true,
        description:
          'Drumsticks tossed with house speciality marathwada black masala',
      },
      {
        name: 'Corn Club Kebab',
        price: '329',
        diet: 'veg',
        description:
          'Corn mince mixed with spices and sesame and cooked on chargrilled with lemony zing',
      },
      {
        name: 'Saunfiya Paneer Tikka',
        price: '359',
        diet: 'veg',
        description: 'Saunf scented aromatic spiced paneer tikka',
      },
      {
        name: 'Shakarkandi Spiced',
        price: '329',
        diet: 'veg',
        description: 'Shakarkand marinated with dry pepper rub. And barbequed',
      },
      {
        name: 'Dajiba',
        price: '329',
        diet: 'veg',
        isChefSpecial: true,
        description: 'Crispy crushed corriander babycorn',
      },
      {
        name: 'Classic Paneer Tikka',
        price: '359',
        diet: 'veg',
        description:
          'Soft cheese kebab grilled and coated with our inhouse special rub',
      },
      {
        name: 'Veg Gilafi Seekh',
        price: '329',
        diet: 'veg',
        description: 'Mix veg seekh kebab coated with colour peppers',
      },
      {
        name: 'Paneer Ani Pineapple Tikka',
        price: '389',
        diet: 'veg',
        description:
          'Combination of cheesy and tangy flavors of paneer and pineapple grilled over charcoal',
      },
      {
        name: 'Mumbai Bruschetta',
        price: '329',
        diet: 'veg',
        description:
          'Stuffed potatoes in creamy garlic veggies and chargrilled',
      },
    ],
  },
  {
    id: 'non-vegetarian-starters',
    label: 'Non-Vegetarian Starters',
    originalTitle: 'Starter · Non-Veg',
    eyebrow: 'Charcoal & Clay Oven',
    intro:
      'Smoky tandoor roasts, coastal-spiced chicken drumsticks, Solapuri fry, and Nawabi mutton kebabs.',
    image: seekhKebabsImg,
    imageAlt: 'Smoky seekh kebabs grilling over glowing charcoal embers',
    items: [
      {
        name: 'Tandoori Komdi',
        price: '389',
        diet: 'non-veg',
        description:
          'Classic tandoori: chicken marinated in different spices and roasted in tandoor',
      },
      {
        name: 'Komdiche Lolipop',
        price: '389',
        diet: 'non-veg',
        description: 'All time favourite lollipop cooked in Indian clay oven',
      },
      {
        name: 'Chicken Tikka Lajawab',
        price: '389',
        diet: 'non-veg',
        description: 'Our take on the classic chicken tikka',
      },
      {
        name: 'Garlic fry chicken',
        price: '379',
        diet: 'non-veg',
        description: 'Crispy chicken tossed with crunchy garlic',
      },
      {
        name: 'Murgh Cafreal',
        price: '379',
        diet: 'non-veg',
        description:
          'Roasted chicken pieces cooked in a special gomantak green masala served sukka style',
      },
      {
        name: 'Kadi Patta Murgh Kebab',
        price: '389',
        diet: 'non-veg',
        description: 'Curry leaves scented chicken morsels in subtle seasonings',
      },
      {
        name: 'Hajari Kebab',
        price: '389',
        diet: 'non-veg',
        description: 'Chicken roasted with green chilly cheese and cream',
      },
      {
        name: 'Chicken Sholey kebab',
        price: '409',
        diet: 'non-veg',
        description:
          'Succulent chicken fillet wrapped in egg white foam and flambe with brandy',
      },
      {
        name: 'Chicken Malai Tikka',
        price: '389',
        diet: 'non-veg',
        description:
          'Chicken cubes marinated with black pepper, malai & spices roasted in classic tandoor',
      },
      {
        name: 'Murgh Seekh Kebab',
        price: '399',
        diet: 'non-veg',
        description:
          'Minced chicken mixed with special spices and baked on charcoal grill',
      },
      {
        name: 'Tangdi Cha Gho',
        price: '449',
        diet: 'non-veg',
        isChefSpecial: true,
        description:
          'Chicken drumsticks coated in a mix of fresh coastal curry paste',
      },
      {
        name: 'Chicken Assorted Plattar',
        price: '1599',
        diet: 'non-veg',
        description: 'A platter of assorted chicken kebab platter.',
      },
      {
        name: 'Mutton Boti Kebab',
        price: '579',
        diet: 'non-veg',
        description:
          'Skewered black peppercorn spiced mutton cubes with red onion and peppers with a zesty garlic yogurt sauce',
      },
      {
        name: 'Sukka Mutton Solapuri',
        price: '599',
        diet: 'non-veg',
        isChefSpecial: true,
        description: 'Blackened chilli fry and dry coconut mix mutton pieces',
      },
      {
        name: 'Kheema Goli Kebab',
        price: '599',
        diet: 'non-veg',
        description:
          'Minced mutton dumplings with aromatic spices and pan seared',
      },
      {
        name: 'Galauti Kebab',
        price: '699',
        diet: 'non-veg',
        description: 'Minced mutton kebab cooked in nawabi spices',
      },
      {
        name: 'Non Veg Kebab (Mix)',
        price: '2199',
        diet: 'non-veg',
        description:
          'A platter of prawns koliwada, tangdi cha gho, goli kebab, Tilli fish tikka, half tandoori chicken all our house specialities',
      },
    ],
  },
  {
    id: 'seafood-specialities',
    label: 'Seafood Specialities',
    originalTitle: 'Seafood Specialities · BBQ / Tawa & Coastal Curries',
    eyebrow: 'From the Sea',
    intro:
      'Coastal catches fried crisp, finished in the tandoor or chargrilled over BBQ & Tawa, alongside Malvani, Malabar, and Konkan curries.',
    image: tandooriPomfretImg,
    imageAlt: 'Whole tandoori pomfret plated with mint chutney and pickled onions',
    secondaryImage: charcoalPrawnsImg,
    secondaryImageAlt: 'Skewered prawns grilling over glowing charcoal smoke',
    marinationsNote: [
      { name: 'Peri - Peri', isChefSpecial: true },
      { name: 'Harissa', isChefSpecial: false },
      { name: 'Mustard', isChefSpecial: false },
      { name: 'Malai and Dahi', isChefSpecial: false },
    ],
    items: [
      {
        name: 'Bombaa',
        price: '389',
        diet: 'non-veg',
        isChefSpecial: true,
        subgroup: 'Coastal Starters',
        description: "Crispy fried mumbai's favourite bombay duck",
      },
      {
        name: 'Vesave',
        price: '549',
        diet: 'non-veg',
        subgroup: 'Coastal Starters',
        description: 'Authentic crispy surmai coated with gram flour',
      },
      {
        name: 'Tandoori Rangeen Kolmi',
        price: '589',
        diet: 'non-veg',
        isChefSpecial: true,
        subgroup: 'Coastal Starters',
        description: 'Our speciality of tiger prawns with three marinations',
      },
      {
        name: 'Peeli Mirch Ka Jhinga',
        price: '579',
        diet: 'non-veg',
        subgroup: 'Coastal Starters',
        description:
          'Char grilled prawn marinated with sun dried yellow chilly',
      },
      {
        name: 'Jhinga Koliwada',
        price: '579',
        diet: 'non-veg',
        subgroup: 'Coastal Starters',
        description: 'Crispy coated prawns in popular koli style of mumbai',
      },
      {
        name: 'Prawn Butter Pepper Garlic',
        price: '599',
        diet: 'non-veg',
        subgroup: 'Coastal Starters',
        description: 'Succulent prawns tossed with butter - pepper and garlic',
      },
      {
        name: 'Tilli Fish Tikka (Basa / Rawas)',
        price: '499 / 599',
        diet: 'non-veg',
        subgroup: 'Coastal Starters',
        description: 'Tandoori fish coated with sesame seeds',
      },
      {
        name: 'Fish Tikka Zhanzhanit (Rawas)',
        price: '649',
        diet: 'non-veg',
        subgroup: 'Coastal Starters',
        description: 'Chargrilled super hot tikkas with a hint of yoghurt',
      },
      {
        name: 'Bharlele Paplet',
        price: '999',
        diet: 'non-veg',
        isChefSpecial: true,
        subgroup: 'Coastal Starters',
        description:
          'Medium pomfret stuffed with green chutney tiny shrimps and crumb fried.',
      },
      {
        name: 'Sankheshwari Chilli Crab',
        price: 'APC',
        diet: 'non-veg',
        isChefSpecial: true,
        subgroup: 'Coastal Starters',
        description:
          'Crab tossed in house speciality chilli garlic & tomato sauce',
      },
      {
        name: 'Rangdaa Tandoori Crab',
        price: 'APC',
        diet: 'non-veg',
        subgroup: 'Coastal Starters',
        description:
          'Whole crab cooked in tandoor with yoghurt, bedgi mirch and green garlic',
      },
      {
        name: 'Patrani Macchi (Pomfret)',
        price: 'APC',
        diet: 'non-veg',
        subgroup: 'Coastal Starters',
        description:
          'Dikra nu passand, sweet parsi chutney marinated pomfret wrapped in banana leaf',
      },
      {
        name: 'Seafood Specialities BBQ / Tawa',
        price: 'APC',
        diet: 'non-veg',
        isChefSpecial: true,
        subgroup: 'BBQ / Tawa (Fresh Catch)',
        description:
          'Choose from the fresh catch of the day and cooked over chargrill. (Surmai / Pomfret / Rawas / Prawns / Jithada / Crab). Choice of Marinations: Peri - Peri (Chef Special), Harissa, Mustard, Malai and Dahi.',
      },
      {
        name: 'Tisrya Che Kalvan',
        price: '359',
        diet: 'non-veg',
        subgroup: 'Coastal Mains & Curries',
      },
      {
        name: 'Tisryache Sukhe',
        price: '409',
        diet: 'non-veg',
        subgroup: 'Coastal Mains & Curries',
      },
      {
        name: 'Prawns Yellow Curry',
        price: '529',
        diet: 'non-veg',
        isChefSpecial: true,
        subgroup: 'Coastal Mains & Curries',
        description: 'Prawns tossed in yellow coastal curry',
      },
      {
        name: 'Prawns Masala',
        price: '529',
        diet: 'non-veg',
        isChefSpecial: true,
        subgroup: 'Coastal Mains & Curries',
        description: 'Masala prawns in home made spice',
      },
      {
        name: 'Malwani Fish Curry (Surmai / Rawas / Pomfret)',
        price: '549 / 549 / APC',
        diet: 'non-veg',
        subgroup: 'Coastal Mains & Curries',
        description:
          'Seasonal fish cooked in traditional malvani masala and coconut based curry',
      },
      {
        name: 'Surmai Balti curry',
        price: '649',
        diet: 'non-veg',
        subgroup: 'Coastal Mains & Curries',
        description:
          'From the kitchens of royal houses the taste the original balti curry with kingfish',
      },
      {
        name: 'Malbar Fish Curry (Rawas)',
        price: '649',
        diet: 'non-veg',
        subgroup: 'Coastal Mains & Curries',
        description:
          'Try the coconut and chilly based curry with a twist of flavours from the Malabar coast',
      },
      {
        name: 'Dahi Macch',
        price: '749',
        diet: 'non-veg',
        subgroup: 'Coastal Mains & Curries',
        description:
          'Madras curry powder spiced marinated fish in yoghurt Pomfret',
      },
      {
        name: 'Paplet Chi Amti',
        price: '749',
        diet: 'non-veg',
        isChefSpecial: true,
        subgroup: 'Coastal Mains & Curries',
        description:
          'Pomfret curry in thick coconut gravy with a mesmerizing taste',
      },
    ],
  },
  {
    id: 'vegetarian-main-course',
    label: 'Vegetarian Main Course',
    originalTitle: 'MAINS · Veg.',
    eyebrow: 'Regional & Classic Mains',
    intro:
      'Kolhapur lentils, Khandeshi spices, stuffed Maharashtrian brinjals, and velvety paneer gravies.',
    image: curriesFeastImg,
    imageAlt: 'Curated spread of regional Indian curries, rice, and chutneys',
    items: [
      {
        name: 'Akkha Masoor',
        price: '349',
        diet: 'veg',
        description:
          'Speciality of kolhapur lentils mixed with dry mix of onion tomatoes and fresh coconut',
      },
      {
        name: 'Shev Bhaji',
        price: '349',
        diet: 'veg',
        description:
          'Shev cooked in khandeshi black spices and spicy red gravy',
      },
      {
        name: 'Amchoori Bhendi',
        price: '349',
        diet: 'veg',
        description:
          'Okra packed with a tangy mélange of mango powder and freshly roasted spices, stir-fried with kadai masala',
      },
      {
        name: 'Methi Chaman',
        price: '359',
        diet: 'veg',
        description:
          'Chopped fenugreek leaves and grated paneer with delicious green gravy',
      },
      {
        name: 'Vegetable Kolhapuri',
        price: '379',
        diet: 'veg',
        description:
          'Spicy coconut flavored vegetable preparation traditional from kolhapur',
      },
      {
        name: 'Dalimbi Misal',
        price: '389',
        diet: 'veg',
        isChefSpecial: true,
        description:
          'Traditional bitter bean curry with variety of toppings like burnt garlic, sevai noodles, chopped green chilies and brown onion',
      },
      {
        name: 'Bharli Wangi',
        price: '389',
        diet: 'veg',
        description: 'Authentic maharashtrian style stuffed brinjals',
      },
      {
        name: 'Palak Paneer',
        price: '389',
        diet: 'veg',
        description: 'Indian cottage cheese cooked in rich gravy of palak',
      },
      {
        name: 'Subzi Meloni',
        price: '389',
        diet: 'veg',
        description: 'Mix vegetables and greens tossed in khorma gravy',
      },
      {
        name: 'Moti Masala',
        price: '399',
        diet: 'veg',
        isChefSpecial: true,
        description: 'Cottage cheese koftas tossed in aromatic Indian gravy',
      },
      {
        name: 'Paneer Tawa Masala',
        price: '409',
        diet: 'veg',
        description:
          'Cottage cheese cubes tossed in Indian kadhai mix of spices',
      },
      {
        name: 'Methi Malai Mutter',
        price: '409',
        diet: 'veg',
        description: 'A rich nutritious methi and mutter creamy gravy',
      },
      {
        name: 'Kaju Masala',
        price: '429',
        diet: 'veg',
        isChefSpecial: true,
        description:
          'A unique preparation of cashewnuts and coconut masala',
      },
      {
        name: 'Paneer Ajanta',
        price: '429',
        diet: 'veg',
        description:
          'Cottage cheese grilled in tandoor & tossed in tomato based gravy',
      },
      {
        name: 'Paneer Lababdar',
        price: '439',
        diet: 'veg',
        description:
          'Cottage cheese tossed in creamy tomato makhani and Indian gravy',
      },
    ],
  },
  {
    id: 'non-vegetarian-main-course',
    label: 'Non-Vegetarian Main Course',
    originalTitle: 'MAINS · Non-Veg',
    eyebrow: 'Rich Gravies & Regional Classics',
    intro:
      'Slow-simmered ghati rassa, Malwani chicken curries, Nawabi kormas, and Solapuri kala masala mutton.',
    image: coastalFishFryImg,
    imageAlt: 'Spiced regional coastal preparation served in a steel bowl',
    items: [
      {
        name: 'Butter Chicken',
        price: '409',
        diet: 'non-veg',
        description:
          'All time favorite chicken in a creamy and buttery tomato gravy',
      },
      {
        name: 'Chicken Korma',
        price: '429',
        diet: 'non-veg',
        description: 'Chicken cooked with aromatic north indian korma',
      },
      {
        name: 'Murgh Awadhi Korma',
        price: '439',
        diet: 'non-veg',
        description: 'Succulent chicken cooked with creamy dryfruit gravy',
      },
      {
        name: 'Chicken Changezi',
        price: '439',
        diet: 'non-veg',
        isChefSpecial: true,
        description: 'Chicken morsels cooked in nawabi style',
      },
      {
        name: 'Malwani Style Chicken Curry',
        price: '449',
        diet: 'non-veg',
        description:
          'Chicken cooked in special coconut based curry from the villages of malvan',
      },
      {
        name: 'Chicken Spice Roast',
        price: '449',
        diet: 'non-veg',
        isChefSpecial: true,
        description:
          'Roast chicken served in sankeshwari chili and cinnamon spice gravy',
      },
      {
        name: 'Gaoran Chicken Rassa',
        price: '449',
        diet: 'non-veg',
        description:
          "Country special chicken in ghati masala from our magnificent ghat's",
      },
      {
        name: 'Methi Murgh',
        price: '459',
        diet: 'non-veg',
        description:
          'Stunning combination of chicken and fenugreek infused together',
      },
      {
        name: 'Lavni Chicken',
        price: '479',
        diet: 'non-veg',
        isChefSpecial: true,
        description:
          'Saffron scented chicken gravy in colorful blend of spinach, coriander, tomatoes and bell peppers',
      },
      {
        name: 'Mutton Kaleji Tawa Fry',
        price: '489',
        diet: 'non-veg',
        description: 'Wada special and kaleji masala tawa fried',
      },
      {
        name: 'Bheja Tawa Fry',
        price: '499',
        diet: 'non-veg',
        isChefSpecial: true,
        description: 'Chef special bheja made in our inhouse special spices',
      },
      {
        name: 'Bhuna Ghosht',
        price: '549',
        diet: 'non-veg',
        description: 'Mutton slow cooked in kadai with whole spices',
      },
      {
        name: 'Mutton Tawa Fry Tak-a-Tak',
        price: '549',
        diet: 'non-veg',
        description: 'Dry mutton fried with house special tawa masala',
      },
      {
        name: 'Mutton Roganjosh',
        price: '549',
        diet: 'non-veg',
        description:
          'Aromatic mutton curry with flavor of saunth and Kashmiri chillies (signature kashmiri delicacy)',
      },
      {
        name: 'Kalya Masalyacha Solapuri mutton',
        price: '589',
        diet: 'non-veg',
        isChefSpecial: true,
        description:
          'Mutton cooked in the authentic and traditional kala (black) masala from the depths of Maharashtra',
      },
      {
        name: 'Ghosht Khaliya',
        price: '549',
        diet: 'non-veg',
        description:
          'Nawabi mutton curry with garlic and Tempered with ghee',
      },
      {
        name: 'Mutton Handi',
        price: '599',
        diet: 'non-veg',
        description: 'Mint scented tangy mutton masala',
      },
      {
        name: 'Kheema Parsundi',
        price: '649',
        diet: 'non-veg',
        isChefSpecial: true,
        description:
          'Kheema baked with fried eggs and spiced with brown onions and fragrant wada mixture',
      },
    ],
  },
  {
    id: 'biryani-thali-and-rice',
    label: 'Biryani, Thali & Rice',
    originalTitle: 'BIRYANI, THALI & RICE DAL',
    eyebrow: 'Dum Rice & Regional Platters',
    intro:
      "A classic combination of aromatic Basmati rice with meat or vegetables cooked on 'Dum' with saffron, cardamom and mint, served with raita — alongside complete Maharashtrian thalis.",
    image: handiBiryaniImg,
    imageAlt: 'Aromatic saffron basmati biryani served in brass handis',
    secondaryImage: thaliOverheadImg,
    secondaryImageAlt: 'Traditional Indian thali meal with curries, breads, rice, and sweet',
    items: [
      {
        name: 'Vegetable Biryani',
        price: '349',
        diet: 'veg',
        subgroup: 'Biryani',
        description:
          "Aromatic Basmati rice with vegetables cooked on 'Dum' with saffron, cardamom and mint, served with raita",
      },
      {
        name: 'Shahalyachi Chicken Biryani',
        price: '429',
        diet: 'non-veg',
        isChefSpecial: true,
        subgroup: 'Biryani',
        description:
          "Aromatic Basmati rice with chicken cooked on 'Dum' with saffron, cardamom and mint, served with raita",
      },
      {
        name: 'Mutton Dum Biryani',
        price: '499',
        diet: 'non-veg',
        subgroup: 'Biryani',
        description:
          "Aromatic Basmati rice with mutton cooked on 'Dum' with saffron, cardamom and mint, served with raita",
      },
      {
        name: 'Kolambi Bhat',
        price: '529',
        diet: 'non-veg',
        subgroup: 'Biryani',
        description: 'Coastal style fragrant spiced prawn rice',
      },
      {
        name: 'Shakahari Thali',
        price: '399',
        diet: 'veg',
        subgroup: 'Thali',
        description:
          'Sukhi bhaji, Rassa bhaji, Dal, Farsan, Kurdai, 2 chapati or 1 bhakri/wade, Solkadhi, Masala bhaat/Ambe mohar, Koshimbir, sweet',
      },
      {
        name: 'Chicken Thali',
        price: '449',
        diet: 'non-veg',
        subgroup: 'Thali',
        description:
          'Sukkha chicken, Chicken shorba, Egg masala, 2Chapati/ 1 bhakri/3 Wade, Ambe mohar Bhaat, Raita, Solkadhi, Kurdai, Salad',
      },
      {
        name: 'Mutton Thali',
        price: '599',
        diet: 'non-veg',
        subgroup: 'Thali',
        description:
          'Mutton fry, Kheema kaleji vati, Tambda rassa, Pandhra rassa, 2 chapati/1 bhakri/3 Wade, Ambe mohar Bhaat, Solkadhi, Kurdai, Dahi kanda',
      },
      {
        name: 'Surmai Thali',
        price: '649',
        diet: 'non-veg',
        subgroup: 'Thali',
        description:
          'Surmai fry 1 pc, Bombaa 1 pc, Surmai Fish curry, 2 chapati/ 1 Bhakri/3 Wade, ambe mohar, kurdai, salad, Solkadhi',
      },
      {
        name: 'Pomfret Thali',
        price: 'APC',
        diet: 'non-veg',
        subgroup: 'Thali',
        description:
          'Pomfret fry, Pomfret Fish curry, Ambe Mohar Bhaat, 2 chapati/1 Bhakri/3 Wade, Solkadhi, Salad',
      },
      {
        name: 'Sadha Bhaat (Ambe mohar)',
        price: '149',
        diet: 'veg',
        subgroup: 'Rice',
      },
      {
        name: 'Jeera Rice',
        price: '189',
        diet: 'veg',
        subgroup: 'Rice',
      },
      {
        name: 'Masale Bhat',
        price: '279',
        diet: 'veg',
        subgroup: 'Rice',
      },
      {
        name: 'Dahi Bhat',
        price: '279',
        diet: 'veg',
        subgroup: 'Rice',
      },
    ],
  },
  {
    id: 'dal-and-sides',
    label: 'Dal & Sides',
    originalTitle: 'RICE & DAL · SIDES',
    eyebrow: 'Comforting Lentils & Accompaniments',
    intro:
      'Homestyle tempered dals, Kolhapuri tambada & pandhara rassa wati, and crisp accompaniments.',
    items: [
      {
        name: 'Hinga Cha Varan',
        price: '249',
        diet: 'veg',
        subgroup: 'Dal',
      },
      {
        name: 'Double Dal Tadka',
        price: '249',
        diet: 'veg',
        subgroup: 'Dal',
      },
      {
        name: 'Dal Khichada',
        price: '299',
        diet: 'veg',
        subgroup: 'Dal',
      },
      {
        name: 'Dal Makhani',
        price: '299',
        diet: 'veg',
        subgroup: 'Dal',
      },
      {
        name: 'Masala Peanut',
        price: '129',
        diet: 'veg',
        subgroup: 'Sides',
      },
      {
        name: 'Masala Papad',
        price: '129',
        diet: 'veg',
        subgroup: 'Sides',
      },
      {
        name: 'Green Salad',
        price: '149',
        diet: 'veg',
        subgroup: 'Sides',
      },
      {
        name: 'Kakadi Ani Dalimbyachi Koshimbir',
        price: '159',
        diet: 'veg',
        subgroup: 'Sides',
        description: 'Cucumber and pomegranate salad with crunchy peanuts',
      },
      {
        name: 'Tambada Rassa wati',
        price: '229',
        diet: 'non-veg',
        subgroup: 'Sides',
      },
      {
        name: 'Pandhara Rassa wati',
        price: '179',
        diet: 'non-veg',
        subgroup: 'Sides',
      },
    ],
  },
  {
    id: 'indian-breads',
    label: 'Indian Breads',
    originalTitle: 'BREADS',
    eyebrow: 'Tandoor & Griddle',
    intro:
      'Traditional rice & jowar bhakari, crisp bhajniche wade, and clay-oven baked rotis and naans.',
    items: [
      { name: 'Chapati', price: '30', diet: 'veg' },
      { name: 'Tandalachi Bhakari', price: '39', diet: 'veg' },
      { name: 'Tandoori Roti', price: '49', diet: 'veg' },
      { name: 'Jowar Bhakari', price: '49', diet: 'veg' },
      { name: 'Butter Roti', price: '59', diet: 'veg' },
      { name: 'Naan', price: '69', diet: 'veg' },
      { name: 'Paratha', price: '69', diet: 'veg' },
      { name: 'Laccha Paratha', price: '69', diet: 'veg' },
      { name: 'Butter Naan', price: '79', diet: 'veg' },
      { name: 'Bhajniche Wade', price: '129', diet: 'veg' },
      { name: 'Garlic Naan', price: '129', diet: 'veg' },
      { name: 'Cheese Naan Stuffed', price: '179', diet: 'veg' },
    ],
  },
  {
    id: 'desserts',
    label: 'Desserts',
    originalTitle: 'DESSERTS',
    eyebrow: 'Sweet Finale',
    intro:
      'Maharashtrian classics reimagined alongside chilled saffron phirnee, Mastaani, and warm sizzling plates.',
    image: phirneeDessertImg,
    imageAlt: 'Chilled cardamom and almond Indian pudding topped with nuts',
    items: [
      {
        name: 'Choice of Ice Cream',
        price: '149',
        diet: 'veg',
        description: 'Choose from Mango, Vanilla, Chocolate and Strawberry',
      },
      {
        name: 'Olya Naralache Shikran',
        price: '189',
        diet: 'veg',
        isChefSpecial: true,
        description: 'Tender coconut and banana stew',
      },
      {
        name: 'Kesar Badaam Phirnee',
        price: '199',
        diet: 'veg',
        description: 'Saffron chilled semolina and almond pudding',
      },
      {
        name: 'Mastaani',
        price: '229',
        diet: 'veg',
        isChefSpecial: true,
        description:
          'Super sundae of rose petal ice cream, fruit squash, and dry fruits with basil seeds',
      },
      {
        name: 'Maharashtrian Special Ice-Cream',
        price: '249',
        diet: 'veg',
        isChefSpecial: true,
        description: '(modak / puran poli)',
      },
      {
        name: 'Sizzling Brownie',
        price: '249',
        diet: 'veg',
      },
      {
        name: 'Sizzling Puranpoli',
        price: '279',
        diet: 'veg',
        isChefSpecial: true,
        description: 'Chef Invented sizzling Puranpoli with orange sauce',
      },
    ],
  },
];

export const SIGNATURE_PREVIEW_DISHES: SignaturePreviewDish[] = [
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

