package com.aurum.poses.ui.screens.camera

import android.Manifest
import android.content.Context
import android.content.Intent
import android.content.pm.PackageManager
import android.graphics.Bitmap
import android.graphics.Matrix
import android.net.Uri
import android.provider.Settings
import androidx.activity.compose.rememberLauncherForActivityResult
import androidx.activity.result.contract.ActivityResultContracts
import androidx.camera.core.CameraSelector
import androidx.camera.core.ImageAnalysis
import androidx.camera.core.ImageCapture
import androidx.camera.core.ImageCaptureException
import androidx.camera.core.ImageProxy
import androidx.camera.core.Preview
import androidx.camera.lifecycle.ProcessCameraProvider
import androidx.camera.view.PreviewView
import androidx.compose.animation.core.animateFloatAsState
import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.interaction.MutableInteractionSource
import androidx.compose.foundation.interaction.collectIsPressedAsState
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.filled.ArrowBack
import androidx.compose.material.icons.filled.AutoAwesome
import androidx.compose.material.icons.filled.Camera
import androidx.compose.material.icons.filled.CameraAlt
import androidx.compose.material.icons.filled.Cameraswitch
import androidx.compose.material.icons.filled.CheckCircle
import androidx.compose.material.icons.filled.Close
import androidx.compose.material.icons.filled.GridOn
import androidx.compose.material.icons.filled.Key
import androidx.compose.material.icons.filled.Lightbulb
import androidx.compose.material.icons.filled.Settings
import androidx.compose.material.icons.filled.Timer
import androidx.compose.material.icons.filled.Visibility
import androidx.compose.material.icons.filled.VisibilityOff
import androidx.compose.material.icons.filled.WbSunny
import androidx.compose.material3.AlertDialog
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.Card
import androidx.compose.material3.CardDefaults
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.Scaffold
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.runtime.Composable
import androidx.compose.runtime.DisposableEffect
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.draw.scale
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.compose.ui.viewinterop.AndroidView
import androidx.core.content.ContextCompat
import androidx.lifecycle.compose.LocalLifecycleOwner
import androidx.lifecycle.viewmodel.compose.viewModel
import com.aurum.poses.R
import com.aurum.poses.camera.MediaStoreHelper
import com.aurum.poses.coach.CloudCoachAdvice
import com.aurum.poses.ui.components.CompositionGridOverlay
import com.aurum.poses.ui.components.GridMode
import com.aurum.poses.ui.components.HorizonLevelIndicator
import com.aurum.poses.ui.components.PoseOverlay
import com.aurum.poses.ui.theme.TealAccent
import com.aurum.poses.ui.theme.TealPrimary
import java.io.ByteArrayOutputStream
import java.util.concurrent.Executors

