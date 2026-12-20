package com.aurum.poses.data

import android.content.Context
import androidx.datastore.core.DataStore
import androidx.datastore.preferences.core.Preferences
import androidx.datastore.preferences.core.edit
import androidx.datastore.preferences.core.stringSetPreferencesKey
import androidx.datastore.preferences.preferencesDataStore
import kotlinx.coroutines.flow.Flow
import kotlinx.coroutines.flow.map

private val Context.dataStore: DataStore<Preferences> by preferencesDataStore(name = "aurum_pose_prefs")

class FavoritesDataStore(private val context: Context) {
    companion object {
        private val FAVORITE_POSES_KEY = stringSetPreferencesKey("favorite_pose_ids")
    }

    val favoritePoseIds: Flow<Set<String>> = context.dataStore.data.map { preferences ->
        preferences[FAVORITE_POSES_KEY] ?: emptySet()
    }

    suspend fun toggleFavorite(poseId: String) {
        context.dataStore.edit { preferences ->
            val current = preferences[FAVORITE_POSES_KEY]?.toMutableSet() ?: mutableSetOf()
            if (current.contains(poseId)) {
                current.remove(poseId)
            } else {
                current.add(poseId)
            }
            preferences[FAVORITE_POSES_KEY] = current
        }
    }

    suspend fun isFavorite(poseId: String): Boolean {
        var result = false
        context.dataStore.edit { preferences ->
            val current = preferences[FAVORITE_POSES_KEY] ?: emptySet()
            result = current.contains(poseId)
        }
        return result
    }
}
