# Aurum Poses — Android Native Pose Coach

Aurum Poses is a modern, native Android application built with **Kotlin** and **Jetpack Compose** that helps photographers and subjects capture better photos with live camera pose guidance.

---

## Key Highlights & Requirements Fulfilled

1. **100% Offline & Private**:
   - Zero network requests, zero analytics, zero login, zero ads.
   - All 20 poses, cues, and photographer tips load instantly from `assets/poses.json`.
   - Favorites persist locally using AndroidX **DataStore Preferences**.

2. **Data-Driven Skeleton Engine & Visual Posing**:
   - Replaced hand-drawn vector silhouettes with normalized joint coordinates (`(x, y)` in `[0, 1]`).
   - Skeletons are rendered uniformly across all 20 poses using a single Compose `SkeletonRenderer`.
   - **Head Turn Direction**: Includes small nose / gaze direction ticks indicating head rotation angle.
   - **30°–45° Torso Rotation**: Rotated shoulders and hips with an anatomical spine line showing torso twist and perspective.
   - **Over-the-shoulder Pose**: Back turned away with head turned looking back over the shoulder.
   - **Props as Thin Lines**: Rendered for leaning poses (wall + floor for *Lean on wall*), seated steps (stairs for *Steps or ledge*), and chair outline (*Chair, relaxed*).
   - **Couples & Multi-Person Differentiation**: Second figure styled with distinct line weight and subtle secondary tint so figures in *Forehead touch* and *Back hug* remain separated and never tangle.
   - **Depth Staggering**: *Staggered line* groups vary figure scale and vertical baseline positions to produce realistic 3D depth.
   - **Clear Sitting Geometries**: Explicit leg, knee, and hip positioning for *Crouch*, *Ground legs crossed*, and *Chair relaxed*.

3. **Interactive Pose Overlay (`PoseOverlay.kt`)**:
   - Drag anywhere on the camera viewfinder to reposition the pose guide.
   - Pinch-to-zoom to resize the overlay to match subject distance.
   - Renders as a sleek 35% opacity outline (no heavy fill) to ensure maximum visibility of the live camera feed.
   - Renders props alongside the skeleton so subjects can align with physical walls, chairs, or steps.
   - Reset button to quickly restore default center alignment and scale.

4. **CameraX & Smart Composition Tools**:
   - Seamless CameraX `Preview` and `ImageCapture` integration with lifecycle management.
   - **Composition Grid**: Toggle between *Rule of Thirds*, *Centered*, and *Off*.
   - **Accelerometer Horizon Level Indicator**: Hardware sensor listener detecting device roll/tilt, turning accent teal (`#00897B`) when within ±1.0° of horizontal level.
   - Shutter timer options (Off, 3s, 10s) with countdown visual feedback and shutter flash animation.

5. **Camera Permission & Denied-State Screen**:
   - Clean, informative permission request screen.
   - Dedicated denied-state screen explaining why camera access is required with a direct link to App Settings.

6. **Photo Review & Secure Sharing (`FileProvider`)**:
   - Immediate review screen upon photo capture.
   - Saves high-resolution photos to the device gallery using Android **MediaStore API** with scoped storage compliance.
   - Declares `WRITE_EXTERNAL_STORAGE` with `android:maxSdkVersion="28"`.
   - Native Android Share Sheet powered by AndroidX `FileProvider` (`${applicationId}.fileprovider`).

7. **Phase 2: Live Coaching & Pose Retargeting**:
   - **On-Device ML Kit Loop (100% Offline, Always-On)**:
     - Leverages Google ML Kit Pose Detection (`STREAM_MODE`) and Fast Face Detection on CameraX `ImageAnalysis`, throttled to ~10 fps for thermal and battery efficiency.
     - Computes real-time composition metrics from landmarks: subject bounding box, headroom ratio, left/right margins, shoulder/body tilt, gyroscopic horizon tilt, facial luminance (directly from Y plane buffer), and cropped limbs.
     - **Anti-Flicker Hint Scheduler**: Enforces a maximum of 2 short textual cues simultaneously with a 1.5s minimum display duration to eliminate UI flickering.
   - **Anatomical Pose Retargeting**:
     - Poses are stored as normalized joint angle vectors. The overlay dynamically retargets by projecting target angles onto the detected user's actual measured bone lengths (torso height, shoulder width, upper/lower arm, upper/lower leg), anchored at their hips.
     - Seamless fallback to default target skeleton when no person is detected in frame.
     - Calculates an average joint-angle difference match score: the ghost overlay turns **Green** (`#00E676`) when within the match threshold, and **Amber** (`#FFA000`) otherwise.
   - **On-Demand "Ask Coach" (Multimodal Cloud AI)**:
     - "Ask Coach" button on the viewfinder captures a single downscaled snapshot (max 1024px) in memory (zero storage, zero tracking).
     - Sends frame to Google Gemini multimodal model requesting: recommended pose from the library by ID, one camera angle/distance fix, one lighting fix, in under 60 words (JSON output).
     - Secure API key management via build-time secret (`BuildConfig.GEMINI_API_KEY`) or in-app preference—never hardcoded.
     - First-time privacy consent dialog; graceful handling of offline, timeout, and network errors.
     - Decoupled `CoachEngine` and `CloudCoachClient` interfaces for isolated unit testing and mocking.

