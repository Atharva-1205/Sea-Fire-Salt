import { type ComponentType } from 'react';
import { CakeSlice, Fish, LayoutGrid, Martini, Soup, Utensils, Wheat } from 'lucide-react';
import { resolveBackendAssetUrl } from './orderApi';
import type { MenuCatalogCategory, MenuCatalogItem } from '../types/order';

export interface SubCategorySection {
  key: string;
  label: string;
  displayOrder: number;
  items: MenuCatalogItem[];
}

export interface MenuSectionGroupConfig {
  key: string;
  label: string;
  icon: ComponentType<{
    size?: number;
    strokeWidth?: number;
    className?: string;
    'aria-hidden'?: boolean | 'true' | 'false';
  }>;
  slugs: string[];
  isDrink: boolean;
}

export interface RenderedMenuSection {
  key: string;
  label: string;
  icon: MenuSectionGroupConfig['icon'];
  isDrink: boolean;
  sortOrder: number;
  subCategories: SubCategorySection[];
  totalCount: number;
}

const ASSET_PHOTOS = import.meta.glob<string>('../assets/photos/**/*.{jpg,jpeg,png,webp}', {
  eager: true,
  import: 'default',
});

const PHOTO_BY_NAME: Record<string, string> = Object.fromEntries(
  Object.entries(ASSET_PHOTOS).map(([fullPath, modUrl]) => [
    fullPath.split('/').pop() || fullPath,
    modUrl,
  ])
);

/**
 * Resolves dish or drink photos directly from the centralized RMS backend URL,
 * with local bundled asset fallback when matching a filename.
 */
export function resolveMenuPhoto(imageUrl?: string | null, _dishName = ''): string | null {
  const trimmed = typeof imageUrl === 'string' ? imageUrl.trim() : '';

  if (
    trimmed.startsWith('/api/public/media/') ||
    trimmed.startsWith('/uploads/') ||
    trimmed.startsWith('http://') ||
    trimmed.startsWith('https://') ||
    trimmed.startsWith('data:')
  ) {
    return resolveBackendAssetUrl(trimmed);
  }

  if (trimmed) {
    const filename = trimmed.split('/').pop();
    if (filename && PHOTO_BY_NAME[filename]) {
      return PHOTO_BY_NAME[filename];
    }
  }

  return trimmed.startsWith('/') ? trimmed : null;
}

export const BAR_CATEGORY_SLUGS = new Set([
  'cocktails-liit-sangria',
  'whiskey-scotch-single-malt',
  'beer-and-breezers',
  'wines-and-sparkling',
  'vodka-gin-tequila-rum',
  'beverages',
  'mocktails',
]);

export const MAIN_MENU_GROUPS: MenuSectionGroupConfig[] = [
  {
    key: 'soup-and-starters',
    label: 'Soup & Starters',
    icon: Soup,
    slugs: ['soups-and-starters', 'vegetarian-starters', 'non-vegetarian-starters'],
    isDrink: false,
  },
  {
    key: 'mains',
    label: 'Mains',
    icon: Fish,
    slugs: ['seafood-specialities', 'vegetarian-main-course', 'non-vegetarian-main-course'],
    isDrink: false,
  },
  {
    key: 'biryani-thali-and-rice-dal',
    label: 'Biryani, Thali & Rice Dal',
    icon: Utensils,
    slugs: ['biryani-thali-and-rice'],
    isDrink: false,
  },
  {
    key: 'sides-and-breads',
    label: 'Sides & Breads',
    icon: Wheat,
    slugs: ['dal-and-sides', 'indian-breads'],
    isDrink: false,
  },
  {
    key: 'desserts',
    label: 'Desserts',
    icon: CakeSlice,
    slugs: ['desserts'],
    isDrink: false,
  },
  {
    key: 'drinks-and-bar',
    label: 'Drinks & Bar',
    icon: Martini,
    slugs: Array.from(BAR_CATEGORY_SLUGS),
    isDrink: true,
  },
];

