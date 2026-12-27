import http from 'node:http'
import { createApp } from './src/app.js'
import { connectDb } from './src/config/db.js'
import { initSocket } from './src/socket.js'

await connectDb()

const port = Number(process.env.PORT) || 3001
const host = process.env.HOST || '0.0.0.0'
const app = createApp()
const server = http.createServer(app)
initSocket(server)

server.listen(port, host, () => {
  console.log(`API listening on http://${host}:${port}`)
})
