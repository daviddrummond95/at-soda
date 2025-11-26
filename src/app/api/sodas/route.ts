import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@clerk/nextjs/server';
import prisma from '@/lib/db';
import { z } from 'zod';
import type { Soda, Channel } from '@/generated/prisma';

const createSodaSchema = z.object({
  name: z.string().min(1).max(256),
  brand: z.string().min(1).max(128),
  description: z.string().max(2000).optional(),
  imageUrl: z.string().url().optional(),
  channelId: z.string(),
  caffeineMg: z.number().int().positive().optional(),
  sugarG: z.number().positive().optional(),
  calories: z.number().int().positive().optional(),
  servingSizeMl: z.number().int().positive().optional(),
});

type SodaWithChannelAndCount = Soda & {
  channel: Channel;
  _count: { reviews: number; favorites: number };
};

// GET /api/sodas - Get all sodas with optional filtering
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const channelId = searchParams.get('channelId');
    const search = searchParams.get('search');
    const limit = parseInt(searchParams.get('limit') || '20');
    const offset = parseInt(searchParams.get('offset') || '0');

    const where: Record<string, unknown> = {};

    if (channelId) {
      where.channelId = channelId;
    }

    if (search) {
      where.OR = [
        { name: { contains: search, mode: 'insensitive' } },
        { brand: { contains: search, mode: 'insensitive' } },
        { description: { contains: search, mode: 'insensitive' } },
      ];
    }

    const [sodas, total] = await Promise.all([
      prisma.soda.findMany({
        where,
        include: {
          channel: true,
          _count: {
            select: { reviews: true, favorites: true },
          },
        },
        orderBy: { createdAt: 'desc' },
        take: limit,
        skip: offset,
      }),
      prisma.soda.count({ where }),
    ]);

    // Get average ratings
    const sodasWithRating = await Promise.all(
      (sodas as SodaWithChannelAndCount[]).map(async (soda: SodaWithChannelAndCount) => {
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
      data: sodasWithRating,
      pagination: {
        total,
        limit,
        offset,
        hasMore: offset + limit < total,
      },
    });
  } catch (error) {
    console.error('Error fetching sodas:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to fetch sodas' },
      { status: 500 }
    );
  }
}

// POST /api/sodas - Create a new soda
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
    const validatedData = createSodaSchema.parse(body);

    // Verify channel exists
    const channel = await prisma.channel.findUnique({
      where: { id: validatedData.channelId },
    });

    if (!channel) {
      return NextResponse.json(
        { success: false, error: 'Channel not found' },
        { status: 404 }
      );
    }

    const soda = await prisma.soda.create({
      data: validatedData,
      include: {
        channel: true,
      },
    });

    return NextResponse.json({ success: true, data: soda }, { status: 201 });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { success: false, error: 'Validation error', details: error.issues },
        { status: 400 }
      );
    }
    console.error('Error creating soda:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to create soda' },
      { status: 500 }
    );
  }
}
