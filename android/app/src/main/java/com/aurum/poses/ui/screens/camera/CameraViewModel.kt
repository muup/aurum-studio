package com.aurum.poses.ui.screens.camera

import android.app.Application
import androidx.camera.core.CameraSelector
import androidx.camera.core.ImageProxy
import androidx.lifecycle.AndroidViewModel
import androidx.lifecycle.viewModelScope
import com.aurum.poses.BuildConfig
import com.aurum.poses.camera.HorizonSensor
import com.aurum.poses.coach.AntiFlickerHintScheduler
import com.aurum.poses.coach.CloudCoachAdvice
import com.aurum.poses.coach.CloudCoachClient
import com.aurum.poses.coach.CloudCoachResult
import com.aurum.poses.coach.CoachEngine
import com.aurum.poses.coach.FrameAnalysisResult
import com.aurum.poses.coach.GeminiCloudCoachClient
import com.aurum.poses.coach.MLKitCoachEngine
import com.aurum.poses.data.CoachPreferences
import com.aurum.poses.data.PoseRepository
import com.aurum.poses.model.Pose
import com.aurum.poses.model.SkeletonFigure
import com.aurum.poses.ui.components.GridMode
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.Job
import kotlinx.coroutines.delay
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.SharingStarted
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.flow.first
import kotlinx.coroutines.flow.stateIn
import kotlinx.coroutines.launch

import com.aurum.poses.scene.MLKitSceneAnalyzer
import com.aurum.poses.scene.PoseRecommendation
import com.aurum.poses.scene.PoseRecommendationStabilizer
import com.aurum.poses.scene.PoseRecommender
import com.aurum.poses.scene.RuleBasedPoseRecommender
import com.aurum.poses.scene.SceneAnalyzer
import com.aurum.poses.scene.SceneState

sealed interface CloudCoachUiState {
    object Idle : CloudCoachUiState
    object NeedsConsent : CloudCoachUiState
    object NeedsApiKey : CloudCoachUiState
    object CapturingFrame : CloudCoachUiState
    object Loading : CloudCoachUiState
    data class Success(val advice: CloudCoachAdvice) : CloudCoachUiState
    data class Error(val message: String) : CloudCoachUiState
    object Offline : CloudCoachUiState
    object Timeout : CloudCoachUiState
}

