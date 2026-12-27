/**
 * Seeds sample North Indian menu + images for the "Apna" restaurant.
 * Run: npm run seed:apna-menu (from server/)
 */
import crypto from 'node:crypto'
import fs from 'node:fs'
import path from 'node:path'
import { connectDb } from '../src/config/db.js'
import { MenuCategory } from '../src/models/MenuCategory.js'
import { MenuItem } from '../src/models/MenuItem.js'
import { Restaurant } from '../src/models/Restaurant.js'
import mongoose from 'mongoose'

const MENU_DIR = path.join(process.cwd(), 'uploads', 'menu')

/** Verified Unsplash URLs (404-safe as of seed run). */
const IMG = {
  samosa:
    'https://images.unsplash.com/photo-1601050690597-df0568f70950?auto=format&fit=crop&w=800&q=80',
  curry:
    'https://images.unsplash.com/photo-1585937421612-70a008356fbe?auto=format&fit=crop&w=800&q=80',
  butterChicken:
    'https://images.unsplash.com/photo-1603894584373-5ac82b2ae398?auto=format&fit=crop&w=800&q=80',
  biryani:
    'https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?auto=format&fit=crop&w=800&q=80',
  lamb:
    'https://images.unsplash.com/photo-1546833999-b9f581a1996d?auto=format&fit=crop&w=800&q=80',
  fish:
    'https://images.unsplash.com/photo-1519708227418-c8fd9a32b7a2?auto=format&fit=crop&w=800&q=80',
  noodles:
    'https://images.unsplash.com/photo-1569718212165-3a8278d5f624?auto=format&fit=crop&w=800&q=80',
  naan:
    'https://images.unsplash.com/photo-1585032226651-759b368d7246?auto=format&fit=crop&w=800&q=80',
  rice:
    'https://images.unsplash.com/photo-1565557623262-b51c2513a641?auto=format&fit=crop&w=800&q=80',
  grill:
    'https://images.unsplash.com/photo-1505253758473-96b7015fcd40?auto=format&fit=crop&w=800&q=80',
  spread:
    'https://images.unsplash.com/photo-1555939594-58d7cb561ad1?auto=format&fit=crop&w=800&q=80',
  dessert:
    'https://images.unsplash.com/photo-1563805042-7684c019e1cb?auto=format&fit=crop&w=800&q=80',
  drink:
    'https://images.unsplash.com/photo-1623065422902-30a2d299bbe4?auto=format&fit=crop&w=800&q=80',
  chai:
    'https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&w=800&q=80',
}

const categories = [
  { name: 'Starters & Snacks', sortOrder: 0 },
  { name: 'Tandoori Breads', sortOrder: 1 },
  { name: 'Vegetarian Curries', sortOrder: 2 },
  { name: 'Non-Veg Curries', sortOrder: 3 },
  { name: 'Biryani & Rice', sortOrder: 4 },
  { name: 'Desserts', sortOrder: 5 },
  { name: 'Beverages', sortOrder: 6 },
]

