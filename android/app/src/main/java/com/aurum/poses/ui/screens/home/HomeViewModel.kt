package com.aurum.poses.ui.screens.home

import android.app.Application
import androidx.lifecycle.AndroidViewModel
import androidx.lifecycle.viewModelScope
import com.aurum.poses.data.FavoritesDataStore
import com.aurum.poses.data.PoseRepository
import com.aurum.poses.model.Pose
import com.aurum.poses.model.PoseCategory
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.SharingStarted
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.flow.combine
import kotlinx.coroutines.flow.stateIn
import kotlinx.coroutines.launch

class HomeViewModel(application: Application) : AndroidViewModel(application) {
    private val repository = PoseRepository(application)
    private val favoritesDataStore = FavoritesDataStore(application)

    private val _selectedCategory = MutableStateFlow(PoseCategory.ALL)
    val selectedCategory: StateFlow<PoseCategory> = _selectedCategory.asStateFlow()

    private val _showFavoritesOnly = MutableStateFlow(false)
    val showFavoritesOnly: StateFlow<Boolean> = _showFavoritesOnly.asStateFlow()

    val favoriteIds: StateFlow<Set<String>> = favoritesDataStore.favoritePoseIds
        .stateIn(viewModelScope, SharingStarted.WhileSubscribed(5000), emptySet())

    private val allPoses = MutableStateFlow(repository.getAllPoses())

    val filteredPoses: StateFlow<List<Pose>> = combine(
        allPoses,
        _selectedCategory,
        _showFavoritesOnly,
        favoriteIds
    ) { poses, category, onlyFavorites, favSet ->
        poses.filter { pose ->
            val matchCategory = category == PoseCategory.ALL ||
                pose.category.equals(category.key, ignoreCase = true)
            val matchFavorites = !onlyFavorites || favSet.contains(pose.id)
            matchCategory && matchFavorites
        }
    }.stateIn(viewModelScope, SharingStarted.WhileSubscribed(5000), emptyList())

    fun selectCategory(category: PoseCategory) {
        _selectedCategory.value = category
    }

    fun toggleFavoritesTab(showFavorites: Boolean) {
        _showFavoritesOnly.value = showFavorites
    }

    fun toggleFavorite(poseId: String) {
        viewModelScope.launch {
            favoritesDataStore.toggleFavorite(poseId)
        }
    }
}
