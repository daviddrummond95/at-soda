'use client';

import Link from 'next/link';
import Image from 'next/image';
import { MessageSquare, Heart, Zap } from 'lucide-react';
import StarRating from './StarRating';

interface SodaCardProps {
  id: string;
  name: string;
  brand: string;
  imageUrl?: string | null;
  averageRating: number;
  reviewCount: number;
  favoriteCount: number;
  caffeineMg?: number | null;
  channel: {
    name: string;
    slug: string;
    iconEmoji?: string | null;
    color?: string | null;
  };
}

export default function SodaCard({
  id,
  name,
  brand,
  imageUrl,
  averageRating,
  reviewCount,
  favoriteCount,
  caffeineMg,
  channel,
}: SodaCardProps) {
  return (
    <Link href={`/soda/${id}`}>
      <article className="group bg-white rounded-xl border border-gray-200 overflow-hidden hover:shadow-lg hover:border-amber-200 transition-all duration-200">
        {/* Image */}
        <div className="aspect-square bg-gradient-to-br from-gray-100 to-gray-50 relative overflow-hidden">
          {imageUrl ? (
            <Image
              src={imageUrl}
              alt={name}
              fill
              className="object-cover group-hover:scale-105 transition-transform duration-300"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center">
              <span className="text-6xl">{channel.iconEmoji || '🥤'}</span>
            </div>
          )}

          {/* Channel Badge */}
          <div
            className="absolute top-3 left-3 px-2 py-1 text-xs font-medium rounded-full"
            style={{
              backgroundColor: channel.color ? `${channel.color}20` : '#f3f4f6',
              color: channel.color || '#374151'
            }}
          >
            {channel.iconEmoji} {channel.name}
          </div>

          {/* Caffeine Badge */}
          {caffeineMg && caffeineMg > 0 && (
            <div className="absolute top-3 right-3 px-2 py-1 text-xs font-medium bg-yellow-100 text-yellow-700 rounded-full flex items-center gap-1">
              <Zap className="h-3 w-3" />
              {caffeineMg}mg
            </div>
          )}
        </div>

        {/* Content */}
        <div className="p-4">
          <div className="mb-2">
            <h3 className="font-semibold text-gray-900 group-hover:text-amber-600 transition-colors line-clamp-1">
              {name}
            </h3>
            <p className="text-sm text-gray-500">{brand}</p>
          </div>

          {/* Rating */}
          <div className="flex items-center gap-2 mb-3">
            <StarRating rating={averageRating} size="sm" />
            <span className="text-sm text-gray-600">
              {averageRating > 0 ? averageRating.toFixed(1) : 'No ratings'}
            </span>
          </div>

          {/* Stats */}
          <div className="flex items-center gap-4 text-sm text-gray-500">
            <span className="flex items-center gap-1">
              <MessageSquare className="h-4 w-4" />
              {reviewCount}
            </span>
            <span className="flex items-center gap-1">
              <Heart className="h-4 w-4" />
              {favoriteCount}
            </span>
          </div>
        </div>
      </article>
    </Link>
  );
}
