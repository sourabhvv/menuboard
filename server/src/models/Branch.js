import mongoose from 'mongoose'

const branchSchema = new mongoose.Schema(
  {
    restaurantId: { type: mongoose.Schema.Types.ObjectId, ref: 'Restaurant', required: true, index: true },
    name: { type: String, required: true, trim: true, maxlength: 80 },
    address: { type: String, default: '', maxlength: 160 },
    isDefault: { type: Boolean, default: false },
    floorElements: { type: Array, default: [] },
  },
  { timestamps: true },
)

export const Branch = mongoose.model('Branch', branchSchema)
