import crypto from 'node:crypto'
import fs from 'node:fs'
import path from 'node:path'
import multer from 'multer'

const folder = path.join(process.cwd(), 'uploads', 'menu')

const storage = multer.diskStorage({
  destination(_req, _file, callback) {
    fs.mkdirSync(folder, { recursive: true })
    callback(null, folder)
  },
  filename(_req, file, callback) {
    const ext = path.extname(file.originalname).toLowerCase()
    callback(null, `${crypto.randomBytes(8).toString('hex')}${ext}`)
  },
})

const upload = multer({
  storage,
  limits: { fileSize: 2 * 1024 * 1024 },
  fileFilter(_req, file, callback) {
    if (!['image/png', 'image/jpeg', 'image/webp'].includes(file.mimetype)) {
      callback(new Error('Upload a PNG, JPG, or WEBP image'))
      return
    }
    callback(null, true)
  },
})

export function menuImage(req, res, next) {
  upload.single('image')(req, res, (error) => {
    if (!error) {
      next()
      return
    }
    error.statusCode = 400
    next(error)
  })
}
