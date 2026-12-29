import QRCode from 'qrcode'
import { Branch } from '../models/Branch.js'
import { Order } from '../models/Order.js'
import { Table } from '../models/Table.js'
import { emitTable } from '../socket.js'
import { ApiError } from '../utils/ApiError.js'
import { clean, tableToken } from '../utils/text.js'

const OPEN_ORDER = ['pending', 'accepted', 'preparing', 'ready']
const OCCUPANCY_IDLE_MS = 3 * 60 * 60 * 1000

export function isOccupied(table) {
  return table?.occupancy === 'occupied'
}

export async function listTables(restaurantId) {
  const tables = await Table.find({ restaurantId }).sort({ name: 1 })
  await Promise.all(tables.map((table) => expireIdleOccupancy(table)))
  return tables
}

export async function createTable(restaurantId, body) {
  const name = clean(body.name, 40)
  if (name.length < 1) throw new ApiError(400, 'Enter a table name')
  const branch = await Branch.findOne({ _id: body.branchId, restaurantId })
  if (!branch) throw new ApiError(400, 'Choose a branch')
  const table = await Table.create({
    restaurantId,
    branchId: branch._id,
    name,
    token: tableToken(),
    isActive: true,
    occupancy: 'vacant',
  })
  emitTable(table)
  return table
}

export async function updateTable(restaurantId, tableId, body) {
  const table = await Table.findOne({ _id: tableId, restaurantId })
  if (!table) throw new ApiError(404, 'Table not found')
  if (body.name != null) {
    const name = clean(body.name, 40)
    if (!name) throw new ApiError(400, 'Enter a table name')
    table.name = name
  }
  if (body.branchId) {
    const branch = await Branch.findOne({ _id: body.branchId, restaurantId })
    if (!branch) throw new ApiError(400, 'Choose a branch')
    table.branchId = branch._id
  }
  if (body.isActive != null) table.isActive = Boolean(body.isActive)
  if (body.x != null && Number.isFinite(Number(body.x))) table.x = Number(body.x)
  if (body.y != null && Number.isFinite(Number(body.y))) table.y = Number(body.y)
  if (['square', 'round', 'rectangle'].includes(body.shape)) table.shape = body.shape
  if (body.seats != null) {
    const seats = Number(body.seats)
    if (Number.isFinite(seats) && seats >= 1 && seats <= 20) table.seats = seats
  }
  await table.save()
  emitTable(table)
  return table
}

export async function seatTable(restaurantId, tableId) {
  const table = await Table.findOne({ _id: tableId, restaurantId })
  if (!table) throw new ApiError(404, 'Table not found')
  if (!table.isActive) throw new ApiError(400, 'Activate this table before seating guests')
  table.occupancy = 'occupied'
  table.occupiedAt = new Date()
  table.clearedAt = null
  await table.save()
  emitTable(table)
  return table
}

export async function clearTable(restaurantId, tableId, { rotate = true } = {}) {
  const table = await Table.findOne({ _id: tableId, restaurantId })
  if (!table) throw new ApiError(404, 'Table not found')
  await vacateTable(table, rotate)
  emitTable(table)
  return table
}

export async function regenerateQr(restaurantId, tableId) {
  const table = await Table.findOne({ _id: tableId, restaurantId })
  if (!table) throw new ApiError(404, 'Table not found')
  table.token = tableToken()
  table.isActive = true
  await table.save()
  emitTable(table)
  return table
}

export async function refreshTableOccupancy(table) {
  if (!table) return table
  await expireIdleOccupancy(table)
  return table
}

async function expireIdleOccupancy(table) {
  if (!isOccupied(table)) return table
  const started = table.occupiedAt || table.updatedAt
  if (!started || Date.now() - new Date(started).getTime() < OCCUPANCY_IDLE_MS) {
    return table
  }
  const open = await Order.exists({ tableId: table._id, status: { $in: OPEN_ORDER } })
  if (open) return table
  await vacateTable(table, false)
  emitTable(table)
  return table
}

async function vacateTable(table, rotate) {
  table.occupancy = 'vacant'
  table.occupiedAt = null
  table.clearedAt = new Date()
  if (rotate) table.token = tableToken()
  await table.save()
  return table
}

export async function deleteTable(restaurantId, tableId) {
  const table = await Table.findOne({ _id: tableId, restaurantId })
  if (!table) throw new ApiError(404, 'Table not found')
  const orders = await Order.countDocuments({ tableId: table._id })
  if (orders > 0) throw new ApiError(409, 'This table has orders. Deactivate it instead.')
  await table.deleteOne()
}

export function tableUrl(token) {
  const origin = process.env.CLIENT_ORIGIN || 'http://localhost:5173'
  return `${origin}/m/${token}`
}

export async function qrPng(restaurantId, tableId) {
  const table = await Table.findOne({ _id: tableId, restaurantId })
  if (!table) throw new ApiError(404, 'Table not found')
  return QRCode.toBuffer(tableUrl(table.token), { width: 640, margin: 1 })
}
