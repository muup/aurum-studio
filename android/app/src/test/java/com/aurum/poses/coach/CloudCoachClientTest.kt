package com.aurum.poses.coach

import com.aurum.poses.model.CameraTip
import com.aurum.poses.model.Pose
import kotlinx.coroutines.runBlocking
import org.json.JSONObject
import org.junit.Assert.assertEquals
import org.junit.Assert.assertTrue
import org.junit.Test

class CloudCoachClientTest {

    private val samplePoses = listOf(
        Pose(
            id = "solo_stand_01",
            name = "Weight shift",
            category = "solo_standing",
            difficulty = "easy",
            people = 1,
            silhouette = "solo_stand_01",
            cues = listOf("Shift weight", "Thumb in pocket", "Gaze 15 deg"),
            camera = CameraTip("chest", "2x", "portrait")
        ),
        Pose(
            id = "solo_stand_02",
            name = "Walk toward camera",
            category = "solo_standing",
            difficulty = "easy",
            people = 1,
            silhouette = "solo_stand_02",
            cues = listOf("Step smoothly", "Swing arms", "Chin down"),
            camera = CameraTip("waist", "2x", "portrait")
        )
    )

    @Test
    fun testCloudCoachAdviceDataStructure() {
        val advice = CloudCoachAdvice(
            recommendedPoseId = "solo_stand_01",
            recommendedPoseName = "Weight shift",
            angleOrDistanceFix = "Step 1 foot back and lower camera to chest height.",
            lightingFix = "Turn face 20 degrees towards the window.",
            summary = "Great natural posture! Lower camera slightly for balanced proportions."
        )

        assertEquals("solo_stand_01", advice.recommendedPoseId)
        assertEquals("Weight shift", advice.recommendedPoseName)
        assertTrue(advice.summary.split(" ").size < 60)
    }

    @Test
    fun testEmptyApiKeyReturnsNeedsApiKey() = runBlocking {
        val client = GeminiCloudCoachClient()
        val result = client.requestAdvice(
            jpegBytes = byteArrayOf(1, 2, 3),
            currentPose = samplePoses.first(),
            allPoses = samplePoses,
            apiKey = ""
        )

        assertEquals(CloudCoachResult.NeedsApiKey, result)
    }

    @Test
    fun testResponseJsonParsingContract() {
        val mockJsonResponse = """
            {
                "recommended_pose_id": "solo_stand_02",
                "angle_or_distance_fix": "Lower camera to waist level.",
                "lighting_fix": "Move subject out from direct overhead sun.",
                "summary": "Switch to walk pose for dynamic motion blur and flattering perspective."
            }
        """.trimIndent()

        val json = JSONObject(mockJsonResponse)
        val poseId = json.getString("recommended_pose_id")
        val angleFix = json.getString("angle_or_distance_fix")
        val lightingFix = json.getString("lighting_fix")
        val summary = json.getString("summary")

        assertEquals("solo_stand_02", poseId)
        assertEquals("Lower camera to waist level.", angleFix)
        assertEquals("Move subject out from direct overhead sun.", lightingFix)

        val wordCount = summary.split("\\s+".toRegex()).size
        assertTrue("Summary must be under 60 words (was $wordCount)", wordCount < 60)
    }
}
