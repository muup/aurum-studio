package com.aurum.poses.coach

import android.graphics.RectF
import androidx.camera.core.ImageProxy
import com.aurum.poses.model.Pose
import com.aurum.poses.model.SkeletonFigure

/**
 * Normalized 2D coordinate [0f, 1f].
 */
data class NormalizedPoint(val x: Float, val y: Float)

/**
 * Observed joint angles (in degrees) for a human figure.
 */
data class PoseJointAngles(
    val leftElbow: Float = 0f,
    val rightElbow: Float = 0f,
    val leftShoulder: Float = 0f,
    val rightShoulder: Float = 0f,
    val leftKnee: Float = 0f,
    val rightKnee: Float = 0f,
    val leftHip: Float = 0f,
    val rightHip: Float = 0f,
    val spineAngle: Float = 90f
)

/**
 * Bone lengths (normalized to canvas height) measured from detected subject.
 */
data class SubjectBoneLengths(
    val headRadius: Float = 0.052f,
    val neckLength: Float = 0.08f,
    val shoulderWidth: Float = 0.16f,
    val torsoHeight: Float = 0.28f,
    val hipWidth: Float = 0.11f,
    val upperArmLength: Float = 0.14f,
    val lowerArmLength: Float = 0.13f,
    val upperLegLength: Float = 0.21f,
    val lowerLegLength: Float = 0.20f
)

/**
 * Detected human landmark representation.
 */
data class UserDetectedPose(
    val head: NormalizedPoint,
    val neck: NormalizedPoint,
    val leftShoulder: NormalizedPoint,
    val rightShoulder: NormalizedPoint,
    val leftElbow: NormalizedPoint,
    val rightElbow: NormalizedPoint,
    val leftWrist: NormalizedPoint,
    val rightWrist: NormalizedPoint,
    val leftHip: NormalizedPoint,
    val rightHip: NormalizedPoint,
    val leftKnee: NormalizedPoint,
    val rightKnee: NormalizedPoint,
    val leftAnkle: NormalizedPoint,
    val rightAnkle: NormalizedPoint,
    val angles: PoseJointAngles,
    val boneLengths: SubjectBoneLengths,
    val confidence: Float
)

/**
 * Analysis result from on-device ML Kit image analysis loop.
 */
data class FrameAnalysisResult(
    val userPose: UserDetectedPose?,
    val faceDetected: Boolean,
    val subjectBounds: RectF?,
    val headroomRatio: Float,
    val leftMarginRatio: Float,
    val rightMarginRatio: Float,
    val bodyTiltDegrees: Float,
    val horizonTiltDegrees: Float,
    val faceLuminance: Float, // 0..255
    val hasCroppedLimbs: Boolean,
    val liveCues: List<String>
)

/**
 * Retargeted pose result matching target pose to detected user's anatomy.
 */
data class RetargetedPoseResult(
    val retargetedSkeletons: List<SkeletonFigure>,
    val averageAngleDifference: Float, // in degrees
    val isMatched: Boolean, // under match threshold
    val correctiveCues: List<String>
)

/**
 * Interface for on-device live coaching engine.
 */
interface CoachEngine {
    /**
     * Process CameraX image frame and gyro sensor tilt.
     */
    fun analyzeFrame(
        imageProxy: ImageProxy,
        horizonRollDegrees: Float,
        targetPose: Pose?,
        onResult: (FrameAnalysisResult, RetargetedPoseResult?) -> Unit
    )

    /**
     * Retarget pose joint angles onto subject's bone proportions anchored at their hips.
     */
    fun retargetPose(
        targetPose: Pose,
        userPose: UserDetectedPose?
    ): RetargetedPoseResult

    /**
     * Release detector resources.
     */
    fun close()
}
