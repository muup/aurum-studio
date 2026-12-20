import { FilesetResolver, PoseLandmarker } from '@mediapipe/tasks-vision'

export interface PoseLandmark {
  x: number
  y: number
  z?: number
  visibility?: number
}

export interface CoachGuidance {
  rule: 'chin' | 'shoulder' | 'torso' | 'arms' | 'overall'
  message: string
  actionHint: string
  severity: 'info' | 'warning' | 'perfect'
  iconType: 'chin' | 'shoulder-left' | 'shoulder-right' | 'torso' | 'perfect'
}

export interface PoseAnalysisResult {
  landmarks: PoseLandmark[]
  matchScore: number // 0 to 100
  isAligned: boolean // >= 80%
  guidance: CoachGuidance[]
  primaryTip: string
  chinPitchAngle: number
  shoulderSlopeAngle: number
  torsoAngle: number
}

// MediaPipe 33 Landmark indices
export const LANDMARK_INDEX = {
  NOSE: 0,
  LEFT_EYE_INNER: 1,
  LEFT_EYE: 2,
  LEFT_EYE_OUTER: 3,
  RIGHT_EYE_INNER: 4,
  RIGHT_EYE: 5,
  RIGHT_EYE_OUTER: 6,
  LEFT_EAR: 7,
  RIGHT_EAR: 8,
  MOUTH_LEFT: 9,
  MOUTH_RIGHT: 10,
  LEFT_SHOULDER: 11,
  RIGHT_SHOULDER: 12,
  LEFT_ELBOW: 13,
  RIGHT_ELBOW: 14,
  LEFT_WRIST: 15,
  RIGHT_WRIST: 16,
  LEFT_PINKY: 17,
  RIGHT_PINKY: 18,
  LEFT_INDEX: 19,
  RIGHT_INDEX: 20,
  LEFT_THUMB: 21,
  RIGHT_THUMB: 22,
  LEFT_HIP: 23,
  RIGHT_HIP: 24,
  LEFT_KNEE: 25,
  RIGHT_KNEE: 26,
  LEFT_ANKLE: 27,
  RIGHT_ANKLE: 28,
  LEFT_HEEL: 29,
  RIGHT_HEEL: 30,
  LEFT_FOOT_INDEX: 31,
  RIGHT_FOOT_INDEX: 32,
} as const

// Connections for rendering glowing skeleton
export const POSE_CONNECTIONS: [number, number][] = [
  // Face & Head
  [0, 1], [1, 2], [2, 3], [3, 7],
  [0, 4], [4, 5], [5, 6], [6, 8],
  [9, 10],
  // Shoulders & Spine
  [11, 12],
  // Left arm
  [11, 13], [13, 15],
  // Right arm
  [12, 14], [14, 16],
  // Torso
  [11, 23], [12, 24], [23, 24],
  // Left leg
  [23, 25], [25, 27], [27, 29], [29, 31],
  // Right leg
  [24, 26], [26, 28], [28, 30], [30, 32],
]

class PoseDetectionService {
  private poseLandmarker: PoseLandmarker | null = null
  private isInitializing: boolean = false
  private isReady: boolean = false
  private initError: string | null = null

  /**
   * Initialize Google MediaPipe PoseLandmarker (on-device, GPU-accelerated)
   */
  public async init(): Promise<boolean> {
    if (this.isReady && this.poseLandmarker) return true
    if (this.isInitializing) return false

    this.isInitializing = true
    this.initError = null

    try {
      // Load wasm assets
      const wasmFileset = await FilesetResolver.forVisionTasks(
        'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@latest/wasm'
      )

      // Initialize PoseLandmarker with the optimized lightweight model
      this.poseLandmarker = await PoseLandmarker.createFromOptions(wasmFileset, {
        baseOptions: {
          modelAssetPath:
            'https://storage.googleapis.com/mediapipe-models/pose_landmarker/pose_landmarker_lite/float16/1/pose_landmarker_lite.task',
          delegate: 'GPU',
        },
        runningMode: 'VIDEO',
        numPoses: 1,
        minPoseDetectionConfidence: 0.5,
        minPosePresenceConfidence: 0.5,
        minTrackingConfidence: 0.5,
      })

      this.isReady = true
      this.isInitializing = false
      return true
    } catch (err) {
      console.warn('MediaPipe GPU initialization failed, falling back to CPU or fallback runner', err)
      try {
        // Try CPU fallback
        const wasmFileset = await FilesetResolver.forVisionTasks(
          'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@latest/wasm'
        )
        this.poseLandmarker = await PoseLandmarker.createFromOptions(wasmFileset, {
          baseOptions: {
            modelAssetPath:
              'https://storage.googleapis.com/mediapipe-models/pose_landmarker/pose_landmarker_lite/float16/1/pose_landmarker_lite.task',
            delegate: 'CPU',
          },
          runningMode: 'VIDEO',
          numPoses: 1,
        })
        this.isReady = true
        this.isInitializing = false
        return true
      } catch (fallbackErr) {
        console.error('All MediaPipe Pose initializations failed:', fallbackErr)
        this.initError = 'MediaPipe Pose model unavailable offline'
        this.isInitializing = false
        return false
      }
    }
  }

