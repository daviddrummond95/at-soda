# AT-Soda - Decentralized Soda Review Platform

A soda review platform built on the AT Protocol, allowing users to rate, review, and discover their favorite fizzy drinks.

## Tech Stack

- **Frontend**: Next.js 16 with TypeScript
- **Styling**: Tailwind CSS
- **Authentication**: Clerk
- **Database**: Neon PostgreSQL with Prisma ORM
- **Protocol**: AT Protocol integration for decentralized data
- **Deployment**: Vercel

## Features

- Browse sodas organized by channels (Cola, Energy Drinks, Diet, Monster, Red Bull, etc.)
- User authentication with Clerk
- Write and read reviews with ratings
- Like reviews from other users
- Add new sodas to the database
- Nutritional information display
- AT Protocol integration for federated data

## Getting Started

### Prerequisites

- Node.js 18+
- npm or yarn
- A Neon database account
- A Clerk account

### Environment Variables

Create a `.env` file based on `.env.example`:

```env
# Database (Neon PostgreSQL)
DATABASE_URL="postgresql://user:password@ep-xxx.us-east-1.neon.tech/neondb?sslmode=require"

# Clerk Authentication
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY="pk_test_xxx"
CLERK_SECRET_KEY="sk_test_xxx"
CLERK_WEBHOOK_SECRET="whsec_xxx"

# Clerk URLs
NEXT_PUBLIC_CLERK_SIGN_IN_URL="/sign-in"
NEXT_PUBLIC_CLERK_SIGN_UP_URL="/sign-up"
NEXT_PUBLIC_CLERK_AFTER_SIGN_IN_URL="/"
NEXT_PUBLIC_CLERK_AFTER_SIGN_UP_URL="/"

# App URL
NEXT_PUBLIC_APP_URL="http://localhost:3000"
```

### Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd at-soda
```

2. Install dependencies:
```bash
npm install
```

3. Set up the database:
```bash
# Generate Prisma client
npm run db:generate

# Push schema to database
npm run db:push

# Seed initial data (channels and example sodas)
npm run db:seed
```

4. Start the development server:
```bash
npm run dev
```

5. Open [http://localhost:3000](http://localhost:3000) in your browser.

### Database Commands

- `npm run db:generate` - Generate Prisma client
- `npm run db:push` - Push schema changes to database
- `npm run db:migrate` - Run migrations
- `npm run db:seed` - Seed database with channels and example sodas
- `npm run db:studio` - Open Prisma Studio

## Deployment on Vercel

1. Push your code to GitHub
2. Connect your repository to Vercel
3. Add environment variables in Vercel dashboard
4. Deploy!

### Required Environment Variables for Vercel

- `DATABASE_URL` - Your Neon database URL
- `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` - Clerk publishable key
- `CLERK_SECRET_KEY` - Clerk secret key
- `CLERK_WEBHOOK_SECRET` - For Clerk webhook verification

### Clerk Webhook Setup

1. Go to Clerk Dashboard > Webhooks
2. Add a new endpoint: `https://your-domain.vercel.app/api/webhooks/clerk`
3. Select events: `user.created`, `user.updated`, `user.deleted`
4. Copy the signing secret to `CLERK_WEBHOOK_SECRET`

## Project Structure

```
at-soda/
├── prisma/
│   ├── schema.prisma      # Database schema
│   └── seed.ts            # Database seeding script
├── src/
│   ├── app/
│   │   ├── api/           # API routes
│   │   ├── channel/       # Channel pages
│   │   ├── channels/      # Channels listing
│   │   ├── reviews/       # Reviews page
│   │   ├── sign-in/       # Auth pages
│   │   ├── sign-up/
│   │   ├── soda/          # Soda detail pages
│   │   ├── submit/        # Add soda page
│   │   ├── layout.tsx     # Root layout
│   │   └── page.tsx       # Home page
│   ├── components/
│   │   ├── layout/        # Header, Footer
│   │   └── ui/            # Reusable components
│   ├── lib/
│   │   ├── atproto.ts     # AT Protocol integration
│   │   └── db.ts          # Prisma client
│   ├── types/             # TypeScript types
│   └── middleware.ts      # Clerk middleware
└── vercel.json            # Vercel configuration
```

## Channels

The platform includes the following drink categories:

- Cola - Classic cola drinks
- Diet & Zero Sugar - Sugar-free beverages
- Energy Drinks - High-caffeine energy beverages
- Monster - Monster Energy brand
- Red Bull - Red Bull brand
- Citrus & Lemon-Lime - Sprite, 7UP, Mountain Dew
- Root Beer - Classic American root beers
- Cream Soda - Vanilla cream sodas
- Ginger Ale & Beer - Ginger-based beverages
- Fruit Flavored - Fruity sodas
- Sparkling Water - Carbonated water and seltzers
- Craft & Artisan - Small-batch sodas
- International - Sodas from around the world
- Vintage & Retro - Classic and discontinued sodas

## AT Protocol Integration

This platform is built with AT Protocol (atproto) integration in mind. The lexicons defined in `src/lib/atproto.ts` enable:

- Federated soda records (`app.atsoda.drink`)
- Federated reviews (`app.atsoda.review`)
- Federated likes (`app.atsoda.like`)

This allows for future decentralization where users can own their reviews and data can be federated across the AT Protocol network.

## License

MIT
