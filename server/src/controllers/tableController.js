import {
  clearTable,
  createTable,
  deleteTable,
  listTables,
  qrPng,
  regenerateQr,
  seatTable,
  updateTable,
} from '../services/tableService.js'
import { asyncHandler } from '../utils/asyncHandler.js'

export const getTables = asyncHandler(async (req, res) => {
  res.json({ tables: await listTables(req.user.restaurantId) })
})

export const postTable = asyncHandler(async (req, res) => {
  const table = await createTable(req.user.restaurantId, req.body)
  res.status(201).json({ table })
})

export const patchTable = asyncHandler(async (req, res) => {
  const table = await updateTable(req.user.restaurantId, req.params.id, req.body)
  res.json({ table })
})

export const rotateQr = asyncHandler(async (req, res) => {
  const table = await regenerateQr(req.user.restaurantId, req.params.id)
  res.json({ table })
})

export const postSeatTable = asyncHandler(async (req, res) => {
  const table = await seatTable(req.user.restaurantId, req.params.id)
  res.json({ table })
})

export const postClearTable = asyncHandler(async (req, res) => {
  const table = await clearTable(req.user.restaurantId, req.params.id)
  res.json({ table })
})

export const removeTable = asyncHandler(async (req, res) => {
  await deleteTable(req.user.restaurantId, req.params.id)
  res.json({ ok: true })
})

export const getQr = asyncHandler(async (req, res) => {
  const png = await qrPng(req.user.restaurantId, req.params.id)
  res.set('Content-Type', 'image/png')
  res.send(png)
})