  public getStatus(): { isReady: boolean; isInitializing: boolean; error: string | null } {
    return {
      isReady: this.isReady,
      isInitializing: this.isInitializing,
      error: this.initError,
    }
  }

  /**
   * Run real-time detection on the video element
   */
  public detectVideo(video: HTMLVideoElement, timestamp: number): PoseLandmark[] | null {
    if (!this.poseLandmarker || !this.isReady || video.readyState < 2) {
      return null
    }

    try {
      const result = this.poseLandmarker.detectForVideo(video, timestamp)
      if (result && result.landmarks && result.landmarks.length > 0 && result.landmarks[0].length > 0) {
        return result.landmarks[0]
      }
    } catch {
      // Processing frame skipped or dropped
    }
    return null
  }

  /**
   * Analyze biomechanical pose alignment and generate real-time coaching directives
   * including "raise chin slightly", "drop left shoulder", "roll shoulders back", etc.
   */
  public analyzePose(
    landmarks: PoseLandmark[] | null,
    isMirrored: boolean = false,
    targetDifficulty: string = 'Easy'
  ): PoseAnalysisResult {
    if (!landmarks || landmarks.length < 25) {
      return {
        landmarks: [],
        matchScore: 0,
        isAligned: false,
        guidance: [
          {
            rule: 'overall',
            message: 'Step into camera frame',
            actionHint: 'Make sure your head and shoulders are visible',
            severity: 'info',
            iconType: 'chin',
          },
        ],
        primaryTip: 'Step into camera frame',
        chinPitchAngle: 0,
        shoulderSlopeAngle: 0,
        torsoAngle: 0,
      }
    }

    const nose = landmarks[LANDMARK_INDEX.NOSE]
    const leftEar = landmarks[LANDMARK_INDEX.LEFT_EAR]
    const rightEar = landmarks[LANDMARK_INDEX.RIGHT_EAR]
    const leftShoulder = landmarks[LANDMARK_INDEX.LEFT_SHOULDER]
    const rightShoulder = landmarks[LANDMARK_INDEX.RIGHT_SHOULDER]
    const leftElbow = landmarks[LANDMARK_INDEX.LEFT_ELBOW]
    const rightElbow = landmarks[LANDMARK_INDEX.RIGHT_ELBOW]
    const leftHip = landmarks[LANDMARK_INDEX.LEFT_HIP]
    const rightHip = landmarks[LANDMARK_INDEX.RIGHT_HIP]

    const guidance: CoachGuidance[] = []
    let totalScore = 100

    // 1. Chin / Head Pitch Analysis
    // Midpoint between ears provides the ear axis
    const earMidY = (leftEar.y + rightEar.y) / 2
    const earSpan = Math.abs(leftEar.x - rightEar.x) || 0.1
    // Vertical offset normalized by head scale
    const chinPitch = (nose.y - earMidY) / earSpan

    let chinAngleDeg = Math.round(chinPitch * 45)

    if (chinPitch > 0.38) {
      // Head is tilted down, chin tucked into chest
      guidance.push({
        rule: 'chin',
        message: 'Raise chin slightly',
        actionHint: 'Lift your chin 1 inch and gaze just past the lens',
        severity: 'warning',
        iconType: 'chin',
      })
      totalScore -= 25
    } else if (chinPitch < -0.15) {
      // Head is tilted too far back
      guidance.push({
        rule: 'chin',
        message: 'Tilt chin down slightly',
        actionHint: 'Lower chin slightly to define your jawline',
        severity: 'warning',
        iconType: 'chin',
      })
      totalScore -= 20
    }

    // 2. Shoulder Slope & Leveling
    // Difference between left and right shoulder height
    const rawShoulderDiff = leftShoulder.y - rightShoulder.y
    // Adjust for mirrored front camera vs rear camera
    const shoulderDiff = isMirrored ? -rawShoulderDiff : rawShoulderDiff
    const shoulderSpan = Math.hypot(leftShoulder.x - rightShoulder.x, leftShoulder.y - rightShoulder.y) || 0.2
    const shoulderSlopeRatio = shoulderDiff / shoulderSpan
    const shoulderSlopeDeg = Math.round(shoulderSlopeRatio * 35)

    // In natural photos, slight angle is fine, but extreme imbalance looks stiff or uneven
    if (shoulderSlopeRatio < -0.18) {
      // Left shoulder is noticeably higher
      guidance.push({
        rule: 'shoulder',
        message: 'Drop left shoulder',
        actionHint: 'Relax your left trap and let the shoulder settle naturally',
        severity: 'warning',
        iconType: 'shoulder-left',
      })
      totalScore -= 25
    } else if (shoulderSlopeRatio > 0.18) {
      // Right shoulder is noticeably higher
      guidance.push({
        rule: 'shoulder',
        message: 'Drop right shoulder',
        actionHint: 'Relax your right trap and lower the right shoulder',
        severity: 'warning',
        iconType: 'shoulder-right',
      })
      totalScore -= 25
    }

    // Check for hunched / rolled-forward posture (narrow shoulder span relative to torso height)
    const torsoHeight = Math.abs((leftHip.y + rightHip.y) / 2 - (leftShoulder.y + rightShoulder.y) / 2) || 0.3
    const postureBroadness = shoulderSpan / torsoHeight

    if (postureBroadness < 0.72) {
      guidance.push({
        rule: 'shoulder',
        message: 'Roll shoulders back & down',
        actionHint: 'Open your chest to look broader and confident',
        severity: 'warning',
        iconType: 'shoulder-left',
      })
      totalScore -= 18
    }

    // 3. Torso Angle & Rotation
    // Ratio of shoulder span to hip span indicates torso rotation relative to camera
    const hipSpan = Math.hypot(leftHip.x - rightHip.x, leftHip.y - rightHip.y) || 0.15
    const torsoRotationRatio = shoulderSpan / (hipSpan * 1.3)
    const torsoAngleDeg = Math.round((1 - Math.min(torsoRotationRatio, 1)) * 45)

    // 4. Arms & Elbows Spacing
    // Elbow distance from torso ribs
    const leftElbowGap = Math.abs(leftElbow.x - leftHip.x)
    const rightElbowGap = Math.abs(rightElbow.x - rightHip.x)
    if (leftElbowGap < 0.04 && rightElbowGap < 0.04) {
      guidance.push({
        rule: 'arms',
        message: 'Relax elbows away from body',
        actionHint: 'Leave space between arms and waist for a cleaner silhouette',
        severity: 'info',
        iconType: 'torso',
      })
      totalScore -= 12
    }

    // Clamping score
    const finalScore = Math.max(20, Math.min(100, Math.round(totalScore)))
    const isAligned = finalScore >= (targetDifficulty === 'Hard' ? 88 : 80)

    if (isAligned && guidance.length === 0) {
      guidance.push({
        rule: 'overall',
        message: 'Perfect posture — hold that pose!',
        actionHint: 'Jawline engaged, shoulders relaxed. Looking sharp.',
        severity: 'perfect',
        iconType: 'perfect',
      })
    }

    const primaryTip = guidance.length > 0 ? guidance[0].message : 'Pose aligned — snap now!'

    return {
      landmarks,
      matchScore: finalScore,
      isAligned,
      guidance,
      primaryTip,
      chinPitchAngle: chinAngleDeg,
      shoulderSlopeAngle: shoulderSlopeDeg,
      torsoAngle: torsoAngleDeg,
    }
  }

