package com.aurum.poses.scene

import com.aurum.poses.model.Pose

data class PoseRecommendation(
    val pose: Pose,
    val score: Float,
    val reason: String
)

interface PoseRecommender {
    /**
     * Compute scored recommendations filtered by scene conditions.
     */
    fun recommend(
        sceneState: SceneState,
        allPoses: List<Pose>,
        recentlyUsedPoseIds: List<String> = emptyList(),
        currentPoseId: String? = null
    ): List<PoseRecommendation>
}
