package com.aurum.poses.coach

import android.graphics.RectF
import androidx.camera.core.ImageProxy
import com.aurum.poses.model.Pose
import com.aurum.poses.model.SkeletonFigure
import com.google.mlkit.vision.common.InputImage
import com.google.mlkit.vision.face.FaceDetection
import com.google.mlkit.vision.face.FaceDetectorOptions
import com.google.mlkit.vision.pose.PoseDetection
import com.google.mlkit.vision.pose.PoseLandmark
import com.google.mlkit.vision.pose.defaults.PoseDetectorOptions
import java.nio.ByteBuffer
import kotlin.math.abs
import kotlin.math.atan2
import kotlin.math.cos
import kotlin.math.sin
import kotlin.math.sqrt

/**
 * On-device live coaching engine powered by Google ML Kit Pose & Face Detection.
 * Executes on CameraX ImageAnalysis stream, throttled to ~10 fps, 100% offline.
 */
class MLKitCoachEngine(
    private val poseDetectorProvider: (() -> com.google.mlkit.vision.pose.PoseDetector)? = null,
    private val faceDetectorProvider: (() -> com.google.mlkit.vision.face.FaceDetector)? = null
) : CoachEngine {

    private var initializedPoseDetector: com.google.mlkit.vision.pose.PoseDetector? = null
    private var initializedFaceDetector: com.google.mlkit.vision.face.FaceDetector? = null

    private fun getPoseDetector(): com.google.mlkit.vision.pose.PoseDetector {
        return initializedPoseDetector ?: (poseDetectorProvider?.invoke() ?: PoseDetection.getClient(
            PoseDetectorOptions.Builder()
                .setDetectorMode(PoseDetectorOptions.STREAM_MODE)
                .build()
        )).also { initializedPoseDetector = it }
    }

    private fun getFaceDetector(): com.google.mlkit.vision.face.FaceDetector {
        return initializedFaceDetector ?: (faceDetectorProvider?.invoke() ?: FaceDetection.getClient(
            FaceDetectorOptions.Builder()
                .setPerformanceMode(FaceDetectorOptions.PERFORMANCE_MODE_FAST)
                .setContourMode(FaceDetectorOptions.CONTOUR_MODE_NONE)
                .setClassificationMode(FaceDetectorOptions.CLASSIFICATION_MODE_NONE)
                .build()
        )).also { initializedFaceDetector = it }
    }

    private var lastAnalysisTimestamp = 0L
    private val frameThrottleMs = 100L // ~10 FPS

    @androidx.annotation.OptIn(androidx.camera.core.ExperimentalGetImage::class)
    override fun analyzeFrame(
        imageProxy: ImageProxy,
        horizonRollDegrees: Float,
        targetPose: Pose?,
        onResult: (FrameAnalysisResult, RetargetedPoseResult?) -> Unit
    ) {
        val now = System.currentTimeMillis()
        if (now - lastAnalysisTimestamp < frameThrottleMs) {
            imageProxy.close()
            return
        }
        lastAnalysisTimestamp = now

        val mediaImage = imageProxy.image
        if (mediaImage == null) {
            imageProxy.close()
            return
        }

        val rotationDegrees = imageProxy.imageInfo.rotationDegrees
        val inputImage = InputImage.fromMediaImage(mediaImage, rotationDegrees)

        // Calculate frame luminance from Y plane (plane 0 in YUV_420_888)
        val imageWidth = if (rotationDegrees == 90 || rotationDegrees == 270) imageProxy.height else imageProxy.width
        val imageHeight = if (rotationDegrees == 90 || rotationDegrees == 270) imageProxy.width else imageProxy.height

        val yPlane = imageProxy.planes[0]
        val yBuffer = yPlane.buffer

        // 1. Process Pose Detection
        getPoseDetector().process(inputImage)
            .addOnSuccessListener { mlPose ->
                // 2. Process Face Detection
                getFaceDetector().process(inputImage)
                    .addOnSuccessListener { faces ->
                        val face = faces.firstOrNull()
                        val faceLuminance = computeFaceLuminance(face?.boundingBox, yBuffer, yPlane.rowStride, imageWidth, imageHeight)

                        val userPose = extractUserPose(mlPose, imageWidth.toFloat(), imageHeight.toFloat())

                        // 3. Compute Framing & Environmental Metrics
                        val analysisResult = computeFramingAnalysis(
                            userPose = userPose,
                            faceDetected = face != null,
                            faceLuminance = faceLuminance,
                            horizonRollDegrees = horizonRollDegrees
                        )

                        // 4. Retarget Pose & Compute Match Score
                        val retargetedResult = if (targetPose != null) {
                            retargetPose(targetPose, userPose)
                        } else null

                        onResult(analysisResult, retargetedResult)
                        imageProxy.close()
                    }
                    .addOnFailureListener {
                        imageProxy.close()
                    }
            }
            .addOnFailureListener {
                imageProxy.close()
            }
    }

    /**
     * Compute average luminance (0..255) within the face area from Y buffer.
     */
    private fun computeFaceLuminance(
        faceBox: android.graphics.Rect?,
        yBuffer: ByteBuffer,
        rowStride: Int,
        imgWidth: Int,
        imgHeight: Int
    ): Float {
        if (faceBox == null || imgWidth <= 0 || imgHeight <= 0) return 128f
        try {
            val left = faceBox.left.coerceIn(0, imgWidth - 1)
            val top = faceBox.top.coerceIn(0, imgHeight - 1)
            val right = faceBox.right.coerceIn(0, imgWidth - 1)
            val bottom = faceBox.bottom.coerceIn(0, imgHeight - 1)

            val width = right - left
            val height = bottom - top
            if (width <= 0 || height <= 0) return 128f

            val step = maxOf(1, width / 12)
            var sum = 0L
            var count = 0

            for (y in top until bottom step step) {
                for (x in left until right step step) {
                    val index = y * rowStride + x
                    if (index < yBuffer.capacity()) {
                        val pixel = yBuffer.get(index).toInt() and 0xFF
                        sum += pixel
                        count++
                    }
                }
            }
            return if (count > 0) sum.toFloat() / count else 128f
        } catch (e: Exception) {
            return 128f
        }
    }

    /**
     * Extract normalized landmarks, joint angles, and bone lengths from ML Kit pose.
     */
    private fun extractUserPose(
        mlPose: com.google.mlkit.vision.pose.Pose,
        width: Float,
        height: Float
    ): UserDetectedPose? {
        return PoseLandmarkExtractor.extractUserPose(mlPose, width, height)
    }

    /**
     * Compute framing feedback, margins, tilts, and lighting cues.
     */
    private fun computeFramingAnalysis(
        userPose: UserDetectedPose?,
        faceDetected: Boolean,
        faceLuminance: Float,
        horizonRollDegrees: Float
    ): FrameAnalysisResult {
        val hints = mutableListOf<String>()

        if (userPose == null) {
            if (!faceDetected) {
                hints.add("Step into frame to align pose")
            }
            return FrameAnalysisResult(
                userPose = null,
                faceDetected = faceDetected,
                subjectBounds = null,
                headroomRatio = 0.5f,
                leftMarginRatio = 0.5f,
                rightMarginRatio = 0.5f,
                bodyTiltDegrees = 0f,
                horizonTiltDegrees = horizonRollDegrees,
                faceLuminance = faceLuminance,
                hasCroppedLimbs = false,
                liveCues = hints
            )
        }

        // Bounding box of subject
        val allPoints = listOf(
            userPose.head, userPose.leftShoulder, userPose.rightShoulder,
            userPose.leftWrist, userPose.rightWrist,
            userPose.leftAnkle, userPose.rightAnkle
        )
        val minX = allPoints.minOf { it.x }
        val maxX = allPoints.maxOf { it.x }
        val minY = allPoints.minOf { it.y }
        val maxY = allPoints.maxOf { it.y }
        val bounds = RectF(minX, minY, maxX, maxY)

        val headroom = userPose.head.y
        val leftMargin = bounds.left
        val rightMargin = 1f - bounds.right

        // 1. Headroom cues
        if (headroom < 0.05f) {
            hints.add("Leave more headroom at top")
        } else if (headroom > 0.35f) {
            hints.add("Move camera up slightly")
        }

        // 2. Margins cues
        if (leftMargin < 0.04f) {
            hints.add("Shift subject right to center")
        } else if (rightMargin < 0.04f) {
            hints.add("Shift subject left to center")
        }

        // 3. Cropped Limbs cue
        val hasCroppedLimbs = bounds.left <= 0.015f || bounds.right >= 0.985f || bounds.bottom >= 0.985f
        if (hasCroppedLimbs && bounds.height() > 0.75f) {
            hints.add("Step back to fit full body")
        }

        // 4. Horizon leveling cue
        if (abs(horizonRollDegrees) > 2.8f) {
            hints.add(if (horizonRollDegrees > 0) "Tilt camera left to level" else "Tilt camera right to level")
        }

        // 5. Body Tilt cue
        val dxShoulders = userPose.rightShoulder.x - userPose.leftShoulder.x
        val dyShoulders = userPose.rightShoulder.y - userPose.leftShoulder.y
        val shoulderTilt = atan2(dyShoulders, dxShoulders) * (180f / Math.PI.toFloat())
        if (abs(shoulderTilt) > 15f) {
            hints.add("Square your shoulders")
        }

        // 6. Lighting / Luminance cue
        if (faceLuminance < 65f) {
            hints.add("Face in shadow: turn toward light")
        } else if (faceLuminance > 215f) {
            hints.add("Harsh light: step into soft shade")
        }

        return FrameAnalysisResult(
            userPose = userPose,
            faceDetected = faceDetected,
            subjectBounds = bounds,
            headroomRatio = headroom,
            leftMarginRatio = leftMargin,
            rightMarginRatio = rightMargin,
            bodyTiltDegrees = shoulderTilt,
            horizonTiltDegrees = horizonRollDegrees,
            faceLuminance = faceLuminance,
            hasCroppedLimbs = hasCroppedLimbs,
            liveCues = hints
        )
    }

    /**
     * Retarget pose joint angles onto detected subject's bone lengths anchored at their hips.
     */
    override fun retargetPose(
        targetPose: Pose,
        userPose: UserDetectedPose?
    ): RetargetedPoseResult {
        val targetSkeleton = targetPose.skeletons.firstOrNull()
        if (targetSkeleton == null || userPose == null) {
            // Fallback to default target skeleton when no person is detected
            return RetargetedPoseResult(
                retargetedSkeletons = targetPose.skeletons,
                averageAngleDifference = 90f,
                isMatched = false,
                correctiveCues = emptyList()
            )
        }

        // Extract target joint angles
        val targetAngles = computeSkeletonAngles(targetSkeleton)

        // Compare joint angles
        val elbowLDiff = abs(userPose.angles.leftElbow - targetAngles.leftElbow)
        val elbowRDiff = abs(userPose.angles.rightElbow - targetAngles.rightElbow)
        val shoulderLDiff = abs(userPose.angles.leftShoulder - targetAngles.leftShoulder)
        val shoulderRDiff = abs(userPose.angles.rightShoulder - targetAngles.rightShoulder)
        val kneeLDiff = abs(userPose.angles.leftKnee - targetAngles.leftKnee)
        val kneeRDiff = abs(userPose.angles.rightKnee - targetAngles.rightKnee)

        val totalAngleDiff = (elbowLDiff + elbowRDiff + shoulderLDiff + shoulderRDiff + kneeLDiff + kneeRDiff) / 6f
        val isMatched = totalAngleDiff < 22f // Match threshold

        val correctiveHints = mutableListOf<String>()
        if (!isMatched) {
            if (elbowLDiff > 30f) {
                correctiveHints.add(if (userPose.angles.leftElbow < targetAngles.leftElbow) "Straighten left arm" else "Bend left elbow")
            } else if (elbowRDiff > 30f) {
                correctiveHints.add(if (userPose.angles.rightElbow < targetAngles.rightElbow) "Straighten right arm" else "Bend right elbow")
            } else if (kneeLDiff > 30f || kneeRDiff > 30f) {
                correctiveHints.add("Adjust leg bend to match pose")
            } else if (shoulderLDiff > 30f || shoulderRDiff > 30f) {
                correctiveHints.add("Adjust arm angle at shoulders")
            }
        }

        // Build retargeted skeleton applying target angles to user's bone lengths anchored at user's hips
        val bones = userPose.boneLengths
        val hipAnchor = NormalizedPoint((userPose.leftHip.x + userPose.rightHip.x) / 2f, (userPose.leftHip.y + userPose.rightHip.y) / 2f)

        val retargetedLHip = NormalizedPoint(hipAnchor.x - bones.hipWidth / 2f, hipAnchor.y)
        val retargetedRHip = NormalizedPoint(hipAnchor.x + bones.hipWidth / 2f, hipAnchor.y)

        val neckAnchor = NormalizedPoint(hipAnchor.x, hipAnchor.y - bones.torsoHeight)
        val retargetedLShoulder = NormalizedPoint(neckAnchor.x - bones.shoulderWidth / 2f, neckAnchor.y)
        val retargetedRShoulder = NormalizedPoint(neckAnchor.x + bones.shoulderWidth / 2f, neckAnchor.y)

        val headAnchor = NormalizedPoint(neckAnchor.x, neckAnchor.y - bones.neckLength)

        // Project limbs using target angles
        fun projectLimb(origin: NormalizedPoint, length: Float, angleDegrees: Float): NormalizedPoint {
            val rad = Math.toRadians(angleDegrees.toDouble()).toFloat()
            return NormalizedPoint(origin.x + length * cos(rad), origin.y + length * sin(rad))
        }

        val targetElbowLAngle = computeSegmentAngle(targetSkeleton.left_shoulder, targetSkeleton.left_elbow)
        val targetWristLAngle = computeSegmentAngle(targetSkeleton.left_elbow, targetSkeleton.left_wrist)
        val retargetedLElbow = projectLimb(retargetedLShoulder, bones.upperArmLength, targetElbowLAngle)
        val retargetedLWrist = projectLimb(retargetedLElbow, bones.lowerArmLength, targetWristLAngle)

        val targetElbowRAngle = computeSegmentAngle(targetSkeleton.right_shoulder, targetSkeleton.right_elbow)
        val targetWristRAngle = computeSegmentAngle(targetSkeleton.right_elbow, targetSkeleton.right_wrist)
        val retargetedRElbow = projectLimb(retargetedRShoulder, bones.upperArmLength, targetElbowRAngle)
        val retargetedRWrist = projectLimb(retargetedRElbow, bones.lowerArmLength, targetWristRAngle)

        val targetKneeLAngle = computeSegmentAngle(targetSkeleton.left_hip, targetSkeleton.left_knee)
        val targetAnkleLAngle = computeSegmentAngle(targetSkeleton.left_knee, targetSkeleton.left_ankle)
        val retargetedLKnee = projectLimb(retargetedLHip, bones.upperLegLength, targetKneeLAngle)
        val retargetedLAnkle = projectLimb(retargetedLKnee, bones.lowerLegLength, targetAnkleLAngle)

        val targetKneeRAngle = computeSegmentAngle(targetSkeleton.right_hip, targetSkeleton.right_knee)
        val targetAnkleRAngle = computeSegmentAngle(targetSkeleton.right_knee, targetSkeleton.right_ankle)
        val retargetedRKnee = projectLimb(retargetedRHip, bones.upperLegLength, targetKneeRAngle)
        val retargetedRAnkle = projectLimb(retargetedRKnee, bones.lowerLegLength, targetAnkleRAngle)

        val retargetedFigure = SkeletonFigure(
            head = listOf(headAnchor.x, headAnchor.y),
            nose = targetSkeleton.nose,
            neck = listOf(neckAnchor.x, neckAnchor.y),
            left_shoulder = listOf(retargetedLShoulder.x, retargetedLShoulder.y),
            right_shoulder = listOf(retargetedRShoulder.x, retargetedRShoulder.y),
            left_elbow = listOf(retargetedLElbow.x, retargetedLElbow.y),
            right_elbow = listOf(retargetedRElbow.x, retargetedRElbow.y),
            left_wrist = listOf(retargetedLWrist.x, retargetedLWrist.y),
            right_wrist = listOf(retargetedRWrist.x, retargetedRWrist.y),
            left_hip = listOf(retargetedLHip.x, retargetedLHip.y),
            right_hip = listOf(retargetedRHip.x, retargetedRHip.y),
            left_knee = listOf(retargetedLKnee.x, retargetedLKnee.y),
            right_knee = listOf(retargetedRKnee.x, retargetedRKnee.y),
            left_ankle = listOf(retargetedLAnkle.x, retargetedLAnkle.y),
            right_ankle = listOf(retargetedRAnkle.x, retargetedRAnkle.y),
            is_secondary = targetSkeleton.is_secondary,
            is_back_facing = targetSkeleton.is_back_facing
        )

        return RetargetedPoseResult(
            retargetedSkeletons = listOf(retargetedFigure) + targetPose.skeletons.drop(1),
            averageAngleDifference = totalAngleDiff,
            isMatched = isMatched,
            correctiveCues = correctiveHints
        )
    }

    private fun computeJointAngle(a: NormalizedPoint, b: NormalizedPoint, c: NormalizedPoint): Float {
        val angle1 = atan2(a.y - b.y, a.x - b.x)
        val angle2 = atan2(c.y - b.y, c.x - b.x)
        var diff = Math.toDegrees((angle1 - angle2).toDouble()).toFloat()
        diff = abs(diff)
        if (diff > 180f) diff = 360f - diff
        return diff
    }

    private fun computeSegmentAngle(start: List<Float>, end: List<Float>): Float {
        val dx = end[0] - start[0]
        val dy = end[1] - start[1]
        return Math.toDegrees(atan2(dy, dx).toDouble()).toFloat()
    }

    private fun computeSkeletonAngles(fig: SkeletonFigure): PoseJointAngles {
        fun p(l: List<Float>) = NormalizedPoint(l.getOrElse(0) { 0.5f }, l.getOrElse(1) { 0.5f })
        return PoseJointAngles(
            leftElbow = computeJointAngle(p(fig.left_shoulder), p(fig.left_elbow), p(fig.left_wrist)),
            rightElbow = computeJointAngle(p(fig.right_shoulder), p(fig.right_elbow), p(fig.right_wrist)),
            leftShoulder = computeJointAngle(p(fig.neck), p(fig.left_shoulder), p(fig.left_elbow)),
            rightShoulder = computeJointAngle(p(fig.neck), p(fig.right_shoulder), p(fig.right_elbow)),
            leftKnee = computeJointAngle(p(fig.left_hip), p(fig.left_knee), p(fig.left_ankle)),
            rightKnee = computeJointAngle(p(fig.right_hip), p(fig.right_knee), p(fig.right_ankle)),
            leftHip = computeJointAngle(p(fig.neck), p(fig.left_hip), p(fig.left_knee)),
            rightHip = computeJointAngle(p(fig.neck), p(fig.right_hip), p(fig.right_knee))
        )
    }

    override fun close() {
        initializedPoseDetector?.close()
        initializedFaceDetector?.close()
    }
}
