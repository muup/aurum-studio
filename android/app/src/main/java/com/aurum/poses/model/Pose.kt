package com.aurum.poses.model

import kotlinx.serialization.Serializable

@Serializable
data class CameraTip(
    val height: String,
    val lens: String,
    val orientation: String
)

@Serializable
data class PropLine(
    val start: List<Float>,
    val end: List<Float>
)

@Serializable
data class SkeletonFigure(
    val head: List<Float>,
    val nose: List<Float>? = null,
    val neck: List<Float>,
    val left_shoulder: List<Float>,
    val right_shoulder: List<Float>,
    val left_elbow: List<Float>,
    val right_elbow: List<Float>,
    val left_wrist: List<Float>,
    val right_wrist: List<Float>,
    val left_hip: List<Float>,
    val right_hip: List<Float>,
    val left_knee: List<Float>,
    val right_knee: List<Float>,
    val left_ankle: List<Float>,
    val right_ankle: List<Float>,
    val is_secondary: Boolean = false,
    val is_back_facing: Boolean = false
)

@Serializable
data class Pose(
    val id: String,
    val name: String,
    val category: String,
    val difficulty: String,
    val people: Int = 1,
    val silhouette: String,
    val cues: List<String>,
    val camera: CameraTip,
    val skeletons: List<SkeletonFigure> = emptyList(),
    val props: List<PropLine> = emptyList(),
    val stance: String = "standing", // standing, sitting, crouching, any
    val needsProp: String = "none",   // none, seat, wall, steps
    val framing: String = "full_body", // full_body, half_body, any
    val spaceNeeded: String = "medium", // small, medium, large
    val setting: String = "any",       // indoor, outdoor, any
    val orientation: String = "portrait" // portrait, landscape, any
)

enum class PoseCategory(val key: String) {
    ALL("all"),
    SOLO_STANDING("solo_standing"),
    SOLO_SITTING("solo_sitting"),
    PORTRAIT("portrait"),
    COUPLES("couples"),
    GROUP("group");

    companion object {
        fun fromKey(key: String): PoseCategory {
            return entries.find { it.key.equals(key, ignoreCase = true) } ?: ALL
        }
    }
}
