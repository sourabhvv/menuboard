import {
  dashboard,
  getPublicOrder,
  listKitchenOrders,
  listOrders,
  placeOrder,
  publicMenuBySlug,
  publicTableMenu,
  updateStatus,
} from '../services/orderService.js'
import { ApiError } from '../utils/ApiError.js'
import { asyncHandler } from '../utils/asyncHandler.js'

const STATUSES = ['accepted', 'rejected', 'preparing', 'ready', 'served', 'cancelled']

export const postOrder = asyncHandler(async (req, res) => {
  const order = await placeOrder(req.body)
  res.status(201).json({ order })
})

export const getOrders = asyncHandler(async (req, res) => {
  res.json({ orders: await listOrders(req.user.restaurantId) })
})

export const getKitchen = asyncHandler(async (req, res) => {
  res.json({ orders: await listKitchenOrders(req.user.restaurantId) })
})

export const patchStatus = asyncHandler(async (req, res) => {
  if (!STATUSES.includes(req.body.status)) throw new ApiError(400, 'Choose a valid status')
  const order = await updateStatus(req.user.restaurantId, req.params.id, req.body.status)
  res.json({ order })
})

export const getTrackedOrder = asyncHandler(async (req, res) => {
  res.json({ order: await getPublicOrder(req.params.orderNumber) })
})

export const getDashboard = asyncHandler(async (req, res) => {
  res.json(await dashboard(req.user.restaurantId))
})

export const getPublicTable = asyncHandler(async (req, res) => {
  res.json(await publicTableMenu(req.params.qrToken))
})

export const getPublicMenu = asyncHandler(async (req, res) => {
  res.json(await publicMenuBySlug(req.params.restaurantSlug))
})
