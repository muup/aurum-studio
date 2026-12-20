package com.aurum.poses.scene

import com.aurum.poses.model.CameraTip
import com.aurum.poses.model.Pose
import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertTrue
import org.junit.Before
import org.junit.Test

class PoseRecommenderTest {

    private lateinit var recommender: RuleBasedPoseRecommender
    private lateinit var testPoses: List<Pose>

    @Before
    fun setUp() {
        recommender = RuleBasedPoseRecommender()

        testPoses = listOf(
            Pose(
                id = "solo_stand_01",
                name = "Weight shift",
                category = "solo_standing",
                difficulty = "easy",
                people = 1,
                silhouette = "solo_stand_01",
                cues = listOf("Shift weight"),
                camera = CameraTip("chest", "2x", "portrait"),
                stance = "standing",
                needsProp = "none",
                framing = "full_body",
                spaceNeeded = "small",
                setting = "any",
                orientation = "portrait"
            ),
            Pose(
                id = "solo_stand_02",
                name = "Walk toward camera",
                category = "solo_standing",
                difficulty = "easy",
                people = 1,
                silhouette = "solo_stand_02",
                cues = listOf("Walk forward"),
                camera = CameraTip("waist", "2x", "portrait"),
                stance = "standing",
                needsProp = "none",
                framing = "full_body",
                spaceNeeded = "large",
                setting = "outdoor",
                orientation = "portrait"
            ),
            Pose(
                id = "solo_stand_04",
                name = "Hair touch",
                category = "solo_standing",
                difficulty = "easy",
                people = 1,
                silhouette = "solo_stand_04",
                cues = listOf("Touch hair"),
                camera = CameraTip("chest", "2x", "portrait"),
                stance = "standing",
                needsProp = "none",
                framing = "half_body",
                spaceNeeded = "small",
                setting = "any",
                orientation = "portrait"
            ),
            Pose(
                id = "solo_sit_02",
                name = "Chair, relaxed",
                category = "solo_sitting",
                difficulty = "easy",
                people = 1,
                silhouette = "solo_sit_02",
                cues = listOf("Sit back"),
                camera = CameraTip("eye", "1x", "portrait"),
                stance = "sitting",
                needsProp = "seat",
                framing = "full_body",
                spaceNeeded = "medium",
                setting = "indoor",
                orientation = "portrait"
            ),
            Pose(
                id = "solo_sit_04",
                name = "Crouch",
                category = "solo_sitting",
                difficulty = "medium",
                people = 1,
                silhouette = "solo_sit_04",
                cues = listOf("Crouch down"),
                camera = CameraTip("low", "1x", "portrait"),
                stance = "crouching",
                needsProp = "none",
                framing = "full_body",
                spaceNeeded = "small",
                setting = "any",
                orientation = "portrait"
            ),
            Pose(
                id = "couples_01",
                name = "Walking together",
                category = "couples",
                difficulty = "medium",
                people = 2,
                silhouette = "couples_01",
                cues = listOf("Walk together"),
                camera = CameraTip("waist", "2x", "portrait"),
                stance = "standing",
                needsProp = "none",
                framing = "full_body",
                spaceNeeded = "large",
                setting = "outdoor",
                orientation = "portrait"
            ),
            Pose(
                id = "group_01",
                name = "Staggered line",
                category = "group",
                difficulty = "medium",
                people = 3,
                silhouette = "group_01",
                cues = listOf("Stand in line"),
                camera = CameraTip("chest", "1x", "landscape"),
                stance = "standing",
                needsProp = "none",
                framing = "full_body",
                spaceNeeded = "large",
                setting = "any",
                orientation = "landscape"
            )
        )
    }

    @Test
    fun testOnePersonStanding_recommendsSinglePersonStandingPose() {
        val state = SceneState(
            peopleCount = 1,
            framing = FramingType.FULL_BODY,
            distance = DistanceType.MID,
            currentStance = StanceType.STANDING,
            facing = FacingType.FRONT,
            imageOrientation = "portrait",
            seatDetected = false,
            isIndoor = false
        )

        val recommendations = recommender.recommend(state, testPoses)
        assertEquals(3, recommendations.size)

        val top = recommendations.first()
        assertEquals(1, top.pose.people)
        assertEquals("standing", top.pose.stance)
        assertTrue(top.reason.contains("standing", ignoreCase = true) || top.reason.contains("full-body", ignoreCase = true))
    }

