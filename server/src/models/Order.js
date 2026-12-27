import mongoose from 'mongoose'

const orderItemSchema = new mongoose.Schema(
  {
    menuItemId: { type: mongoose.Schema.Types.ObjectId, ref: 'MenuItem', required: true },
    name: { type: String, required: true },
    quantity: { type: Number, required: true, min: 1 },
    variantName: { type: String, default: '' },
    addons: [{ type: String }],
    unitPrice: { type: Number, required: true, min: 0 },
    lineTotal: { type: Number, required: true, min: 0 },
  },
  { _id: false },
)

const orderSchema = new mongoose.Schema(
  {
    restaurantId: { type: mongoose.Schema.Types.ObjectId, ref: 'Restaurant', required: true, index: true },
    branchId: { type: mongoose.Schema.Types.ObjectId, ref: 'Branch', required: true },
    tableId: { type: mongoose.Schema.Types.ObjectId, ref: 'Table', required: true },
    tableName: { type: String, required: true },
    orderNumber: { type: String, required: true, unique: true },
    status: {
      type: String,
      enum: ['pending', 'accepted', 'preparing', 'ready', 'served', 'rejected', 'cancelled'],
      default: 'pending',
      index: true,
    },
    customerName: { type: String, default: 'Guest', maxlength: 60 },
    note: { type: String, default: '', maxlength: 240 },
    items: { type: [orderItemSchema], required: true },
    total: { type: Number, required: true, min: 0 },
    statusHistory: [{ status: String, at: { type: Date, default: Date.now } }],
  },
  { timestamps: true },
)

orderSchema.index({ restaurantId: 1, createdAt: -1 })

export const Order = mongoose.model('Order', orderSchema)
