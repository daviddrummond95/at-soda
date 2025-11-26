import { Metadata } from 'next';
import { notFound } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import { ArrowLeft, Zap, Droplets, Flame, Beaker, ThumbsUp } from 'lucide-react';
import prisma from '@/lib/db';
import StarRating from '@/components/ui/StarRating';
import ReviewCard from '@/components/ui/ReviewCard';
import ReviewForm from '@/components/ui/ReviewForm';

interface SodaPageProps {
  params: Promise<{ id: string }>;
}

export async function generateMetadata({ params }: SodaPageProps): Promise<Metadata> {
  const { id } = await params;
  const soda = await prisma.soda.findUnique({
    where: { id },
    include: { channel: true },
  });

  if (!soda) {
    return { title: 'Soda Not Found | AT-Soda' };
  }

  return {
    title: `${soda.name} by ${soda.brand} | AT-Soda`,
    description: soda.description || `Read reviews for ${soda.name} by ${soda.brand}`,
  };
}

export const dynamic = 'force-dynamic';

async function getSodaData(id: string) {
  const soda = await prisma.soda.findUnique({
    where: { id },
    include: {
      channel: true,
      reviews: {
        include: {
          user: {
            select: {
              id: true,
              username: true,
              displayName: true,
              avatarUrl: true,
            },
          },
          _count: { select: { likes: true } },
        },
        orderBy: { createdAt: 'desc' },
      },
      _count: { select: { reviews: true, favorites: true } },
    },
  });

  if (!soda) return null;

  // Calculate aggregate stats
  const avgRatings = await prisma.review.aggregate({
    where: { sodaId: id },
    _avg: {
      rating: true,
      tasteRating: true,
      valueRating: true,
    },
  });

  const wouldBuyAgainCount = await prisma.review.count({
    where: { sodaId: id, wouldBuyAgain: true },
  });

  const totalReviewsWithBuyAgain = await prisma.review.count({
    where: { sodaId: id, wouldBuyAgain: { not: null } },
  });

  const wouldBuyAgainPercentage =
    totalReviewsWithBuyAgain > 0
      ? Math.round((wouldBuyAgainCount / totalReviewsWithBuyAgain) * 100)
      : null;

  return {
    ...soda,
    averageRating: avgRatings._avg.rating || 0,
    averageTasteRating: avgRatings._avg.tasteRating || 0,
    averageValueRating: avgRatings._avg.valueRating || 0,
    wouldBuyAgainPercentage,
  };
}

