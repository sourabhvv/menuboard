import {
  createCategory,
  createItem,
  deleteCategory,
  deleteItem,
  listMenu,
  publishMenu,
  saveItemImage,
  setAvailability,
  updateCategory,
  updateItem,
} from '../services/menuService.js'
import { ApiError } from '../utils/ApiError.js'
import { asyncHandler } from '../utils/asyncHandler.js'

export const getMenu = asyncHandler(async (req, res) => {
  res.json(await listMenu(req.user.restaurantId))
})

export const postCategory = asyncHandler(async (req, res) => {
  const category = await createCategory(req.user.restaurantId, req.body)
  res.status(201).json({ category })
})

export const patchCategory = asyncHandler(async (req, res) => {
  const category = await updateCategory(req.user.restaurantId, req.params.id, req.body)
  res.json({ category })
})

export const removeCategory = asyncHandler(async (req, res) => {
  await deleteCategory(req.user.restaurantId, req.params.id)
  res.json({ ok: true })
})

export const postItem = asyncHandler(async (req, res) => {
  const item = await createItem(req.user.restaurantId, req.body)
  res.status(201).json({ item })
})

export const patchItem = asyncHandler(async (req, res) => {
  const item = await updateItem(req.user.restaurantId, req.params.id, req.body)
  res.json({ item })
})

export const patchItemAvailability = asyncHandler(async (req, res) => {
  const item = await setAvailability(req.user.restaurantId, req.params.id, req.body.isAvailable)
  res.json({ item })
})

export const removeItem = asyncHandler(async (req, res) => {
  await deleteItem(req.user.restaurantId, req.params.id)
  res.json({ ok: true })
})

export const postItemImage = asyncHandler(async (req, res) => {
  if (!req.file) throw new ApiError(400, 'Choose an image')
  const item = await saveItemImage(req.user.restaurantId, req.params.id, req.file.filename)
  res.json({ item })
})

export const postPublish = asyncHandler(async (req, res) => {
  await publishMenu(req.user.restaurantId)
  res.json({ ok: true })
})
