import { Metadata } from 'next';
import prisma from '@/lib/db';
import ReviewCard from '@/components/ui/ReviewCard';

export const metadata: Metadata = {
  title: 'Recent Reviews | AT-Soda',
  description: 'Read the latest soda reviews from the community',
};

export const dynamic = 'force-dynamic';

async function getReviews() {
  const reviews = await prisma.review.findMany({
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
    take: 50,
  });

  return reviews;
}

export default async function ReviewsPage() {
  const reviews = await getReviews();

  return (
    <div className="py-12">
      <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-10">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            Recent Reviews
          </h1>
          <p className="text-gray-600">
            See what the community is saying about their favorite (and not-so-favorite) sodas.
          </p>
        </div>

        {/* Reviews List */}
        {reviews.length > 0 ? (
          <div className="space-y-6">
            {reviews.map((review) => (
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
          <div className="text-center py-16 bg-white rounded-xl border border-gray-200">
            <p className="text-gray-500 text-lg mb-2">No reviews yet</p>
            <p className="text-gray-400 text-sm">Be the first to review a soda!</p>
          </div>
        )}
      </div>
    </div>
  );
}
