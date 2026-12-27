import fs from 'node:fs'
import path from 'node:path'
import { MenuCategory } from '../models/MenuCategory.js'
import { MenuItem } from '../models/MenuItem.js'
import { ApiError } from '../utils/ApiError.js'
import { clean, roundMoney } from '../utils/text.js'

const LABELS = new Set(['veg', 'non-veg', 'vegan', 'egg', 'spicy'])

function pricedList(value) {
  if (!Array.isArray(value)) return []
  return value.slice(0, 12).map((entry) => {
    const name = clean(entry?.name, 40)
    const price = roundMoney(entry?.price)
    if (!name) throw new ApiError(400, 'Each option needs a name')
    if (!Number.isFinite(price) || price < 0) throw new ApiError(400, 'Option prices must be zero or more')
    return { name, price }
  })
}

function labels(value) {
  if (!Array.isArray(value)) return []
  return [...new Set(value.filter((label) => LABELS.has(label)))]
}

async function categoryOrThrow(restaurantId, categoryId) {
  const category = await MenuCategory.findOne({ _id: categoryId, restaurantId })
  if (!category) throw new ApiError(400, 'Choose a category')
  return category
}

export async function listMenu(restaurantId) {
  const [categories, items] = await Promise.all([
    MenuCategory.find({ restaurantId }).sort({ sortOrder: 1, name: 1 }),
    MenuItem.find({ restaurantId }).sort({ name: 1 }),
  ])
  return { categories, items }
}

export async function createCategory(restaurantId, body) {
  const name = clean(body.name, 60)
  if (name.length < 2) throw new ApiError(400, 'Enter a category name')
  const count = await MenuCategory.countDocuments({ restaurantId })
  return MenuCategory.create({
    restaurantId,
    name,
    sortOrder: count,
    isPublished: body.isPublished !== false,
  })
}

export async function updateCategory(restaurantId, categoryId, body) {
  const category = await MenuCategory.findOne({ _id: categoryId, restaurantId })
  if (!category) throw new ApiError(404, 'Category not found')
  const name = clean(body.name, 60)
  if (name.length < 2) throw new ApiError(400, 'Enter a category name')
  category.name = name
  if (body.sortOrder != null) category.sortOrder = Number(body.sortOrder) || 0
  if (body.isPublished != null) category.isPublished = Boolean(body.isPublished)
  await category.save()
  return category
}

export async function deleteCategory(restaurantId, categoryId) {
  const category = await MenuCategory.findOne({ _id: categoryId, restaurantId })
  if (!category) throw new ApiError(404, 'Category not found')
  const items = await MenuItem.countDocuments({ restaurantId, categoryId })
  if (items > 0) throw new ApiError(409, 'Remove this category’s items first')
  await category.deleteOne()
}

function readItem(body) {
  const name = clean(body.name, 80)
  const price = roundMoney(body.price)
  if (name.length < 2) throw new ApiError(400, 'Enter an item name')
  if (!Number.isFinite(price) || price < 0) throw new ApiError(400, 'Enter a valid price')
  return {
    name,
    description: clean(body.description, 280),
    price,
    isAvailable: body.isAvailable !== false,
    isPublished: body.isPublished !== false,
    dietaryLabels: labels(body.dietaryLabels),
    variants: pricedList(body.variants),
    addons: pricedList(body.addons),
  }
}

export async function createItem(restaurantId, body) {
  await categoryOrThrow(restaurantId, body.categoryId)
  return MenuItem.create({
    restaurantId,
    categoryId: body.categoryId,
    ...readItem(body),
  })
}

export async function updateItem(restaurantId, itemId, body) {
  const item = await MenuItem.findOne({ _id: itemId, restaurantId })
  if (!item) throw new ApiError(404, 'Item not found')
  await categoryOrThrow(restaurantId, body.categoryId)
  Object.assign(item, readItem(body), { categoryId: body.categoryId })
  await item.save()
  return item
}

export async function setAvailability(restaurantId, itemId, isAvailable) {
  const item = await MenuItem.findOne({ _id: itemId, restaurantId })
  if (!item) throw new ApiError(404, 'Item not found')
  item.isAvailable = Boolean(isAvailable)
  await item.save()
  return item
}

export async function deleteItem(restaurantId, itemId) {
  const item = await MenuItem.findOne({ _id: itemId, restaurantId })
  if (!item) throw new ApiError(404, 'Item not found')
  removeImage(item.imageUrl)
  await item.deleteOne()
}

export async function saveItemImage(restaurantId, itemId, filename) {
  const item = await MenuItem.findOne({ _id: itemId, restaurantId })
  if (!item) throw new ApiError(404, 'Item not found')
  removeImage(item.imageUrl)
  item.imageUrl = `/uploads/menu/${filename}`
  await item.save()
  return item
}

export async function publishMenu(restaurantId) {
  await MenuCategory.updateMany({ restaurantId }, { isPublished: true })
  await MenuItem.updateMany({ restaurantId, isAvailable: true }, { isPublished: true })
}

function removeImage(imageUrl) {
  if (!imageUrl?.startsWith('/uploads/menu/')) return
  fs.unlink(path.join(process.cwd(), imageUrl), () => {})
}

export async function publishedMenu(restaurantId) {
  const [categories, items] = await Promise.all([
    MenuCategory.find({ restaurantId, isPublished: true }).sort({ sortOrder: 1, name: 1 }),
    MenuItem.find({ restaurantId, isPublished: true }).sort({ name: 1 }),
  ])
  const grouped = categories.map((category) => ({
    id: category._id,
    name: category.name,
    items: items.filter((item) => String(item.categoryId) === String(category._id)),
  }))
  return grouped.filter((category) => category.items.length > 0)
}
