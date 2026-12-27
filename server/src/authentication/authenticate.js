import { Restaurant } from '../models/Restaurant.js'
import { User } from '../models/User.js'
import { ApiError } from '../utils/ApiError.js'
import { ACCESS_COOKIE } from './cookies.js'
import { verifyAccessToken } from './token.js'

function readToken(req) {
  const header = req.headers.authorization
  if (header?.startsWith('Bearer ')) return header.slice(7).trim()
  return req.cookies?.[ACCESS_COOKIE] || null
}

export async function authenticate(req, _res, next) {
  try {
    const token = readToken(req)
    if (!token) throw new ApiError(401, 'Authentication required')

    const payload = verifyAccessToken(token)
    const user = await User.findById(payload.sub)
    if (!user) throw new ApiError(401, 'Authentication required')

    const restaurant = await Restaurant.findById(user.restaurantId)
    if (!restaurant) throw new ApiError(401, 'Authentication required')
    if (restaurant.status === 'suspended') {
      throw new ApiError(403, 'This restaurant is suspended')
    }

    req.user = user
    req.restaurant = restaurant
    next()
  } catch (error) {
    if (error.name === 'JsonWebTokenError' || error.name === 'TokenExpiredError') {
      next(new ApiError(401, 'Authentication required'))
      return
    }
    next(error)
  }
}
