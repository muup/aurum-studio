package com.aurum.poses.scene

import com.aurum.poses.model.Pose

class RuleBasedPoseRecommender : PoseRecommender {

    override fun recommend(
        sceneState: SceneState,
        allPoses: List<Pose>,
        recentlyUsedPoseIds: List<String>,
        currentPoseId: String?
    ): List<PoseRecommendation> {
        if (allPoses.isEmpty()) return emptyList()

        val scored = allPoses.map { pose ->
            val (score, reason) = evaluateScoreAndReason(pose, sceneState, recentlyUsedPoseIds, currentPoseId)
            PoseRecommendation(pose = pose, score = score, reason = reason)
        }

        // Sort descending by score, take top 3
        return scored.sortedByDescending { it.score }.take(3)
    }

    private fun evaluateScoreAndReason(
        pose: Pose,
        scene: SceneState,
        recentlyUsedPoseIds: List<String>,
        currentPoseId: String?
    ): Pair<Float, String> {
        var score = 50.0f
        val reasons = mutableListOf<String>()

        // 1. People count compatibility
        val detectedPeople = scene.peopleCount
        when {
            detectedPeople == 0 -> {
                // If nothing detected, keep single person default
                if (pose.people == 1) score += 20f else score -= 50f
            }
            detectedPeople == 1 -> {
                if (pose.people == 1) {
                    score += 40f
                } else {
                    score -= 80f // Heavy penalty for multi-person poses
                }
            }
            detectedPeople == 2 -> {
                if (pose.people == 2) {
                    score += 65f
                    reasons.add("2 people detected")
                } else {
                    score -= 90f
                }
            }
            detectedPeople >= 3 -> {
                if (pose.people >= 3 || pose.category == "group") {
                    score += 70f
                    reasons.add("Group of ${detectedPeople} detected")
                } else {
                    score -= 90f
                }
            }
        }

        // 2. Prop availability & matching
        when (pose.needsProp) {
            "seat" -> {
                if (scene.seatDetected) {
                    score += 45f
                    reasons.add("chair / seat detected")
                } else if (scene.currentStance == StanceType.SITTING) {
                    score += 25f
                } else {
                    score -= 40f
                }
            }
            "wall" -> {
                if (scene.wallDetected) {
                    score += 35f
                    reasons.add("wall available for leaning")
                } else {
                    score -= 15f
                }
            }
            "steps" -> {
                if (scene.stepsDetected) {
                    score += 40f
                    reasons.add("steps / ledge detected")
                } else {
                    score -= 20f
                }
            }
            else -> {
                if (!scene.seatDetected && !scene.wallDetected && !scene.stepsDetected) {
                    score += 10f
                }
            }
        }

        // 3. Stance compatibility
        when (scene.currentStance) {
            StanceType.SITTING -> {
                if (pose.stance == "sitting") {
                    score += 45f
                    reasons.add("subject is seated")
                } else if (pose.stance == "standing") {
                    score -= 30f
                }
            }
            StanceType.CROUCHING -> {
                if (pose.stance == "crouching") {
                    score += 55f
                    reasons.add("subject is crouching")
                } else {
                    score -= 25f
                }
            }
            StanceType.STANDING -> {
                if (pose.stance == "standing") {
                    score += 25f
                    reasons.add("subject standing")
                } else if (pose.stance == "sitting" && !scene.seatDetected) {
                    score -= 25f
                }
            }
            StanceType.UNKNOWN -> {}
        }

        // 4. Framing & Distance
        when (scene.framing) {
            FramingType.CLOSE_UP -> {
                if (pose.framing == "half_body" || pose.category == "portrait") {
                    score += 35f
                    reasons.add("close portrait framing")
                } else {
                    score -= 20f
                }
            }
            FramingType.HALF_BODY -> {
                if (pose.framing == "half_body") {
                    score += 25f
                    reasons.add("half-body frame")
                }
            }
            FramingType.FULL_BODY -> {
                if (pose.framing == "full_body") {
                    score += 30f
                    reasons.add("full-body in view")
                }
            }
            FramingType.UNKNOWN -> {}
        }

        // 5. Space Needed & Distance
        if (scene.distance == DistanceType.FAR && pose.spaceNeeded == "large") {
            score += 25f
            reasons.add("space for walking pose")
        } else if (scene.distance == DistanceType.NEAR && pose.spaceNeeded == "large") {
            score -= 30f
        }

        // 6. Orientation match
        if (pose.orientation.equals(scene.imageOrientation, ignoreCase = true) || pose.orientation == "any") {
            score += 15f
        } else {
            score -= 15f
        }

        // 7. Lighting / Backlit handling
        if (scene.backlit) {
            if (pose.id == "solo_stand_04" || pose.category == "portrait") {
                score += 30f
                reasons.add("backlit profile works best")
            }
        }

        // 8. Setting match (indoor vs outdoor)
        if (scene.isIndoor && pose.setting == "indoor") {
            score += 15f
        } else if (!scene.isIndoor && pose.setting == "outdoor") {
            score += 15f
            reasons.add("outdoor setting")
        }

        // 9. Variety / Recent use penalty
        if (recentlyUsedPoseIds.contains(pose.id)) {
            score -= 12f
        }

        // 10. Current pose continuity bonus
        if (pose.id == currentPoseId) {
            score += 6f
        }

        val primaryReason = when {
            reasons.isNotEmpty() -> reasons.joinToString(", ").replaceFirstChar { it.uppercase() }
            pose.people > 1 -> "${pose.people} people pose"
            else -> "Good composition match"
        }

        return Pair(score, primaryReason)
    }
}
