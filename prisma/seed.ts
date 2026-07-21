import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

const sneakers = [
  {
    name: 'Air Max Pulse',
    brand: 'Nike',
    price: 189,
    description: 'The Air Max Pulse takes inspiration from the London music scene, delivering a bold silhouette with a pressurized Air unit for all-day comfort.',
    imageUrl: '/sneakers/sneaker_01.png',
    stock: 25,
    sizes: JSON.stringify([7, 7.5, 8, 8.5, 9, 9.5, 10, 10.5, 11, 12]),
    category: 'Lifestyle',
    featured: true,
  },
  {
    name: 'Ultra Boost 23',
    brand: 'Adidas',
    price: 210,
    description: 'Engineered for performance and style, the Ultra Boost 23 features responsive Boost midsole cushioning wrapped in a premium Primeknit upper.',
    imageUrl: '/sneakers/sneaker_02.png',
    stock: 18,
    sizes: JSON.stringify([7, 7.5, 8, 8.5, 9, 9.5, 10, 10.5, 11, 12]),
    category: 'Running',
    featured: true,
  },
  {
    name: 'Jordan 4 Retro',
    brand: 'Jordan',
    price: 230,
    description: 'The Air Jordan 4 Retro continues to be a pinnacle of basketball heritage. With its visible Air unit and distinctive wing lace loops, it remains timeless.',
    imageUrl: '/sneakers/sneaker_03.png',
    stock: 10,
    sizes: JSON.stringify([7, 8, 8.5, 9, 9.5, 10, 11, 12]),
    category: 'Basketball',
    featured: true,
  },
  {
    name: '990v6',
    brand: 'New Balance',
    price: 195,
    description: 'Made in the USA, the 990v6 represents decades of craftsmanship. Premium suede and mesh upper with ENCAP midsole technology for superior support.',
    imageUrl: '/sneakers/sneaker_04.png',
    stock: 15,
    sizes: JSON.stringify([7, 7.5, 8, 8.5, 9, 9.5, 10, 10.5, 11, 12, 13]),
    category: 'Lifestyle',
    featured: false,
  },
  {
    name: 'Suede Classic XXI',
    brand: 'Puma',
    price: 120,
    description: 'A timeless icon since 1968. The Puma Suede Classic XXI offers rich premium suede construction and a clean profile that complements any outfit.',
    imageUrl: '/sneakers/sneaker_05.png',
    stock: 30,
    sizes: JSON.stringify([7, 7.5, 8, 8.5, 9, 9.5, 10, 11, 12]),
    category: 'Lifestyle',
    featured: false,
  },
  {
    name: 'Yeezy 350 V2',
    brand: 'Yeezy',
    price: 280,
    description: 'The Yeezy Boost 350 V2 showcases Kanye West\'s design philosophy with its distinctive Primeknit upper, semi-translucent side stripe, and full-length Boost midsole.',
    imageUrl: '/sneakers/sneaker_06.png',
    stock: 8,
    sizes: JSON.stringify([7, 7.5, 8, 8.5, 9, 9.5, 10, 10.5, 11, 12]),
    category: 'Lifestyle',
    featured: true,
  },
  {
    name: 'Air Force 1 \'07',
    brand: 'Nike',
    price: 115,
    description: 'The legend lives on in the Nike Air Force 1 \'07. Clean leather upper with the iconic AF-1 sole — the original hoops shoe turned streetwear staple.',
    imageUrl: '/sneakers/sneaker_07.png',
    stock: 40,
    sizes: JSON.stringify([6, 7, 7.5, 8, 8.5, 9, 9.5, 10, 10.5, 11, 12, 13]),
    category: 'Lifestyle',
    featured: false,
  },
  {
    name: 'Stan Smith Lux',
    brand: 'Adidas',
    price: 140,
    description: 'An elevated take on the tennis court classic. The Stan Smith Lux features premium leather construction with gold perforated three-stripes branding.',
    imageUrl: '/sneakers/sneaker_08.png',
    stock: 22,
    sizes: JSON.stringify([7, 7.5, 8, 8.5, 9, 9.5, 10, 10.5, 11, 12]),
    category: 'Tennis',
    featured: false,
  },
  {
    name: 'Jordan 1 High OG',
    brand: 'Jordan',
    price: 185,
    description: 'The shoe that started it all. The Air Jordan 1 High OG in the legendary Chicago colorway — where basketball history meets street culture.',
    imageUrl: '/sneakers/sneaker_09.png',
    stock: 12,
    sizes: JSON.stringify([7, 8, 8.5, 9, 9.5, 10, 10.5, 11, 12, 13]),
    category: 'Basketball',
    featured: true,
  },
  {
    name: '574 Core',
    brand: 'New Balance',
    price: 110,
    description: 'The New Balance 574 Core is a versatile lifestyle sneaker featuring ENCAP midsole cushioning and a retro running silhouette that blends comfort with heritage.',
    imageUrl: '/sneakers/sneaker_10.png',
    stock: 35,
    sizes: JSON.stringify([7, 7.5, 8, 8.5, 9, 9.5, 10, 10.5, 11, 12]),
    category: 'Lifestyle',
    featured: false,
  },
  {
    name: 'RS-X³ Puzzle',
    brand: 'Puma',
    price: 130,
    description: 'The Puma RS-X³ Puzzle pushes the boundaries of comfort and style with its chunky, retro-inspired silhouette and multi-layered upper construction.',
    imageUrl: '/sneakers/sneaker_11.png',
    stock: 20,
    sizes: JSON.stringify([7, 8, 8.5, 9, 9.5, 10, 10.5, 11, 12]),
    category: 'Lifestyle',
    featured: false,
  },
  {
    name: 'Dunk Low Premium',
    brand: 'Nike',
    price: 160,
    description: 'Created for the hardwood but adopted by the streets, the Nike Dunk Low Premium returns with crisp leather in an iconic panda black-and-white colorway.',
    imageUrl: '/sneakers/sneaker_12.png',
    stock: 14,
    sizes: JSON.stringify([6, 7, 7.5, 8, 8.5, 9, 9.5, 10, 10.5, 11, 12]),
    category: 'Basketball',
    featured: true,
  },
]

async function main() {
  console.log('🌱 Seeding database with 12 sneakers...')

  // Clear existing data
  await prisma.orderItem.deleteMany()
  await prisma.order.deleteMany()
  await prisma.product.deleteMany()

  for (const sneaker of sneakers) {
    const product = await prisma.product.create({ data: sneaker })
    console.log(`  ✅ Created: ${product.name} (${product.brand}) - $${product.price}`)
  }

  console.log('\n✨ Database seeded successfully!')
}

main()
  .catch((e) => {
    console.error('❌ Seed failed:', e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