export default async function SodaPage({ params }: SodaPageProps) {
  const { id } = await params;
  const soda = await getSodaData(id);

  if (!soda) {
    notFound();
  }

  return (
    <div className="py-12">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Back Link */}
        <Link
          href={`/channel/${soda.channel.slug}`}
          className="inline-flex items-center gap-2 text-gray-600 hover:text-amber-600 mb-6 transition-colors"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to {soda.channel.name}
        </Link>

        {/* Main Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left Column - Soda Info */}
          <div className="lg:col-span-2">
            <div className="bg-white rounded-2xl border border-gray-200 overflow-hidden">
              {/* Image and Basic Info */}
              <div className="flex flex-col md:flex-row">
                {/* Image */}
                <div className="md:w-1/3 aspect-square bg-gradient-to-br from-gray-100 to-gray-50 relative flex items-center justify-center">
                  {soda.imageUrl ? (
                    <Image
                      src={soda.imageUrl}
                      alt={soda.name}
                      fill
                      className="object-cover"
                    />
                  ) : (
                    <span className="text-8xl">{soda.channel.iconEmoji || '🥤'}</span>
                  )}
                </div>

                {/* Info */}
                <div className="md:w-2/3 p-6">
                  <div className="flex items-center gap-2 mb-2">
                    <Link
                      href={`/channel/${soda.channel.slug}`}
                      className="text-sm px-2 py-1 rounded-full hover:opacity-80 transition-opacity"
                      style={{
                        backgroundColor: soda.channel.color ? `${soda.channel.color}20` : '#f3f4f6',
                        color: soda.channel.color || '#374151',
                      }}
                    >
                      {soda.channel.iconEmoji} {soda.channel.name}
                    </Link>
                  </div>

                  <h1 className="text-2xl md:text-3xl font-bold text-gray-900 mb-1">
                    {soda.name}
                  </h1>
                  <p className="text-lg text-gray-500 mb-4">{soda.brand}</p>

                  {/* Rating */}
                  <div className="flex items-center gap-3 mb-4">
                    <StarRating rating={soda.averageRating} size="lg" />
                    <span className="text-xl font-semibold text-gray-900">
                      {soda.averageRating > 0 ? soda.averageRating.toFixed(1) : 'No ratings'}
                    </span>
                    <span className="text-gray-500">
                      ({soda._count.reviews} {soda._count.reviews === 1 ? 'review' : 'reviews'})
                    </span>
                  </div>

                  {/* Description */}
                  {soda.description && (
                    <p className="text-gray-700 leading-relaxed">
                      {soda.description}
                    </p>
                  )}
                </div>
              </div>

              {/* Nutritional Info */}
              {(soda.caffeineMg || soda.sugarG || soda.calories || soda.servingSizeMl) && (
                <div className="border-t border-gray-200 p-6">
                  <h3 className="font-semibold text-gray-900 mb-4">Nutritional Info</h3>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                    {soda.caffeineMg !== null && (
                      <div className="flex items-center gap-3 p-3 bg-yellow-50 rounded-lg">
                        <Zap className="h-5 w-5 text-yellow-600" />
                        <div>
                          <p className="text-lg font-semibold text-gray-900">{soda.caffeineMg}mg</p>
                          <p className="text-xs text-gray-500">Caffeine</p>
                        </div>
                      </div>
                    )}
                    {soda.sugarG !== null && (
                      <div className="flex items-center gap-3 p-3 bg-pink-50 rounded-lg">
                        <Droplets className="h-5 w-5 text-pink-600" />
                        <div>
                          <p className="text-lg font-semibold text-gray-900">{soda.sugarG}g</p>
                          <p className="text-xs text-gray-500">Sugar</p>
                        </div>
                      </div>
                    )}
                    {soda.calories !== null && (
                      <div className="flex items-center gap-3 p-3 bg-orange-50 rounded-lg">
                        <Flame className="h-5 w-5 text-orange-600" />
                        <div>
                          <p className="text-lg font-semibold text-gray-900">{soda.calories}</p>
                          <p className="text-xs text-gray-500">Calories</p>
                        </div>
                      </div>
                    )}
                    {soda.servingSizeMl !== null && (
                      <div className="flex items-center gap-3 p-3 bg-blue-50 rounded-lg">
                        <Beaker className="h-5 w-5 text-blue-600" />
                        <div>
                          <p className="text-lg font-semibold text-gray-900">{soda.servingSizeMl}ml</p>
                          <p className="text-xs text-gray-500">Serving</p>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Reviews Section */}
            <div className="mt-8">
              <h2 className="text-xl font-bold text-gray-900 mb-6">
                Reviews ({soda._count.reviews})
              </h2>

              {soda.reviews.length > 0 ? (
                <div className="space-y-6">
                  {soda.reviews.map((review) => (
                    <ReviewCard
                      key={review.id}
                      id={review.id}
                      rating={review.rating}
                      title={review.title}
                      content={review.content}
                      tasteRating={review.tasteRating}
                      valueRating={review.valueRating}
                      wouldBuyAgain={review.wouldBuyAgain}
                      createdAt={review.createdAt}
                      likeCount={review._count.likes}
                      user={review.user}
                    />
                  ))}
                </div>
              ) : (
                <div className="text-center py-12 bg-white rounded-xl border border-gray-200">
                  <p className="text-gray-500">No reviews yet. Be the first to review this soda!</p>
                </div>
              )}
            </div>
          </div>

          {/* Right Column - Stats & Review Form */}
          <div className="lg:col-span-1 space-y-6">
            {/* Stats Card */}
            <div className="bg-white rounded-xl border border-gray-200 p-6">
              <h3 className="font-semibold text-gray-900 mb-4">Rating Breakdown</h3>
              <div className="space-y-4">
                <div>
                  <div className="flex justify-between text-sm text-gray-600 mb-1">
                    <span>Overall</span>
                    <span>{soda.averageRating > 0 ? soda.averageRating.toFixed(1) : '-'}</span>
                  </div>
                  <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-amber-500 rounded-full"
                      style={{ width: `${(soda.averageRating / 5) * 100}%` }}
                    />
                  </div>
                </div>

                {soda.averageTasteRating > 0 && (
                  <div>
                    <div className="flex justify-between text-sm text-gray-600 mb-1">
                      <span>Taste</span>
                      <span>{soda.averageTasteRating.toFixed(1)}</span>
                    </div>
                    <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-pink-500 rounded-full"
                        style={{ width: `${(soda.averageTasteRating / 5) * 100}%` }}
                      />
                    </div>
                  </div>
                )}

                {soda.averageValueRating > 0 && (
                  <div>
                    <div className="flex justify-between text-sm text-gray-600 mb-1">
                      <span>Value</span>
                      <span>{soda.averageValueRating.toFixed(1)}</span>
                    </div>
                    <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-green-500 rounded-full"
                        style={{ width: `${(soda.averageValueRating / 5) * 100}%` }}
                      />
                    </div>
                  </div>
                )}

                {soda.wouldBuyAgainPercentage !== null && (
                  <div className="pt-4 border-t border-gray-100">
                    <div className="flex items-center gap-2">
                      <ThumbsUp className="h-5 w-5 text-green-500" />
                      <span className="text-lg font-semibold text-gray-900">
                        {soda.wouldBuyAgainPercentage}%
                      </span>
                      <span className="text-sm text-gray-500">would buy again</span>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Review Form */}
            <ReviewForm sodaId={soda.id} sodaName={soda.name} />
          </div>
        </div>
      </div>
    </div>
  );
}
