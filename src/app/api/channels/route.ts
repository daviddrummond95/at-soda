import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/db';
import { CHANNEL_DEFINITIONS } from '@/types';

// GET /api/channels - Get all channels
export async function GET() {
  try {
    const channels = await prisma.channel.findMany({
      include: {
        _count: {
          select: { sodas: true },
        },
      },
      orderBy: { name: 'asc' },
    });

    return NextResponse.json({ success: true, data: channels });
  } catch (error) {
    console.error('Error fetching channels:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to fetch channels' },
      { status: 500 }
    );
  }
}

// POST /api/channels/seed - Seed default channels (admin only)
export async function POST(request: NextRequest) {
  try {
    const { action } = await request.json();

    if (action === 'seed') {
      // Upsert all channel definitions
      const channels = await Promise.all(
        CHANNEL_DEFINITIONS.map((channel) =>
          prisma.channel.upsert({
            where: { slug: channel.slug },
            update: {
              name: channel.name,
              description: channel.description,
              iconEmoji: channel.iconEmoji,
              color: channel.color,
            },
            create: {
              name: channel.name,
              slug: channel.slug,
              description: channel.description,
              iconEmoji: channel.iconEmoji,
              color: channel.color,
            },
          })
        )
      );

      return NextResponse.json({ success: true, data: channels });
    }

    return NextResponse.json(
      { success: false, error: 'Invalid action' },
      { status: 400 }
    );
  } catch (error) {
    console.error('Error seeding channels:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to seed channels' },
      { status: 500 }
    );
  }
}
