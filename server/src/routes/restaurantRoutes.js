import { Router } from 'express'
import { authenticate } from '../authentication/authenticate.js'
import { authorize } from '../authentication/authorize.js'
import {
  getBranches,
  getRestaurant,
  getStaff,
  patchBranch,
  patchRestaurant,
  postBranch,
  postStaff,
  removeBranch,
} from '../controllers/restaurantController.js'

export const restaurantRouter = Router()
const admin = [authenticate, authorize('restaurant_admin')]

restaurantRouter.get('/me', ...admin, getRestaurant)
restaurantRouter.patch('/me', ...admin, patchRestaurant)
restaurantRouter.get('/branches', ...admin, getBranches)
restaurantRouter.post('/branches', ...admin, postBranch)
restaurantRouter.patch('/branches/:id', ...admin, patchBranch)
restaurantRouter.delete('/branches/:id', ...admin, removeBranch)
restaurantRouter.get('/staff', ...admin, getStaff)
restaurantRouter.post('/staff', ...admin, postStaff)
