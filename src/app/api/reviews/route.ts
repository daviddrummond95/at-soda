import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@clerk/nextjs/server';
import prisma from '@/lib/db';
import { z } from 'zod';
import { generateTid, LEXICONS, createAtUri } from '@/lib/atproto';

const createReviewSchema = z.object({
  sodaId: z.string(),
  rating: z.number().int().min(1).max(5),
  title: z.string().max(256).optional(),
  content: z.string().min(10).max(5000),
  tasteRating: z.number().int().min(1).max(5).optional(),
  valueRating: z.number().int().min(1).max(5).optional(),
  wouldBuyAgain: z.boolean().optional(),
});

// GET /api/reviews - Get recent reviews
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const sodaId = searchParams.get('sodaId');
    const userId = searchParams.get('userId');
    const limit = parseInt(searchParams.get('limit') || '20');
    const offset = parseInt(searchParams.get('offset') || '0');

    const where: Record<string, unknown> = {};

    if (sodaId) {
      where.sodaId = sodaId;
    }

    if (userId) {
      where.userId = userId;
    }

    const [reviews, total] = await Promise.all([
      prisma.review.findMany({
        where,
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
            include: {
              channel: true,
            },
          },
          _count: {
            select: { likes: true },
          },
        },
        orderBy: { createdAt: 'desc' },
        take: limit,
        skip: offset,
      }),
      prisma.review.count({ where }),
    ]);

    return NextResponse.json({
      success: true,
      data: reviews,
      pagination: {
        total,
        limit,
        offset,
        hasMore: offset + limit < total,
      },
    });
  } catch (error) {
    console.error('Error fetching reviews:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to fetch reviews' },
      { status: 500 }
    );
  }
}

// POST /api/reviews - Create a new review
export async function POST(request: NextRequest) {
  try {
    const { userId } = await auth();

    if (!userId) {
      return NextResponse.json(
        { success: false, error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const body = await request.json();
    const validatedData = createReviewSchema.parse(body);

    // Check if user exists in our database
    const user = await prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user) {
      return NextResponse.json(
        { success: false, error: 'User not found. Please sign out and sign in again.' },
        { status: 404 }
      );
    }

    // Check if soda exists
    const soda = await prisma.soda.findUnique({
      where: { id: validatedData.sodaId },
    });

    if (!soda) {
      return NextResponse.json(
        { success: false, error: 'Soda not found' },
        { status: 404 }
      );
    }

    // Check if user already reviewed this soda
    const existingReview = await prisma.review.findUnique({
      where: {
        userId_sodaId: {
          userId,
          sodaId: validatedData.sodaId,
        },
      },
    });

    if (existingReview) {
      return NextResponse.json(
        { success: false, error: 'You have already reviewed this soda' },
        { status: 409 }
      );
    }

    // Generate AT Protocol URI for the review
    const tid = generateTid();
    const atUri = user.atDid
      ? createAtUri(user.atDid, LEXICONS.REVIEW, tid)
      : null;

    const review = await prisma.review.create({
      data: {
        ...validatedData,
        userId,
        atUri,
      },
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
          include: {
            channel: true,
          },
        },
      },
    });

    return NextResponse.json({ success: true, data: review }, { status: 201 });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { success: false, error: 'Validation error', details: error.issues },
        { status: 400 }
      );
    }
    console.error('Error creating review:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to create review' },
      { status: 500 }
    );
  }
}
