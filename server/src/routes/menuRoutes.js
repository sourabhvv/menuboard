import { Router } from 'express'
import { authenticate } from '../authentication/authenticate.js'
import { authorize } from '../authentication/authorize.js'
import {
  getMenu,
  patchCategory,
  patchItem,
  patchItemAvailability,
  postCategory,
  postItem,
  postItemImage,
  postPublish,
  removeCategory,
  removeItem,
} from '../controllers/menuController.js'
import { menuImage } from '../middleware/upload.js'

export const menuRouter = Router()

menuRouter.use(authenticate, authorize('restaurant_admin'))
menuRouter.get('/', getMenu)
menuRouter.post('/publish', postPublish)
menuRouter.post('/categories', postCategory)
menuRouter.patch('/categories/:id', patchCategory)
menuRouter.delete('/categories/:id', removeCategory)
menuRouter.post('/items', postItem)
menuRouter.patch('/items/:id', patchItem)
menuRouter.patch('/items/:id/availability', patchItemAvailability)
menuRouter.post('/items/:id/image', menuImage, postItemImage)
menuRouter.delete('/items/:id', removeItem)