@Composable
fun CameraScreen(
    poseId: String,
    onBackClick: () -> Unit,
    onPhotoCaptured: (String) -> Unit,
    viewModel: CameraViewModel = viewModel(),
    modifier: Modifier = Modifier
) {
    val context = LocalContext.current

    // Camera Permission State
    var hasCameraPermission by remember {
        mutableStateOf(
            ContextCompat.checkSelfPermission(context, Manifest.permission.CAMERA) ==
                PackageManager.PERMISSION_GRANTED
        )
    }
    var permissionDeniedPermanently by remember { mutableStateOf(false) }

    val permissionLauncher = rememberLauncherForActivityResult(
        contract = ActivityResultContracts.RequestPermission()
    ) { isGranted ->
        hasCameraPermission = isGranted
        if (!isGranted) {
            permissionDeniedPermanently = true
        }
    }

    LaunchedEffect(Unit) {
        if (!hasCameraPermission) {
            permissionLauncher.launch(Manifest.permission.CAMERA)
        }
    }

    LaunchedEffect(poseId) {
        viewModel.loadPose(poseId)
    }

    // 1. Camera Permission Denied Screen
    if (!hasCameraPermission) {
        CameraPermissionDeniedScreen(
            onGrantClick = { permissionLauncher.launch(Manifest.permission.CAMERA) },
            onSettingsClick = {
                val intent = Intent(Settings.ACTION_APPLICATION_DETAILS_SETTINGS).apply {
                    data = Uri.fromParts("package", context.packageName, null)
                }
                context.startActivity(intent)
            },
            onBackClick = onBackClick
        )
        return
    }

    // 2. Active Camera Viewfinder Screen
    val currentPose by viewModel.pose.collectAsState()
    val isOverlayVisible by viewModel.isOverlayVisible.collectAsState()
    val gridMode by viewModel.gridMode.collectAsState()
    val rollAngle by viewModel.rollAngle.collectAsState()
    val isLevel by viewModel.isLevel.collectAsState()
    val timerSeconds by viewModel.timerSeconds.collectAsState()
    val countdownRemaining by viewModel.countdownRemaining.collectAsState()
    val lensFacing by viewModel.lensFacing.collectAsState()

    // Coaching State
    val retargetedSkeletons by viewModel.retargetedSkeletons.collectAsState()
    val isMatched by viewModel.isMatched.collectAsState()
    val liveHints by viewModel.liveHints.collectAsState()
    val cloudCoachState by viewModel.cloudCoachState.collectAsState()

    // Scene Analysis & Pose Recommendations
    val recommendations by viewModel.recommendations.collectAsState()
    val isAutoMode by viewModel.isAutoMode.collectAsState()
    val showNoPersonHint by viewModel.showNoPersonHint.collectAsState()

    var imageCapture: ImageCapture? by remember { mutableStateOf(null) }
    val lifecycleOwner = LocalLifecycleOwner.current

    DisposableEffect(lifecycleOwner) {
        val observer = androidx.lifecycle.LifecycleEventObserver { _, event ->
            if (event == androidx.lifecycle.Lifecycle.Event.ON_PAUSE) {
                viewModel.pauseAnalysis()
            } else if (event == androidx.lifecycle.Lifecycle.Event.ON_RESUME) {
                viewModel.resumeAnalysis()
            }
        }
        lifecycleOwner.lifecycle.addObserver(observer)
        onDispose {
            lifecycleOwner.lifecycle.removeObserver(observer)
        }
    }

    val previewView = remember {
        PreviewView(context).apply {
            scaleType = PreviewView.ScaleType.FILL_CENTER
            implementationMode = PreviewView.ImplementationMode.COMPATIBLE
        }
    }

    val analysisExecutor = remember { Executors.newSingleThreadExecutor() }
    DisposableEffect(Unit) {
        onDispose {
            analysisExecutor.shutdown()
        }
    }

    LaunchedEffect(lensFacing, lifecycleOwner) {
        val cameraProviderFuture = ProcessCameraProvider.getInstance(context)
        cameraProviderFuture.addListener({
            val cameraProvider = cameraProviderFuture.get()

            val preview = Preview.Builder().build().also {
                it.surfaceProvider = previewView.surfaceProvider
            }

            val capture = ImageCapture.Builder()
                .setCaptureMode(ImageCapture.CAPTURE_MODE_MINIMIZE_LATENCY)
                .build()
            imageCapture = capture

            // On-device ML Kit image analysis
            val imageAnalysis = ImageAnalysis.Builder()
                .setBackpressureStrategy(ImageAnalysis.STRATEGY_KEEP_ONLY_LATEST)
                .setOutputImageFormat(ImageAnalysis.OUTPUT_IMAGE_FORMAT_YUV_420_888)
                .build()

            imageAnalysis.setAnalyzer(analysisExecutor) { imageProxy ->
                viewModel.analyzeLiveFrame(imageProxy)
            }

            val cameraSelector = CameraSelector.Builder()
                .requireLensFacing(lensFacing)
                .build()

            try {
                cameraProvider.unbindAll()
                cameraProvider.bindToLifecycle(
                    lifecycleOwner,
                    cameraSelector,
                    preview,
                    capture,
                    imageAnalysis
                )
            } catch (e: Exception) {
                e.printStackTrace()
            }
        }, ContextCompat.getMainExecutor(context))
    }

    // Listen for Cloud Coach frame capture trigger
    LaunchedEffect(cloudCoachState) {
        if (cloudCoachState is CloudCoachUiState.CapturingFrame) {
            val capture = imageCapture
            if (capture != null) {
                capture.takePicture(
                    ContextCompat.getMainExecutor(context),
                    object : ImageCapture.OnImageCapturedCallback() {
                        override fun onCaptureSuccess(imageProxy: ImageProxy) {
                            val rotation = imageProxy.imageInfo.rotationDegrees
                            val bitmap = imageProxy.toBitmap()
                            imageProxy.close()
                            val downscaled = downscaleAndRotateToJpeg(bitmap, rotation, 1024)
                            viewModel.sendFrameToCloudCoach(downscaled)
                        }

                        override fun onError(exception: ImageCaptureException) {
                            viewModel.onFrameCaptureForCoachFailed(exception.message ?: "Capture failed")
                        }
                    }
                )
            } else {
                viewModel.onFrameCaptureForCoachFailed("Camera capture is initializing")
            }
        }
    }

    Box(
        modifier = modifier.fillMaxSize()
    ) {
        // CameraX Live Preview View
        AndroidView(
            factory = { previewView },
            modifier = Modifier.fillMaxSize()
        )

        // Pose Silhouette Overlay: Retargeted joint angles on subject's bone lengths
        // Green when matched (< threshold), Amber otherwise
        currentPose?.let { pose ->
            val overlayColor = if (isMatched) Color(0xFF00E676) else Color(0xFFFFB300)
            val skeletonsToDraw = if (retargetedSkeletons.isNotEmpty()) retargetedSkeletons else pose.skeletons

            PoseOverlay(
                skeletons = skeletonsToDraw,
                props = pose.props,
                isVisible = isOverlayVisible,
                color = overlayColor,
                alpha = 0.40f,
                onTransformStateChange = { isInteracting ->
                    viewModel.setOverlayInteracting(isInteracting)
                },
                modifier = Modifier.fillMaxSize()
            )
        }

        // Composition Grid (Rule of Thirds / Centered / Off)
        CompositionGridOverlay(
            gridMode = gridMode,
            modifier = Modifier.fillMaxSize()
        )

        // Gyroscopic Accelerometer Horizon Level Indicator
        Box(
            modifier = Modifier
                .fillMaxSize()
                .padding(bottom = 60.dp),
            contentAlignment = Alignment.Center
        ) {
            HorizonLevelIndicator(
                rollAngle = rollAngle,
                isLevel = isLevel
            )
        }

        // Visible Timer Countdown Overlay
        countdownRemaining?.let { count ->
            Box(
                modifier = Modifier
                    .fillMaxSize()
                    .background(Color.Black.copy(alpha = 0.4f)),
                contentAlignment = Alignment.Center
            ) {
                Text(
                    text = "$count",
                    fontSize = 96.sp,
                    fontWeight = FontWeight.ExtraBold,
                    color = TealAccent
                )
            }
        }

        // "Point the camera at the person" hint if nothing detected
        if (showNoPersonHint) {
            Box(
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(top = 112.dp),
                contentAlignment = Alignment.Center
            ) {
                Row(
                    modifier = Modifier
                        .background(Color(0xFF212121).copy(alpha = 0.88f), RoundedCornerShape(20.dp))
                        .border(1.dp, TealAccent.copy(alpha = 0.8f), RoundedCornerShape(20.dp))
                        .padding(horizontal = 16.dp, vertical = 8.dp),
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Icon(
                        imageVector = Icons.Filled.CameraAlt,
                        contentDescription = null,
                        tint = TealAccent,
                        modifier = Modifier.size(16.dp)
                    )
                    Spacer(modifier = Modifier.width(8.dp))
                    Text(
                        text = "Point the camera at the person",
                        color = Color.White,
                        fontSize = 12.sp,
                        fontWeight = FontWeight.Medium
                    )
                }
            }
        }

        // Live Hints Banner (Anti-flickered, max 2 short text hints, min 1.5s display duration)
        val hintsToShow = if (liveHints.isNotEmpty()) liveHints.take(2) else (currentPose?.cues?.take(2) ?: emptyList())
        if (hintsToShow.isNotEmpty() && !showNoPersonHint) {
            Column(
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(top = 64.dp, start = 16.dp, end = 16.dp),
                horizontalAlignment = Alignment.CenterHorizontally
            ) {
                Row(
                    modifier = Modifier
                        .background(Color.Black.copy(alpha = 0.75f), RoundedCornerShape(20.dp))
                        .border(
                            1.dp,
                            if (isMatched) Color(0xFF00E676).copy(alpha = 0.6f) else TealPrimary.copy(alpha = 0.5f),
                            RoundedCornerShape(20.dp)
                        )
                        .padding(horizontal = 14.dp, vertical = 7.dp),
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Icon(
                        imageVector = if (isMatched) Icons.Filled.CheckCircle else Icons.Filled.Lightbulb,
                        contentDescription = null,
                        tint = if (isMatched) Color(0xFF00E676) else TealAccent,
                        modifier = Modifier.size(16.dp)
                    )
                    Spacer(modifier = Modifier.width(7.dp))
                    Text(
                        text = hintsToShow.joinToString(" • "),
                        color = Color.White,
                        fontSize = 12.sp,
                        fontWeight = FontWeight.SemiBold,
                        maxLines = 1
                    )
                }
            }
        }

        // Top Control Bar
        Row(
            modifier = Modifier
                .fillMaxWidth()
                .padding(top = 16.dp, start = 12.dp, end = 12.dp),
            horizontalArrangement = Arrangement.SpaceBetween,
            verticalAlignment = Alignment.CenterVertically
        ) {
            // Back Button
            IconButton(
                onClick = onBackClick,
                modifier = Modifier
                    .size(42.dp)
                    .background(Color.Black.copy(alpha = 0.5f), CircleShape)
            ) {
                Icon(
                    Icons.AutoMirrored.Filled.ArrowBack,
                    contentDescription = stringResource(R.string.back),
                    tint = Color.White
                )
            }

            // Quick Tool Controls: Grid, Overlay, Timer
            Row(
                horizontalArrangement = Arrangement.spacedBy(8.dp),
                verticalAlignment = Alignment.CenterVertically
            ) {
                // Toggle Grid Button
                IconButton(
                    onClick = { viewModel.cycleGridMode() },
                    modifier = Modifier
                        .size(42.dp)
                        .background(
                            if (gridMode != GridMode.OFF) TealPrimary.copy(alpha = 0.35f) else Color.Black.copy(alpha = 0.5f),
                            CircleShape
                        )
                ) {
                    Icon(
                        Icons.Filled.GridOn,
                        contentDescription = stringResource(R.string.toggle_grid),
                        tint = if (gridMode != GridMode.OFF) TealAccent else Color.White
                    )
                }

                // Toggle Silhouette Overlay Button
                IconButton(
                    onClick = { viewModel.toggleOverlayVisibility() },
                    modifier = Modifier
                        .size(42.dp)
                        .background(
                            if (isOverlayVisible) TealPrimary.copy(alpha = 0.35f) else Color.Black.copy(alpha = 0.5f),
                            CircleShape
                        )
                ) {
                    Icon(
                        imageVector = if (isOverlayVisible) Icons.Filled.Visibility else Icons.Filled.VisibilityOff,
                        contentDescription = stringResource(R.string.toggle_silhouette),
                        tint = if (isOverlayVisible) TealAccent else Color.White
                    )
                }

                // Timer Button (Off, 3s, 5s, 10s)
                IconButton(
                    onClick = { viewModel.cycleTimer() },
                    modifier = Modifier
                        .size(42.dp)
                        .background(
                            if (timerSeconds > 0) TealPrimary.copy(alpha = 0.35f) else Color.Black.copy(alpha = 0.5f),
                            CircleShape
                        )
                ) {
                    if (timerSeconds > 0) {
                        Text(
                            text = "${timerSeconds}s",
                            color = TealAccent,
                            fontSize = 12.sp,
                            fontWeight = FontWeight.Bold
                        )
                    } else {
                        Icon(
                            Icons.Filled.Timer,
                            contentDescription = stringResource(R.string.toggle_timer),
                            tint = Color.White
                        )
                    }
                }
            }
        }

        // Bottom Area: Suggestions + Shutter Bar
        Column(
            modifier = Modifier
                .align(Alignment.BottomCenter)
                .fillMaxWidth()
        ) {
            // Suggestion Chips & Mode Row (above the shutter)
            Row(
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(horizontal = 14.dp, vertical = 6.dp),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically
            ) {
                // Auto / Manual Toggle Pill
                Row(
                    modifier = Modifier
                        .background(
                            if (isAutoMode) TealPrimary.copy(alpha = 0.40f) else Color.Black.copy(alpha = 0.65f),
                            RoundedCornerShape(16.dp)
                        )
                        .border(
                            1.dp,
                            if (isAutoMode) TealAccent else Color.White.copy(alpha = 0.35f),
                            RoundedCornerShape(16.dp)
                        )
                        .clickable { viewModel.toggleAutoMode() }
                        .padding(horizontal = 10.dp, vertical = 6.dp),
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Text(
                        text = if (isAutoMode) "AUTO" else "MANUAL",
                        color = if (isAutoMode) TealAccent else Color.White,
                        fontSize = 11.sp,
                        fontWeight = FontWeight.Bold
                    )
                }

                Spacer(modifier = Modifier.width(6.dp))

                // Row of 3 Suggestion Chips
                Row(
                    modifier = Modifier.weight(1f),
                    horizontalArrangement = Arrangement.spacedBy(6.dp, Alignment.End),
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    recommendations.take(3).forEachIndexed { index, rec ->
                        val isSelected = (currentPose?.id == rec.pose.id)
                        Column(
                            horizontalAlignment = Alignment.CenterHorizontally,
                            modifier = Modifier
                                .background(
                                    if (isSelected) TealPrimary.copy(alpha = 0.50f) else Color.Black.copy(alpha = 0.65f),
                                    RoundedCornerShape(12.dp)
                                )
                                .border(
                                    1.dp,
                                    if (isSelected) TealAccent else Color.White.copy(alpha = 0.25f),
                                    RoundedCornerShape(12.dp)
                                )
                                .clickable {
                                    viewModel.selectRecommendation(index)
                                }
                                .padding(horizontal = 8.dp, vertical = 5.dp)
                        ) {
                            Text(
                                text = rec.pose.name,
                                color = if (isSelected) TealAccent else Color.White,
                                fontSize = 11.sp,
                                fontWeight = if (isSelected) FontWeight.Bold else FontWeight.Medium,
                                maxLines = 1
                            )
                            if (rec.reason.isNotBlank()) {
                                Text(
                                    text = rec.reason,
                                    color = Color.White.copy(alpha = 0.7f),
                                    fontSize = 8.sp,
                                    maxLines = 1
                                )
                            }
                        }
                    }
                }
            }

            // Bottom Controls Bar (Ask Coach, Shutter, Camera Switch)
            Box(
                modifier = Modifier
                    .fillMaxWidth()
                    .background(Color.Black.copy(alpha = 0.65f))
                    .padding(vertical = 24.dp, horizontal = 28.dp)
            ) {
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.SpaceBetween,
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    // "Ask Coach" Button (On-demand cloud multimodal AI coach)
                    Column(
                        horizontalAlignment = Alignment.CenterHorizontally
                    ) {
                        IconButton(
                            onClick = { viewModel.onAskCoachClicked() },
                            modifier = Modifier
                                .size(52.dp)
                                .background(TealPrimary.copy(alpha = 0.35f), CircleShape)
                                .border(1.5.dp, TealAccent.copy(alpha = 0.7f), CircleShape)
                        ) {
                            Icon(
                                Icons.Filled.AutoAwesome,
                                contentDescription = stringResource(R.string.ask_coach_desc),
                                tint = TealAccent,
                                modifier = Modifier.size(24.dp)
                            )
                        }
                        Spacer(modifier = Modifier.height(4.dp))
                        Text(
                            text = stringResource(R.string.ask_coach),
                            color = Color.White.copy(alpha = 0.85f),
                            fontSize = 10.sp,
                            fontWeight = FontWeight.Medium
                        )
                    }

                    // Shutter Button with Tap Animation
                    val interactionSource = remember { MutableInteractionSource() }
                    val isPressed by interactionSource.collectIsPressedAsState()
                    val scale by animateFloatAsState(targetValue = if (isPressed) 0.88f else 1.0f, label = "shutterScale")

                    Box(
                        modifier = Modifier
                            .size(76.dp)
                            .scale(scale)
                            .clip(CircleShape)
                            .border(4.dp, Color.White, CircleShape)
                            .padding(6.dp)
                            .background(TealPrimary, CircleShape)
                            .clickable(interactionSource = interactionSource, indication = null) {
                                viewModel.startShutterAction {
                                    capturePhoto(context, imageCapture, onPhotoCaptured)
                                }
                            },
                        contentAlignment = Alignment.Center
                    ) {
                        Box(
                            modifier = Modifier
                                .size(52.dp)
                                .background(Color.White, CircleShape)
                        )
                    }

                    // Camera Switch (Front/Back)
                    Column(
                        horizontalAlignment = Alignment.CenterHorizontally
                    ) {
                        IconButton(
                            onClick = { viewModel.switchCamera() },
                            modifier = Modifier
                                .size(52.dp)
                                .background(Color.White.copy(alpha = 0.2f), CircleShape)
                        ) {
                            Icon(
                                Icons.Filled.Cameraswitch,
                                contentDescription = stringResource(R.string.switch_camera),
                                tint = Color.White
                            )
                        }
                        Spacer(modifier = Modifier.height(4.dp))
                        Text(
                            text = stringResource(R.string.switch_camera),
                            color = Color.White.copy(alpha = 0.85f),
                            fontSize = 10.sp,
                            fontWeight = FontWeight.Medium
                        )
                    }
                }
            }
        }

        // --- CLOUD COACH MODALS & DIALOGS ---

        // 1. Consent Dialog
        if (cloudCoachState is CloudCoachUiState.NeedsConsent) {
            AlertDialog(
                onDismissRequest = { viewModel.dismissCloudCoach() },
                icon = {
                    Icon(
                        Icons.Filled.AutoAwesome,
                        contentDescription = null,
                        tint = TealAccent,
                        modifier = Modifier.size(32.dp)
                    )
                },
                title = {
                    Text(
                        text = stringResource(R.string.coach_consent_title),
                        fontWeight = FontWeight.Bold
                    )
                },
                text = {
                    Text(
                        text = stringResource(R.string.coach_consent_message),
                        fontSize = 14.sp,
                        lineHeight = 20.sp
                    )
                },
                confirmButton = {
                    Button(
                        onClick = { viewModel.grantConsentAndProceed() },
                        colors = ButtonDefaults.buttonColors(containerColor = TealPrimary)
                    ) {
                        Text(stringResource(R.string.coach_consent_allow), color = Color.White)
                    }
                },
                dismissButton = {
                    TextButton(onClick = { viewModel.dismissCloudCoach() }) {
                        Text(stringResource(R.string.coach_consent_cancel))
                    }
                }
            )
        }

        // 2. API Key Prompt (if no build-time secret configured)
        if (cloudCoachState is CloudCoachUiState.NeedsApiKey) {
            var enteredKey by remember { mutableStateOf("") }
            AlertDialog(
                onDismissRequest = { viewModel.dismissCloudCoach() },
                icon = {
                    Icon(
                        Icons.Filled.Key,
                        contentDescription = null,
                        tint = TealAccent,
                        modifier = Modifier.size(32.dp)
                    )
                },
                title = {
                    Text(
                        text = stringResource(R.string.coach_api_key_title),
                        fontWeight = FontWeight.Bold
                    )
                },
                text = {
                    Column {
                        Text(
                            text = stringResource(R.string.coach_api_key_message),
                            fontSize = 13.sp,
                            color = MaterialTheme.colorScheme.onSurfaceVariant
                        )
                        Spacer(modifier = Modifier.height(14.dp))
                        OutlinedTextField(
                            value = enteredKey,
                            onValueChange = { enteredKey = it },
                            label = { Text("Gemini API Key") },
                            placeholder = { Text("AIzaSy...") },
                            singleLine = true,
                            modifier = Modifier.fillMaxWidth()
                        )
                    }
                },
                confirmButton = {
                    Button(
                        onClick = { viewModel.saveCustomApiKeyAndProceed(enteredKey) },
                        colors = ButtonDefaults.buttonColors(containerColor = TealPrimary),
                        enabled = enteredKey.isNotBlank()
                    ) {
                        Text(stringResource(R.string.coach_save_key), color = Color.White)
                    }
                },
                dismissButton = {
                    TextButton(onClick = { viewModel.dismissCloudCoach() }) {
                        Text(stringResource(R.string.coach_consent_cancel))
                    }
                }
            )
        }

        // 3. Loading / Consulting Modal
        if (cloudCoachState is CloudCoachUiState.Loading || cloudCoachState is CloudCoachUiState.CapturingFrame) {
            Box(
                modifier = Modifier
                    .fillMaxSize()
                    .background(Color.Black.copy(alpha = 0.55f)),
                contentAlignment = Alignment.Center
            ) {
                Card(
                    colors = CardDefaults.cardColors(containerColor = Color(0xFF1E293B)),
                    shape = RoundedCornerShape(16.dp),
                    border = BorderStroke(1.dp, TealPrimary.copy(alpha = 0.4f)),
                    modifier = Modifier.padding(32.dp)
                ) {
                    Row(
                        modifier = Modifier.padding(24.dp),
                        verticalAlignment = Alignment.CenterVertically,
                        horizontalArrangement = Arrangement.spacedBy(16.dp)
                    ) {
                        CircularProgressIndicator(
                            color = TealAccent,
                            modifier = Modifier.size(28.dp),
                            strokeWidth = 3.dp
                        )
                        Text(
                            text = stringResource(R.string.coach_loading),
                            color = Color.White,
                            fontWeight = FontWeight.Medium,
                            fontSize = 15.sp
                        )
                    }
                }
            }
        }

        // 4. Cloud Coach Advice Sheet / Card
        val adviceState = cloudCoachState as? CloudCoachUiState.Success
        if (adviceState != null) {
            CloudCoachAdviceModal(
                advice = adviceState.advice,
                currentPoseId = currentPose?.id,
                onApplyPose = { newPoseId -> viewModel.applyRecommendedPose(newPoseId) },
                onDismiss = { viewModel.dismissCloudCoach() }
            )
        }

        // 5. Offline State Dialog
        if (cloudCoachState is CloudCoachUiState.Offline) {
            AlertDialog(
                onDismissRequest = { viewModel.dismissCloudCoach() },
                title = { Text(stringResource(R.string.coach_offline_title), fontWeight = FontWeight.Bold) },
                text = { Text(stringResource(R.string.coach_offline_message)) },
                confirmButton = {
                    Button(
                        onClick = { viewModel.onAskCoachClicked() },
                        colors = ButtonDefaults.buttonColors(containerColor = TealPrimary)
                    ) {
                        Text("Retry", color = Color.White)
                    }
                },
                dismissButton = {
                    TextButton(onClick = { viewModel.dismissCloudCoach() }) {
                        Text(stringResource(R.string.close))
                    }
                }
            )
        }

        // 6. Timeout State Dialog
        if (cloudCoachState is CloudCoachUiState.Timeout) {
            AlertDialog(
                onDismissRequest = { viewModel.dismissCloudCoach() },
                title = { Text(stringResource(R.string.coach_timeout_title), fontWeight = FontWeight.Bold) },
                text = { Text(stringResource(R.string.coach_timeout_message)) },
                confirmButton = {
                    Button(
                        onClick = { viewModel.onAskCoachClicked() },
                        colors = ButtonDefaults.buttonColors(containerColor = TealPrimary)
                    ) {
                        Text("Retry", color = Color.White)
                    }
                },
                dismissButton = {
                    TextButton(onClick = { viewModel.dismissCloudCoach() }) {
                        Text(stringResource(R.string.close))
                    }
                }
            )
        }

        // 7. General Error State Dialog
        val errorState = cloudCoachState as? CloudCoachUiState.Error
        if (errorState != null) {
            AlertDialog(
                onDismissRequest = { viewModel.dismissCloudCoach() },
                title = { Text(stringResource(R.string.coach_error_title), fontWeight = FontWeight.Bold) },
                text = { Text(errorState.message) },
                confirmButton = {
                    Button(
                        onClick = { viewModel.dismissCloudCoach() },
                        colors = ButtonDefaults.buttonColors(containerColor = TealPrimary)
                    ) {
                        Text(stringResource(R.string.close), color = Color.White)
                    }
                }
            )
        }
    }
}

