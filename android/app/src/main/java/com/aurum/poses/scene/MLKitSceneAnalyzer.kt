package com.aurum.poses.scene

import android.graphics.RectF
import android.util.Log
import androidx.camera.core.ImageProxy
import com.google.mlkit.vision.common.InputImage
import com.google.mlkit.vision.face.FaceDetection
import com.google.mlkit.vision.face.FaceDetector
import com.google.mlkit.vision.face.FaceDetectorOptions
import com.google.mlkit.vision.label.ImageLabeler
import com.google.mlkit.vision.label.ImageLabeling
import com.google.mlkit.vision.label.defaults.ImageLabelerOptions
import com.google.mlkit.vision.pose.Pose
import com.google.mlkit.vision.pose.PoseDetection
import com.google.mlkit.vision.pose.PoseDetector
import com.google.mlkit.vision.pose.PoseLandmark
import com.google.mlkit.vision.pose.defaults.PoseDetectorOptions
import com.aurum.poses.coach.PoseLandmarkExtractor
import com.aurum.poses.coach.UserDetectedPose
import java.nio.ByteBuffer
import java.util.concurrent.atomic.AtomicBoolean
import kotlin.math.abs
import kotlin.math.atan2

/**
 * On-device Scene Analyzer powered by Google ML Kit Pose Detection, Face Detection,
 * and Image Labeling.
 *
 * Runs on CameraX ImageAnalysis stream (~5-10 fps), drops lagging frames, releases
 * ImageProxy immediately, and tracks frame latency metrics.
 */
