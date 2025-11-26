import 'dotenv/config';
import { PrismaClient } from '../src/generated/prisma';
import { CHANNEL_DEFINITIONS } from '../src/types';

const prisma = new PrismaClient({
  datasourceUrl: process.env.DATABASE_URL,
});

async function main() {
  console.log('Seeding database...');

  // Seed channels
  console.log('Creating channels...');
  for (const channel of CHANNEL_DEFINITIONS) {
    await prisma.channel.upsert({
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
    });
    console.log(`  Created/updated channel: ${channel.name}`);
  }

  // Seed some example sodas
  console.log('Creating example sodas...');

  const colaChannel = await prisma.channel.findUnique({ where: { slug: 'cola' } });
  const energyChannel = await prisma.channel.findUnique({ where: { slug: 'energy' } });
  const dietChannel = await prisma.channel.findUnique({ where: { slug: 'diet' } });
  const citrusChannel = await prisma.channel.findUnique({ where: { slug: 'citrus' } });

  const exampleSodas = [
    {
      name: 'Coca-Cola Classic',
      brand: 'Coca-Cola',
      description: 'The original cola that started it all. A timeless blend of vanilla, cinnamon, citrus oils, and other secret flavors.',
      channelId: colaChannel?.id,
      caffeineMg: 34,
      sugarG: 39,
      calories: 140,
      servingSizeMl: 355,
    },
    {
      name: 'Pepsi',
      brand: 'PepsiCo',
      description: 'A bold cola with a sweeter, citrus-forward taste compared to its rivals.',
      channelId: colaChannel?.id,
      caffeineMg: 38,
      sugarG: 41,
      calories: 150,
      servingSizeMl: 355,
    },
    {
      name: 'Monster Energy Original',
      brand: 'Monster Beverage',
      description: 'The green monster. A high-caffeine energy drink with a bold, sweet flavor.',
      channelId: energyChannel?.id,
      caffeineMg: 160,
      sugarG: 54,
      calories: 210,
      servingSizeMl: 473,
    },
    {
      name: 'Red Bull Energy Drink',
      brand: 'Red Bull',
      description: 'The original energy drink. Gives you wings with taurine and B-vitamins.',
      channelId: energyChannel?.id,
      caffeineMg: 80,
      sugarG: 27,
      calories: 110,
      servingSizeMl: 250,
    },
    {
      name: 'Diet Coke',
      brand: 'Coca-Cola',
      description: 'Zero sugar cola with a crisp, distinctive taste.',
      channelId: dietChannel?.id,
      caffeineMg: 46,
      sugarG: 0,
      calories: 0,
      servingSizeMl: 355,
    },
    {
      name: 'Sprite',
      brand: 'Coca-Cola',
      description: 'Crisp lemon-lime flavor with no caffeine.',
      channelId: citrusChannel?.id,
      caffeineMg: 0,
      sugarG: 38,
      calories: 140,
      servingSizeMl: 355,
    },
    {
      name: 'Mountain Dew',
      brand: 'PepsiCo',
      description: 'Bold citrus taste with a caffeine kick. Do the Dew.',
      channelId: citrusChannel?.id,
      caffeineMg: 54,
      sugarG: 46,
      calories: 170,
      servingSizeMl: 355,
    },
  ];

  for (const soda of exampleSodas) {
    if (soda.channelId) {
      await prisma.soda.upsert({
        where: {
          id: `seed-${soda.name.toLowerCase().replace(/\s+/g, '-')}`,
        },
        update: soda,
        create: {
          id: `seed-${soda.name.toLowerCase().replace(/\s+/g, '-')}`,
          ...soda,
        },
      });
      console.log(`  Created/updated soda: ${soda.name}`);
    }
  }

  console.log('Seeding complete!');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
