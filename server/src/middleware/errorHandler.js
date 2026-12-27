import { ApiError } from '../utils/ApiError.js'

export function notFound(_req, _res, next) {
  next(new ApiError(404, 'Route not found'))
}

export function errorHandler(err, _req, res, _next) {
  if (err.name === 'CastError') {
    res.status(400).json({ message: 'That record was not found' })
    return
  }
  if (err.name === 'ValidationError') {
    res.status(400).json({ message: err.message })
    return
  }

  const statusCode = err.statusCode || 500
  const message = statusCode === 500 ? 'Something went wrong' : err.message
  if (statusCode === 500) console.error(err)
  res.status(statusCode).json({ message })
}
