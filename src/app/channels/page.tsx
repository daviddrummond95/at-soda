import { Metadata } from 'next';
import prisma from '@/lib/db';
import ChannelCard from '@/components/ui/ChannelCard';

export const metadata: Metadata = {
  title: 'Channels | AT-Soda',
  description: 'Browse all soda categories and channels',
};

export const dynamic = 'force-dynamic';

async function getChannels() {
  const channels = await prisma.channel.findMany({
    include: {
      _count: { select: { sodas: true } },
    },
    orderBy: { name: 'asc' },
  });

  return channels;
}

export default async function ChannelsPage() {
  const channels = await getChannels();

  return (
    <div className="py-12">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-10">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            Browse Channels
          </h1>
          <p className="text-gray-600">
            Explore sodas organized by category. From classic colas to craft creations.
          </p>
        </div>

        {/* Channels Grid */}
        {channels.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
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
          <div className="text-center py-16 bg-white rounded-xl border border-gray-200">
            <p className="text-gray-500 text-lg mb-2">No channels available yet</p>
            <p className="text-gray-400 text-sm">Channels will appear here once they are created.</p>
          </div>
        )}
      </div>
    </div>
  );
}
