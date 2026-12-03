export type KitchenDiet = 'veg' | 'nonveg' | 'both' | string;

export interface KitchenMenuItem {
  name: string;
  price: string;
  diet: KitchenDiet;
  description?: string;
  subgroup?: string;
  isChefSpecial?: boolean;
}

export interface KitchenMenuCategory {
  id: string;
  label: string;
  originalTitle?: string;
  eyebrow?: string;
  intro?: string;
  image?: string;
  imageAlt?: string;
  secondaryImage?: string;
  secondaryImageAlt?: string;
  marinationsNote?: Array<{ name: string; isChefSpecial?: boolean }>;
  items: KitchenMenuItem[];
}

export interface SignaturePreviewDish {
  name: string;
  category: string;
  price: string;
  diet: KitchenDiet;
  tag?: string;
  description: string;
  image?: string;
  imageAlt?: string;
  isChefSpecial?: boolean;
}

export interface FlipbookPage {
  id?: string;
  src: string;
  alt: string;
  label?: string;
  title?: string;
  chapter?: string;
  hard?: boolean;
  subtitle?: string;
}

export interface ChapterJump {
  label: string;
  pageIndex: number;
}
