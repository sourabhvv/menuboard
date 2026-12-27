import mongoose from 'mongoose'
import { MenuItem } from '../models/MenuItem.js'
import { Order } from '../models/Order.js'
import { Table } from '../models/Table.js'
import { emitOrder } from '../socket.js'
import { ApiError } from '../utils/ApiError.js'
import { clean, orderNumber, roundMoney } from '../utils/text.js'
import { publishedMenu } from './menuService.js'
import { isOccupied, refreshTableOccupancy } from './tableService.js'

const TRANSITIONS = {
  pending: ['accepted', 'rejected', 'cancelled'],
  accepted: ['preparing', 'cancelled'],
  preparing: ['ready', 'cancelled'],
  ready: ['served'],
  served: [],
  rejected: [],
  cancelled: [],
}

const REVENUE_STATUSES = ['accepted', 'preparing', 'ready', 'served']

export async function placeOrder(body) {
  const table = await Table.findOne({ token: body.qrToken, isActive: true })
  if (!table) {
    throw new ApiError(404, 'This table code is no longer valid. Scan the QR on the table.')
  }
  await refreshTableOccupancy(table)
  if (!isOccupied(table)) {
    throw new ApiError(409, 'This table is empty. Ask staff to start your visit before ordering.')
  }
  if (!Array.isArray(body.items) || body.items.length === 0 || body.items.length > 30) {
    throw new ApiError(400, 'Add at least one item')
  }

  const ids = body.items.map((item) => item.menuItemId)
  const menuItems = await MenuItem.find({
    _id: { $in: ids },
    restaurantId: table.restaurantId,
    isPublished: true,
  })
  const byId = new Map(menuItems.map((item) => [String(item._id), item]))
  const lines = body.items.map((input) => priceLine(input, byId))
  const total = roundMoney(lines.reduce((sum, line) => sum + line.lineTotal, 0))

  const customerName = clean(body.customerName, 60)
  if (!customerName) throw new ApiError(400, 'Enter your name so the kitchen knows who ordered')

  const order = await Order.create({
    restaurantId: table.restaurantId,
    branchId: table.branchId,
    tableId: table._id,
    tableName: table.name,
    orderNumber: orderNumber(),
    status: 'pending',
    customerName,
    note: clean(body.note, 240),
    items: lines,
    total,
    statusHistory: [{ status: 'pending', at: new Date() }],
  })

  emitOrder(order, 'order:new')
  return order
}

function priceLine(input, byId) {
  const menuItem = byId.get(String(input.menuItemId))
  if (!menuItem || !menuItem.isAvailable) {
    throw new ApiError(400, 'An item is no longer available')
  }
  const quantity = Number(input.quantity)
  if (!Number.isInteger(quantity) || quantity < 1 || quantity > 20) {
    throw new ApiError(400, 'Quantity must be between 1 and 20')
  }

  let unit = menuItem.price
  let variantName = ''
  if (input.variantName) {
    const variant = menuItem.variants.find((entry) => entry.name === input.variantName)
    if (!variant) throw new ApiError(400, `That option is not on ${menuItem.name}`)
    unit += variant.price
    variantName = variant.name
  } else if (menuItem.variants.length > 0) {
    throw new ApiError(400, `Choose an option for ${menuItem.name}`)
  }

  const addonNames = []
  for (const name of input.addonNames || []) {
    const addon = menuItem.addons.find((entry) => entry.name === name)
    if (!addon) throw new ApiError(400, `That add-on is not on ${menuItem.name}`)
    unit += addon.price
    addonNames.push(addon.name)
  }

  unit = roundMoney(unit)
  return {
    menuItemId: menuItem._id,
    name: menuItem.name,
    quantity,
    variantName,
    addons: addonNames,
    unitPrice: unit,
    lineTotal: roundMoney(unit * quantity),
  }
}

export async function listOrders(restaurantId) {
  return Order.find({ restaurantId }).sort({ createdAt: -1 }).limit(100)
}

export async function listKitchenOrders(restaurantId) {
  return Order.find({
    restaurantId,
    status: { $in: ['pending', 'accepted', 'preparing', 'ready'] },
  }).sort({ createdAt: 1 })
}

export async function getPublicOrder(orderNumberValue) {
  const order = await Order.findOne({ orderNumber: orderNumberValue })
  if (!order) throw new ApiError(404, 'Order not found')
  return order
}

export async function updateStatus(restaurantId, orderId, status) {
  const order = await Order.findOne({ _id: orderId, restaurantId })
  if (!order) throw new ApiError(404, 'Order not found')
  const allowed = TRANSITIONS[order.status] || []
  if (!allowed.includes(status)) {
    throw new ApiError(400, `Cannot move an order from ${order.status} to ${status}`)
  }
  order.status = status
  order.statusHistory.push({ status, at: new Date() })
  await order.save()
  emitOrder(order, 'order:status_updated')
  return order
}

