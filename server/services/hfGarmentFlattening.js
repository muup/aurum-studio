import { Client } from '@gradio/client'
import dotenv from 'dotenv'
dotenv.config({ path: '../.env' })

/**
 * Calls Hugging Face Spaces ZeroGPU flattening endpoint to reconstruct flat-lay garment photo.
 */
export async function flattenGarmentWithHF({ imageUrl, garmentType = 'top', color = 'black' }) {
  const hfSpace = process.env.HF_SPACE_URL
  if (!hfSpace) {
    return null // Fallback to local straightener if HF_SPACE_URL is not configured
  }

  try {
    console.log(`Connecting to Hugging Face ZeroGPU Space: ${hfSpace}...`)
    const client = await Client.connect(hfSpace, {
      hf_token: process.env.HF_TOKEN || undefined
    })

    const result = await client.predict('/flatten_garment', {
      image: imageUrl,
      garment_type: garmentType,
      color: color,
    })

    if (result && result.data && result.data[0]) {
      const flattenedOutput = result.data[0].url || result.data[0]
      return flattenedOutput
    }
  } catch (err) {
    console.warn('Hugging Face ZeroGPU Space call error, falling back to local canvas straightener:', err.message)
  }

  return null
}
