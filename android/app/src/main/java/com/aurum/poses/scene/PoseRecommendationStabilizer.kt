package com.aurum.poses.scene

/**
 * Ensures scene recommendations only change after the physical scene has been stable
 * for at least 1.5 seconds. Suppresses erratic flickering when panning or when subjects move.
 */
class PoseRecommendationStabilizer(
    private val stabilityDurationMs: Long = 1500L
) {
    private var lastSignature: String? = null
    private var lastSignatureTimestamp: Long = 0L
    private var lastStabilizedSignature: String? = null

    /**
     * Feed incoming frame's SceneState.
     * Returns true when the scene has been stable with this signature for >= 1.5s
     * and represents a new stabilization event.
     */
    @Synchronized
    fun isStabilized(newState: SceneState, now: Long = System.currentTimeMillis()): Boolean {
        val sig = newState.signature()
        if (sig != lastSignature) {
            lastSignature = sig
            lastSignatureTimestamp = now
            return false
        }

        val elapsed = now - lastSignatureTimestamp
        if (elapsed >= stabilityDurationMs) {
            if (sig != lastStabilizedSignature) {
                lastStabilizedSignature = sig
                return true
            }
        }
        return false
    }

    @Synchronized
    fun reset() {
        lastSignature = null
        lastSignatureTimestamp = 0L
        lastStabilizedSignature = null
    }
}
