import { Webhook } from 'svix';
import { headers } from 'next/headers';
import { WebhookEvent } from '@clerk/nextjs/server';
import prisma from '@/lib/db';

export async function POST(request: Request) {
  const WEBHOOK_SECRET = process.env.CLERK_WEBHOOK_SECRET;

  if (!WEBHOOK_SECRET) {
    console.error('Missing CLERK_WEBHOOK_SECRET');
    return new Response('Missing webhook secret', { status: 500 });
  }

  const headerPayload = await headers();
  const svix_id = headerPayload.get('svix-id');
  const svix_timestamp = headerPayload.get('svix-timestamp');
  const svix_signature = headerPayload.get('svix-signature');

  if (!svix_id || !svix_timestamp || !svix_signature) {
    return new Response('Missing svix headers', { status: 400 });
  }

  const payload = await request.json();
  const body = JSON.stringify(payload);

  const wh = new Webhook(WEBHOOK_SECRET);

  let evt: WebhookEvent;

  try {
    evt = wh.verify(body, {
      'svix-id': svix_id,
      'svix-timestamp': svix_timestamp,
      'svix-signature': svix_signature,
    }) as WebhookEvent;
  } catch (err) {
    console.error('Webhook verification failed:', err);
    return new Response('Webhook verification failed', { status: 400 });
  }

  const eventType = evt.type;

  if (eventType === 'user.created' || eventType === 'user.updated') {
    const { id, email_addresses, username, first_name, last_name, image_url } =
      evt.data;

    const primaryEmail = email_addresses.find(
      (email) => email.id === evt.data.primary_email_address_id
    );

    const displayName = [first_name, last_name].filter(Boolean).join(' ') || null;

    await prisma.user.upsert({
      where: { id },
      update: {
        email: primaryEmail?.email_address || '',
        username: username || null,
        displayName,
        avatarUrl: image_url || null,
      },
      create: {
        id,
        email: primaryEmail?.email_address || '',
        username: username || null,
        displayName,
        avatarUrl: image_url || null,
      },
    });
  }

  if (eventType === 'user.deleted') {
    const { id } = evt.data;
    if (id) {
      await prisma.user.delete({
        where: { id },
      }).catch(() => {
        // User might not exist
      });
    }
  }

  return new Response('Webhook processed', { status: 200 });
}
