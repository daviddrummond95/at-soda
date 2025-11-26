import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/db';

// GET /api/sodas/[id] - Get soda by ID with reviews
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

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
            _count: {
              select: { likes: true },
            },
          },
          orderBy: { createdAt: 'desc' },
        },
        _count: {
          select: { reviews: true, favorites: true },
        },
      },
    });

    if (!soda) {
      return NextResponse.json(
        { success: false, error: 'Soda not found' },
        { status: 404 }
      );
    }

    // Calculate average ratings
    const avgRatings = await prisma.review.aggregate({
      where: { sodaId: id },
      _avg: {
        rating: true,
        tasteRating: true,
        valueRating: true,
      },
    });

    // Calculate would buy again percentage
    const wouldBuyAgainCount = await prisma.review.count({
      where: { sodaId: id, wouldBuyAgain: true },
    });

    const wouldBuyAgainPercentage =
      soda.reviews.length > 0
        ? Math.round((wouldBuyAgainCount / soda.reviews.length) * 100)
        : 0;

    return NextResponse.json({
      success: true,
      data: {
        ...soda,
        averageRating: avgRatings._avg.rating || 0,
        averageTasteRating: avgRatings._avg.tasteRating || 0,
        averageValueRating: avgRatings._avg.valueRating || 0,
        wouldBuyAgainPercentage,
      },
    });
  } catch (error) {
    console.error('Error fetching soda:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to fetch soda' },
      { status: 500 }
    );
  }
}
