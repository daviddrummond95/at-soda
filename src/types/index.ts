import type { Soda, Review, Channel, User } from '@/generated/prisma';

// Extended types with relations
export type SodaWithChannel = Soda & {
  channel: Channel;
};

export type SodaWithReviews = Soda & {
  channel: Channel;
  reviews: ReviewWithUser[];
  _count?: {
    reviews: number;
    favorites: number;
  };
};

export type ReviewWithUser = Review & {
  user: Pick<User, 'id' | 'username' | 'displayName' | 'avatarUrl'>;
  _count?: {
    likes: number;
  };
};

export type ReviewWithSoda = Review & {
  soda: SodaWithChannel;
  user: Pick<User, 'id' | 'username' | 'displayName' | 'avatarUrl'>;
};

export type ChannelWithCount = Channel & {
  _count: {
    sodas: number;
  };
};

// API Request/Response types
export interface CreateReviewInput {
  sodaId: string;
  rating: number;
  title?: string;
  content: string;
  tasteRating?: number;
  valueRating?: number;
  wouldBuyAgain?: boolean;
}

export interface CreateSodaInput {
  name: string;
  brand: string;
  description?: string;
  imageUrl?: string;
  channelId: string;
  caffeineMg?: number;
  sugarG?: number;
  calories?: number;
  servingSizeMl?: number;
}

export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
}

// Channel definitions with metadata
export const CHANNEL_DEFINITIONS = [
  {
    name: 'Cola',
    slug: 'cola',
    description: 'Classic cola drinks from all brands',
    iconEmoji: '🥤',
    color: '#8B4513',
  },
  {
    name: 'Diet & Zero Sugar',
    slug: 'diet',
    description: 'Sugar-free and diet beverages',
    iconEmoji: '💚',
    color: '#22C55E',
  },
  {
    name: 'Energy Drinks',
    slug: 'energy',
    description: 'High-caffeine energy beverages',
    iconEmoji: '⚡',
    color: '#EAB308',
  },
  {
    name: 'Monster',
    slug: 'monster',
    description: 'Monster Energy brand drinks',
    iconEmoji: '👹',
    color: '#00FF00',
  },
  {
    name: 'Red Bull',
    slug: 'redbull',
    description: 'Red Bull brand drinks',
    iconEmoji: '🐂',
    color: '#1E3A8A',
  },
  {
    name: 'Citrus & Lemon-Lime',
    slug: 'citrus',
    description: 'Sprite, 7UP, Mountain Dew, and more',
    iconEmoji: '🍋',
    color: '#84CC16',
  },
  {
    name: 'Root Beer',
    slug: 'rootbeer',
    description: 'Classic American root beers',
    iconEmoji: '🍺',
    color: '#92400E',
  },
  {
    name: 'Cream Soda',
    slug: 'creamsoda',
    description: 'Vanilla cream sodas',
    iconEmoji: '🍨',
    color: '#F59E0B',
  },
  {
    name: 'Ginger Ale & Beer',
    slug: 'ginger',
    description: 'Ginger-based beverages',
    iconEmoji: '🫚',
    color: '#D97706',
  },
  {
    name: 'Fruit Flavored',
    slug: 'fruit',
    description: 'Fruity sodas and drinks',
    iconEmoji: '🍇',
    color: '#A855F7',
  },
  {
    name: 'Sparkling Water',
    slug: 'sparkling',
    description: 'Carbonated water and seltzers',
    iconEmoji: '💧',
    color: '#06B6D4',
  },
  {
    name: 'Craft & Artisan',
    slug: 'craft',
    description: 'Small-batch and artisan sodas',
    iconEmoji: '🎨',
    color: '#EC4899',
  },
  {
    name: 'International',
    slug: 'international',
    description: 'Sodas from around the world',
    iconEmoji: '🌍',
    color: '#6366F1',
  },
  {
    name: 'Vintage & Retro',
    slug: 'vintage',
    description: 'Classic and discontinued sodas',
    iconEmoji: '📻',
    color: '#78716C',
  },
] as const;