export async function dashboard(restaurantId) {
  const tz = 'Asia/Kolkata'
  const since = new Date(Date.now() - 40 * 24 * 60 * 60 * 1000)
  const today = new Date().toLocaleDateString('en-CA', { timeZone: tz })
  const month = today.slice(0, 7)
  const restaurantObjectId = new mongoose.Types.ObjectId(String(restaurantId))

  const [rows, activeItems, inactiveItems, recentOrders, kitchenCount, occupiedTables, vacantTables] = await Promise.all([
    Order.aggregate([
      {
        $match: {
          restaurantId: restaurantObjectId,
          status: { $in: REVENUE_STATUSES },
          createdAt: { $gte: since },
        },
      },
      {
        $group: {
          _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt', timezone: tz } },
          total: { $sum: '$total' },
          count: { $sum: 1 },
        },
      },
    ]),
    MenuItem.countDocuments({ restaurantId, isAvailable: true }),
    MenuItem.countDocuments({ restaurantId, isAvailable: false }),
    Order.find({ restaurantId }).sort({ createdAt: -1 }).limit(8),
    Order.countDocuments({
      restaurantId,
      status: { $in: ['pending', 'accepted', 'preparing'] },
    }),
    Table.countDocuments({ restaurantId, isActive: true, occupancy: 'occupied' }),
    Table.countDocuments({ restaurantId, isActive: true, occupancy: { $ne: 'occupied' } }),
  ])

  const byDay = new Map(rows.map((row) => [row._id, row]))
  const sumWhere = (predicate) =>
    rows.reduce(
      (sum, row) => (predicate(row._id) ? { total: sum.total + row.total, count: sum.count + row.count } : sum),
      { total: 0, count: 0 },
    )

  const last7Days = []
  for (let offset = 6; offset >= 0; offset -= 1) {
    const date = new Date()
    date.setDate(date.getDate() - offset)
    const key = date.toLocaleDateString('en-CA', { timeZone: tz })
    const row = byDay.get(key)
    last7Days.push({
      date: key,
      label: new Date(`${key}T12:00:00+05:30`).toLocaleDateString('en-IN', { weekday: 'short', timeZone: tz }),
      total: row?.total || 0,
      count: row?.count || 0,
    })
  }

  return {
    today: sumWhere((key) => key === today),
    month: sumWhere((key) => key.startsWith(month)),
    activeItems,
    inactiveItems,
    kitchenCount,
    occupiedTables,
    vacantTables,
    last7Days,
    recentOrders,
  }
}

export async function publicTableMenu(qrToken) {
  const table = await Table.findOne({ token: qrToken })
  if (!table || !table.isActive) {
    throw new ApiError(404, 'This table code is no longer valid. Scan the QR on the table.')
  }
  await refreshTableOccupancy(table)
  const { Restaurant } = await import('../models/Restaurant.js')
  const { Branch } = await import('../models/Branch.js')
  const [restaurant, branch, categories] = await Promise.all([
    Restaurant.findById(table.restaurantId),
    Branch.findById(table.branchId),
    publishedMenu(table.restaurantId),
  ])
  if (!restaurant || restaurant.status === 'suspended') {
    throw new ApiError(404, 'This restaurant is not accepting orders')
  }
  const currentOrder = await Order.findOne({
    tableId: table._id,
    status: { $in: ['pending', 'accepted', 'preparing', 'ready'] },
  }).sort({ createdAt: -1 })
  return {
    restaurant: { name: restaurant.name, slug: restaurant.slug, city: restaurant.city },
    branch: { name: branch?.name || 'Main' },
    table: {
      name: table.name,
      occupancy: isOccupied(table) ? 'occupied' : 'vacant',
      canOrder: isOccupied(table),
    },
    categories,
    currentOrder: currentOrder ? publicOrderCard(currentOrder) : null,
  }
}

function publicOrderCard(order) {
  return {
    orderNumber: order.orderNumber,
    status: order.status,
    customerName: order.customerName,
    items: order.items.map((item) => ({
      menuItemId: String(item.menuItemId),
      name: item.name,
      quantity: item.quantity,
    })),
  }
}

export async function publicMenuBySlug(slug) {
  const { Restaurant } = await import('../models/Restaurant.js')
  const restaurant = await Restaurant.findOne({ slug })
  if (!restaurant || restaurant.status === 'suspended') throw new ApiError(404, 'Menu not found')
  return {
    restaurant: { name: restaurant.name, slug: restaurant.slug, city: restaurant.city },
    categories: await publishedMenu(restaurant._id),
  }
}
