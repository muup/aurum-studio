package com.aurum.poses.scene

import android.graphics.RectF

enum class FramingType {
    FULL_BODY,
    HALF_BODY,
    CLOSE_UP,
    UNKNOWN
}

enum class DistanceType {
    NEAR,
    MID,
    FAR,
    UNKNOWN
}

enum class StanceType {
    STANDING,
    SITTING,
    CROUCHING,
    UNKNOWN
}

enum class FacingType {
    FRONT,
    PROFILE,
    BACK,
    UNKNOWN
}

data class SceneState(
    val peopleCount: Int = 0,
    val subjectBoundingBoxes: List<RectF> = emptyList(),
    val framing: FramingType = FramingType.UNKNOWN,
    val distance: DistanceType = DistanceType.UNKNOWN,
    val currentStance: StanceType = StanceType.UNKNOWN,
    val facing: FacingType = FacingType.UNKNOWN,
    val imageOrientation: String = "portrait", // "portrait" or "landscape"
    val brightness: Float = 128f, // 0..255
    val backlit: Boolean = false,
    val horizonTilt: Float = 0f,
    val topLabels: List<String> = emptyList(),
    val isIndoor: Boolean = false,
    val seatDetected: Boolean = false,
    val wallDetected: Boolean = false,
    val stepsDetected: Boolean = false,
    val analysisLatencyMs: Long = 0L,
    val timestamp: Long = System.currentTimeMillis()
) {
    /**
     * Signature capturing structural scene elements for stabilization check.
     */
    fun signature(): String {
        return "${peopleCount}_${currentStance}_${framing}_${distance}_${seatDetected}_${isIndoor}"
    }
}
