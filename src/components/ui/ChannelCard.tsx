import Link from 'next/link';
import { ChevronRight } from 'lucide-react';

interface ChannelCardProps {
  name: string;
  slug: string;
  description?: string | null;
  iconEmoji?: string | null;
  color?: string | null;
  sodaCount: number;
}

export default function ChannelCard({
  name,
  slug,
  description,
  iconEmoji,
  color,
  sodaCount,
}: ChannelCardProps) {
  return (
    <Link href={`/channel/${slug}`}>
      <article
        className="group relative p-6 rounded-xl border border-gray-200 bg-white hover:shadow-lg transition-all duration-200 overflow-hidden"
      >
        {/* Background gradient */}
        <div
          className="absolute inset-0 opacity-5 group-hover:opacity-10 transition-opacity"
          style={{ backgroundColor: color || '#f59e0b' }}
        />

        <div className="relative">
          {/* Icon and Name */}
          <div className="flex items-start justify-between mb-3">
            <div className="flex items-center gap-3">
              <span
                className="text-3xl p-2 rounded-lg"
                style={{ backgroundColor: color ? `${color}20` : '#fef3c7' }}
              >
                {iconEmoji || '🥤'}
              </span>
              <div>
                <h3 className="font-semibold text-gray-900 group-hover:text-amber-600 transition-colors">
                  {name}
                </h3>
                <p className="text-sm text-gray-500">
                  {sodaCount} {sodaCount === 1 ? 'drink' : 'drinks'}
                </p>
              </div>
            </div>
            <ChevronRight className="h-5 w-5 text-gray-400 group-hover:text-amber-500 group-hover:translate-x-1 transition-all" />
          </div>

          {/* Description */}
          {description && (
            <p className="text-sm text-gray-600 line-clamp-2">
              {description}
            </p>
          )}
        </div>
      </article>
    </Link>
  );
}
