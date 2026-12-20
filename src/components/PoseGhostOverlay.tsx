import { useEffect, useState } from 'react'
import type { MalePose } from '../data/malePoses'

interface PoseGhostOverlayProps {
  pose: MalePose | null
  opacity: number // 0 to 1
  isMirrored: boolean
  scale: number // 0.7 to 1.3
  verticalOffset: number // -100 to 100 px
  overlayStyle: 'silhouette' | 'edges' | 'photo'
  aspectRatio: '4-5' | '9-16' | '1-1'
}

export default function PoseGhostOverlay({
  pose,
  opacity,
  isMirrored,
  scale,
  verticalOffset,
  overlayStyle,
  aspectRatio,
}: PoseGhostOverlayProps) {
  const [processedImageUrl, setProcessedImageUrl] = useState<string | null>(null)

  // Generate ghost silhouette or edge-detected mask on offscreen canvas when pose or style changes
  useEffect(() => {
    if (!pose || !pose.image_url) {
      setProcessedImageUrl(null)
      return
    }

    if (overlayStyle === 'photo') {
      setProcessedImageUrl(pose.image_url)
      return
    }

    let isCancelled = false

    const img = new Image()
    img.crossOrigin = 'anonymous'
    img.src = pose.image_url

    img.onload = () => {
      if (isCancelled) return

      const offscreen = document.createElement('canvas')
      const w = 480
      const h = Math.round((w * img.naturalHeight) / img.naturalWidth)
      offscreen.width = w
      offscreen.height = h

      const ctx = offscreen.getContext('2d')
      if (!ctx) {
        setProcessedImageUrl(pose.image_url)
        return
      }

      ctx.drawImage(img, 0, 0, w, h)

      try {
        const imgData = ctx.getImageData(0, 0, w, h)
        const data = imgData.data

        if (overlayStyle === 'silhouette') {
          // Create golden ghost silhouette: convert dark/medium tones (person/clothing) into translucent gold glow
          for (let i = 0; i < data.length; i += 4) {
            const r = data[i]
            const g = data[i + 1]
            const b = data[i + 2]
            const brightness = 0.299 * r + 0.587 * g + 0.114 * b

            // Fashion portrait separation: subject usually contrasts with backdrop
            // Tint into Aurum Gold (#D4A853)
            data[i] = 212 // R
            data[i + 1] = 168 // G
            data[i + 2] = 83 // B

            // Invert brightness so darker silhouette areas are dense, bright sky is transparent
            const alpha = Math.max(0, 255 - brightness * 1.1)
            data[i + 3] = Math.round(alpha * 0.9)
          }
        } else if (overlayStyle === 'edges') {
          // Sobel edge filter for golden neon outline
          const copy = new Uint8ClampedArray(data)
          for (let y = 1; y < h - 1; y++) {
            for (let x = 1; x < w - 1; x++) {
              const idx = (y * w + x) * 4

              // Forward horizontal and vertical gradient approximation
              const right = (y * w + (x + 1)) * 4
              const down = ((y + 1) * w + x) * 4

              const lumCenter = 0.299 * copy[idx] + 0.587 * copy[idx + 1] + 0.114 * copy[idx + 2]
              const lumRight = 0.299 * copy[right] + 0.587 * copy[right + 1] + 0.114 * copy[right + 2]
              const lumDown = 0.299 * copy[down] + 0.587 * copy[down + 1] + 0.114 * copy[down + 2]

              const edge = Math.hypot(lumRight - lumCenter, lumDown - lumCenter)

              if (edge > 20) {
                data[idx] = 237 // R gold
                data[idx + 1] = 203 // G
                data[idx + 2] = 110 // B
                data[idx + 3] = Math.min(255, Math.round(edge * 2.5))
              } else {
                data[idx + 3] = 0 // Transparent
              }
            }
          }
        }

        ctx.putImageData(imgData, 0, 0)
        setProcessedImageUrl(offscreen.toDataURL('image/png'))
      } catch {
        // CORS fallback
        setProcessedImageUrl(pose.image_url)
      }
    }

    img.onerror = () => {
      setProcessedImageUrl(pose.image_url)
    }

    return () => {
      isCancelled = true
    }
  }, [pose, overlayStyle])

  if (!pose || opacity <= 0.02) return null

  const displayUrl = processedImageUrl || pose.image_url

  return (
    <div
      className={`pose-ghost-container aspect-${aspectRatio}`}
      style={{
        position: 'absolute',
        inset: 0,
        pointerEvents: 'none',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        overflow: 'hidden',
        zIndex: 15,
      }}
    >
      <div
        className="pose-ghost-wrapper"
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          transform: `scale(${scale}) translateY(${verticalOffset}px) scaleX(${isMirrored ? -1 : 1})`,
          transition: 'transform 0.15s ease-out',
        }}
      >
        <img
          src={displayUrl}
          alt={`Ghost silhouette for ${pose.title}`}
          style={{
            width: '100%',
            height: '100%',
            objectFit: 'contain',
            opacity: opacity,
            filter:
              overlayStyle === 'silhouette'
                ? 'drop-shadow(0 0 12px rgba(212, 168, 83, 0.75)) drop-shadow(0 0 24px rgba(196, 155, 61, 0.4))'
                : overlayStyle === 'edges'
                ? 'drop-shadow(0 0 8px rgba(237, 203, 110, 0.9))'
                : 'contrast(1.15) brightness(1.1)',
            mixBlendMode: overlayStyle === 'silhouette' ? 'screen' : 'normal',
            transition: 'opacity 0.2s ease',
          }}
        />
      </div>

      {/* Subtle alignment guide lines matching head & waist height */}
      <div
        className="ghost-alignment-rulers"
        style={{
          position: 'absolute',
          inset: 0,
          pointerEvents: 'none',
          opacity: Math.min(opacity * 1.2, 0.5),
        }}
      >
        {/* Eye / Chin line guide */}
        <div
          style={{
            position: 'absolute',
            top: '28%',
            left: '15%',
            right: '15%',
            height: 1,
            background: 'linear-gradient(90deg, transparent, rgba(212, 168, 83, 0.6), transparent)',
            borderTop: '1px dashed rgba(212, 168, 83, 0.8)',
          }}
        >
          <span
            style={{
              position: 'absolute',
              right: 0,
              top: -16,
              fontSize: 10,
              color: 'var(--gold-400)',
              letterSpacing: '0.05em',
              fontWeight: 600,
              textTransform: 'uppercase',
            }}
          >
            Chin Line
          </span>
        </div>

        {/* Hip / Pocket line guide */}
        <div
          style={{
            position: 'absolute',
            top: '58%',
            left: '15%',
            right: '15%',
            height: 1,
            background: 'linear-gradient(90deg, transparent, rgba(212, 168, 83, 0.5), transparent)',
            borderTop: '1px dashed rgba(212, 168, 83, 0.7)',
          }}
        >
          <span
            style={{
              position: 'absolute',
              right: 0,
              top: -16,
              fontSize: 10,
              color: 'var(--gold-400)',
              letterSpacing: '0.05em',
              fontWeight: 600,
              textTransform: 'uppercase',
            }}
          >
            Waist Level
          </span>
        </div>
      </div>
    </div>
  )
}
