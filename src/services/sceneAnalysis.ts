import type { PoseLandmark } from './poseDetection'

export interface SceneTip {
  id: 'edge' | 'lighting' | 'clutter' | 'angle'
  type: 'warning' | 'info' | 'good'
  message: string
  detail: string
}

export interface SceneAnalysisResult {
  tips: SceneTip[]
  primaryTip: SceneTip | null
  subjectLuminance: number
  backgroundLuminance: number
  isBacklit: boolean
  isTooCloseToEdge: boolean
  isCluttered: boolean
  edgeMargin: { left: number; right: number; top: number; bottom: number }
}

class SceneAnalysisService {
  private sampleCanvas: HTMLCanvasElement | null = null
  private sampleCtx: CanvasRenderingContext2D | null = null
  private readonly SAMPLE_SIZE = 64 // 64x64 is fast (< 1ms per frame)

  constructor() {
    if (typeof document !== 'undefined') {
      this.sampleCanvas = document.createElement('canvas')
      this.sampleCanvas.width = this.SAMPLE_SIZE
      this.sampleCanvas.height = this.SAMPLE_SIZE
      this.sampleCtx = this.sampleCanvas.getContext('2d', { willReadFrequently: true })
    }
  }

  /**
   * Analyze the video frame for composition, edge bounds, lighting, and clutter
   */
  public analyzeFrame(
    video: HTMLVideoElement,
    landmarks: PoseLandmark[] | null,
    deviceBetaAngle: number | null = null
  ): SceneAnalysisResult {
    const tips: SceneTip[] = []

    // Default response if video isn't ready
    if (!video || video.readyState < 2) {
      return {
        tips: [],
        primaryTip: null,
        subjectLuminance: 128,
        backgroundLuminance: 128,
        isBacklit: false,
        isTooCloseToEdge: false,
        isCluttered: false,
        edgeMargin: { left: 0.5, right: 0.5, top: 0.5, bottom: 0.5 },
      }
    }

    // 1. Edge Proximity Analysis via Landmarks
    let isTooCloseToEdge = false
    const edgeMargin = { left: 0.5, right: 0.5, top: 0.5, bottom: 0.5 }

    if (landmarks && landmarks.length > 0) {
      let minX = 1
      let maxX = 0
      let minY = 1
      let maxY = 0

      for (const p of landmarks) {
        if ((p.visibility ?? 1) > 0.4) {
          if (p.x < minX) minX = p.x
          if (p.x > maxX) maxX = p.x
          if (p.y < minY) minY = p.y
          if (p.y > maxY) maxY = p.y
        }
      }

      edgeMargin.left = minX
      edgeMargin.right = 1 - maxX
      edgeMargin.top = minY
      edgeMargin.bottom = 1 - maxY

      if (minX < 0.08) {
        isTooCloseToEdge = true
        tips.push({
          id: 'edge',
          type: 'warning',
          message: 'Subject too close to the edge',
          detail: 'Step right or pan camera to center the frame',
        })
      } else if (maxX > 0.92) {
        isTooCloseToEdge = true
        tips.push({
          id: 'edge',
          type: 'warning',
          message: 'Subject too close to the edge',
          detail: 'Step left or center your subject',
        })
      } else if (minY < 0.05) {
        isTooCloseToEdge = true
        tips.push({
          id: 'edge',
          type: 'warning',
          message: 'Head too close to top edge',
          detail: 'Tilt camera up slightly to preserve headroom',
        })
      }
    }

    // 2. Lighting & Backlight Analysis via Pixel Sampling
    let subjectLuminance = 120
    let backgroundLuminance = 120
    let isBacklit = false
    let isCluttered = false

    if (this.sampleCtx && this.sampleCanvas) {
      try {
        this.sampleCtx.drawImage(video, 0, 0, this.SAMPLE_SIZE, this.SAMPLE_SIZE)
        const frameData = this.sampleCtx.getImageData(0, 0, this.SAMPLE_SIZE, this.SAMPLE_SIZE).data

        // Compute luminance of central subject region (center 40% box)
        let subjectSum = 0
        let subjectCount = 0

        // Compute luminance of perimeter/background (top 25% + left/right 15%)
        let bgSum = 0
        let bgCount = 0

        // For clutter: compute horizontal gradient variance in background regions
        let clutterGradients: number[] = []

        const startSubX = Math.floor(this.SAMPLE_SIZE * 0.3)
        const endSubX = Math.floor(this.SAMPLE_SIZE * 0.7)
        const startSubY = Math.floor(this.SAMPLE_SIZE * 0.2)
        const endSubY = Math.floor(this.SAMPLE_SIZE * 0.7)

        for (let y = 0; y < this.SAMPLE_SIZE; y++) {
          for (let x = 0; x < this.SAMPLE_SIZE; x++) {
            const idx = (y * this.SAMPLE_SIZE + x) * 4
            const r = frameData[idx]
            const g = frameData[idx + 1]
            const b = frameData[idx + 2]
            // Standard perceptual luminance formula
            const lum = 0.299 * r + 0.587 * g + 0.114 * b

            const inSubjectZone = x >= startSubX && x <= endSubX && y >= startSubY && y <= endSubY
            const inBgZone = y < this.SAMPLE_SIZE * 0.25 || x < this.SAMPLE_SIZE * 0.18 || x > this.SAMPLE_SIZE * 0.82

            if (inSubjectZone) {
              subjectSum += lum
              subjectCount++
            } else if (inBgZone) {
              bgSum += lum
              bgCount++

              // Check neighboring horizontal pixel for contrast sharpness
              if (x + 1 < this.SAMPLE_SIZE) {
                const nextIdx = (y * this.SAMPLE_SIZE + (x + 1)) * 4
                const nextLum = 0.299 * frameData[nextIdx] + 0.587 * frameData[nextIdx + 1] + 0.114 * frameData[nextIdx + 2]
                clutterGradients.push(Math.abs(lum - nextLum))
              }
            }
          }
        }

        subjectLuminance = subjectCount > 0 ? Math.round(subjectSum / subjectCount) : 120
        backgroundLuminance = bgCount > 0 ? Math.round(bgSum / bgCount) : 120

        // Backlight detection: Background is much brighter than subject
        if (backgroundLuminance > 130 && backgroundLuminance > subjectLuminance * 1.5) {
          isBacklit = true
          tips.push({
            id: 'lighting',
            type: 'warning',
            message: 'Light is behind them',
            detail: 'Subject is in shadow — turn 45° toward the light source',
          })
        } else if (subjectLuminance < 42) {
          tips.push({
            id: 'lighting',
            type: 'info',
            message: 'Scene lighting is dim',
            detail: 'Step closer to a window or warm street lamp',
          })
        }

        // Clutter detection: high average high-frequency edge variance in background
        if (clutterGradients.length > 50) {
          const avgGradient = clutterGradients.reduce((a, b) => a + b, 0) / clutterGradients.length
          if (avgGradient > 24) {
            isCluttered = true
            tips.push({
              id: 'clutter',
              type: 'info',
              message: 'Background is cluttered',
              detail: 'Step 3 feet forward for separation or find a clean wall',
            })
          }
        }
      } catch {
        // Pixel data read failed (cross-origin or video not ready)
      }
    }

    // 3. Low-Angle / Inverted Phone Tip
    if (deviceBetaAngle !== null) {
      // If phone is pointed high or tilted downwards onto the subject
      if (deviceBetaAngle > 25) {
        tips.push({
          id: 'angle',
          type: 'info',
          message: 'Invert phone at waist level',
          detail: 'Hold phone upside down at hip height to elongate legs',
        })
      }
    }

    // Pick top priority tip
    const primaryTip =
      tips.find(t => t.type === 'warning') ||
      tips.find(t => t.type === 'info') ||
      null

    return {
      tips,
      primaryTip,
      subjectLuminance,
      backgroundLuminance,
      isBacklit,
      isTooCloseToEdge,
      isCluttered,
      edgeMargin,
    }
  }
}

export const sceneAnalysis = new SceneAnalysisService()