/** @type {Record<string, Array<object>>} */
const itemsByCategory = {
  'Starters & Snacks': [
    {
      name: 'Samosa (2 pcs)',
      description: 'Crispy pastry with spiced potato and pea filling, served with mint chutney.',
      price: 120,
      dietaryLabels: ['veg', 'spicy'],
      image: IMG.samosa,
    },
    {
      name: 'Paneer Tikka',
      description: 'Char-grilled cottage cheese with bell peppers, onions, and house tikka masala.',
      price: 280,
      dietaryLabels: ['veg', 'spicy'],
      image: IMG.grill,
    },
    {
      name: 'Chicken 65',
      description: 'Hyderabadi-style fried chicken tossed with curry leaves, garlic, and red chilli.',
      price: 320,
      dietaryLabels: ['non-veg', 'spicy'],
      image: IMG.grill,
    },
    {
      name: 'Veg Hakka Noodles',
      description: 'Wok-tossed noodles with cabbage, carrots, and soy-garlic sauce.',
      price: 240,
      dietaryLabels: ['veg'],
      image: IMG.noodles,
    },
  ],
  'Tandoori Breads': [
    {
      name: 'Butter Naan',
      description: 'Soft leavened bread from the tandoor, brushed with butter.',
      price: 55,
      dietaryLabels: ['veg'],
      image: IMG.naan,
    },
    {
      name: 'Garlic Naan',
      description: 'Naan topped with roasted garlic and coriander.',
      price: 70,
      dietaryLabels: ['veg'],
      image: IMG.naan,
    },
    {
      name: 'Tandoori Roti',
      description: 'Whole-wheat flatbread baked in the tandoor.',
      price: 40,
      dietaryLabels: ['veg'],
      image: IMG.naan,
    },
    {
      name: 'Laccha Paratha',
      description: 'Flaky layered paratha, perfect with gravies.',
      price: 65,
      dietaryLabels: ['veg'],
      image: IMG.naan,
    },
  ],
  'Vegetarian Curries': [
    {
      name: 'Dal Makhani',
      description: 'Slow-cooked black lentils with cream, butter, and aromatic spices.',
      price: 260,
      dietaryLabels: ['veg'],
      image: IMG.curry,
    },
    {
      name: 'Palak Paneer',
      description: 'Cottage cheese cubes in creamy spinach gravy.',
      price: 280,
      dietaryLabels: ['veg'],
      image: IMG.curry,
    },
    {
      name: 'Chole Masala',
      description: 'Punjabi chickpea curry with tomatoes, onions, and garam masala.',
      price: 240,
      dietaryLabels: ['veg', 'spicy'],
      image: IMG.curry,
    },
    {
      name: 'Malai Kofta',
      description: 'Paneer-potato dumplings in rich cashew-tomato gravy.',
      price: 300,
      dietaryLabels: ['veg'],
      image: IMG.curry,
    },
  ],
  'Non-Veg Curries': [
    {
      name: 'Butter Chicken',
      description: 'Tandoori chicken in tomato-butter-cream sauce.',
      price: 380,
      dietaryLabels: ['non-veg', 'spicy'],
      image: IMG.butterChicken,
    },
    {
      name: 'Chicken Tikka Masala',
      description: 'Grilled chicken tikka simmered in spiced onion-tomato gravy.',
      price: 360,
      dietaryLabels: ['non-veg', 'spicy'],
      image: IMG.butterChicken,
    },
    {
      name: 'Rogan Josh',
      description: 'Kashmiri lamb curry with fennel and kashmiri chilli.',
      price: 420,
      dietaryLabels: ['non-veg', 'spicy'],
      image: IMG.lamb,
    },
    {
      name: 'Fish Curry (Goan)',
      description: 'Coastal-style fish in coconut-tamarind curry with curry leaves.',
      price: 390,
      dietaryLabels: ['non-veg', 'spicy'],
      image: IMG.fish,
    },
  ],
  'Biryani & Rice': [
    {
      name: 'Vegetable Biryani',
      description: 'Fragrant basmati rice with seasonal vegetables and saffron.',
      price: 280,
      dietaryLabels: ['veg'],
      image: IMG.biryani,
    },
    {
      name: 'Hyderabadi Chicken Biryani',
      description: 'Dum-cooked basmati with marinated chicken, fried onions, and raita.',
      price: 360,
      dietaryLabels: ['non-veg', 'spicy'],
      variants: [
        { name: 'Half', price: 360 },
        { name: 'Full', price: 620 },
      ],
      image: IMG.biryani,
    },
    {
      name: 'Jeera Rice',
      description: 'Basmati rice tempered with cumin and ghee.',
      price: 180,
      dietaryLabels: ['veg'],
      image: IMG.rice,
    },
    {
      name: 'Curd Rice',
      description: 'South Indian comfort bowl with mustard, curry leaf tempering.',
      price: 160,
      dietaryLabels: ['veg'],
      image: IMG.rice,
    },
  ],
  Desserts: [
    {
      name: 'Gulab Jamun (2 pcs)',
      description: 'Khoya dumplings soaked in cardamom sugar syrup.',
      price: 120,
      dietaryLabels: ['veg'],
      image: IMG.dessert,
    },
    {
      name: 'Rasmalai',
      description: 'Soft cheese discs in saffron milk with nuts.',
      price: 140,
      dietaryLabels: ['veg'],
      image: IMG.dessert,
    },
    {
      name: 'Kulfi (Mango)',
      description: 'Traditional dense Indian ice cream on stick.',
      price: 100,
      dietaryLabels: ['veg'],
      image: IMG.dessert,
    },
  ],
  Beverages: [
    {
      name: 'Sweet Lassi',
      description: 'Chilled yogurt drink with sugar and a touch of cardamom.',
      price: 90,
      dietaryLabels: ['veg'],
      image: IMG.drink,
    },
    {
      name: 'Mango Lassi',
      description: 'Seasonal mango blended with yogurt and ice.',
      price: 110,
      dietaryLabels: ['veg'],
      image: IMG.drink,
    },
    {
      name: 'Masala Chai',
      description: 'Spiced tea brewed with ginger, cardamom, and milk.',
      price: 60,
      dietaryLabels: ['veg'],
      image: IMG.chai,
    },
    {
      name: 'Fresh Lime Soda',
      description: 'Sweet or salt lime soda, chilled.',
      price: 80,
      dietaryLabels: ['veg'],
      addons: [
        { name: 'Sweet', price: 0 },
        { name: 'Salt', price: 0 },
      ],
      image: IMG.drink,
    },
  ],
}

