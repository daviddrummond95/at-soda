'use client';

import Link from 'next/link';
import Image from 'next/image';
import { formatDistanceToNow } from 'date-fns';
import { Heart, ThumbsUp, User } from 'lucide-react';
import StarRating from './StarRating';

interface ReviewCardProps {
  id: string;
  rating: number;
  title?: string | null;
  content: string;
  tasteRating?: number | null;
  valueRating?: number | null;
  wouldBuyAgain?: boolean | null;
  createdAt: Date | string;
  likeCount: number;
  user: {
    id: string;
    username?: string | null;
    displayName?: string | null;
    avatarUrl?: string | null;
  };
  soda?: {
    id: string;
    name: string;
    brand: string;
    imageUrl?: string | null;
    channel: {
      name: string;
      slug: string;
      iconEmoji?: string | null;
    };
  };
  showSoda?: boolean;
}

export default function ReviewCard({
  id,
  rating,
  title,
  content,
  tasteRating,
  valueRating,
  wouldBuyAgain,
  createdAt,
  likeCount,
  user,
  soda,
  showSoda = false,
}: ReviewCardProps) {
  const displayName = user.displayName || user.username || 'Anonymous';
  const timeAgo = formatDistanceToNow(new Date(createdAt), { addSuffix: true });

  return (
    <article className="bg-white rounded-xl border border-gray-200 p-6 hover:shadow-md transition-shadow">
      {/* Soda Info (if showing) */}
      {showSoda && soda && (
        <Link href={`/soda/${soda.id}`} className="flex items-center gap-3 mb-4 pb-4 border-b border-gray-100">
          <div className="w-12 h-12 rounded-lg bg-gray-100 flex items-center justify-center overflow-hidden flex-shrink-0">
            {soda.imageUrl ? (
              <Image
                src={soda.imageUrl}
                alt={soda.name}
                width={48}
                height={48}
                className="object-cover"
              />
            ) : (
              <span className="text-2xl">{soda.channel.iconEmoji || '🥤'}</span>
            )}
          </div>
          <div>
            <h4 className="font-medium text-gray-900 hover:text-amber-600 transition-colors">
              {soda.name}
            </h4>
            <p className="text-sm text-gray-500">{soda.brand}</p>
          </div>
        </Link>
      )}

      {/* User Info */}
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-gray-100 flex items-center justify-center overflow-hidden">
            {user.avatarUrl ? (
              <Image
                src={user.avatarUrl}
                alt={displayName}
                width={40}
                height={40}
                className="object-cover"
              />
            ) : (
              <User className="h-5 w-5 text-gray-400" />
            )}
          </div>
          <div>
            <p className="font-medium text-gray-900">{displayName}</p>
            <p className="text-xs text-gray-500">{timeAgo}</p>
          </div>
        </div>
        <StarRating rating={rating} size="sm" />
      </div>

      {/* Review Content */}
      <div className="mb-4">
        {title && (
          <h3 className="font-semibold text-gray-900 mb-2">{title}</h3>
        )}
        <p className="text-gray-700 leading-relaxed">{content}</p>
      </div>

      {/* Sub-ratings */}
      {(tasteRating || valueRating || wouldBuyAgain !== null) && (
        <div className="flex flex-wrap gap-4 mb-4 text-sm">
          {tasteRating && (
            <div className="flex items-center gap-2">
              <span className="text-gray-500">Taste:</span>
              <StarRating rating={tasteRating} size="sm" />
            </div>
          )}
          {valueRating && (
            <div className="flex items-center gap-2">
              <span className="text-gray-500">Value:</span>
              <StarRating rating={valueRating} size="sm" />
            </div>
          )}
          {wouldBuyAgain !== null && (
            <div className="flex items-center gap-2">
              <ThumbsUp className={`h-4 w-4 ${wouldBuyAgain ? 'text-green-500' : 'text-gray-400'}`} />
              <span className={wouldBuyAgain ? 'text-green-600' : 'text-gray-500'}>
                {wouldBuyAgain ? 'Would buy again' : 'Would not buy again'}
              </span>
            </div>
          )}
        </div>
      )}

      {/* Actions */}
      <div className="flex items-center gap-4 pt-4 border-t border-gray-100">
        <button className="flex items-center gap-2 text-sm text-gray-500 hover:text-red-500 transition-colors">
          <Heart className="h-4 w-4" />
          <span>{likeCount}</span>
        </button>
      </div>
    </article>
  );
}
