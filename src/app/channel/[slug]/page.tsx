import { Metadata } from 'next';
import { notFound } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import prisma from '@/lib/db';
import SodaCard from '@/components/ui/SodaCard';

interface ChannelPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: ChannelPageProps): Promise<Metadata> {
  const { slug } = await params;
  const channel = await prisma.channel.findUnique({
    where: { slug },
  });

  if (!channel) {
    return { title: 'Channel Not Found | AT-Soda' };
  }

  return {
    title: `${channel.name} | AT-Soda`,
    description: channel.description || `Browse ${channel.name} sodas on AT-Soda`,
  };
}

export const dynamic = 'force-dynamic';

async function getChannelData(slug: string) {
  const channel = await prisma.channel.findUnique({
    where: { slug },
    include: {
      sodas: {
        include: {
          channel: true,
          _count: { select: { reviews: true, favorites: true } },
        },
        orderBy: { createdAt: 'desc' },
      },
      _count: { select: { sodas: true } },
    },
  });

  if (!channel) return null;

  // Get average ratings for sodas
  const sodasWithRating = await Promise.all(
    channel.sodas.map(async (soda) => {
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

  return { ...channel, sodas: sodasWithRating };
}

export default async function ChannelPage({ params }: ChannelPageProps) {
  const { slug } = await params;
  const channel = await getChannelData(slug);

  if (!channel) {
    notFound();
  }

  return (
    <div className="py-12">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Back Link */}
        <Link
          href="/channels"
          className="inline-flex items-center gap-2 text-gray-600 hover:text-amber-600 mb-6 transition-colors"
        >
          <ArrowLeft className="h-4 w-4" />
          All Channels
        </Link>

        {/* Channel Header */}
        <div
          className="rounded-2xl p-8 mb-10"
          style={{
            backgroundColor: channel.color ? `${channel.color}15` : '#fef3c7',
          }}
        >
          <div className="flex items-start gap-4">
            <span
              className="text-5xl p-4 rounded-xl"
              style={{
                backgroundColor: channel.color ? `${channel.color}25` : '#fde68a',
              }}
            >
              {channel.iconEmoji || '🥤'}
            </span>
            <div>
              <h1 className="text-3xl font-bold text-gray-900 mb-2">
                {channel.name}
              </h1>
              {channel.description && (
                <p className="text-gray-600 text-lg">{channel.description}</p>
              )}
              <p className="text-gray-500 mt-2">
                {channel._count.sodas} {channel._count.sodas === 1 ? 'drink' : 'drinks'}
              </p>
            </div>
          </div>
        </div>

        {/* Sodas Grid */}
        {channel.sodas.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {channel.sodas.map((soda) => (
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
          <div className="text-center py-16 bg-white rounded-xl border border-gray-200">
            <p className="text-gray-500 text-lg mb-2">No sodas in this channel yet</p>
            <p className="text-gray-400 text-sm mb-6">Be the first to add one!</p>
            <Link
              href="/submit"
              className="inline-flex items-center gap-2 px-6 py-2 bg-amber-600 text-white rounded-lg hover:bg-amber-700 transition-colors"
            >
              Add a Soda
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
