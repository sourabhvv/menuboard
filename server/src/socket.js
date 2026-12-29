import { Server } from 'socket.io'
import { ACCESS_COOKIE } from './authentication/cookies.js'
import { isAllowedOrigin } from './config/origin.js'
import { verifyAccessToken } from './authentication/token.js'
import { User } from './models/User.js'

let io

function readCookie(header, name) {
  if (!header) return null
  const parts = header.split(';')
  for (const part of parts) {
    const [key, ...rest] = part.trim().split('=')
    if (key === name) return decodeURIComponent(rest.join('='))
  }
  return null
}

export function initSocket(server) {
  io = new Server(server, {
    cors: {
      origin(origin, callback) {
        callback(null, isAllowedOrigin(origin))
      },
      credentials: true,
    },
  })

  io.use(async (socket, next) => {
    try {
      const token = readCookie(socket.handshake.headers.cookie, ACCESS_COOKIE)
      if (!token) {
        next()
        return
      }
      const payload = verifyAccessToken(token)
      const user = await User.findById(payload.sub)
      if (user) socket.user = user
      next()
    } catch {
      next()
    }
  })

  io.on('connection', (socket) => {
    if (socket.user?.restaurantId) {
      socket.join(`restaurant:${socket.user.restaurantId}`)
    }

    socket.on('order:watch', (orderNumber) => {
      if (typeof orderNumber === 'string' && /^ORD-[A-F0-9]{8}$/.test(orderNumber)) {
        socket.join(`order:${orderNumber}`)
      }
    })
  })

  return io
}

export function getIO() {
  return io
}

export function emitOrder(order, event) {
  if (!io) return
  const payload = typeof order.toJSON === 'function' ? order.toJSON() : order
  io.to(`restaurant:${order.restaurantId}`).emit(event, payload)
  io.to(`order:${order.orderNumber}`).emit(event, payload)
}

export function emitTable(table) {
  if (!io) return
  const payload = typeof table.toJSON === 'function' ? table.toJSON() : table
  io.to(`restaurant:${table.restaurantId}`).emit('table:updated', payload)
}

export function emitWaiterCall(table, note = '') {
  if (!io) return
  io.to(`restaurant:${table.restaurantId}`).emit('waiter:call', {
    id: `${table._id}-${Date.now()}`,
    tableId: table._id,
    tableName: table.name,
    note: note || 'Needs assistance',
    createdAt: new Date().toISOString(),
  })
}
