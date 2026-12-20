package com.aurum.poses.scene

import androidx.camera.core.ImageProxy

/**
 * Stable interface for on-device real-time scene analysis.
 * Decouples detector implementations (ML Kit, TFLite custom models, etc.) from the recommender.
 */
interface SceneAnalyzer {
    /**
     * Analyze a live camera frame and sensor telemetry.
     */
    fun analyze(
        imageProxy: ImageProxy,
        horizonTilt: Float,
        onAnalyzed: (SceneState, com.aurum.poses.coach.UserDetectedPose?) -> Unit
    )

    /**
     * Release detector resources.
     */
    fun close()
}
