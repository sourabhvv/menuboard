import { Router } from 'express'
import { authenticate } from '../authentication/authenticate.js'
import { authorize } from '../authentication/authorize.js'
import { Table } from '../models/Table.js'
import { emitWaiterCall } from '../socket.js'
import {
  getDashboard,
  getKitchen,
  getOrders,
  getPublicMenu,
  getPublicTable,
  getTrackedOrder,
  patchStatus,
  postOrder,
} from '../controllers/orderController.js'

export const orderRouter = Router()
const floor = [authenticate, authorize('restaurant_admin', 'restaurant_staff')]
const kitchen = [authenticate, authorize('restaurant_admin', 'restaurant_staff', 'kitchen_staff')]

orderRouter.post('/', postOrder)
orderRouter.get('/dashboard', ...floor, getDashboard)
orderRouter.get('/kitchen', ...kitchen, getKitchen)
orderRouter.get('/', ...floor, getOrders)
orderRouter.patch('/:id/status', ...kitchen, patchStatus)

export const publicRouter = Router()
publicRouter.get('/tables/:qrToken', getPublicTable)
publicRouter.get('/menu/:restaurantSlug', getPublicMenu)
publicRouter.post('/orders', postOrder)
publicRouter.get('/orders/:orderNumber', getTrackedOrder)
publicRouter.post('/waiter-call', async (req, res, next) => {
  try {
    const { qrToken, note } = req.body || {}
    if (!qrToken) return res.status(400).json({ message: 'qrToken is required' })
    const table = await Table.findOne({ $or: [{ qrToken }, { token: qrToken }] })
    if (!table) return res.status(404).json({ message: 'Table not found' })
    emitWaiterCall(table, note)
    res.json({ ok: true, tableName: table.name })
  } catch (err) {
    next(err)
  }
})
