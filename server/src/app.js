import fs from 'node:fs'
import path from 'node:path'
import cookieParser from 'cookie-parser'
import cors from 'cors'
import express from 'express'
import { isAllowedOrigin } from './config/origin.js'
import { errorHandler, notFound } from './middleware/errorHandler.js'
import { apiRouter } from './routes/index.js'

export function createApp() {
  fs.mkdirSync(path.join(process.cwd(), 'uploads', 'menu'), { recursive: true })

  const app = express()
  app.use(
    cors({
      origin(origin, callback) {
        callback(null, isAllowedOrigin(origin))
      },
      credentials: true,
    }),
  )
  app.use(express.json({ limit: '32kb' }))
  app.use(cookieParser())
  app.use('/uploads', express.static(path.join(process.cwd(), 'uploads')))
  app.use('/api', apiRouter)
  app.use(notFound)
  app.use(errorHandler)
  return app
}
