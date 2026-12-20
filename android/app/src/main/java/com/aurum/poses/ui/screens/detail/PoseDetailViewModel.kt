package com.aurum.poses.ui.screens.detail

import android.app.Application
import androidx.lifecycle.AndroidViewModel
import androidx.lifecycle.viewModelScope
import com.aurum.poses.data.FavoritesDataStore
import com.aurum.poses.data.PoseRepository
import com.aurum.poses.model.Pose
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.SharingStarted
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.flow.map
import kotlinx.coroutines.flow.stateIn
import kotlinx.coroutines.launch

class PoseDetailViewModel(application: Application) : AndroidViewModel(application) {
    private val repository = PoseRepository(application)
    private val favoritesDataStore = FavoritesDataStore(application)

    private val _pose = MutableStateFlow<Pose?>(null)
    val pose: StateFlow<Pose?> = _pose.asStateFlow()

    private val _isFavorite = MutableStateFlow(false)
    val isFavorite: StateFlow<Boolean> = _isFavorite.asStateFlow()

    fun loadPose(poseId: String) {
        val found = repository.getPoseById(poseId)
        _pose.value = found

        viewModelScope.launch {
            favoritesDataStore.favoritePoseIds.map { it.contains(poseId) }
                .collect { isFav ->
                    _isFavorite.value = isFav
                }
        }
    }

    fun toggleFavorite() {
        val p = _pose.value ?: return
        viewModelScope.launch {
            favoritesDataStore.toggleFavorite(p.id)
        }
    }
}
