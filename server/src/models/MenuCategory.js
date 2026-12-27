import mongoose from 'mongoose'

const menuCategorySchema = new mongoose.Schema(
  {
    restaurantId: { type: mongoose.Schema.Types.ObjectId, ref: 'Restaurant', required: true, index: true },
    name: { type: String, required: true, trim: true, maxlength: 60 },
    sortOrder: { type: Number, default: 0 },
    isPublished: { type: Boolean, default: true },
  },
  { timestamps: true, collection: 'menu_categories' },
)

export const MenuCategory = mongoose.model('MenuCategory', menuCategorySchema)
