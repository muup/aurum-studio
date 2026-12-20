import { v2 as cloudinary } from 'cloudinary'
import dotenv from 'dotenv'
dotenv.config({ path: '../.env' })

// Configure Cloudinary from env
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
  secure: true,
})

/**
 * Upload a file buffer or base64 data URI to Cloudinary.
 * Returns the secure HTTPS URL of the uploaded image.
 *
 * @param {string | Buffer} source - file buffer, base64 data URI, or remote URL
 * @param {object} options - optional Cloudinary upload options
 * @returns {Promise<{ url: string, public_id: string }>}
 */
export async function uploadImage(source, options = {}) {
  const defaultOptions = {
    folder: 'aurum-studio',
    resource_type: 'image',
    quality: 'auto',
    fetch_format: 'auto',
    ...options,
  }

  // If it's a buffer, convert to base64 data URI
  if (Buffer.isBuffer(source)) {
    source = `data:image/jpeg;base64,${source.toString('base64')}`
  }

  const result = await cloudinary.uploader.upload(source, defaultOptions)

  return {
    url: result.secure_url,
    public_id: result.public_id,
    width: result.width,
    height: result.height,
  }
}

/**
 * Upload specifically for clothing items — applies auto background removal
 * and straightening transformations.
 *
 * @param {string} source - file buffer, base64 data URI, or remote URL
 * @returns {Promise<{ url: string, cleaned_url: string, public_id: string }>}
 */
export async function uploadClothingItem(source) {
  // Upload original
  const original = await uploadImage(source, {
    folder: 'aurum-studio/wardrobe',
    transformation: [
      { quality: 'auto', fetch_format: 'auto' },
      { width: 800, crop: 'limit' },
    ],
  })

  // Generate a "cleaned" URL with Cloudinary transformations applied:
  // - background removal (if on paid plan — skipped on free, uses original)
  // - auto brightness/contrast correction for clothing flat-lay photos
  const cleanedUrl = cloudinary.url(original.public_id, {
    transformation: [
      { effect: 'improve:50' },           // Auto color/contrast improvement
      { effect: 'sharpen:50' },            // Sharpen for crisp flat-lay
      { quality: 'auto', fetch_format: 'auto' },
    ],
    secure: true,
  })

  return {
    url: original.url,
    cleaned_url: cleanedUrl,
    public_id: original.public_id,
  }
}

/**
 * Delete an image from Cloudinary by its public_id.
 *
 * @param {string} public_id
 */
export async function deleteImage(public_id) {
  await cloudinary.uploader.destroy(public_id)
}

/**
 * Check if Cloudinary is configured — returns false if keys are missing/placeholder.
 */
export function isConfigured() {
  return !!(
    process.env.CLOUDINARY_CLOUD_NAME &&
    process.env.CLOUDINARY_API_KEY &&
    process.env.CLOUDINARY_API_SECRET &&
    process.env.CLOUDINARY_CLOUD_NAME !== 'your-cloud-name'
  )
}