@Composable
private fun CloudCoachAdviceModal(
    advice: CloudCoachAdvice,
    currentPoseId: String?,
    onApplyPose: (String) -> Unit,
    onDismiss: () -> Unit
) {
    Box(
        modifier = Modifier
            .fillMaxSize()
            .background(Color.Black.copy(alpha = 0.65f))
            .clickable(onClick = onDismiss),
        contentAlignment = Alignment.BottomCenter
    ) {
        Card(
            modifier = Modifier
                .fillMaxWidth()
                .padding(16.dp)
                .clickable(enabled = false) {}, // Prevent dismiss when tapping card content
            shape = RoundedCornerShape(24.dp),
            colors = CardDefaults.cardColors(containerColor = Color(0xFF1E293B)),
            border = BorderStroke(1.dp, TealAccent.copy(alpha = 0.4f))
        ) {
            Column(
                modifier = Modifier.padding(20.dp)
            ) {
                // Header
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.SpaceBetween,
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Row(verticalAlignment = Alignment.CenterVertically) {
                        Icon(
                            Icons.Filled.AutoAwesome,
                            contentDescription = null,
                            tint = TealAccent,
                            modifier = Modifier.size(20.dp)
                        )
                        Spacer(modifier = Modifier.width(8.dp))
                        Text(
                            text = stringResource(R.string.coach_advice_title),
                            style = MaterialTheme.typography.titleMedium,
                            fontWeight = FontWeight.Bold,
                            color = Color.White
                        )
                    }
                    IconButton(onClick = onDismiss, modifier = Modifier.size(28.dp)) {
                        Icon(Icons.Filled.Close, contentDescription = stringResource(R.string.close), tint = Color.White.copy(alpha = 0.7f))
                    }
                }

                Spacer(modifier = Modifier.height(14.dp))

                // Recommended Pose Section
                Card(
                    modifier = Modifier.fillMaxWidth(),
                    shape = RoundedCornerShape(12.dp),
                    colors = CardDefaults.cardColors(containerColor = Color.White.copy(alpha = 0.07f))
                ) {
                    Row(
                        modifier = Modifier
                            .fillMaxWidth()
                            .padding(12.dp),
                        horizontalArrangement = Arrangement.SpaceBetween,
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        Column(modifier = Modifier.weight(1f)) {
                            Text(
                                text = stringResource(R.string.coach_recommended_pose),
                                fontSize = 11.sp,
                                color = TealAccent,
                                fontWeight = FontWeight.SemiBold
                            )
                            Spacer(modifier = Modifier.height(2.dp))
                            Text(
                                text = advice.recommendedPoseName ?: advice.recommendedPoseId,
                                fontSize = 15.sp,
                                fontWeight = FontWeight.Bold,
                                color = Color.White
                            )
                        }

                        if (advice.recommendedPoseId != currentPoseId) {
                            Button(
                                onClick = { onApplyPose(advice.recommendedPoseId) },
                                colors = ButtonDefaults.buttonColors(containerColor = TealPrimary),
                                shape = RoundedCornerShape(8.dp),
                                modifier = Modifier.height(36.dp)
                            ) {
                                Text(
                                    text = stringResource(R.string.coach_switch_pose),
                                    fontSize = 12.sp,
                                    fontWeight = FontWeight.Bold,
                                    color = Color.White
                                )
                            }
                        }
                    }
                }

                Spacer(modifier = Modifier.height(12.dp))

                // Angle & Distance Fix
                Row(
                    modifier = Modifier
                        .fillMaxWidth()
                        .background(Color.White.copy(alpha = 0.05f), RoundedCornerShape(10.dp))
                        .padding(12.dp),
                    verticalAlignment = Alignment.Top
                ) {
                    Icon(
                        Icons.Filled.Camera,
                        contentDescription = null,
                        tint = TealAccent,
                        modifier = Modifier.size(18.dp)
                    )
                    Spacer(modifier = Modifier.width(10.dp))
                    Column {
                        Text(
                            text = stringResource(R.string.coach_camera_fix),
                            fontSize = 11.sp,
                            fontWeight = FontWeight.Bold,
                            color = TealAccent
                        )
                        Spacer(modifier = Modifier.height(2.dp))
                        Text(
                            text = advice.angleOrDistanceFix,
                            fontSize = 13.sp,
                            color = Color.White.copy(alpha = 0.9f),
                            lineHeight = 18.sp
                        )
                    }
                }

                Spacer(modifier = Modifier.height(8.dp))

                // Lighting Fix
                Row(
                    modifier = Modifier
                        .fillMaxWidth()
                        .background(Color.White.copy(alpha = 0.05f), RoundedCornerShape(10.dp))
                        .padding(12.dp),
                    verticalAlignment = Alignment.Top
                ) {
                    Icon(
                        Icons.Filled.WbSunny,
                        contentDescription = null,
                        tint = TealAccent,
                        modifier = Modifier.size(18.dp)
                    )
                    Spacer(modifier = Modifier.width(10.dp))
                    Column {
                        Text(
                            text = stringResource(R.string.coach_lighting_fix),
                            fontSize = 11.sp,
                            fontWeight = FontWeight.Bold,
                            color = TealAccent
                        )
                        Spacer(modifier = Modifier.height(2.dp))
                        Text(
                            text = advice.lightingFix,
                            fontSize = 13.sp,
                            color = Color.White.copy(alpha = 0.9f),
                            lineHeight = 18.sp
                        )
                    }
                }

                Spacer(modifier = Modifier.height(10.dp))

                // Summary Tip
                Text(
                    text = "“${advice.summary}”",
                    style = MaterialTheme.typography.bodySmall,
                    color = Color.White.copy(alpha = 0.75f),
                    fontStyle = androidx.compose.ui.text.font.FontStyle.Italic,
                    modifier = Modifier.padding(horizontal = 4.dp)
                )

                Spacer(modifier = Modifier.height(16.dp))

                Button(
                    onClick = onDismiss,
                    modifier = Modifier
                        .fillMaxWidth()
                        .height(46.dp),
                    colors = ButtonDefaults.buttonColors(containerColor = TealPrimary),
                    shape = RoundedCornerShape(12.dp)
                ) {
                    Text(
                        text = stringResource(R.string.close),
                        fontWeight = FontWeight.Bold,
                        color = Color.White
                    )
                }
            }
        }
    }
}

