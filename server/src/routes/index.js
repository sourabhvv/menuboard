import { Router } from 'express'
import { authRouter } from './authRoutes.js'
import { healthRouter } from './healthRoutes.js'
import { menuRouter } from './menuRoutes.js'
import { orderRouter, publicRouter } from './orderRoutes.js'
import { restaurantRouter } from './restaurantRoutes.js'
import { tableRouter } from './tableRoutes.js'

export const apiRouter = Router()

apiRouter.use('/health', healthRouter)
apiRouter.use('/v1/auth', authRouter)
apiRouter.use('/v1/restaurants', restaurantRouter)
apiRouter.use('/v1/menu', menuRouter)
apiRouter.use('/v1/tables', tableRouter)
apiRouter.use('/v1/orders', orderRouter)
apiRouter.use('/v1/public', publicRouter)
