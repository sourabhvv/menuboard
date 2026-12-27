import mongoose from 'mongoose'

const tableSchema = new mongoose.Schema(
  {
    restaurantId: { type: mongoose.Schema.Types.ObjectId, ref: 'Restaurant', required: true, index: true },
    branchId: { type: mongoose.Schema.Types.ObjectId, ref: 'Branch', required: true },
    name: { type: String, required: true, trim: true, maxlength: 40 },
    token: { type: String, required: true, unique: true },
    isActive: { type: Boolean, default: true },
    occupancy: { type: String, enum: ['vacant', 'occupied'], default: 'vacant', index: true },
    occupiedAt: { type: Date, default: null },
    clearedAt: { type: Date, default: null },
  },
  { timestamps: true },
)

export const Table = mongoose.model('Table', tableSchema)