class MLKitSceneAnalyzer(
    private val poseDetectorProvider: (() -> PoseDetector)? = null,
    private val faceDetectorProvider: (() -> FaceDetector)? = null,
    private val labelerProvider: (() -> ImageLabeler)? = null,
    private val throttleMs: Long = 120L // ~8 FPS
) : SceneAnalyzer {

    companion object {
        private const val TAG = "AurumSceneAnalyzer"
    }

    private val isProcessing = AtomicBoolean(false)
    private var lastAnalysisTimestamp = 0L

    // Latency tracking
    private var totalLatencyMs = 0L
    private var totalFramesProcessed = 0L

    // Lazy detector initialization for clean unit testing and JVM decoupling
    private var initializedPoseDetector: PoseDetector? = null
    private var initializedFaceDetector: FaceDetector? = null
    private var initializedLabeler: ImageLabeler? = null

    private fun getPoseDetector(): PoseDetector {
        return initializedPoseDetector ?: (poseDetectorProvider?.invoke() ?: PoseDetection.getClient(
            PoseDetectorOptions.Builder()
                .setDetectorMode(PoseDetectorOptions.STREAM_MODE)
                .build()
        )).also { initializedPoseDetector = it }
    }

    private fun getFaceDetector(): FaceDetector {
        return initializedFaceDetector ?: (faceDetectorProvider?.invoke() ?: FaceDetection.getClient(
            FaceDetectorOptions.Builder()
                .setPerformanceMode(FaceDetectorOptions.PERFORMANCE_MODE_FAST)
                .setContourMode(FaceDetectorOptions.CONTOUR_MODE_NONE)
                .setClassificationMode(FaceDetectorOptions.CLASSIFICATION_MODE_NONE)
                .build()
        )).also { initializedFaceDetector = it }
    }

    private fun getLabeler(): ImageLabeler {
        return initializedLabeler ?: (labelerProvider?.invoke() ?: ImageLabeling.getClient(
            ImageLabelerOptions.Builder()
                .setConfidenceThreshold(0.50f)
                .build()
        )).also { initializedLabeler = it }
    }

    @androidx.annotation.OptIn(androidx.camera.core.ExperimentalGetImage::class)
    override fun analyze(
        imageProxy: ImageProxy,
        horizonTilt: Float,
        onAnalyzed: (SceneState, UserDetectedPose?) -> Unit
    ) {
        val now = System.currentTimeMillis()

        // 1. Frame Throttle & Skip If Behind
        if (now - lastAnalysisTimestamp < throttleMs || isProcessing.get()) {
            imageProxy.close()
            return
        }

        val mediaImage = imageProxy.image
        if (mediaImage == null) {
            imageProxy.close()
            return
        }

        if (!isProcessing.compareAndSet(false, true)) {
            imageProxy.close()
            return
        }

        lastAnalysisTimestamp = now
        val startTime = System.currentTimeMillis()

        val rotationDegrees = imageProxy.imageInfo.rotationDegrees
        val inputImage = InputImage.fromMediaImage(mediaImage, rotationDegrees)

        val imageWidth = if (rotationDegrees == 90 || rotationDegrees == 270) imageProxy.height else imageProxy.width
        val imageHeight = if (rotationDegrees == 90 || rotationDegrees == 270) imageProxy.width else imageProxy.height

        val yPlane = imageProxy.planes[0]
        val yBuffer = yPlane.buffer
        val rowStride = yPlane.rowStride

        // Pipeline: Pose Detection -> Face Detection -> Image Labeling
        try {
            getPoseDetector().process(inputImage)
                .addOnSuccessListener { mlPose ->
                    val userPose = PoseLandmarkExtractor.extractUserPose(
                        mlPose = mlPose,
                        width = imageWidth.toFloat(),
                        height = imageHeight.toFloat()
                    )

                    getFaceDetector().process(inputImage)
                        .addOnSuccessListener { faces ->
                            getLabeler().process(inputImage)
                                .addOnSuccessListener { labels ->
                                    try {
                                        val sceneState = buildSceneState(
                                            mlPose = mlPose,
                                            faces = faces,
                                            labels = labels.map { it.text },
                                            yBuffer = yBuffer,
                                            rowStride = rowStride,
                                            imageWidth = imageWidth,
                                            imageHeight = imageHeight,
                                            rotationDegrees = rotationDegrees,
                                            horizonTilt = horizonTilt,
                                            durationMs = System.currentTimeMillis() - startTime
                                        )

                                        // Update latency tracking
                                        totalLatencyMs += sceneState.analysisLatencyMs
                                        totalFramesProcessed++
                                        val avgLatency = totalLatencyMs / totalFramesProcessed
                                        Log.d(
                                            TAG,
                                            "Frame analyzed in ${sceneState.analysisLatencyMs}ms (avg: ${avgLatency}ms) | people=${sceneState.peopleCount}, stance=${sceneState.currentStance}, framing=${sceneState.framing}, seat=${sceneState.seatDetected}"
                                        )

                                        onAnalyzed(sceneState, userPose)
                                    } finally {
                                        imageProxy.close()
                                        isProcessing.set(false)
                                    }
                                }
                                .addOnFailureListener {
                                    imageProxy.close()
                                    isProcessing.set(false)
                                }
                        }
                        .addOnFailureListener {
                            imageProxy.close()
                            isProcessing.set(false)
                        }
                }
                .addOnFailureListener {
                    imageProxy.close()
                    isProcessing.set(false)
                }
        } catch (e: Exception) {
            imageProxy.close()
            isProcessing.set(false)
        }
    }

    private fun buildSceneState(
        mlPose: Pose,
        faces: List<com.google.mlkit.vision.face.Face>,
        labels: List<String>,
        yBuffer: ByteBuffer,
        rowStride: Int,
        imageWidth: Int,
        imageHeight: Int,
        rotationDegrees: Int,
        horizonTilt: Float,
        durationMs: Long
    ): SceneState {
        val fw = imageWidth.toFloat().coerceAtLeast(1f)
        val fh = imageHeight.toFloat().coerceAtLeast(1f)

        // 1. People count & Subject bounds
        val boundingBoxes = mutableListOf<RectF>()
        for (face in faces) {
            val box = face.boundingBox
            boundingBoxes.add(
                RectF(
                    (box.left / fw).coerceIn(0f, 1f),
                    (box.top / fh).coerceIn(0f, 1f),
                    (box.right / fw).coerceIn(0f, 1f),
                    (box.bottom / fh).coerceIn(0f, 1f)
                )
            )
        }

        val nose = mlPose.getPoseLandmark(PoseLandmark.NOSE)
        val lShoulder = mlPose.getPoseLandmark(PoseLandmark.LEFT_SHOULDER)
        val rShoulder = mlPose.getPoseLandmark(PoseLandmark.RIGHT_SHOULDER)
        val lHip = mlPose.getPoseLandmark(PoseLandmark.LEFT_HIP)
        val rHip = mlPose.getPoseLandmark(PoseLandmark.RIGHT_HIP)
        val lKnee = mlPose.getPoseLandmark(PoseLandmark.LEFT_KNEE)
        val rKnee = mlPose.getPoseLandmark(PoseLandmark.RIGHT_KNEE)
        val lAnkle = mlPose.getPoseLandmark(PoseLandmark.LEFT_ANKLE)
        val rAnkle = mlPose.getPoseLandmark(PoseLandmark.RIGHT_ANKLE)

        val hasTorso = lShoulder != null && rShoulder != null && lHip != null && rHip != null &&
            (lShoulder.inFrameLikelihood > 0.4f || rShoulder.inFrameLikelihood > 0.4f)

        val peopleCount = when {
            faces.size > 1 -> faces.size
            hasTorso || faces.isNotEmpty() -> 1
            else -> 0
        }

        // 2. Framing & Distance determination
        var framing = FramingType.UNKNOWN
        var distance = DistanceType.UNKNOWN

        if (peopleCount > 0) {
            val hasAnkles = (lAnkle != null && lAnkle.inFrameLikelihood > 0.4f) ||
                (rAnkle != null && rAnkle.inFrameLikelihood > 0.4f)
            val hasKnees = (lKnee != null && lKnee.inFrameLikelihood > 0.4f) ||
                (rKnee != null && rKnee.inFrameLikelihood > 0.4f)

            val headY = nose?.position?.y?.div(fh) ?: (faces.firstOrNull()?.boundingBox?.top?.div(fh) ?: 0.2f)
            val bottomY = when {
                hasAnkles -> maxOf(lAnkle?.position?.y ?: 0f, rAnkle?.position?.y ?: 0f) / fh
                hasKnees -> maxOf(lKnee?.position?.y ?: 0f, rKnee?.position?.y ?: 0f) / fh
                hasTorso -> maxOf(lHip?.position?.y ?: 0f, rHip?.position?.y ?: 0f) / fh
                faces.isNotEmpty() -> faces.first().boundingBox.bottom / fh
                else -> 0.8f
            }
            val subjectHeightRatio = (bottomY - headY).coerceIn(0f, 1f)

            framing = when {
                hasAnkles && subjectHeightRatio > 0.55f -> FramingType.FULL_BODY
                hasKnees || hasTorso -> FramingType.HALF_BODY
                faces.isNotEmpty() && faces.first().boundingBox.height() / fh > 0.28f -> FramingType.CLOSE_UP
                else -> FramingType.HALF_BODY
            }

            distance = when {
                subjectHeightRatio > 0.70f || (faces.isNotEmpty() && faces.first().boundingBox.height() / fh > 0.32f) -> DistanceType.NEAR
                subjectHeightRatio > 0.35f -> DistanceType.MID
                else -> DistanceType.FAR
            }
        }

        // 3. Stance determination (standing / sitting / crouching)
        var stance = StanceType.UNKNOWN
        if (hasTorso && lKnee != null && rKnee != null && (lKnee.inFrameLikelihood > 0.35f || rKnee.inFrameLikelihood > 0.35f)) {
            val hipY = ((lHip?.position?.y ?: 0f) + (rHip?.position?.y ?: 0f)) / (2f * fh)
            val kneeY = ((lKnee.position.y) + (rKnee.position.y)) / (2f * fh)
            val ankleY = when {
                lAnkle != null && rAnkle != null -> (lAnkle.position.y + rAnkle.position.y) / (2f * fh)
                lAnkle != null -> lAnkle.position.y / fh
                rAnkle != null -> rAnkle.position.y / fh
                else -> kneeY + 0.22f
            }

            val thighVerticalDist = kneeY - hipY
            val shinVerticalDist = ankleY - kneeY

            val kneeAngle = computeKneeAngle(lHip, lKnee, lAnkle)

            stance = when {
                // Crouching: hips are low, close to knee level, sharp knee bend
                thighVerticalDist < 0.11f && kneeAngle < 105f -> StanceType.CROUCHING
                // Sitting: thighs roughly horizontal, torso upright, knee bend ~90-120
                (thighVerticalDist < 0.16f && shinVerticalDist > 0.14f) || (kneeAngle in 70f..128f) -> StanceType.SITTING
                // Standing: elongated vertical legs, knee nearly straight
                kneeAngle > 142f || thighVerticalDist > 0.20f -> StanceType.STANDING
                else -> StanceType.STANDING
            }
        } else if (hasTorso) {
            stance = StanceType.STANDING
        }

        // 4. Facing determination
        val firstFace = faces.firstOrNull()
        val facing = when {
            firstFace != null -> {
                val yaw = firstFace.headEulerAngleY
                if (abs(yaw) > 42f) FacingType.PROFILE else FacingType.FRONT
            }
            hasTorso && nose == null -> FacingType.BACK
            else -> FacingType.FRONT
        }

        // 5. Image orientation
        val imageOrientation = if (imageWidth >= imageHeight) "landscape" else "portrait"

        // 6. Luminance & Backlit check from Y Plane
        val faceBox = firstFace?.boundingBox
        val faceLuminance = computeAreaLuminance(faceBox, yBuffer, rowStride, imageWidth, imageHeight)
        val peripheralLuminance = computePeripheralLuminance(yBuffer, rowStride, imageWidth, imageHeight)
        val isBacklit = faceBox != null && (peripheralLuminance - faceLuminance) > 48f

        // 7. Labels extraction & scene inferences
        val seatDetected = labels.any {
            it.contains("Chair", true) || it.contains("Couch", true) ||
                it.contains("Bench", true) || it.contains("Seat", true) ||
                it.contains("Sofa", true) || it.contains("Stool", true)
        }
        val wallDetected = labels.any { it.contains("Wall", true) }
        val stepsDetected = labels.any { it.contains("Stairs", true) || it.contains("Step", true) }
        val isIndoor = labels.any {
            it.contains("Room", true) || it.contains("Interior", true) ||
                it.contains("Furniture", true) || it.contains("Ceiling", true) ||
                it.contains("Home", true) || it.contains("Door", true)
        } || seatDetected

        return SceneState(
            peopleCount = peopleCount,
            subjectBoundingBoxes = boundingBoxes,
            framing = framing,
            distance = distance,
            currentStance = stance,
            facing = facing,
            imageOrientation = imageOrientation,
            brightness = faceLuminance,
            backlit = isBacklit,
            horizonTilt = horizonTilt,
            topLabels = labels.take(8),
            isIndoor = isIndoor,
            seatDetected = seatDetected,
            wallDetected = wallDetected,
            stepsDetected = stepsDetected,
            analysisLatencyMs = durationMs
        )
    }

    private fun computeKneeAngle(hip: PoseLandmark?, knee: PoseLandmark?, ankle: PoseLandmark?): Float {
        if (hip == null || knee == null || ankle == null) return 180f
        val a1 = atan2(hip.position.y - knee.position.y, hip.position.x - knee.position.x)
        val a2 = atan2(ankle.position.y - knee.position.y, ankle.position.x - knee.position.x)
        var diff = Math.toDegrees(abs(a1 - a2).toDouble()).toFloat()
        if (diff > 180f) diff = 360f - diff
        return diff
    }

    private fun computeAreaLuminance(
        rect: android.graphics.Rect?,
        buffer: ByteBuffer,
        rowStride: Int,
        width: Int,
        height: Int
    ): Float {
        if (rect == null || width <= 0 || height <= 0) return 128f
        val left = rect.left.coerceIn(0, width - 1)
        val top = rect.top.coerceIn(0, height - 1)
        val right = rect.right.coerceIn(0, width - 1)
        val bottom = rect.bottom.coerceIn(0, height - 1)
        val w = right - left
        val h = bottom - top
        if (w <= 0 || h <= 0) return 128f

        val step = maxOf(1, w / 8)
        var sum = 0L
        var count = 0
        for (y in top until bottom step step) {
            for (x in left until right step step) {
                val idx = y * rowStride + x
                if (idx < buffer.capacity()) {
                    sum += buffer.get(idx).toInt() and 0xFF
                    count++
                }
            }
        }
        return if (count > 0) sum.toFloat() / count else 128f
    }

    private fun computePeripheralLuminance(
        buffer: ByteBuffer,
        rowStride: Int,
        width: Int,
        height: Int
    ): Float {
        if (width <= 0 || height <= 0) return 128f
        val step = maxOf(1, width / 16)
        var sum = 0L
        var count = 0

        // Sample top and bottom 15% edge bands
        val topBand = (height * 0.15f).toInt().coerceIn(1, height - 1)
        for (y in 0 until topBand step step) {
            for (x in 0 until width step step) {
                val idx = y * rowStride + x
                if (idx < buffer.capacity()) {
                    sum += buffer.get(idx).toInt() and 0xFF
                    count++
                }
            }
        }
        return if (count > 0) sum.toFloat() / count else 128f
    }

    override fun close() {
        initializedPoseDetector?.close()
        initializedFaceDetector?.close()
        initializedLabeler?.close()
    }
}
