import { NextResponse } from 'next/server';
import { auth, currentUser } from '@clerk/nextjs/server';
import prisma from '@/lib/db';

// POST /api/users/sync - Sync current user to database
export async function POST() {
  try {
    const { userId } = await auth();

    if (!userId) {
      return NextResponse.json(
        { success: false, error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const user = await currentUser();

    if (!user) {
      return NextResponse.json(
        { success: false, error: 'User not found' },
        { status: 404 }
      );
    }

    const primaryEmail = user.emailAddresses.find(
      (email) => email.id === user.primaryEmailAddressId
    );

    const displayName = [user.firstName, user.lastName].filter(Boolean).join(' ') || null;

    const dbUser = await prisma.user.upsert({
      where: { id: userId },
      update: {
        email: primaryEmail?.emailAddress || '',
        username: user.username || null,
        displayName,
        avatarUrl: user.imageUrl || null,
      },
      create: {
        id: userId,
        email: primaryEmail?.emailAddress || '',
        username: user.username || null,
        displayName,
        avatarUrl: user.imageUrl || null,
      },
    });

    return NextResponse.json({ success: true, data: dbUser });
  } catch (error) {
    console.error('Error syncing user:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to sync user' },
      { status: 500 }
    );
  }
}
