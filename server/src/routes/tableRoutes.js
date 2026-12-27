import { Router } from 'express'
import { authenticate } from '../authentication/authenticate.js'
import { authorize } from '../authentication/authorize.js'
import {
  getQr,
  getTables,
  patchTable,
  postClearTable,
  postSeatTable,
  postTable,
  removeTable,
  rotateQr,
} from '../controllers/tableController.js'

export const tableRouter = Router()
const admin = [authenticate, authorize('restaurant_admin')]
const floor = [authenticate, authorize('restaurant_admin', 'restaurant_staff')]

tableRouter.get('/', ...floor, getTables)
tableRouter.get('/:id/qr', ...floor, getQr)
tableRouter.post('/:id/seat', ...floor, postSeatTable)
tableRouter.post('/:id/clear', ...floor, postClearTable)

tableRouter.post('/', ...admin, postTable)
tableRouter.patch('/:id', ...admin, patchTable)
tableRouter.delete('/:id', ...admin, removeTable)
tableRouter.post('/:id/qr', ...admin, rotateQr)