async function downloadMenuImage(url, fallbackUrl) {
  for (const candidate of [url, fallbackUrl, IMG.curry].filter(Boolean)) {
    try {
      const response = await fetch(candidate, {
        redirect: 'follow',
        headers: { 'User-Agent': 'ApnaRestaurantSeed/1.0' },
      })
      if (!response.ok) continue
      const contentType = response.headers.get('content-type') || ''
      let ext = '.jpg'
      if (contentType.includes('png')) ext = '.png'
      else if (contentType.includes('webp')) ext = '.webp'
      const filename = `${crypto.randomBytes(8).toString('hex')}${ext}`
      const filePath = path.join(MENU_DIR, filename)
      const buffer = Buffer.from(await response.arrayBuffer())
      if (buffer.length < 500) continue
      fs.writeFileSync(filePath, buffer)
      return `/uploads/menu/${filename}`
    } catch {
      /* try next URL */
    }
  }
  return ''
}

function unlinkUpload(imageUrl) {
  if (!imageUrl?.startsWith('/uploads/menu/')) return
  const filePath = path.join(process.cwd(), imageUrl)
  fs.unlink(filePath, () => {})
}

async function main() {
  await connectDb()
  fs.mkdirSync(MENU_DIR, { recursive: true })

  const restaurant = await Restaurant.findOne({
    $or: [{ name: /^apna$/i }, { slug: /^apna-/i }],
  })
  if (!restaurant) {
    console.error('No restaurant named "Apna" found. Register it first, then re-run this script.')
    process.exit(1)
  }

  const restaurantId = restaurant._id
  const existingItems = await MenuItem.find({ restaurantId })
  for (const item of existingItems) unlinkUpload(item.imageUrl)
  await MenuItem.deleteMany({ restaurantId })
  await MenuCategory.deleteMany({ restaurantId })

  const categoryDocs = []
  for (const spec of categories) {
    categoryDocs.push(
      await MenuCategory.create({
        restaurantId,
        name: spec.name,
        sortOrder: spec.sortOrder,
        isPublished: true,
      }),
    )
  }

  const categoryByName = Object.fromEntries(categoryDocs.map((c) => [c.name, c]))
  let created = 0
  let withImages = 0

  for (const [categoryName, items] of Object.entries(itemsByCategory)) {
    const category = categoryByName[categoryName]
    if (!category) continue
    for (const item of items) {
      const imageUrl = await downloadMenuImage(item.image, item.imageFallback)
      if (imageUrl) withImages += 1
      await MenuItem.create({
        restaurantId,
        categoryId: category._id,
        name: item.name,
        description: item.description,
        price: item.price,
        imageUrl,
        isAvailable: true,
        isPublished: true,
        dietaryLabels: item.dietaryLabels || [],
        variants: item.variants || [],
        addons: item.addons || [],
      })
      created += 1
    }
  }

  console.log(
    `Seeded "${restaurant.name}" (${restaurantId}): ${categoryDocs.length} categories, ${created} items (${withImages} with photos).`,
  )
  await mongoose.disconnect()
}

main().catch((error) => {
  console.error(error)
  process.exit(1)
})