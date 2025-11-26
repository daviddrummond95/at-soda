import { AtpAgent } from '@atproto/api';

// AT Protocol Lexicon definitions for soda reviews
// These define the schema for data that can be federated across AT Protocol

export const LEXICONS = {
  // Soda drink record
  SODA: 'app.atsoda.drink',
  // Soda review record
  REVIEW: 'app.atsoda.review',
  // Like on a review
  LIKE: 'app.atsoda.like',
  // Channel/category
  CHANNEL: 'app.atsoda.channel',
} as const;

// Lexicon schemas
export const sodaLexicon = {
  lexicon: 1,
  id: 'app.atsoda.drink',
  defs: {
    main: {
      type: 'record',
      description: 'A soda/drink entry',
      key: 'tid',
      record: {
        type: 'object',
        required: ['name', 'brand', 'channel', 'createdAt'],
        properties: {
          name: { type: 'string', maxLength: 256 },
          brand: { type: 'string', maxLength: 128 },
          description: { type: 'string', maxLength: 2000 },
          imageUrl: { type: 'string', format: 'uri' },
          channel: { type: 'string', maxLength: 64 },
          caffeineMg: { type: 'integer' },
          sugarG: { type: 'number' },
          calories: { type: 'integer' },
          servingSizeMl: { type: 'integer' },
          createdAt: { type: 'string', format: 'datetime' },
        },
      },
    },
  },
};

export const reviewLexicon = {
  lexicon: 1,
  id: 'app.atsoda.review',
  defs: {
    main: {
      type: 'record',
      description: 'A review of a soda/drink',
      key: 'tid',
      record: {
        type: 'object',
        required: ['subject', 'rating', 'content', 'createdAt'],
        properties: {
          subject: {
            type: 'ref',
            ref: 'com.atproto.repo.strongRef',
            description: 'Reference to the soda being reviewed',
          },
          rating: {
            type: 'integer',
            minimum: 1,
            maximum: 5,
            description: 'Overall rating 1-5 stars',
          },
          title: { type: 'string', maxLength: 256 },
          content: { type: 'string', maxLength: 5000 },
          tasteRating: { type: 'integer', minimum: 1, maximum: 5 },
          valueRating: { type: 'integer', minimum: 1, maximum: 5 },
          wouldBuyAgain: { type: 'boolean' },
          createdAt: { type: 'string', format: 'datetime' },
        },
      },
    },
  },
};

export const likeLexicon = {
  lexicon: 1,
  id: 'app.atsoda.like',
  defs: {
    main: {
      type: 'record',
      description: 'A like on a review',
      key: 'tid',
      record: {
        type: 'object',
        required: ['subject', 'createdAt'],
        properties: {
          subject: {
            type: 'ref',
            ref: 'com.atproto.repo.strongRef',
            description: 'Reference to the review being liked',
          },
          createdAt: { type: 'string', format: 'datetime' },
        },
      },
    },
  },
};

// AT Protocol Agent singleton
let agent: AtpAgent | null = null;

export function getAtpAgent(): AtpAgent {
  if (!agent) {
    agent = new AtpAgent({
      service: process.env.AT_PROTOCOL_PDS_URL || 'https://bsky.social',
    });
  }
  return agent;
}

// Helper to create AT Protocol URI
export function createAtUri(did: string, collection: string, rkey: string): string {
  return `at://${did}/${collection}/${rkey}`;
}

// Helper to parse AT Protocol URI
export function parseAtUri(uri: string): { did: string; collection: string; rkey: string } | null {
  const match = uri.match(/^at:\/\/([^/]+)\/([^/]+)\/([^/]+)$/);
  if (!match) return null;
  return {
    did: match[1],
    collection: match[2],
    rkey: match[3],
  };
}

// Generate a TID (timestamp-based ID) for AT Protocol records
export function generateTid(): string {
  const now = Date.now();
  const clockId = Math.floor(Math.random() * 1024);
  // TID format: base32-sortable timestamp + clock id
  const timestamp = now.toString(36).padStart(11, '0');
  const clock = clockId.toString(36).padStart(2, '0');
  return timestamp + clock;
}
