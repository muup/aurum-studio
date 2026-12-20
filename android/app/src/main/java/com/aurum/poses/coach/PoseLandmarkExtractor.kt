package com.aurum.poses.coach

import com.google.mlkit.vision.pose.Pose
import com.google.mlkit.vision.pose.PoseLandmark
import kotlin.math.abs
import kotlin.math.atan2
import kotlin.math.sqrt

/**
 * Utility for extracting normalized anatomy, joint angles, and bone lengths from ML Kit Pose.
 */
object PoseLandmarkExtractor {

    fun extractUserPose(
        mlPose: Pose,
        width: Float,
        height: Float
    ): UserDetectedPose? {
        if (width <= 0 || height <= 0) return null

        val nose = mlPose.getPoseLandmark(PoseLandmark.NOSE) ?: return null
        val lShoulder = mlPose.getPoseLandmark(PoseLandmark.LEFT_SHOULDER) ?: return null
        val rShoulder = mlPose.getPoseLandmark(PoseLandmark.RIGHT_SHOULDER) ?: return null
        val lHip = mlPose.getPoseLandmark(PoseLandmark.LEFT_HIP) ?: return null
        val rHip = mlPose.getPoseLandmark(PoseLandmark.RIGHT_HIP) ?: return null

        // Need minimum confidence on torso
        if (lShoulder.inFrameLikelihood < 0.45f && rShoulder.inFrameLikelihood < 0.45f) {
            return null
        }

        fun norm(lm: PoseLandmark?): NormalizedPoint {
            if (lm == null) return NormalizedPoint(0.5f, 0.5f)
            return NormalizedPoint(
                (lm.position.x / width).coerceIn(0f, 1f),
                (lm.position.y / height).coerceIn(0f, 1f)
            )
        }

        val headPt = norm(nose)
        val lShoulderPt = norm(lShoulder)
        val rShoulderPt = norm(rShoulder)
        val neckPt = NormalizedPoint((lShoulderPt.x + rShoulderPt.x) / 2f, (lShoulderPt.y + rShoulderPt.y) / 2f)

        val lElbowPt = norm(mlPose.getPoseLandmark(PoseLandmark.LEFT_ELBOW))
        val rElbowPt = norm(mlPose.getPoseLandmark(PoseLandmark.RIGHT_ELBOW))
        val lWristPt = norm(mlPose.getPoseLandmark(PoseLandmark.LEFT_WRIST))
        val rWristPt = norm(mlPose.getPoseLandmark(PoseLandmark.RIGHT_WRIST))

        val lHipPt = norm(lHip)
        val rHipPt = norm(rHip)
        val lKneePt = norm(mlPose.getPoseLandmark(PoseLandmark.LEFT_KNEE))
        val rKneePt = norm(mlPose.getPoseLandmark(PoseLandmark.RIGHT_KNEE))
        val lAnklePt = norm(mlPose.getPoseLandmark(PoseLandmark.LEFT_ANKLE))
        val rAnklePt = norm(mlPose.getPoseLandmark(PoseLandmark.RIGHT_ANKLE))

        // Measure subject's bone lengths
        fun dist(a: NormalizedPoint, b: NormalizedPoint): Float {
            val dx = a.x - b.x
            val dy = a.y - b.y
            return sqrt(dx * dx + dy * dy)
        }

        val midHips = NormalizedPoint((lHipPt.x + rHipPt.x) / 2f, (lHipPt.y + rHipPt.y) / 2f)
        val torsoLen = dist(neckPt, midHips).coerceIn(0.15f, 0.45f)
        val shoulderWidth = dist(lShoulderPt, rShoulderPt).coerceIn(0.10f, 0.35f)
        val hipWidth = dist(lHipPt, rHipPt).coerceIn(0.08f, 0.28f)

        val boneLengths = SubjectBoneLengths(
            headRadius = (shoulderWidth * 0.32f).coerceIn(0.035f, 0.075f),
            neckLength = (torsoLen * 0.25f).coerceIn(0.04f, 0.12f),
            shoulderWidth = shoulderWidth,
            torsoHeight = torsoLen,
            hipWidth = hipWidth,
            upperArmLength = dist(lShoulderPt, lElbowPt).coerceIn(0.08f, 0.22f),
            lowerArmLength = dist(lElbowPt, lWristPt).coerceIn(0.07f, 0.20f),
            upperLegLength = dist(lHipPt, lKneePt).coerceIn(0.12f, 0.30f),
            lowerLegLength = dist(lKneePt, lAnklePt).coerceIn(0.12f, 0.30f)
        )

        // Compute observed joint angles
        val angles = PoseJointAngles(
            leftElbow = computeJointAngle(lShoulderPt, lElbowPt, lWristPt),
            rightElbow = computeJointAngle(rShoulderPt, rElbowPt, rWristPt),
            leftShoulder = computeJointAngle(neckPt, lShoulderPt, lElbowPt),
            rightShoulder = computeJointAngle(neckPt, rShoulderPt, rElbowPt),
            leftKnee = computeJointAngle(lHipPt, lKneePt, lAnklePt),
            rightKnee = computeJointAngle(rHipPt, rKneePt, rAnklePt),
            leftHip = computeJointAngle(neckPt, lHipPt, lKneePt),
            rightHip = computeJointAngle(neckPt, rHipPt, rKneePt),
            spineAngle = atan2(neckPt.y - midHips.y, neckPt.x - midHips.x) * (180f / Math.PI.toFloat())
        )

        val avgConfidence = (lShoulder.inFrameLikelihood + rShoulder.inFrameLikelihood + lHip.inFrameLikelihood + rHip.inFrameLikelihood) / 4f

        return UserDetectedPose(
            head = headPt,
            neck = neckPt,
            leftShoulder = lShoulderPt,
            rightShoulder = rShoulderPt,
            leftElbow = lElbowPt,
            rightElbow = rElbowPt,
            leftWrist = lWristPt,
            rightWrist = rWristPt,
            leftHip = lHipPt,
            rightHip = rHipPt,
            leftKnee = lKneePt,
            rightKnee = rKneePt,
            leftAnkle = lAnklePt,
            rightAnkle = rAnklePt,
            angles = angles,
            boneLengths = boneLengths,
            confidence = avgConfidence
        )
    }

    fun computeJointAngle(a: NormalizedPoint, b: NormalizedPoint, c: NormalizedPoint): Float {
        val angle1 = atan2(a.y - b.y, a.x - b.x)
        val angle2 = atan2(c.y - b.y, c.x - b.x)
        var diff = Math.toDegrees((angle1 - angle2).toDouble()).toFloat()
        diff = abs(diff)
        if (diff > 180f) diff = 360f - diff
        return diff
    }
}
