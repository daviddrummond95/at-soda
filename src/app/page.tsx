import Link from 'next/link';
import { ArrowRight, Star, Users, Zap } from 'lucide-react';
import prisma from '@/lib/db';
import ChannelCard from '@/components/ui/ChannelCard';
import SodaCard from '@/components/ui/SodaCard';
import ReviewCard from '@/components/ui/ReviewCard';

export const dynamic = 'force-dynamic';

async function getHomeData() {
  const [channels, topSodas, recentReviews] = await Promise.all([
    prisma.channel.findMany({
      include: {
        _count: { select: { sodas: true } },
      },
      orderBy: { name: 'asc' },
      take: 8,
    }),
    prisma.soda.findMany({
      include: {
        channel: true,
        _count: { select: { reviews: true, favorites: true } },
      },
      orderBy: { createdAt: 'desc' },
      take: 8,
    }),
    prisma.review.findMany({
      include: {
        user: {
          select: {
            id: true,
            username: true,
            displayName: true,
            avatarUrl: true,
          },
        },
        soda: {
          include: { channel: true },
        },
        _count: { select: { likes: true } },
      },
      orderBy: { createdAt: 'desc' },
      take: 4,
    }),
  ]);

  // Get average ratings for sodas
  const sodasWithRating = await Promise.all(
    topSodas.map(async (soda) => {
      const avgRating = await prisma.review.aggregate({
        where: { sodaId: soda.id },
        _avg: { rating: true },
      });
      return {
        ...soda,
        averageRating: avgRating._avg.rating || 0,
      };
    })
  );

  return { channels, topSodas: sodasWithRating, recentReviews };
}

export default async function HomePage() {
  const { channels, topSodas, recentReviews } = await getHomeData();

  return (
    <div>
      {/* Hero Section */}
      <section className="bg-gradient-to-br from-amber-500 via-orange-500 to-red-500 text-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-20 lg:py-28">
          <div className="text-center">
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight mb-6">
              Discover & Review
              <br />
              <span className="text-amber-200">Your Favorite Sodas</span>
            </h1>
            <p className="text-lg sm:text-xl text-white/90 max-w-2xl mx-auto mb-8">
              The decentralized soda review platform built on AT Protocol.
              Rate drinks, share reviews, and find your next fizzy obsession.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link
                href="/channels"
                className="inline-flex items-center justify-center gap-2 px-8 py-3 bg-white text-amber-600 font-semibold rounded-lg hover:bg-amber-50 transition-colors"
              >
                Explore Channels
                <ArrowRight className="h-5 w-5" />
              </Link>
              <Link
                href="/submit"
                className="inline-flex items-center justify-center gap-2 px-8 py-3 bg-amber-600 text-white font-semibold rounded-lg border-2 border-white/30 hover:bg-amber-700 transition-colors"
              >
                Add a Soda
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="bg-white border-b border-gray-200">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12">
          <div className="grid grid-cols-3 gap-8 text-center">
            <div>
              <div className="flex items-center justify-center gap-2 text-amber-600 mb-2">
                <Zap className="h-6 w-6" />
              </div>
              <p className="text-3xl font-bold text-gray-900">{topSodas.length}+</p>
              <p className="text-sm text-gray-500">Sodas Listed</p>
            </div>
            <div>
              <div className="flex items-center justify-center gap-2 text-amber-600 mb-2">
                <Star className="h-6 w-6" />
              </div>
              <p className="text-3xl font-bold text-gray-900">{recentReviews.length}+</p>
              <p className="text-sm text-gray-500">Reviews</p>
            </div>
            <div>
              <div className="flex items-center justify-center gap-2 text-amber-600 mb-2">
                <Users className="h-6 w-6" />
              </div>
              <p className="text-3xl font-bold text-gray-900">{channels.length}</p>
              <p className="text-sm text-gray-500">Channels</p>
            </div>
          </div>
        </div>
      </section>

      {/* Channels Section */}
      <section className="py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h2 className="text-2xl font-bold text-gray-900">Browse by Channel</h2>
              <p className="text-gray-600 mt-1">Explore sodas by category</p>
            </div>
            <Link
              href="/channels"
              className="text-amber-600 hover:text-amber-700 font-medium flex items-center gap-1"
            >
              View All
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          {channels.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {channels.map((channel) => (
                <ChannelCard
                  key={channel.id}
                  name={channel.name}
                  slug={channel.slug}
                  description={channel.description}
                  iconEmoji={channel.iconEmoji}
                  color={channel.color}
                  sodaCount={channel._count.sodas}
                />
              ))}
            </div>
          ) : (
            <div className="text-center py-12 bg-gray-50 rounded-xl">
              <p className="text-gray-500">No channels yet. Check back soon!</p>
            </div>
          )}
        </div>
      </section>

      {/* Latest Sodas Section */}
      <section className="py-16 bg-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h2 className="text-2xl font-bold text-gray-900">Latest Additions</h2>
              <p className="text-gray-600 mt-1">Recently added sodas</p>
            </div>
            <Link
              href="/sodas"
              className="text-amber-600 hover:text-amber-700 font-medium flex items-center gap-1"
            >
              View All
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          {topSodas.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {topSodas.map((soda) => (
                <SodaCard
                  key={soda.id}
                  id={soda.id}
                  name={soda.name}
                  brand={soda.brand}
                  imageUrl={soda.imageUrl}
                  averageRating={soda.averageRating}
                  reviewCount={soda._count.reviews}
                  favoriteCount={soda._count.favorites}
                  caffeineMg={soda.caffeineMg}
                  channel={soda.channel}
                />
              ))}
            </div>
          ) : (
            <div className="text-center py-12 bg-gray-50 rounded-xl">
              <p className="text-gray-500 mb-4">No sodas yet. Be the first to add one!</p>
              <Link
                href="/submit"
                className="inline-flex items-center gap-2 px-6 py-2 bg-amber-600 text-white rounded-lg hover:bg-amber-700 transition-colors"
              >
                Add a Soda
              </Link>
            </div>
          )}
        </div>
      </section>

      {/* Recent Reviews Section */}
      <section className="py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h2 className="text-2xl font-bold text-gray-900">Recent Reviews</h2>
              <p className="text-gray-600 mt-1">See what others are saying</p>
            </div>
            <Link
              href="/reviews"
              className="text-amber-600 hover:text-amber-700 font-medium flex items-center gap-1"
            >
              View All
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          {recentReviews.length > 0 ? (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {recentReviews.map((review) => (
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
                  soda={review.soda}
                  showSoda
                />
              ))}
            </div>
          ) : (
            <div className="text-center py-12 bg-gray-50 rounded-xl">
              <p className="text-gray-500">No reviews yet. Be the first to review a soda!</p>
            </div>
          )}
        </div>
      </section>

      {/* CTA Section */}
      <section className="bg-gradient-to-r from-amber-600 to-orange-600 text-white py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl font-bold mb-4">
            Ready to share your soda opinions?
          </h2>
          <p className="text-white/90 mb-8 max-w-xl mx-auto">
            Join the community of soda enthusiasts. Your reviews help others discover great drinks!
          </p>
          <Link
            href="/sign-up"
            className="inline-flex items-center gap-2 px-8 py-3 bg-white text-amber-600 font-semibold rounded-lg hover:bg-amber-50 transition-colors"
          >
            Get Started
            <ArrowRight className="h-5 w-5" />
          </Link>
        </div>
      </section>
    </div>
  );
}
