import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/db';

// GET /api/channels/[slug] - Get channel by slug with sodas
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  try {
    const { slug } = await params;

    const channel = await prisma.channel.findUnique({
      where: { slug },
      include: {
        sodas: {
          include: {
            _count: {
              select: { reviews: true, favorites: true },
            },
            reviews: {
              take: 1,
              select: { rating: true },
            },
          },
          orderBy: { createdAt: 'desc' },
        },
        _count: {
          select: { sodas: true },
        },
      },
    });

    if (!channel) {
      return NextResponse.json(
        { success: false, error: 'Channel not found' },
        { status: 404 }
      );
    }

    // Calculate average rating for each soda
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

    return NextResponse.json({
      success: true,
      data: { ...channel, sodas: sodasWithRating },
    });
  } catch (error) {
    console.error('Error fetching channel:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to fetch channel' },
      { status: 500 }
    );
  }
}
