import {
  createBranch,
  createStaff,
  deleteBranch,
  listBranches,
  listStaff,
  updateBranch,
  updateRestaurant,
} from '../services/restaurantService.js'
import { publicRestaurant } from '../services/authService.js'
import { asyncHandler } from '../utils/asyncHandler.js'

export const getRestaurant = asyncHandler(async (req, res) => {
  res.json({ restaurant: publicRestaurant(req.restaurant) })
})

export const patchRestaurant = asyncHandler(async (req, res) => {
  const restaurant = await updateRestaurant(req.restaurant, req.body)
  res.json({ restaurant })
})

export const getBranches = asyncHandler(async (req, res) => {
  res.json({ branches: await listBranches(req.user.restaurantId) })
})

export const postBranch = asyncHandler(async (req, res) => {
  const branch = await createBranch(req.user.restaurantId, req.body)
  res.status(201).json({ branch })
})

export const patchBranch = asyncHandler(async (req, res) => {
  const branch = await updateBranch(req.user.restaurantId, req.params.id, req.body)
  res.json({ branch })
})

export const removeBranch = asyncHandler(async (req, res) => {
  await deleteBranch(req.user.restaurantId, req.params.id)
  res.json({ ok: true })
})

export const getStaff = asyncHandler(async (req, res) => {
  res.json({ staff: await listStaff(req.user.restaurantId) })
})

export const postStaff = asyncHandler(async (req, res) => {
  const staff = await createStaff(req.user.restaurantId, req.user, req.body)
  res.status(201).json({ staff })
})