  /**
   * Render glowing golden cybernetic skeleton over the live canvas
   */
  public drawSkeleton(
    ctx: CanvasRenderingContext2D,
    landmarks: PoseLandmark[],
    width: number,
    height: number,
    isMirrored: boolean = false,
    matchScore: number = 80
  ) {
    if (!landmarks || landmarks.length === 0) return

    ctx.save()
    if (isMirrored) {
      ctx.translate(width, 0)
      ctx.scale(-1, 1)
    }

    const isMatch = matchScore >= 80
    const lineColor = isMatch ? 'rgba(212, 168, 83, 0.85)' : 'rgba(240, 200, 122, 0.55)'
    const jointColor = isMatch ? '#EDCB6E' : '#D4A853'
    const glowColor = isMatch ? 'rgba(212, 168, 83, 0.6)' : 'rgba(212, 168, 83, 0.25)'

    ctx.shadowColor = glowColor
    ctx.shadowBlur = isMatch ? 12 : 6
    ctx.lineWidth = 2.5
    ctx.strokeStyle = lineColor

    // Draw connecting lines
    for (const [startIdx, endIdx] of POSE_CONNECTIONS) {
      const p1 = landmarks[startIdx]
      const p2 = landmarks[endIdx]
      if (!p1 || !p2) continue

      // Only draw if confidence / presence is acceptable
      if ((p1.visibility ?? 1) < 0.4 || (p2.visibility ?? 1) < 0.4) continue

      ctx.beginPath()
      ctx.moveTo(p1.x * width, p1.y * height)
      ctx.lineTo(p2.x * width, p2.y * height)
      ctx.stroke()
    }

    // Draw glowing joint points
    for (let i = 0; i < landmarks.length; i++) {
      const p = landmarks[i]
      if (!p || (p.visibility ?? 1) < 0.4) continue

      // Skip subtle face points except nose, eyes, ears
      if (i > 0 && i < 11 && i !== 2 && i !== 5 && i !== 7 && i !== 8) continue

      const x = p.x * width
      const y = p.y * height
      const isMajorJoint = i === 11 || i === 12 || i === 23 || i === 24 || i === 0

      ctx.beginPath()
      ctx.arc(x, y, isMajorJoint ? 5 : 3.5, 0, Math.PI * 2)
      ctx.fillStyle = jointColor
      ctx.fill()

      // Outer ring for major joints
      if (isMajorJoint) {
        ctx.beginPath()
        ctx.arc(x, y, 7.5, 0, Math.PI * 2)
        ctx.strokeStyle = glowColor
        ctx.lineWidth = 1.5
        ctx.stroke()
      }
    }

    ctx.restore()
  }
}

export const poseDetection = new PoseDetectionService()