class CameraViewModel @JvmOverloads constructor(
    application: Application,
    private val coachEngine: CoachEngine = MLKitCoachEngine(),
    private val cloudCoachClient: CloudCoachClient = GeminiCloudCoachClient(),
    private val hintScheduler: AntiFlickerHintScheduler = AntiFlickerHintScheduler(),
    private val sceneAnalyzer: SceneAnalyzer = MLKitSceneAnalyzer(),
    private val poseRecommender: PoseRecommender = RuleBasedPoseRecommender(),
    private val stabilizer: PoseRecommendationStabilizer = PoseRecommendationStabilizer()
) : AndroidViewModel(application) {

    private val repository = PoseRepository(application)
    private val horizonSensor = HorizonSensor(application)
    private val coachPreferences = CoachPreferences(application)

    private val _pose = MutableStateFlow<Pose?>(null)
    val pose: StateFlow<Pose?> = _pose.asStateFlow()

    // Overlay visibility
    private val _isOverlayVisible = MutableStateFlow(true)
    val isOverlayVisible: StateFlow<Boolean> = _isOverlayVisible.asStateFlow()

    // Grid mode
    private val _gridMode = MutableStateFlow(GridMode.RULE_OF_THIRDS)
    val gridMode: StateFlow<GridMode> = _gridMode.asStateFlow()

    // Horizon Level
    val rollAngle: StateFlow<Float> = horizonSensor.rollAngle
    val isLevel: StateFlow<Boolean> = horizonSensor.isLevel

    // Timer Mode (0 = Off, 3s, 5s, 10s)
    private val _timerSeconds = MutableStateFlow(0)
    val timerSeconds: StateFlow<Int> = _timerSeconds.asStateFlow()

    private val _countdownRemaining = MutableStateFlow<Int?>(null)
    val countdownRemaining: StateFlow<Int?> = _countdownRemaining.asStateFlow()

    // Lens facing (Back default)
    private val _lensFacing = MutableStateFlow(CameraSelector.LENS_FACING_BACK)
    val lensFacing: StateFlow<Int> = _lensFacing.asStateFlow()

    // --- Scene Analysis & Pose Recommendation State ---
    private val _recommendations = MutableStateFlow<List<PoseRecommendation>>(emptyList())
    val recommendations: StateFlow<List<PoseRecommendation>> = _recommendations.asStateFlow()

    private val _isAutoMode = MutableStateFlow(true)
    val isAutoMode: StateFlow<Boolean> = _isAutoMode.asStateFlow()

    private val _isOverlayInteracting = MutableStateFlow(false)
    val isOverlayInteracting: StateFlow<Boolean> = _isOverlayInteracting.asStateFlow()

    private val _showNoPersonHint = MutableStateFlow(false)
    val showNoPersonHint: StateFlow<Boolean> = _showNoPersonHint.asStateFlow()

    private val _selectedRecommendationIndex = MutableStateFlow(0)
    val selectedRecommendationIndex: StateFlow<Int> = _selectedRecommendationIndex.asStateFlow()

    private val _sceneState = MutableStateFlow<SceneState?>(null)
    val sceneState: StateFlow<SceneState?> = _sceneState.asStateFlow()

    private var isAnalysisPaused = false
    private val recentPoseIds = mutableListOf<String>()

    // --- On-Device Live Coaching State ---
    private val _liveHints = MutableStateFlow<List<String>>(emptyList())
    val liveHints: StateFlow<List<String>> = _liveHints.asStateFlow()

    private val _retargetedSkeletons = MutableStateFlow<List<SkeletonFigure>>(emptyList())
    val retargetedSkeletons: StateFlow<List<SkeletonFigure>> = _retargetedSkeletons.asStateFlow()

    private val _isMatched = MutableStateFlow(false)
    val isMatched: StateFlow<Boolean> = _isMatched.asStateFlow()

    private val _frameAnalysisResult = MutableStateFlow<FrameAnalysisResult?>(null)
    val frameAnalysisResult: StateFlow<FrameAnalysisResult?> = _frameAnalysisResult.asStateFlow()

    // --- Cloud Coach State ---
    val hasConsentedToCloudCoach: StateFlow<Boolean> = coachPreferences.hasConsentedToCloudCoach
        .stateIn(viewModelScope, SharingStarted.Eagerly, false)

    private val _cloudCoachState = MutableStateFlow<CloudCoachUiState>(CloudCoachUiState.Idle)
    val cloudCoachState: StateFlow<CloudCoachUiState> = _cloudCoachState.asStateFlow()

    private var countdownJob: Job? = null

    init {
        horizonSensor.start()
    }

    override fun onCleared() {
        super.onCleared()
        horizonSensor.stop()
        sceneAnalyzer.close()
        coachEngine.close()
    }

    fun loadPose(poseId: String) {
        val loaded = repository.getPoseById(poseId)
        _pose.value = loaded
        _retargetedSkeletons.value = loaded?.skeletons ?: emptyList()
        _isMatched.value = false
        hintScheduler.clear()
        _liveHints.value = emptyList()
        if (loaded != null) {
            recordRecentPose(loaded.id)
        }
    }

    fun setOverlayInteracting(isInteracting: Boolean) {
        _isOverlayInteracting.value = isInteracting
    }

    fun toggleAutoMode() {
        _isAutoMode.value = !_isAutoMode.value
    }

    fun selectRecommendation(index: Int) {
        val recs = _recommendations.value
        if (index in recs.indices) {
            _selectedRecommendationIndex.value = index
            val selectedPose = recs[index].pose
            loadPose(selectedPose.id)
        }
    }

    fun pauseAnalysis() {
        isAnalysisPaused = true
    }

    fun resumeAnalysis() {
        isAnalysisPaused = false
    }

    private fun recordRecentPose(poseId: String) {
        recentPoseIds.remove(poseId)
        recentPoseIds.add(0, poseId)
        if (recentPoseIds.size > 6) {
            recentPoseIds.removeAt(recentPoseIds.lastIndex)
        }
    }

    fun toggleOverlayVisibility() {
        _isOverlayVisible.value = !_isOverlayVisible.value
    }

    fun cycleGridMode() {
        _gridMode.value = when (_gridMode.value) {
            GridMode.RULE_OF_THIRDS -> GridMode.CENTERED
            GridMode.CENTERED -> GridMode.OFF
            GridMode.OFF -> GridMode.RULE_OF_THIRDS
        }
    }

    fun cycleTimer() {
        _timerSeconds.value = when (_timerSeconds.value) {
            0 -> 3
            3 -> 5
            5 -> 10
            else -> 0
        }
    }

    fun switchCamera() {
        _lensFacing.value = if (_lensFacing.value == CameraSelector.LENS_FACING_BACK) {
            CameraSelector.LENS_FACING_FRONT
        } else {
            CameraSelector.LENS_FACING_BACK
        }
    }

    fun startShutterAction(onExecuteCapture: () -> Unit) {
        val timer = _timerSeconds.value
        if (timer <= 0) {
            onExecuteCapture()
            return
        }

        countdownJob?.cancel()
        countdownJob = viewModelScope.launch {
            for (i in timer downTo 1) {
                _countdownRemaining.value = i
                delay(1000)
            }
            _countdownRemaining.value = null
            onExecuteCapture()
        }
    }

    /**
     * Process CameraX ImageAnalysis stream frame on-device via unified SceneAnalyzer.
     */
    fun analyzeLiveFrame(imageProxy: ImageProxy) {
        if (isAnalysisPaused || _countdownRemaining.value != null) {
            imageProxy.close()
            return
        }

        val currentTargetPose = _pose.value
        sceneAnalyzer.analyze(imageProxy, rollAngle.value) { scene, userPose ->
            _sceneState.value = scene

            // 1. Check person presence
            val noPerson = (scene.peopleCount == 0 && userPose == null)
            _showNoPersonHint.value = noPerson

            // 2. Retarget active pose overlay & calculate match status
            val retargeted = if (currentTargetPose != null) {
                coachEngine.retargetPose(currentTargetPose, userPose)
            } else null

            if (retargeted != null) {
                _retargetedSkeletons.value = retargeted.retargetedSkeletons
                _isMatched.value = retargeted.isMatched
            } else {
                _retargetedSkeletons.value = currentTargetPose?.skeletons ?: emptyList()
                _isMatched.value = false
            }

            // 3. Update coaching cues & person hint
            if (noPerson) {
                _liveHints.value = listOf("Point the camera at the person")
            } else {
                val correctiveCues = retargeted?.correctiveCues ?: emptyList()
                _liveHints.value = hintScheduler.update(correctiveCues)
            }

            // 4. Update recommendations if in Auto mode and overlay is not being touched
            if (_isAutoMode.value && !_isOverlayInteracting.value) {
                if (stabilizer.isStabilized(scene)) {
                    val allPoses = repository.getAllPoses()
                    val recs = poseRecommender.recommend(
                        sceneState = scene,
                        allPoses = allPoses,
                        recentlyUsedPoseIds = recentPoseIds,
                        currentPoseId = _pose.value?.id
                    )
                    if (recs.isNotEmpty()) {
                        _recommendations.value = recs
                        val best = recs.first().pose
                        if (_pose.value?.id != best.id) {
                            _pose.value = best
                            _retargetedSkeletons.value = best.skeletons
                            _isMatched.value = false
                            recordRecentPose(best.id)
                        }
                        _selectedRecommendationIndex.value = 0
                    }
                }
            }
        }
    }

    /**
     * Triggered when the user taps "Ask Coach".
     */
    fun onAskCoachClicked() {
        viewModelScope.launch {
            val consented = coachPreferences.hasConsentedToCloudCoach.first()
            if (!consented) {
                _cloudCoachState.value = CloudCoachUiState.NeedsConsent
                return@launch
            }

            val effectiveKey = getEffectiveApiKey()
            if (effectiveKey.isBlank()) {
                _cloudCoachState.value = CloudCoachUiState.NeedsApiKey
                return@launch
            }

            // Ready to capture frame
            _cloudCoachState.value = CloudCoachUiState.CapturingFrame
        }
    }

    fun grantConsentAndProceed() {
        viewModelScope.launch {
            coachPreferences.setConsent(true)
            val effectiveKey = getEffectiveApiKey()
            if (effectiveKey.isBlank()) {
                _cloudCoachState.value = CloudCoachUiState.NeedsApiKey
            } else {
                _cloudCoachState.value = CloudCoachUiState.CapturingFrame
            }
        }
    }

    fun saveCustomApiKeyAndProceed(apiKey: String) {
        viewModelScope.launch {
            coachPreferences.setCustomApiKey(apiKey)
            if (apiKey.isNotBlank()) {
                _cloudCoachState.value = CloudCoachUiState.CapturingFrame
            } else {
                _cloudCoachState.value = CloudCoachUiState.Idle
            }
        }
    }

    fun dismissCloudCoach() {
        _cloudCoachState.value = CloudCoachUiState.Idle
    }

    fun onFrameCaptureForCoachFailed(error: String) {
        _cloudCoachState.value = CloudCoachUiState.Error("Failed to capture frame: $error")
    }

    /**
     * Send downscaled JPEG bytes to Cloud Coach.
     */
    fun sendFrameToCloudCoach(jpegBytes: ByteArray) {
        _cloudCoachState.value = CloudCoachUiState.Loading
        viewModelScope.launch(Dispatchers.IO) {
            val apiKey = getEffectiveApiKey()
            val allPoses = repository.getAllPoses()
            val result = cloudCoachClient.requestAdvice(
                jpegBytes = jpegBytes,
                currentPose = _pose.value,
                allPoses = allPoses,
                apiKey = apiKey
            )
            _cloudCoachState.value = when (result) {
                is CloudCoachResult.Success -> CloudCoachUiState.Success(result.advice)
                is CloudCoachResult.Error -> CloudCoachUiState.Error(result.message)
                is CloudCoachResult.Offline -> CloudCoachUiState.Offline
                is CloudCoachResult.Timeout -> CloudCoachUiState.Timeout
                is CloudCoachResult.NeedsApiKey -> CloudCoachUiState.NeedsApiKey
            }
        }
    }

    fun applyRecommendedPose(poseId: String) {
        loadPose(poseId)
        dismissCloudCoach()
    }

    private suspend fun getEffectiveApiKey(): String {
        val buildKey = BuildConfig.GEMINI_API_KEY.trim()
        if (buildKey.isNotBlank()) return buildKey
        return coachPreferences.customApiKey.first().trim()
    }
}