/**
 * Downscale bitmap so max(width, height) <= maxDimension and compress to JPEG byte array.
 * Zero disk writes, strictly in-memory.
 */
private fun downscaleAndRotateToJpeg(
    bitmap: Bitmap,
    rotationDegrees: Int = 0,
    maxDimension: Int = 1024
): ByteArray {
    var source = bitmap
    if (rotationDegrees != 0) {
        val matrix = Matrix().apply { postRotate(rotationDegrees.toFloat()) }
        source = Bitmap.createBitmap(bitmap, 0, 0, bitmap.width, bitmap.height, matrix, true)
    }

    val width = source.width
    val height = source.height
    val maxSide = maxOf(width, height)
    val scaledBitmap = if (maxSide > maxDimension) {
        val factor = maxDimension.toFloat() / maxSide.toFloat()
        val targetW = (width * factor).toInt().coerceAtLeast(1)
        val targetH = (height * factor).toInt().coerceAtLeast(1)
        Bitmap.createScaledBitmap(source, targetW, targetH, true)
    } else {
        source
    }

    val stream = ByteArrayOutputStream()
    scaledBitmap.compress(Bitmap.CompressFormat.JPEG, 85, stream)

    if (scaledBitmap != bitmap && scaledBitmap != source) {
        scaledBitmap.recycle()
    }
    if (source != bitmap) {
        source.recycle()
    }

    return stream.toByteArray()
}