    @Test
    fun testTwoPeopleDetected_recommendsCouplesPose() {
        val state = SceneState(
            peopleCount = 2,
            framing = FramingType.FULL_BODY,
            distance = DistanceType.MID,
            currentStance = StanceType.STANDING,
            facing = FacingType.FRONT,
            imageOrientation = "portrait"
        )

        val recommendations = recommender.recommend(state, testPoses)
        assertEquals(3, recommendations.size)

        val top = recommendations.first()
        assertEquals("couples_01", top.pose.id)
        assertEquals(2, top.pose.people)
        assertTrue(top.reason.contains("2 people detected", ignoreCase = true))
    }

    @Test
    fun testSittingWithChairDetected_recommendsSeatedPose() {
        val state = SceneState(
            peopleCount = 1,
            framing = FramingType.FULL_BODY,
            distance = DistanceType.MID,
            currentStance = StanceType.SITTING,
            seatDetected = true,
            isIndoor = true,
            imageOrientation = "portrait"
        )

        val recommendations = recommender.recommend(state, testPoses)
        val top = recommendations.first()

        assertEquals("solo_sit_02", top.pose.id)
        assertEquals("sitting", top.pose.stance)
        assertEquals("seat", top.pose.needsProp)
        assertTrue(top.reason.contains("chair / seat detected", ignoreCase = true) || top.reason.contains("seated", ignoreCase = true))
    }

    @Test
    fun testBacklitScene_prioritizesBacklitProfilePose() {
        val state = SceneState(
            peopleCount = 1,
            framing = FramingType.HALF_BODY,
            distance = DistanceType.NEAR,
            currentStance = StanceType.STANDING,
            backlit = true,
            imageOrientation = "portrait"
        )

        val recommendations = recommender.recommend(state, testPoses)
        val top = recommendations.first()

        assertEquals("solo_stand_04", top.pose.id)
        assertTrue(top.reason.contains("backlit", ignoreCase = true))
    }

    @Test
    fun testNoPersonDetected_fallsBackGracefully() {
        val state = SceneState(
            peopleCount = 0,
            framing = FramingType.UNKNOWN,
            distance = DistanceType.UNKNOWN,
            currentStance = StanceType.UNKNOWN
        )

        val recommendations = recommender.recommend(state, testPoses)
        assertEquals(3, recommendations.size)
        // Fallback should prioritize single-person default poses rather than groups or couples
        assertEquals(1, recommendations.first().pose.people)
    }

    @Test
    fun testStabilizer_requires1500MsBeforeTriggering() {
        val stabilizer = PoseRecommendationStabilizer(stabilityDurationMs = 1500L)
        val stateA = SceneState(peopleCount = 1, currentStance = StanceType.STANDING)
        val stateB = SceneState(peopleCount = 2, currentStance = StanceType.STANDING)

        val t0 = 10000L
        // First frame
        assertFalse(stabilizer.isStabilized(stateA, now = t0))

        // Same scene at 500ms
        assertFalse(stabilizer.isStabilized(stateA, now = t0 + 500L))

        // Same scene at 1400ms
        assertFalse(stabilizer.isStabilized(stateA, now = t0 + 1400L))

        // Same scene at 1500ms -> STABILIZED!
        assertTrue(stabilizer.isStabilized(stateA, now = t0 + 1500L))

        // Same scene at 1600ms -> already stabilized, should not re-trigger repeatedly
        assertFalse(stabilizer.isStabilized(stateA, now = t0 + 1600L))

        // New scene state resets stabilization timer
        assertFalse(stabilizer.isStabilized(stateB, now = t0 + 2000L))
        assertFalse(stabilizer.isStabilized(stateB, now = t0 + 3000L))
        assertTrue(stabilizer.isStabilized(stateB, now = t0 + 3500L))
    }
}
