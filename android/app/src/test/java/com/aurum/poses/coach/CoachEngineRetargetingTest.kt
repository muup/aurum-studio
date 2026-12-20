package com.aurum.poses.coach

import com.aurum.poses.model.CameraTip
import com.aurum.poses.model.Pose
import com.aurum.poses.model.SkeletonFigure
import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertNotNull
import org.junit.Assert.assertTrue
import org.junit.Before
import org.junit.Test

class CoachEngineRetargetingTest {

    private lateinit var engine: MLKitCoachEngine

    private val samplePose = Pose(
        id = "test_pose_01",
        name = "Test Pose",
        category = "solo_standing",
        difficulty = "easy",
        people = 1,
        silhouette = "test_pose_01",
        cues = listOf("Stand tall", "Arms relaxed", "Gaze forward"),
        camera = CameraTip(height = "chest", lens = "1x", orientation = "portrait"),
        skeletons = listOf(
            SkeletonFigure(
                head = listOf(0.50f, 0.12f),
                nose = listOf(0.50f, 0.13f),
                neck = listOf(0.50f, 0.20f),
                left_shoulder = listOf(0.42f, 0.24f),
                right_shoulder = listOf(0.58f, 0.24f),
                left_elbow = listOf(0.38f, 0.38f),
                right_elbow = listOf(0.62f, 0.38f),
                left_wrist = listOf(0.40f, 0.52f),
                right_wrist = listOf(0.60f, 0.52f),
                left_hip = listOf(0.44f, 0.50f),
                right_hip = listOf(0.56f, 0.50f),
                left_knee = listOf(0.44f, 0.70f),
                right_knee = listOf(0.56f, 0.70f),
                left_ankle = listOf(0.44f, 0.90f),
                right_ankle = listOf(0.56f, 0.90f)
            )
        )
    )

    @Before
    fun setUp() {
        engine = MLKitCoachEngine()
    }

    @Test
    fun testFallbackToDefaultSkeletonWhenNoPersonDetected() {
        val result = engine.retargetPose(samplePose, userPose = null)

        assertNotNull(result)
        assertEquals("Should fallback to target pose skeletons", samplePose.skeletons, result.retargetedSkeletons)
        assertFalse("Without detected user, match should be false (amber)", result.isMatched)
        assertEquals(90f, result.averageAngleDifference, 0.01f)
    }

    @Test
    fun testRetargetingAnchoredAtUserHips() {
        // User detected shifted towards the left of frame with custom hip anchor
        val userHipX = 0.30f
        val userHipY = 0.55f
        val userPose = UserDetectedPose(
            head = NormalizedPoint(userHipX, 0.18f),
            neck = NormalizedPoint(userHipX, 0.26f),
            leftShoulder = NormalizedPoint(userHipX - 0.07f, 0.28f),
            rightShoulder = NormalizedPoint(userHipX + 0.07f, 0.28f),
            leftElbow = NormalizedPoint(userHipX - 0.10f, 0.40f),
            rightElbow = NormalizedPoint(userHipX + 0.10f, 0.40f),
            leftWrist = NormalizedPoint(userHipX - 0.08f, 0.52f),
            rightWrist = NormalizedPoint(userHipX + 0.08f, 0.52f),
            leftHip = NormalizedPoint(userHipX - 0.05f, userHipY),
            rightHip = NormalizedPoint(userHipX + 0.05f, userHipY),
            leftKnee = NormalizedPoint(userHipX - 0.05f, userHipY + 0.18f),
            rightKnee = NormalizedPoint(userHipX + 0.05f, userHipY + 0.18f),
            leftAnkle = NormalizedPoint(userHipX - 0.05f, userHipY + 0.36f),
            rightAnkle = NormalizedPoint(userHipX + 0.05f, userHipY + 0.36f),
            angles = PoseJointAngles(
                leftElbow = 145f,
                rightElbow = 145f,
                leftShoulder = 30f,
                rightShoulder = 30f,
                leftKnee = 175f,
                rightKnee = 175f,
                leftHip = 175f,
                rightHip = 175f
            ),
            boneLengths = SubjectBoneLengths(
                hipWidth = 0.10f,
                torsoHeight = 0.25f,
                shoulderWidth = 0.14f
            ),
            confidence = 0.95f
        )

        val result = engine.retargetPose(samplePose, userPose)
        val retargetedFig = result.retargetedSkeletons.first()

        // Hips anchor must center around user's hip position (0.30)
        val retargetedHipCenterX = (retargetedFig.left_hip[0] + retargetedFig.right_hip[0]) / 2f
        val retargetedHipCenterY = (retargetedFig.left_hip[1] + retargetedFig.right_hip[1]) / 2f

        assertEquals("Retargeted skeleton must anchor at user's hip X", userHipX, retargetedHipCenterX, 0.01f)
        assertEquals("Retargeted skeleton must anchor at user's hip Y", userHipY, retargetedHipCenterY, 0.01f)
    }

    @Test
    fun testCorrectiveHintsWhenAnglesDeviate() {
        // User detected with arms heavily bent while target pose has relaxed arms
        val userPose = UserDetectedPose(
            head = NormalizedPoint(0.50f, 0.15f),
            neck = NormalizedPoint(0.50f, 0.23f),
            leftShoulder = NormalizedPoint(0.43f, 0.25f),
            rightShoulder = NormalizedPoint(0.57f, 0.25f),
            leftElbow = NormalizedPoint(0.35f, 0.35f),
            rightElbow = NormalizedPoint(0.65f, 0.35f),
            leftWrist = NormalizedPoint(0.42f, 0.30f), // Bent upward
            rightWrist = NormalizedPoint(0.58f, 0.30f),
            leftHip = NormalizedPoint(0.45f, 0.50f),
            rightHip = NormalizedPoint(0.55f, 0.50f),
            leftKnee = NormalizedPoint(0.45f, 0.70f),
            rightKnee = NormalizedPoint(0.55f, 0.70f),
            leftAnkle = NormalizedPoint(0.45f, 0.90f),
            rightAnkle = NormalizedPoint(0.55f, 0.90f),
            angles = PoseJointAngles(
                leftElbow = 50f, // Large difference
                rightElbow = 50f,
                leftShoulder = 30f,
                rightShoulder = 30f,
                leftKnee = 175f,
                rightKnee = 175f,
                leftHip = 175f,
                rightHip = 175f
            ),
            boneLengths = SubjectBoneLengths(),
            confidence = 0.95f
        )

        val result = engine.retargetPose(samplePose, userPose)
        assertFalse("Pose should not match when arm angles deviate significantly", result.isMatched)
        assertTrue("Should offer corrective cue for misaligned arms", result.correctiveCues.isNotEmpty())
    }
}
