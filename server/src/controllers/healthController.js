import mongoose from 'mongoose'
import { asyncHandler } from '../utils/asyncHandler.js'

export const getHealth = asyncHandler(async (_req, res) => {
  const connected = mongoose.connection.readyState === 1
  res.json({
    ok: connected,
    message: connected ? 'API and MongoDB are connected' : 'MongoDB is not connected',
    database: mongoose.connection.name || null,
  })
})
