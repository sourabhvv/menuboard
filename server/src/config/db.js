import mongoose from 'mongoose'

export async function connectDb() {
  const uri = process.env.MONGODB_URI
  if (!uri) {
    throw new Error('MONGODB_URI is required')
  }

  await mongoose.connect(uri)
  const { host, port, name } = mongoose.connection
  console.log(`MongoDB connected: ${host}:${port}/${name}`)
}
