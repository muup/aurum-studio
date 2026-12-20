package com.aurum.poses.data

import android.content.Context
import androidx.datastore.core.DataStore
import androidx.datastore.preferences.core.Preferences
import androidx.datastore.preferences.core.booleanPreferencesKey
import androidx.datastore.preferences.core.edit
import androidx.datastore.preferences.core.stringPreferencesKey
import androidx.datastore.preferences.preferencesDataStore
import kotlinx.coroutines.flow.Flow
import kotlinx.coroutines.flow.map

private val Context.coachDataStore: DataStore<Preferences> by preferencesDataStore(name = "aurum_coach_prefs")

class CoachPreferences(private val context: Context) {
    companion object {
        private val CLOUD_COACH_CONSENT = booleanPreferencesKey("cloud_coach_consent")
        private val CUSTOM_API_KEY = stringPreferencesKey("custom_gemini_api_key")
    }

    val hasConsentedToCloudCoach: Flow<Boolean> = context.coachDataStore.data.map { preferences ->
        preferences[CLOUD_COACH_CONSENT] ?: false
    }

    val customApiKey: Flow<String> = context.coachDataStore.data.map { preferences ->
        preferences[CUSTOM_API_KEY] ?: ""
    }

    suspend fun setConsent(consented: Boolean) {
        context.coachDataStore.edit { preferences ->
            preferences[CLOUD_COACH_CONSENT] = consented
        }
    }

    suspend fun setCustomApiKey(key: String) {
        context.coachDataStore.edit { preferences ->
            preferences[CUSTOM_API_KEY] = key.trim()
        }
    }
}
