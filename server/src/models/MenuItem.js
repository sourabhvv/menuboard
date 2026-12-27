import mongoose from 'mongoose'

const pricedNameSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 40 },
    price: { type: Number, required: true, min: 0 },
  },
  { _id: false },
)

const menuItemSchema = new mongoose.Schema(
  {
    restaurantId: { type: mongoose.Schema.Types.ObjectId, ref: 'Restaurant', required: true, index: true },
    categoryId: { type: mongoose.Schema.Types.ObjectId, ref: 'MenuCategory', required: true, index: true },
    name: { type: String, required: true, trim: true, maxlength: 80 },
    description: { type: String, default: '', maxlength: 280 },
    price: { type: Number, required: true, min: 0 },
    imageUrl: { type: String, default: '' },
    isAvailable: { type: Boolean, default: true },
    isPublished: { type: Boolean, default: true },
    dietaryLabels: [{ type: String, enum: ['veg', 'non-veg', 'vegan', 'egg', 'spicy'] }],
    variants: [pricedNameSchema],
    addons: [pricedNameSchema],
  },
  { timestamps: true, collection: 'menu_items' },
)

export const MenuItem = mongoose.model('MenuItem', menuItemSchema)
