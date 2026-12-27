import mongoose from 'mongoose'

const restaurantSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 80 },
    slug: { type: String, required: true, unique: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    phone: { type: String, required: true, unique: true },
    status: { type: String, enum: ['trial', 'active', 'suspended'], default: 'trial' },
    address: { type: String, default: '', maxlength: 160 },
    city: { type: String, default: '', maxlength: 80 },
  },
  { timestamps: true },
)

export const Restaurant = mongoose.model('Restaurant', restaurantSchema)
