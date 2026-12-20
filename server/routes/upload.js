import express from 'express'
import multer from 'multer'
import { uploadImage, uploadClothingItem, isConfigured } from '../services/storage.js'
import { auth } from '../middleware/auth.js'

const router = express.Router()

// Use memory storage — files go straight to Cloudinary, nothing stored locally
const storage = multer.memoryStorage()
const upload = multer({
  storage,
  limits: { fileSize: 10 * 1024 * 1024 }, // 10MB max
  fileFilter: (req, file, cb) => {
    if (file.mimetype.startsWith('image/')) {
      cb(null, true)
    } else {
      cb(new Error('Only image files are allowed'))
    }
  },
})

/**
 * POST /api/upload/image
 * General image upload — returns Cloudinary URL.
 * Accepts: multipart file upload (field: "image") OR base64 body { data_url }
 */
router.post('/image', auth, upload.single('image'), async (req, res) => {
  try {
    let source

    if (req.file) {
      // File upload via multipart form
      source = req.file.buffer
    } else if (req.body?.data_url) {
      // Base64 data URI from camera capture
      source = req.body.data_url
    } else {
      return res.status(400).json({ error: 'No image provided' })
    }

    if (!isConfigured()) {
      // Cloudinary not configured — return a placeholder response
      return res.json({
        url: req.body?.data_url || '',
        cleaned_url: req.body?.data_url || '',
        message: 'Cloudinary not configured — add keys to .env to enable cloud storage',
      })
    }

    const result = await uploadImage(source)
    res.json({ url: result.url, public_id: result.public_id })
  } catch (err) {
    console.error('Upload error:', err)
    res.status(500).json({ error: 'Upload failed: ' + err.message })
  }
})

/**
 * POST /api/upload/clothing
 * Clothing-specific upload — applies auto-improve + sharpen transformations.
 * Accepts: multipart file upload (field: "image") OR base64 body { data_url }
 */
router.post('/clothing', auth, upload.single('image'), async (req, res) => {
  try {
    let source

    if (req.file) {
      source = req.file.buffer
    } else if (req.body?.data_url) {
      source = req.body.data_url
    } else {
      return res.status(400).json({ error: 'No image provided' })
    }

    if (!isConfigured()) {
      return res.json({
        url: req.body?.data_url || '',
        cleaned_url: req.body?.data_url || '',
        message: 'Cloudinary not configured — add keys to .env to enable cloud storage',
      })
    }

    const result = await uploadClothingItem(source)
    res.json({
      url: result.url,
      cleaned_url: result.cleaned_url,
      public_id: result.public_id,
    })
  } catch (err) {
    console.error('Clothing upload error:', err)
    res.status(500).json({ error: 'Upload failed: ' + err.message })
  }
})

export default router