---

## Architecture & Project Structure

```
android/app/src/main/
├── assets/
│   └── poses.json                  # 20 curated poses with normalized skeleton joint coords
├── java/com/aurum/poses/
│   ├── MainActivity.kt             # Clean Compose entry point
│   ├── camera/
│   │   ├── HorizonSensor.kt        # Accelerometer listener for horizon leveling
│   │   └── MediaStoreHelper.kt     # Scoped storage saving & FileProvider URI sharing
│   ├── coach/
│   │   ├── AntiFlickerHintScheduler.kt # Max 2 hints, 1.5s display duration queue
│   │   ├── CoachEngine.kt          # On-device coach models & interface
│   │   ├── MLKitCoachEngine.kt     # ML Kit Pose + Face stream analysis & retargeting
│   │   ├── CloudCoachClient.kt     # Cloud coach contract & advice models
│   │   └── GeminiCloudCoachClient.kt # OkHttp client for Gemini multimodal AI
│   ├── data/
│   │   ├── FavoritesDataStore.kt   # Local favorites persistence via DataStore
│   │   ├── CoachPreferences.kt     # Cloud coach consent & custom API key storage
│   │   └── PoseRepository.kt       # Local asset JSON loader via kotlinx.serialization
│   ├── model/
│   │   └── Pose.kt                 # Data models (Pose, SkeletonFigure, CameraTip, etc.)
│   └── ui/
│       ├── PoseNavHost.kt          # Type-safe Navigation Compose graph
│       ├── components/
│       │   ├── CompositionGridOverlay.kt   # Rule of Thirds & Centered grid lines
│       │   ├── HorizonLevelIndicator.kt    # Tilt sensor leveling bar
│       │   ├── PoseCard.kt                 # Category grid card with skeleton preview & cues
│       │   ├── PoseOverlay.kt              # Gesture-driven (drag + pinch) skeleton overlay
│       │   └── SkeletonRenderer.kt         # Normalized skeleton joint & bone canvas engine
│       ├── screens/
│       │   ├── camera/                     # Camera screen, live ML Kit analysis, controls & Cloud Coach
│       │   ├── detail/                     # Large skeleton, 3 ordered cues, photographer tips
│       │   ├── home/                       # Filterable category chips, grid & favorites tab
│       │   └── review/                     # Photo review, MediaStore save & FileProvider share
│       └── theme/                          # Teal accent (#00897B), dark & light Material 3
└── res/
    ├── xml/
    │   └── file_paths.xml          # FileProvider sharing paths
    └── values/
        ├── strings.xml             # Complete externalized string catalog
        └── styles.xml              # Theme and status bar styling
```

---

## Tech Stack & Versions

- **Language**: Kotlin `2.0.21`
- **UI Toolkit**: Jetpack Compose (BOM `2024.12.01`) with Material 3
- **Navigation**: Navigation Compose `2.8.5`
- **Camera**: CameraX `1.4.1` (`camera-camera2`, `camera-lifecycle`, `camera-view`)
- **Persistence**: AndroidX DataStore Preferences `1.1.1`
- **Serialization**: Kotlinx Serialization JSON `1.7.3`
- **Image Loading**: Coil Compose `2.7.0`
- **SDK Targets**: Min SDK `26` (Android 8.0 Oreo), Target SDK `35` (Android 15), Compile SDK `35`

---

## Building & Running

### Prerequisites
- Android SDK Platform 35 and Build-Tools installed.
- JDK 17 or JDK 21.

### From Command Line
To build the debug APK:
```bash
cd android
./gradlew assembleDebug
```
The resulting APK will be generated at:
```
android/app/build/outputs/apk/debug/app-debug.apk
```

To install directly to a connected device or running emulator:
```bash
./gradlew installDebug
```

### From Android Studio
1. Open Android Studio.
2. Select **Open** and choose the `android` folder in this repository.
3. Allow Gradle to sync dependencies.
4. Select `app` run configuration and click **Run** (Shift + F10).
