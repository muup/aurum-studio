package com.aurum.poses.ui.screens.home

import androidx.compose.foundation.background
import androidx.compose.foundation.horizontalScroll
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.lazy.grid.GridCells
import androidx.compose.foundation.lazy.grid.LazyVerticalGrid
import androidx.compose.foundation.lazy.grid.items
import androidx.compose.foundation.rememberScrollState
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.Favorite
import androidx.compose.material.icons.outlined.GridView
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.FilterChip
import androidx.compose.material3.FilterChipDefaults
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Scaffold
import androidx.compose.material3.Tab
import androidx.compose.material3.TabRow
import androidx.compose.material3.Text
import androidx.compose.material3.TopAppBar
import androidx.compose.material3.TopAppBarDefaults
import androidx.compose.runtime.Composable
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.lifecycle.viewmodel.compose.viewModel
import com.aurum.poses.R
import com.aurum.poses.model.PoseCategory
import com.aurum.poses.ui.components.PoseCard
import com.aurum.poses.ui.theme.TealPrimary

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun HomeScreen(
    onPoseClick: (String) -> Unit,
    viewModel: HomeViewModel = viewModel(),
    modifier: Modifier = Modifier
) {
    val selectedCategory by viewModel.selectedCategory.collectAsState()
    val showFavoritesOnly by viewModel.showFavoritesOnly.collectAsState()
    val favoriteIds by viewModel.favoriteIds.collectAsState()
    val filteredPoses by viewModel.filteredPoses.collectAsState()

    Scaffold(
        topBar = {
            TopAppBar(
                title = {
                    Column {
                        Text(
                            text = stringResource(R.string.app_name),
                            style = MaterialTheme.typography.titleLarge,
                            fontWeight = FontWeight.Bold,
                            color = TealPrimary
                        )
                        Text(
                            text = stringResource(R.string.home_subtitle),
                            style = MaterialTheme.typography.bodySmall,
                            color = MaterialTheme.colorScheme.onSurface.copy(alpha = 0.6f)
                        )
                    }
                },
                colors = TopAppBarDefaults.topAppBarColors(
                    containerColor = MaterialTheme.colorScheme.surface
                )
            )
        },
        modifier = modifier
    ) { innerPadding ->
        Column(
            modifier = Modifier
                .fillMaxSize()
                .padding(innerPadding)
                .background(MaterialTheme.colorScheme.background)
        ) {
            // Poses vs Favorites Tab
            TabRow(
                selectedTabIndex = if (showFavoritesOnly) 1 else 0,
                containerColor = MaterialTheme.colorScheme.surface,
                contentColor = TealPrimary
            ) {
                Tab(
                    selected = !showFavoritesOnly,
                    onClick = { viewModel.toggleFavoritesTab(false) },
                    text = { Text(stringResource(R.string.poses_tab), fontWeight = FontWeight.Bold) },
                    icon = { Icon(Icons.Outlined.GridView, contentDescription = null) }
                )
                Tab(
                    selected = showFavoritesOnly,
                    onClick = { viewModel.toggleFavoritesTab(true) },
                    text = {
                        val count = favoriteIds.size
                        val label = if (count > 0) "${stringResource(R.string.favorites_tab)} ($count)" else stringResource(R.string.favorites_tab)
                        Text(label, fontWeight = FontWeight.Bold)
                    },
                    icon = { Icon(Icons.Filled.Favorite, contentDescription = null) }
                )
            }

            // Category Chips Row (Visible when not only showing favorites or for filtering favorites)
            Row(
                modifier = Modifier
                    .fillMaxWidth()
                    .horizontalScroll(rememberScrollState())
                    .padding(horizontal = 16.dp, vertical = 8.dp),
                horizontalArrangement = Arrangement.spacedBy(8.dp)
            ) {
                PoseCategory.entries.forEach { category ->
                    val isSelected = selectedCategory == category
                    val label = when (category) {
                        PoseCategory.ALL -> stringResource(R.string.category_all)
                        PoseCategory.SOLO_STANDING -> stringResource(R.string.category_solo_standing)
                        PoseCategory.SOLO_SITTING -> stringResource(R.string.category_solo_sitting)
                        PoseCategory.PORTRAIT -> stringResource(R.string.category_portrait)
                        PoseCategory.COUPLES -> stringResource(R.string.category_couples)
                        PoseCategory.GROUP -> stringResource(R.string.category_group)
                    }

                    FilterChip(
                        selected = isSelected,
                        onClick = { viewModel.selectCategory(category) },
                        label = { Text(label, fontSize = 12.sp, fontWeight = if (isSelected) FontWeight.Bold else FontWeight.Normal) },
                        colors = FilterChipDefaults.filterChipColors(
                            selectedContainerColor = TealPrimary.copy(alpha = 0.15f),
                            selectedLabelColor = TealPrimary
                        )
                    )
                }
            }

            // Grid of Pose Cards
            if (filteredPoses.isEmpty()) {
                Box(
                    modifier = Modifier
                        .fillMaxSize()
                        .padding(32.dp),
                    contentAlignment = Alignment.Center
                ) {
                    Column(horizontalAlignment = Alignment.CenterHorizontally) {
                        Text(
                            text = if (showFavoritesOnly) stringResource(R.string.no_favorites_title) else "No poses found",
                            style = MaterialTheme.typography.titleMedium,
                            fontWeight = FontWeight.Bold
                        )
                        Spacer(modifier = Modifier.height(8.dp))
                        Text(
                            text = if (showFavoritesOnly) stringResource(R.string.no_favorites_subtitle) else "Try selecting another category",
                            style = MaterialTheme.typography.bodySmall,
                            color = Color.Gray
                        )
                    }
                }
            } else {
                LazyVerticalGrid(
                    columns = GridCells.Fixed(2),
                    contentPadding = PaddingValues(16.dp),
                    horizontalArrangement = Arrangement.spacedBy(12.dp),
                    verticalArrangement = Arrangement.spacedBy(12.dp),
                    modifier = Modifier.fillMaxSize()
                ) {
                    items(filteredPoses, key = { it.id }) { pose ->
                        val isFav = favoriteIds.contains(pose.id)
                        PoseCard(
                            pose = pose,
                            isFavorite = isFav,
                            onPoseClick = { onPoseClick(pose.id) },
                            onFavoriteToggle = { viewModel.toggleFavorite(pose.id) }
                        )
                    }
                }
            }
        }
    }
}
