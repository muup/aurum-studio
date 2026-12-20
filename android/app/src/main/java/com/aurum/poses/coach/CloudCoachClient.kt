package com.aurum.poses.coach

import com.aurum.poses.model.Pose

/**
 * Structured coaching advice returned by Cloud Coach.
 */
data class CloudCoachAdvice(
    val recommendedPoseId: String,
    val recommendedPoseName: String? = null,
    val angleOrDistanceFix: String,
    val lightingFix: String,
    val summary: String
)

/**
 * Result states for Cloud Coach request.
 */
sealed interface CloudCoachResult {
    data class Success(val advice: CloudCoachAdvice) : CloudCoachResult
    data class Error(val message: String) : CloudCoachResult
    object Offline : CloudCoachResult
    object Timeout : CloudCoachResult
    object NeedsApiKey : CloudCoachResult
}

/**
 * Interface for on-demand cloud coaching via multimodal AI.
 */
interface CloudCoachClient {
    suspend fun requestAdvice(
        jpegBytes: ByteArray,
        currentPose: Pose?,
        allPoses: List<Pose>,
        apiKey: String
    ): CloudCoachResult
}
