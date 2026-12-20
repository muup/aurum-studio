package com.aurum.poses

import android.app.Application
import com.aurum.poses.model.Pose
import com.aurum.poses.ui.screens.camera.CameraViewModel
import com.aurum.poses.ui.screens.detail.PoseDetailViewModel
import com.aurum.poses.ui.screens.home.HomeViewModel
import com.aurum.poses.ui.screens.review.ReviewViewModel
import kotlinx.serialization.json.Json
import org.junit.Assert.assertFalse
import org.junit.Assert.assertNotNull
import org.junit.Assert.assertTrue
import org.junit.Test
import java.io.File

class ViewModelInstantiationTest {

    @Test
    fun testCameraViewModelHasSingleArgApplicationConstructor() {
        var hasAppConstructor = false
        for (constructor in CameraViewModel::class.java.constructors) {
            val params = constructor.parameterTypes
            if (params.size == 1 && Application::class.java.isAssignableFrom(params[0])) {
                hasAppConstructor = true
                break
            }
        }
        assertTrue("CameraViewModel MUST have a 1-arg constructor (Application)", hasAppConstructor)
    }

    @Test
    fun testAllPosesJsonValid() {
        val posesFile = File("src/main/assets/poses.json")
        assertTrue("poses.json must exist in assets", posesFile.exists())
        val json = Json { ignoreUnknownKeys = true }
        val poses = json.decodeFromString<List<Pose>>(posesFile.readText())

        assertEquals(20, poses.size)
        for (pose in poses) {
            assertNotNull(pose.id)
            assertNotNull(pose.name)
            assertNotNull(pose.category)
            assertNotNull(pose.difficulty)
            assertNotNull(pose.camera.height)
            assertNotNull(pose.camera.lens)
            assertNotNull(pose.camera.orientation)
            assertFalse(pose.cues.isEmpty())
            assertFalse(pose.skeletons.isEmpty())
        }
    }

    private fun assertEquals(expected: Int, actual: Int) {
        org.junit.Assert.assertEquals(expected, actual)
    }
}