function buildDrinksSubCategories(
  catBySlug: Map<string, MenuCatalogCategory & { _order: number }>,
  filterItems: (items: MenuCatalogItem[]) => MenuCatalogItem[]
): SubCategorySection[] {
  const getCat = (slug: string) => catBySlug.get(slug);
  const getItems = (slug: string): MenuCatalogItem[] => getCat(slug)?.items || [];
  const getOrder = (slug: string, fallback: number): number =>
    getCat(slug)?._order ?? fallback;

  const cocktails = getItems('cocktails-liit-sangria');
  const whiskeys = getItems('whiskey-scotch-single-malt');
  const beerAndBreezers = getItems('beer-and-breezers');
  const wines = getItems('wines-and-sparkling');
  const mixedSpirits = getItems('vodka-gin-tequila-rum');
  const extraBev = [...getItems('beverages'), ...getItems('mocktails')];

  const isBreezerItem = (item: MenuCatalogItem) =>
    /breezer/i.test(item.name || '') || /breezer/i.test(item.description || '');
  const descEquals = (item: MenuCatalogItem, ...labels: string[]) => {
    const d = String(item.description || '').trim().toLowerCase();
    return labels.some((lbl) => d === lbl);
  };

  const breezers = beerAndBreezers.filter(isBreezerItem);
  const beers = beerAndBreezers.filter((item) => !isBreezerItem(item));
  const vodkaGin = mixedSpirits.filter((item) => descEquals(item, 'vodka', 'gin'));
  const tequilaLiqueurs = mixedSpirits.filter((item) =>
    descEquals(item, 'tequila', 'liqueurs')
  );
  const rumBrandy = mixedSpirits.filter((item) => descEquals(item, 'rum', 'brandy'));
  const otherSpirits = mixedSpirits.filter(
    (item) => !descEquals(item, 'vodka', 'gin', 'tequila', 'liqueurs', 'rum', 'brandy')
  );

  return [
    {
      key: 'cocktails-liit-sangria',
      label: 'Cocktails, LIIT & Sangria',
      displayOrder: getOrder('cocktails-liit-sangria', 10),
      items: cocktails,
    },
    {
      key: 'whiskey-scotch-single-malt',
      label: 'Whiskey, Scotch & Single Malt',
      displayOrder: getOrder('whiskey-scotch-single-malt', 11),
      items: whiskeys,
    },
    {
      key: 'draught-and-bottled-beer',
      label: 'Draught & Bottled Beer',
      displayOrder: getOrder('beer-and-breezers', 12),
      items: beers,
    },
    {
      key: 'breezer-and-wines',
      label: 'Breezer & Wines',
      displayOrder: Math.min(getOrder('beer-and-breezers', 12), getOrder('wines-and-sparkling', 13)) + 0.1,
      items: [...breezers, ...wines],
    },
    {
      key: 'vodka-and-gin',
      label: 'Vodka & Gin',
      displayOrder: getOrder('vodka-gin-tequila-rum', 14),
      items: vodkaGin,
    },
    {
      key: 'tequila-and-liqueurs',
      label: 'Tequila & Liqueurs',
      displayOrder: getOrder('vodka-gin-tequila-rum', 14) + 0.1,
      items: tequilaLiqueurs,
    },
    {
      key: 'rum-and-brandy',
      label: 'Rum & Brandy',
      displayOrder: getOrder('vodka-gin-tequila-rum', 14) + 0.2,
      items: rumBrandy,
    },
    {
      key: 'other-bar-beverages',
      label: 'Beverages & Specials',
      displayOrder: getOrder('vodka-gin-tequila-rum', 14) + 0.3,
      items: [...otherSpirits, ...extraBev],
    },
  ]
    .map((bucket) => ({
      ...bucket,
      items: filterItems(bucket.items),
    }))
    .filter((bucket) => bucket.items.length > 0)
    .sort((a, b) => a.displayOrder - b.displayOrder);
}

/**
 * Organizes centralized RMS categories and dishes into the signature website
 * accordion sections while respecting dynamic RMS displayOrder ordering.
 */
