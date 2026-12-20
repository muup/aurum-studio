package com.aurum.poses.data

import android.content.Context
import com.aurum.poses.model.Pose
import kotlinx.serialization.json.Json
import java.io.InputStreamReader

class PoseRepository(private val context: Context) {
    private val json = Json { ignoreUnknownKeys = true }
    private var cachedPoses: List<Pose>? = null

    fun getAllPoses(): List<Pose> {
        cachedPoses?.let { return it }

        return try {
            context.assets.open("poses.json").use { inputStream ->
                InputStreamReader(inputStream).use { reader ->
                    val content = reader.readText()
                    val list = json.decodeFromString<List<Pose>>(content)
                    cachedPoses = list
                    list
                }
            }
        } catch (e: Exception) {
            e.printStackTrace()
            emptyList()
        }
    }

    fun getPoseById(id: String): Pose? {
        return getAllPoses().find { it.id == id }
    }
}
