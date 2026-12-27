import { Router } from 'express'
import { authenticate } from '../authentication/authenticate.js'
import { authorize } from '../authentication/authorize.js'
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