export function buildMenuSections(
  rawCategories: MenuCatalogCategory[],
  options?: { search?: string; dietFilter?: string }
): {
  dynamicSections: RenderedMenuSection[];
  sidebarCategories: Array<{
    key: string;
    label: string;
    icon: MenuSectionGroupConfig['icon'];
  }>;
} {
  const q = (options?.search || '').trim().toLowerCase();
  const dietFilter = options?.dietFilter || 'ALL';

  const filterItems = (items: MenuCatalogItem[]) =>
    items
      .filter((item) => item.availabilityStatus !== 'ARCHIVED')
      .filter((item) => {
        const diet = item.foodType || item.dietType;
        if (dietFilter === 'VEG' && diet !== 'VEG' && diet !== 'VEGAN') {
          return false;
        }
        if (dietFilter === 'NON_VEG' && diet !== 'NON_VEG' && diet !== 'BOTH') {
          return false;
        }
        if (dietFilter === 'CHEF' && !item.isChefSpecial) {
          return false;
        }
        if (q) {
          return (
            item.name.toLowerCase().includes(q) ||
            (item.description || '').toLowerCase().includes(q)
          );
        }
        return true;
      });

  const normalizedCategories = rawCategories
    .map((cat, idx) => ({
      ...cat,
      _order: cat.displayOrder ?? cat.sortOrder ?? idx,
    }))
    .sort((a, b) => a._order - b._order);

  const catBySlug = new Map(
    normalizedCategories.map((c) => [c.slug || c.id, c])
  );
  const assignedSlugs = new Set<string>();

  const groupedAll: RenderedMenuSection[] = MAIN_MENU_GROUPS.map((grp, grpIdx) => {
    if (grp.isDrink) {
      const matchedDrinkOrders: number[] = [];
      for (const slug of grp.slugs) {
        const found = catBySlug.get(slug);
        if (found) {
          assignedSlugs.add(slug);
          matchedDrinkOrders.push(found._order);
        }
      }
      const subCategories = buildDrinksSubCategories(catBySlug, filterItems);
      const totalCount = subCategories.reduce((sum, sc) => sum + sc.items.length, 0);
      return {
        key: grp.key,
        label: grp.label,
        icon: grp.icon,
        isDrink: true,
        sortOrder:
          matchedDrinkOrders.length > 0 ? Math.min(...matchedDrinkOrders) : 1000 + grpIdx,
        subCategories,
        totalCount,
      };
    }

    const matchedCats = grp.slugs
      .map((slug) => catBySlug.get(slug))
      .filter((c): c is NonNullable<typeof c> => Boolean(c))
      .sort((a, b) => a._order - b._order);

    const subCategories: SubCategorySection[] = [];
    for (const cat of matchedCats) {
      assignedSlugs.add(cat.slug || cat.id);
      const filtered = filterItems(cat.items || []);
      if (filtered.length > 0) {
        subCategories.push({
          key: cat.slug || cat.id,
          label: cat.name,
          displayOrder: cat._order,
          items: filtered,
        });
      }
    }

    const totalCount = subCategories.reduce((sum, sc) => sum + sc.items.length, 0);
    return {
      key: grp.key,
      label: grp.label,
      icon: grp.icon,
      isDrink: false,
      sortOrder:
        matchedCats.length > 0 ? Math.min(...matchedCats.map((c) => c._order)) : 1000 + grpIdx,
      subCategories,
      totalCount,
    };
  }).filter((grp) => grp.totalCount > 0);

  for (const cat of normalizedCategories) {
    const slug = cat.slug || cat.id;
    if (assignedSlugs.has(slug)) continue;
    const filtered = filterItems(cat.items || []);
    if (filtered.length === 0) continue;
    groupedAll.push({
      key: slug,
      label: cat.name,
      icon: BAR_CATEGORY_SLUGS.has(slug) ? Martini : Utensils,
      isDrink: BAR_CATEGORY_SLUGS.has(slug),
      sortOrder: cat._order,
      subCategories: [
        {
          key: slug,
          label: cat.name,
          displayOrder: cat._order,
          items: filtered,
        },
      ],
      totalCount: filtered.length,
    });
  }

  groupedAll.sort((a, b) => a.sortOrder - b.sortOrder);

  const sidebarCategories = [
    { key: 'ALL', label: 'All Items', icon: LayoutGrid },
    ...groupedAll.map(({ key, label, icon }) => ({ key, label, icon })),
  ];

  return { dynamicSections: groupedAll, sidebarCategories };
}