private fun capturePhoto(
    context: Context,
    imageCapture: ImageCapture?,
    onPhotoCaptured: (String) -> Unit
) {
    val capture = imageCapture ?: return
    val photoFile = MediaStoreHelper.createTempImageFile(context)

    val outputOptions = ImageCapture.OutputFileOptions.Builder(photoFile).build()

    capture.takePicture(
        outputOptions,
        ContextCompat.getMainExecutor(context),
        object : ImageCapture.OnImageSavedCallback {
            override fun onImageSaved(outputFileResults: ImageCapture.OutputFileResults) {
                onPhotoCaptured(photoFile.absolutePath)
            }

            override fun onError(exception: ImageCaptureException) {
                exception.printStackTrace()
            }
        }
    )
}

@Composable
private fun CameraPermissionDeniedScreen(
    onGrantClick: () -> Unit,
    onSettingsClick: () -> Unit,
    onBackClick: () -> Unit
) {
    Scaffold(
        topBar = {
            Row(modifier = Modifier.padding(16.dp)) {
                IconButton(onClick = onBackClick) {
                    Icon(
                        Icons.AutoMirrored.Filled.ArrowBack,
                        contentDescription = stringResource(R.string.back)
                    )
                }
            }
        }
    ) { padding ->
        Column(
            modifier = Modifier
                .fillMaxSize()
                .padding(padding)
                .padding(32.dp),
            horizontalAlignment = Alignment.CenterHorizontally,
            verticalArrangement = Arrangement.Center
        ) {
            Box(
                modifier = Modifier
                    .size(80.dp)
                    .background(TealPrimary.copy(alpha = 0.12f), CircleShape),
                contentAlignment = Alignment.Center
            ) {
                Icon(
                    imageVector = Icons.Filled.CameraAlt,
                    contentDescription = null,
                    tint = TealPrimary,
                    modifier = Modifier.size(40.dp)
                )
            }

            Spacer(modifier = Modifier.height(24.dp))

            Text(
                text = stringResource(R.string.camera_permission_title),
                style = MaterialTheme.typography.titleLarge,
                fontWeight = FontWeight.Bold,
                textAlign = TextAlign.Center
            )

            Spacer(modifier = Modifier.height(12.dp))

            Text(
                text = stringResource(R.string.camera_permission_desc),
                style = MaterialTheme.typography.bodyMedium,
                color = MaterialTheme.colorScheme.onSurface.copy(alpha = 0.7f),
                textAlign = TextAlign.Center
            )

            Spacer(modifier = Modifier.height(32.dp))

            Button(
                onClick = onGrantClick,
                modifier = Modifier
                    .fillMaxWidth()
                    .height(50.dp),
                colors = ButtonDefaults.buttonColors(containerColor = TealPrimary),
                shape = RoundedCornerShape(12.dp)
            ) {
                Text(
                    text = stringResource(R.string.grant_permission),
                    fontWeight = FontWeight.Bold
                )
            }

            Spacer(modifier = Modifier.height(12.dp))

            Button(
                onClick = onSettingsClick,
                modifier = Modifier
                    .fillMaxWidth()
                    .height(50.dp),
                colors = ButtonDefaults.outlinedButtonColors(),
                shape = RoundedCornerShape(12.dp)
            ) {
                Icon(Icons.Filled.Settings, contentDescription = null, modifier = Modifier.size(18.dp))
                Spacer(modifier = Modifier.width(8.dp))
                Text(
                    text = stringResource(R.string.open_settings),
                    fontWeight = FontWeight.Bold
                )
            }
        }
    }
}
