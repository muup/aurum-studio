package com.aurum.poses.ui

import android.net.Uri
import androidx.compose.runtime.Composable
import androidx.compose.ui.Modifier
import androidx.navigation.NavHostController
import androidx.navigation.NavType
import androidx.navigation.compose.NavHost
import androidx.navigation.compose.composable
import androidx.navigation.compose.rememberNavController
import androidx.navigation.navArgument
import com.aurum.poses.ui.screens.camera.CameraScreen
import com.aurum.poses.ui.screens.detail.PoseDetailScreen
import com.aurum.poses.ui.screens.home.HomeScreen
import com.aurum.poses.ui.screens.review.ReviewScreen

sealed class Screen(val route: String) {
    data object Home : Screen("home")
    data object PoseDetail : Screen("pose_detail/{poseId}") {
        fun createRoute(poseId: String) = "pose_detail/$poseId"
    }
    data object Camera : Screen("camera/{poseId}") {
        fun createRoute(poseId: String) = "camera/$poseId"
    }
    data object Review : Screen("review?imagePath={imagePath}") {
        fun createRoute(imagePath: String) = "review?imagePath=${Uri.encode(imagePath)}"
    }
}

@Composable
fun PoseNavHost(
    modifier: Modifier = Modifier,
    navController: NavHostController = rememberNavController()
) {
    NavHost(
        navController = navController,
        startDestination = Screen.Home.route,
        modifier = modifier
    ) {
        // 1. Home Screen
        composable(Screen.Home.route) {
            HomeScreen(
                onPoseClick = { poseId ->
                    navController.navigate(Screen.PoseDetail.createRoute(poseId))
                }
            )
        }

        // 2. Pose Detail Screen
        composable(
            route = Screen.PoseDetail.route,
            arguments = listOf(navArgument("poseId") { type = NavType.StringType })
        ) { backStackEntry ->
            val poseId = backStackEntry.arguments?.getString("poseId") ?: "solo_stand_01"
            PoseDetailScreen(
                poseId = poseId,
                onBackClick = { navController.popBackStack() },
                onUsePoseClick = { id ->
                    navController.navigate(Screen.Camera.createRoute(id))
                }
            )
        }

        // 3. Camera Screen
        composable(
            route = Screen.Camera.route,
            arguments = listOf(navArgument("poseId") { type = NavType.StringType })
        ) { backStackEntry ->
            val poseId = backStackEntry.arguments?.getString("poseId") ?: "solo_stand_01"
            CameraScreen(
                poseId = poseId,
                onBackClick = { navController.popBackStack() },
                onPhotoCaptured = { imagePath ->
                    navController.navigate(Screen.Review.createRoute(imagePath))
                }
            )
        }

        // 4. Review Screen
        composable(
            route = Screen.Review.route,
            arguments = listOf(navArgument("imagePath") { type = NavType.StringType })
        ) { backStackEntry ->
            val imagePath = backStackEntry.arguments?.getString("imagePath") ?: ""
            ReviewScreen(
                imagePath = imagePath,
                onRetakeClick = { navController.popBackStack() }
            )
        }
    }
}
