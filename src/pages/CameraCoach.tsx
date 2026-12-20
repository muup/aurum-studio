import { useState, useEffect, useRef, useCallback } from 'react'
import { useSearchParams } from 'react-router-dom'
import {
  RotateCcw,
  Sparkles,
  Volume2,
  VolumeX,
  Maximize2,
  Minimize2,
  Sliders,
  Grid as GridIcon,
  Compass,
  Layers,
  ChevronDown,
  Download,
  X,
  Check,
  AlertTriangle,
  Lightbulb,
  Play,
  RefreshCw,
  Info
} from 'lucide-react'
import { MALE_POSES, type MalePose, CATEGORIES } from '../data/malePoses'
import { poseDetection, type PoseAnalysisResult } from '../services/poseDetection'
import { sceneAnalysis, type SceneAnalysisResult } from '../services/sceneAnalysis'
import { voiceCoach } from '../services/voiceCoach'
import PoseGhostOverlay from '../components/PoseGhostOverlay'
import CompositionGrid, { type GridMode } from '../components/CompositionGrid'
import './CameraCoach.css'

type AspectRatioMode = '4-5' | '9-16' | '1-1'
type ShutterTimerMode = 0 | 3 | 10

export default function CameraCoach() {
  const [searchParams] = useSearchParams()
  const initialPoseId = Number(searchParams.get('poseId')) || 1

  // Selected Pose
  const [selectedPose, setSelectedPose] = useState<MalePose>(() => {
    const found = MALE_POSES.find(p => p.id === initialPoseId)
    return found || MALE_POSES[0]
  })

  // Viewfinder State
  const [aspectRatio, setAspectRatio] = useState<AspectRatioMode>('4-5')
  const [isMirrored, setIsMirrored] = useState(false)
  const [facingMode, setFacingMode] = useState<'environment' | 'user'>('environment')
  const [zoomLevel, setZoomLevel] = useState<number>(1)
  const [zoomSupported, setZoomSupported] = useState<boolean>(false)
  const [isFullscreen, setIsFullscreen] = useState(false)

  // Ghost Silhouette Controls
  const [overlayStyle, setOverlayStyle] = useState<'silhouette' | 'edges' | 'photo'>('silhouette')
  const [ghostOpacity, setGhostOpacity] = useState<number>(0.45)
  const [ghostScale, setGhostScale] = useState<number>(1.0)
  const [ghostVerticalOffset, setGhostVerticalOffset] = useState<number>(0)
  const [showSilhouetteControls, setShowSilhouetteControls] = useState<boolean>(false)

  // Composition & Guidance Settings
  const [gridMode, setGridMode] = useState<GridMode>('thirds')
  const [showHorizonLevel, setShowHorizonLevel] = useState<boolean>(true)
  const [showSkeleton, setShowSkeleton] = useState<boolean>(true)
  const [voiceEnabled, setVoiceEnabled] = useState<boolean>(voiceCoach.isEnabled())

  // Shutter & Capture State
  const [timerMode, setTimerMode] = useState<ShutterTimerMode>(0)
  const [countdownRemaining, setCountdownRemaining] = useState<number | null>(null)
  const [isBurstMode, setIsBurstMode] = useState<boolean>(false)
  const [capturedPhotos, setCapturedPhotos] = useState<string[]>([])
  const [previewPhoto, setPreviewPhoto] = useState<string | null>(null)
  const [shutterFlash, setShutterFlash] = useState<boolean>(false)

  // Pose Picker Drawer
  const [showPoseDrawer, setShowPoseDrawer] = useState<boolean>(false)
  const [poseDrawerCategory, setPoseDrawerCategory] = useState<string>('All')

  // Real-time AI Analysis State
  const [poseAnalysis, setPoseAnalysis] = useState<PoseAnalysisResult | null>(null)
  const [sceneTips, setSceneTips] = useState<SceneAnalysisResult | null>(null)
  const [cameraError, setCameraError] = useState<string | null>(null)
  const [isMediaPipeLoading, setIsMediaPipeLoading] = useState<boolean>(true)
  const [isUsingDemoFeed, setIsUsingDemoFeed] = useState<boolean>(false)

  // Device orientation angle for low-angle guidance
  const [deviceBetaAngle, setDeviceBetaAngle] = useState<number | null>(null)

  // DOM Refs
  const videoRef = useRef<HTMLVideoElement | null>(null)
  const streamRef = useRef<MediaStream | null>(null)
  const canvasRef = useRef<HTMLCanvasElement | null>(null)
  const containerRef = useRef<HTMLDivElement | null>(null)
  const animFrameRef = useRef<number | null>(null)
  const lastSceneCheckRef = useRef<number>(0)
  const lastSpokenTipRef = useRef<string>('')

  // Toggle Voice Coach
  const handleToggleVoice = () => {
    const updated = voiceCoach.toggle()
    setVoiceEnabled(updated)
  }

  // Device orientation listener for tilt tips
  useEffect(() => {
    const handleOrientation = (e: DeviceOrientationEvent) => {
      if (e.beta !== null) {
        setDeviceBetaAngle(e.beta)
      }
    }
    if (window.DeviceOrientationEvent) {
      window.addEventListener('deviceorientation', handleOrientation, true)
    }
    return () => {
      window.removeEventListener('deviceorientation', handleOrientation, true)
    }
  }, [])

  // Initialize MediaPipe Pose on mount
  useEffect(() => {
    let mounted = true
    poseDetection
      .init()
      .then(() => {
        if (mounted) {
          setIsMediaPipeLoading(false)
        }
      })
      .catch(() => {
        if (mounted) {
          setIsMediaPipeLoading(false)
        }
      })

    return () => {
      mounted = false
    }
  }, [])

  // Start Camera Stream
  const startCamera = useCallback(async () => {
    setCameraError(null)

    // Stop existing stream
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(t => t.stop())
      streamRef.current = null
    }

    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      setCameraError('Camera API is not supported in this browser environment.')
      return
    }

    try {
      const constraints: MediaStreamConstraints = {
        audio: false,
        video: {
          facingMode: { ideal: facingMode },
          width: { ideal: 1920 },
          height: { ideal: 1080 },
        },
      }

      const stream = await navigator.mediaDevices.getUserMedia(constraints)
      streamRef.current = stream

      if (videoRef.current) {
        videoRef.current.srcObject = stream
        await videoRef.current.play()
      }

      // Check if hardware zoom is supported on the track
      const videoTrack = stream.getVideoTracks()[0]
      if (videoTrack) {
        const capabilities = videoTrack.getCapabilities ? (videoTrack.getCapabilities() as any) : null
        if (capabilities && capabilities.zoom) {
          setZoomSupported(true)
        }
      }

      setIsUsingDemoFeed(false)
    } catch (err: any) {
      console.warn('Camera access denied or device unavailable:', err)
      setCameraError(
        err.name === 'NotAllowedError'
          ? 'Camera permission was denied. Please allow camera access or use the Demo Fashion Video Studio below.'
          : 'Unable to connect to camera hardware. You can experience full coach features using the Demo Fashion Video.'
      )
    }
  }, [facingMode])

  useEffect(() => {
    startCamera()
    return () => {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach(t => t.stop())
        streamRef.current = null
      }
    }
  }, [startCamera])

  // Start Demo Video if camera unavailable or user requests it
  const handleStartDemoFeed = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(t => t.stop())
      streamRef.current = null
    }

    if (videoRef.current) {
      videoRef.current.srcObject = null
      videoRef.current.crossOrigin = 'anonymous'
      // Use high-quality royalty-free menswear/fashion video stream demo
      videoRef.current.src = 'https://assets.mixkit.co/videos/preview/mixkit-young-man-walking-down-a-street-in-the-city-43405-large.mp4'
      videoRef.current.loop = true
      videoRef.current.muted = true
      videoRef.current.play().catch(e => console.log('Video play error:', e))
    }

    setCameraError(null)
    setIsUsingDemoFeed(true)
  }

  // Camera Flip (Rear environment vs Front selfie)
  const handleFlipCamera = () => {
    const nextMode = facingMode === 'environment' ? 'user' : 'environment'
    setFacingMode(nextMode)
    setIsMirrored(nextMode === 'user')
  }

  // Hardware/Digital Zoom (1x or 2x Pro Telephoto Rule)
  const handleToggleZoom = async () => {
    const targetZoom = zoomLevel === 1 ? 2 : 1
    setZoomLevel(targetZoom)

    if (streamRef.current && zoomSupported) {
      const track = streamRef.current.getVideoTracks()[0]
      if (track && track.applyConstraints) {
        try {
          await track.applyConstraints({
            advanced: [{ zoom: targetZoom }] as any,
          })
        } catch {
          // Hardware zoom failed, falls back to CSS viewport zoom
        }
      }
    }
  }

  // Animation Frame Loop for Real-time Pose Detection & Scene Tips
  useEffect(() => {
    let active = true

    const loop = (timestamp: number) => {
      if (!active) return

      const video = videoRef.current
      const canvas = canvasRef.current

      if (video && video.readyState >= 2) {
        // Run MediaPipe Pose Detection
        const detectedLandmarks = poseDetection.detectVideo(video, timestamp)

        // Biomechanical analysis
        const analysis = poseDetection.analyzePose(
          detectedLandmarks,
          isMirrored,
          selectedPose.difficulty
        )
        setPoseAnalysis(analysis)

        // Draw glowing skeleton if enabled
        if (canvas) {
          const ctx = canvas.getContext('2d')
          if (ctx) {
            ctx.clearRect(0, 0, canvas.width, canvas.height)
            if (showSkeleton && detectedLandmarks) {
              poseDetection.drawSkeleton(
                ctx,
                detectedLandmarks,
                canvas.width,
                canvas.height,
                isMirrored,
                analysis.matchScore
              )
            }
          }
        }

        // Periodic Scene Analysis (every 400ms to stay snappy without high CPU)
        if (timestamp - lastSceneCheckRef.current > 400) {
          lastSceneCheckRef.current = timestamp
          const scene = sceneAnalysis.analyzeFrame(video, detectedLandmarks, deviceBetaAngle)
          setSceneTips(scene)

          // Audio Coach announcement logic
          if (voiceEnabled) {
            // Priority: Warning scene tips > Biomechanical guidance > Match praise
            if (scene.primaryTip && scene.primaryTip.type === 'warning') {
              if (scene.primaryTip.message !== lastSpokenTipRef.current) {
                voiceCoach.speak(scene.primaryTip.message)
                lastSpokenTipRef.current = scene.primaryTip.message
              }
            } else if (analysis.primaryTip && analysis.matchScore < 80) {
              if (analysis.primaryTip !== lastSpokenTipRef.current) {
                voiceCoach.speak(analysis.primaryTip)
                lastSpokenTipRef.current = analysis.primaryTip
              }
            } else if (analysis.isAligned) {
              if (lastSpokenTipRef.current !== 'aligned') {
                voiceCoach.playMatchChime()
                voiceCoach.speak('Pose aligned! Hold that!')
                lastSpokenTipRef.current = 'aligned'
              }
            }
          }
        }
      }

      animFrameRef.current = requestAnimationFrame(loop)
    }

    animFrameRef.current = requestAnimationFrame(loop)

    return () => {
      active = false
      if (animFrameRef.current) {
        cancelAnimationFrame(animFrameRef.current)
      }
    }
  }, [isMirrored, selectedPose, showSkeleton, voiceEnabled, deviceBetaAngle])

  // Fullscreen toggle
  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      containerRef.current?.requestFullscreen?.().catch(() => {})
      setIsFullscreen(true)
    } else {
      document.exitFullscreen?.().catch(() => {})
      setIsFullscreen(false)
    }
  }

  // Shutter Snapshot / Burst Logic
  const capturePhotoFrame = useCallback((): string | null => {
    const video = videoRef.current
    if (!video || video.readyState < 2) return null

    const captureCanvas = document.createElement('canvas')
    const vW = video.videoWidth || 1080
    const vH = video.videoHeight || 1920

    // Compute aspect ratio crop bounds
    let cropW = vW
    let cropH = vH

    if (aspectRatio === '4-5') {
      const targetRatio = 4 / 5
      if (vW / vH > targetRatio) {
        cropW = Math.round(vH * targetRatio)
      } else {
        cropH = Math.round(vW / targetRatio)
      }
    } else if (aspectRatio === '1-1') {
      cropW = Math.min(vW, vH)
      cropH = cropW
    } else if (aspectRatio === '9-16') {
      const targetRatio = 9 / 16
      if (vW / vH > targetRatio) {
        cropW = Math.round(vH * targetRatio)
      } else {
        cropH = Math.round(vW / targetRatio)
      }
    }

    captureCanvas.width = cropW
    captureCanvas.height = cropH

    const ctx = captureCanvas.getContext('2d')
    if (!ctx) return null

    const startX = Math.round((vW - cropW) / 2)
    const startY = Math.round((vH - cropH) / 2)

    if (isMirrored) {
      ctx.translate(cropW, 0)
      ctx.scale(-1, 1)
    }

    // Apply digital zoom if track zoom wasn't hardware supported
    if (!zoomSupported && zoomLevel > 1) {
      const zoomedW = cropW / zoomLevel
      const zoomedH = cropH / zoomLevel
      const zoomX = startX + (cropW - zoomedW) / 2
      const zoomY = startY + (cropH - zoomedH) / 2
      ctx.drawImage(video, zoomX, zoomY, zoomedW, zoomedH, 0, 0, cropW, cropH)
    } else {
      ctx.drawImage(video, startX, startY, cropW, cropH, 0, 0, cropW, cropH)
    }

    try {
      return captureCanvas.toDataURL('image/jpeg', 0.95)
    } catch {
      // In demo mode or cross-origin canvas protection, return pose image as snapshot fallback
      return selectedPose.image_url
    }
  }, [aspectRatio, isMirrored, zoomLevel, zoomSupported, selectedPose.image_url])

  // Trigger Shutter (Single or Burst)
  const handleShutterClick = () => {
    if (countdownRemaining !== null) return

    if (timerMode > 0) {
      let count = timerMode
      setCountdownRemaining(count)
      voiceCoach.speak(`${count}`)

      const timerInterval = setInterval(() => {
        count -= 1
        if (count > 0) {
          setCountdownRemaining(count)
          voiceCoach.speak(`${count}`)
        } else {
          clearInterval(timerInterval)
          setCountdownRemaining(null)
          executeShutterAction()
        }
      }, 1000)
    } else {
      executeShutterAction()
    }
  }

  const executeShutterAction = () => {
    voiceCoach.playShutterSound()
    setShutterFlash(true)
    setTimeout(() => setShutterFlash(false), 180)

    if (isBurstMode) {
      // 5 photos burst
      const burstList: string[] = []
      let shotsFired = 0
      const burstInterval = setInterval(() => {
        const photo = capturePhotoFrame()
        if (photo) burstList.push(photo)
        voiceCoach.playShutterSound()
        setShutterFlash(true)
        setTimeout(() => setShutterFlash(false), 90)

        shotsFired++
        if (shotsFired >= 5) {
          clearInterval(burstInterval)
          setCapturedPhotos(prev => [...burstList, ...prev])
          setPreviewPhoto(burstList[0])
        }
      }, 250)
    } else {
      const photo = capturePhotoFrame()
      if (photo) {
        setCapturedPhotos(prev => [photo, ...prev])
        setPreviewPhoto(photo)
      }
    }
  }

  // Filtered poses for the bottom drawer
  const drawerPoses = poseDrawerCategory === 'All'
    ? MALE_POSES
    : MALE_POSES.filter(p => p.category === poseDrawerCategory)

  // Primary banner tip to display in the main coach pill
  const activeFeedback = (() => {
    if (sceneTips?.primaryTip && sceneTips.primaryTip.type === 'warning') {
      return {
        type: 'warning',
        text: sceneTips.primaryTip.message,
        sub: sceneTips.primaryTip.detail,
        icon: AlertTriangle,
      }
    }
    if (poseAnalysis?.primaryTip && poseAnalysis.primaryTip !== 'Step into camera frame') {
      return {
        type: poseAnalysis.isAligned ? 'perfect' : 'coach',
        text: poseAnalysis.primaryTip,
        sub: poseAnalysis.guidance[0]?.actionHint || 'Align with the golden silhouette',
        icon: poseAnalysis.isAligned ? Sparkles : Lightbulb,
      }
    }
    if (sceneTips?.primaryTip) {
      return {
        type: 'info',
        text: sceneTips.primaryTip.message,
        sub: sceneTips.primaryTip.detail,
        icon: Info,
      }
    }
    return {
      type: 'ready',
      text: 'Align with the ghost silhouette',
      sub: selectedPose.title,
      icon: Sparkles,
    }
  })()

  return (
    <div className="camera-coach-page" ref={containerRef}>
      {/* Viewfinder Main Stage */}
      <div className={`coach-viewfinder-container ratio-${aspectRatio} ${zoomLevel === 2 && !zoomSupported ? 'digital-zoom-2x' : ''}`}>
        {/* Shutter Flash Animation */}
        <div className={`shutter-flash-fx ${shutterFlash ? 'active' : ''}`} />

        {/* Video Element */}
        <video
          ref={videoRef}
          playsInline
          muted
          autoPlay
          className={`coach-video-stream ${isMirrored ? 'mirrored' : ''}`}
        />

        {/* Canvas for Skeleton Rendering */}
        <canvas
          ref={canvasRef}
          width={720}
          height={900}
          className="coach-skeleton-canvas"
        />

        {/* Ghost Silhouette of Selected Pose */}
        <PoseGhostOverlay
          pose={selectedPose}
          opacity={ghostOpacity}
          isMirrored={isMirrored}
          scale={ghostScale}
          verticalOffset={ghostVerticalOffset}
          overlayStyle={overlayStyle}
          aspectRatio={aspectRatio}
        />

        {/* Composition Grids & Gyroscopic Horizon Level */}
        <CompositionGrid
          gridMode={gridMode}
          showHorizonLevel={showHorizonLevel}
          aspectRatio={aspectRatio}
        />

        {/* Fullscreen Golden Match Aura when 80%+ aligned */}
        <div className={`match-gold-aura ${poseAnalysis?.isAligned ? 'aligned' : ''}`} />

        {/* Big Shutter Countdown Number Overlay */}
        {countdownRemaining !== null && (
          <div className="countdown-overlay">
            <span className="countdown-number">{countdownRemaining}</span>
          </div>
        )}

        {/* Top Control Bar */}
        <header className="viewfinder-top-bar">
          <div className="top-bar-left">
            {/* Active Pose Chip (Opens Pose Drawer) */}
            <button
              className="pose-selector-chip"
              onClick={() => setShowPoseDrawer(true)}
              title="Change Pose"
            >
              <img
                src={selectedPose.image_url}
                alt={selectedPose.title}
                className="chip-pose-thumb"
              />
              <div className="chip-pose-info">
                <span className="chip-pose-label">
                  {isUsingDemoFeed ? 'DEMO STUDIO' : isMediaPipeLoading ? 'AI LOADING...' : `POSE #${selectedPose.id}`}
                </span>
                <span className="chip-pose-title">{selectedPose.title}</span>
              </div>
              <ChevronDown size={14} className="chip-chevron" />
            </button>
          </div>

          <div className="top-bar-right">
            {/* Aspect Ratio Switcher */}
            <div className="aspect-ratio-pills">
              <button
                className={`ratio-pill ${aspectRatio === '4-5' ? 'active' : ''}`}
                onClick={() => setAspectRatio('4-5')}
                title="4:5 Instagram Portrait"
              >
                4:5
              </button>
              <button
                className={`ratio-pill ${aspectRatio === '1-1' ? 'active' : ''}`}
                onClick={() => setAspectRatio('1-1')}
                title="1:1 Square"
              >
                1:1
              </button>
              <button
                className={`ratio-pill ${aspectRatio === '9-16' ? 'active' : ''}`}
                onClick={() => setAspectRatio('9-16')}
                title="9:16 Story / Reel"
              >
                9:16
              </button>
            </div>

            {/* Grid Toggle */}
            <button
              className={`icon-pill-btn ${gridMode !== 'off' ? 'active' : ''}`}
              onClick={() => {
                if (gridMode === 'thirds') setGridMode('centered')
                else if (gridMode === 'centered') setGridMode('leading-lines')
                else if (gridMode === 'leading-lines') setGridMode('off')
                else setGridMode('thirds')
              }}
              title={`Composition Grid: ${gridMode}`}
            >
              <GridIcon size={16} />
              <span className="pill-small-text">
                {gridMode === 'thirds' ? '3x3' : gridMode === 'centered' ? 'Center' : gridMode === 'leading-lines' ? 'Lines' : 'Off'}
              </span>
            </button>

            {/* Horizon Level Toggle */}
            <button
              className={`icon-pill-btn ${showHorizonLevel ? 'active' : ''}`}
              onClick={() => setShowHorizonLevel(prev => !prev)}
              title="Horizon Level Indicator"
            >
              <Compass size={16} />
              <span className="pill-small-text">Level</span>
            </button>

            {/* Voice Coach Toggle */}
            <button
              className={`icon-pill-btn ${voiceEnabled ? 'active' : ''}`}
              onClick={handleToggleVoice}
              title={voiceEnabled ? 'Voice Guidance Active' : 'Voice Muted'}
            >
              {voiceEnabled ? <Volume2 size={16} /> : <VolumeX size={16} />}
            </button>

            {/* Fullscreen Button */}
            <button
              className="icon-pill-btn"
              onClick={toggleFullscreen}
              title="Toggle Fullscreen"
            >
              {isFullscreen ? <Minimize2 size={16} /> : <Maximize2 size={16} />}
            </button>
          </div>
        </header>

        {/* Dynamic Real-Time Coach Feedback Pill (Top-Center) */}
        <div className="coach-feedback-anchor">
          <div className={`coach-feedback-pill ${activeFeedback.type}`}>
            <div className="feedback-icon-box">
              <activeFeedback.icon size={16} />
            </div>
            <div className="feedback-text-box">
              <span className="feedback-primary-text">{activeFeedback.text}</span>
              <span className="feedback-sub-text">{activeFeedback.sub}</span>
            </div>

            {/* Live Pose Match Percentage Gauge */}
            {poseAnalysis && poseAnalysis.matchScore > 0 && (
              <div className="match-score-badge">
                <span className="match-number">{poseAnalysis.matchScore}%</span>
                <span className="match-label">MATCH</span>
              </div>
            )}
          </div>
        </div>

        {/* Live Tips Banner (Edge, Backlight, Clutter Alerts) */}
        {sceneTips?.primaryTip && (
          <div className="scene-tip-pill-container">
            <div className={`scene-tip-pill ${sceneTips.primaryTip.type}`}>
              {sceneTips.primaryTip.type === 'warning' ? <AlertTriangle size={14} /> : <Lightbulb size={14} />}
              <span>{sceneTips.primaryTip.message}</span>
            </div>
          </div>
        )}

        {/* Camera Permission / Error Warning & Demo Fallback Banner */}
        {cameraError && (
          <div className="camera-error-banner">
            <div className="error-banner-content">
              <AlertTriangle size={20} className="error-icon" />
              <div>
                <h4>Live Camera Notice</h4>
                <p>{cameraError}</p>
              </div>
            </div>
            <div className="error-banner-actions">
              <button className="btn btn-secondary btn-sm" onClick={startCamera}>
                <RefreshCw size={13} /> Try Reconnecting
              </button>
              <button className="btn btn-primary btn-sm" onClick={handleStartDemoFeed}>
                <Play size={13} /> Launch Demo Fashion Studio
              </button>
            </div>
          </div>
        )}

        {/* Ghost Silhouette Quick Adjust Bar (Floating on the right or collapsible) */}
        {showSilhouetteControls && (
          <div className="silhouette-controls-panel glass-card">
            <div className="panel-header">
              <span className="panel-title">Ghost Silhouette Adjust</span>
              <button
                className="btn btn-icon btn-ghost btn-sm"
                onClick={() => setShowSilhouetteControls(false)}
              >
                <X size={14} />
              </button>
            </div>

            {/* Style Selector */}
            <div className="control-row">
              <label>Style</label>
              <div className="mini-toggle-group">
                <button
                  className={`mini-pill ${overlayStyle === 'silhouette' ? 'active' : ''}`}
                  onClick={() => setOverlayStyle('silhouette')}
                >
                  Gold Ghost
                </button>
                <button
                  className={`mini-pill ${overlayStyle === 'edges' ? 'active' : ''}`}
                  onClick={() => setOverlayStyle('edges')}
                >
                  Wireframe
                </button>
                <button
                  className={`mini-pill ${overlayStyle === 'photo' ? 'active' : ''}`}
                  onClick={() => setOverlayStyle('photo')}
                >
                  Photo
                </button>
              </div>
            </div>

            {/* Opacity Slider */}
            <div className="control-row">
              <label>Opacity: {Math.round(ghostOpacity * 100)}%</label>
              <input
                type="range"
                min="0"
                max="1"
                step="0.05"
                value={ghostOpacity}
                onChange={e => setGhostOpacity(Number(e.target.value))}
                className="gold-slider"
              />
            </div>

            {/* Scale Slider */}
            <div className="control-row">
              <label>Scale: {Math.round(ghostScale * 100)}%</label>
              <input
                type="range"
                min="0.75"
                max="1.35"
                step="0.05"
                value={ghostScale}
                onChange={e => setGhostScale(Number(e.target.value))}
                className="gold-slider"
              />
            </div>

            {/* Vertical Position */}
            <div className="control-row">
              <label>Height Offset: {ghostVerticalOffset}px</label>
              <input
                type="range"
                min="-120"
                max="120"
                step="10"
                value={ghostVerticalOffset}
                onChange={e => setGhostVerticalOffset(Number(e.target.value))}
                className="gold-slider"
              />
            </div>

            {/* Skeleton & Mirror Toggles */}
            <div className="control-toggle-row">
              <button
                className={`btn btn-secondary btn-sm ${showSkeleton ? 'btn-gold-outline' : ''}`}
                onClick={() => setShowSkeleton(prev => !prev)}
              >
                <Sparkles size={13} /> {showSkeleton ? 'Skeleton ON' : 'Skeleton OFF'}
              </button>
              <button
                className={`btn btn-secondary btn-sm ${isMirrored ? 'btn-gold-outline' : ''}`}
                onClick={() => setIsMirrored(prev => !prev)}
              >
                <RotateCcw size={13} /> {isMirrored ? 'Mirrored' : 'Normal'}
              </button>
            </div>
          </div>
        )}

        {/* Viewfinder Bottom Control Deck */}
        <footer className="viewfinder-bottom-deck">
          {/* Quick Preset Opacity Strip */}
          <div className="quick-opacity-strip">
            <button
              className={`opacity-chip ${ghostOpacity === 0 ? 'active' : ''}`}
              onClick={() => setGhostOpacity(0)}
            >
              Ghost Off
            </button>
            <button
              className={`opacity-chip ${ghostOpacity === 0.3 ? 'active' : ''}`}
              onClick={() => setGhostOpacity(0.3)}
            >
              30%
            </button>
            <button
              className={`opacity-chip ${ghostOpacity === 0.5 ? 'active' : ''}`}
              onClick={() => setGhostOpacity(0.5)}
            >
              50%
            </button>
            <button
              className={`opacity-chip ${ghostOpacity === 0.75 ? 'active' : ''}`}
              onClick={() => setGhostOpacity(0.75)}
            >
              75%
            </button>
            <button
              className={`opacity-chip ${showSilhouetteControls ? 'active' : ''}`}
              onClick={() => setShowSilhouetteControls(prev => !prev)}
              title="Fine-tune Ghost Silhouette"
            >
              <Sliders size={13} /> Adjust
            </button>
          </div>

          {/* Shutter & Main Actions Row */}
          <div className="shutter-control-row">
            {/* Left: Captured Photos Gallery Thumbnail */}
            <div className="deck-action-col left">
              {capturedPhotos.length > 0 ? (
                <button
                  className="photo-thumb-btn"
                  onClick={() => setPreviewPhoto(capturedPhotos[0])}
                  title="View Captured Photos"
                >
                  <img src={capturedPhotos[0]} alt="Recent capture" />
                  <span className="photo-count-pill">{capturedPhotos.length}</span>
                </button>
              ) : (
                <button
                  className="deck-icon-btn"
                  onClick={() => setShowPoseDrawer(true)}
                  title="Browse Poses"
                >
                  <Layers size={22} />
                  <span className="deck-btn-label">Poses</span>
                </button>
              )}
            </div>

            {/* Center: The Golden Shutter Button & Timer */}
            <div className="deck-shutter-center">
              {/* Shutter Timer / Burst Selector Pills */}
              <div className="shutter-mode-selector">
                <button
                  className={`mode-pill ${timerMode === 0 && !isBurstMode ? 'active' : ''}`}
                  onClick={() => {
                    setTimerMode(0)
                    setIsBurstMode(false)
                  }}
                >
                  Single
                </button>
                <button
                  className={`mode-pill ${isBurstMode ? 'active' : ''}`}
                  onClick={() => {
                    setIsBurstMode(true)
                    setTimerMode(0)
                  }}
                >
                  Burst 5x
                </button>
                <button
                  className={`mode-pill ${timerMode === 3 ? 'active' : ''}`}
                  onClick={() => {
                    setTimerMode(3)
                    setIsBurstMode(false)
                  }}
                >
                  3s
                </button>
                <button
                  className={`mode-pill ${timerMode === 10 ? 'active' : ''}`}
                  onClick={() => {
                    setTimerMode(10)
                    setIsBurstMode(false)
                  }}
                >
                  10s
                </button>
              </div>

              {/* Shutter Button */}
              <button
                className="golden-shutter-button"
                onClick={handleShutterClick}
                aria-label="Capture Photo"
              >
                <div className="shutter-inner-ring">
                  <div className="shutter-core" />
                </div>
              </button>
            </div>

            {/* Right: Camera Flip & Zoom Rules */}
            <div className="deck-action-col right">
              {/* 2x Telephoto Zoom Button (from photography guide) */}
              <button
                className={`deck-zoom-btn ${zoomLevel === 2 ? 'active' : ''}`}
                onClick={handleToggleZoom}
                title="2x Pro Telephoto (Prevents wide-angle distortion)"
              >
                <span>{zoomLevel}x</span>
              </button>

              {/* Flip Camera Button */}
              <button
                className="deck-icon-btn"
                onClick={handleFlipCamera}
                title="Switch Camera (Front/Back)"
              >
                <RefreshCw size={22} />
                <span className="deck-btn-label">{facingMode === 'environment' ? 'Rear' : 'Front'}</span>
              </button>
            </div>
          </div>
        </footer>
      </div>

      {/* Slide-Up Pose Selection Drawer */}
      {showPoseDrawer && (
        <div className="pose-drawer-backdrop" onClick={() => setShowPoseDrawer(false)}>
          <div className="pose-drawer-modal" onClick={e => e.stopPropagation()}>
            <div className="drawer-header">
              <div className="drawer-drag-pill" />
              <div className="drawer-title-row">
                <div>
                  <h3 className="drawer-title">Choose Pose Overlay</h3>
                  <p className="drawer-subtitle">
                    Select a silhouette reference to guide your shoot
                  </p>
                </div>
                <button
                  className="btn btn-icon btn-ghost"
                  onClick={() => setShowPoseDrawer(false)}
                >
                  <X size={20} />
                </button>
              </div>

              {/* Category Pills */}
              <div className="drawer-category-scroll">
                {CATEGORIES.map(cat => (
                  <button
                    key={cat}
                    className={`drawer-cat-pill ${poseDrawerCategory === cat ? 'active' : ''}`}
                    onClick={() => setPoseDrawerCategory(cat)}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>

            {/* Poses Grid */}
            <div className="drawer-poses-grid">
              {drawerPoses.map(pose => {
                const isSelected = selectedPose.id === pose.id
                return (
                  <div
                    key={pose.id}
                    className={`drawer-pose-card ${isSelected ? 'selected' : ''}`}
                    onClick={() => {
                      setSelectedPose(pose)
                      setShowPoseDrawer(false)
                    }}
                  >
                    <div className="drawer-card-media">
                      <img src={pose.image_url} alt={pose.title} loading="lazy" />
                      {isSelected && (
                        <div className="selected-badge">
                          <Check size={14} />
                        </div>
                      )}
                    </div>
                    <div className="drawer-card-info">
                      <span className="drawer-card-num">#{pose.id}</span>
                      <h4 className="drawer-card-title">{pose.title}</h4>
                      <span className="drawer-card-cat">{pose.category}</span>
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        </div>
      )}

      {/* Captured Photo Preview & Comparison Modal */}
      {previewPhoto && (
        <div className="photo-preview-backdrop" onClick={() => setPreviewPhoto(null)}>
          <div className="photo-preview-modal" onClick={e => e.stopPropagation()}>
            <div className="preview-modal-header">
              <div className="preview-meta">
                <span className="badge">Shot Captured</span>
                <span className="badge" style={{ borderColor: 'var(--border-gold)', color: 'var(--gold-300)' }}>
                  {aspectRatio === '4-5' ? '4:5 IG Feed' : aspectRatio === '1-1' ? '1:1 Square' : '9:16 Story'}
                </span>
                {poseAnalysis && (
                  <span className="badge" style={{ color: 'var(--gold-400)' }}>
                    Match: {poseAnalysis.matchScore}%
                  </span>
                )}
              </div>
              <button
                className="btn btn-icon btn-ghost"
                onClick={() => setPreviewPhoto(null)}
              >
                <X size={20} />
              </button>
            </div>

            <div className="preview-body">
              {/* Captured Photo */}
              <div className="preview-image-wrap">
                <img src={previewPhoto} alt="Captured shot" className="preview-img" />
              </div>

              {/* Side-by-side reference comparison */}
              <div className="preview-reference-card glass-card">
                <div className="reference-header">
                  <span className="ref-kicker">Target Reference Pose</span>
                  <h4 className="ref-title">{selectedPose.title}</h4>
                </div>
                <div className="reference-row">
                  <img
                    src={selectedPose.image_url}
                    alt={selectedPose.title}
                    className="ref-thumb"
                  />
                  <div className="ref-details">
                    <p className="ref-hand-note">
                      <strong>Hands:</strong> {selectedPose.handsGuide}
                    </p>
                    <p className="ref-angle-note">
                      <strong>Camera:</strong> {selectedPose.cameraAngle}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Preview Footer Actions */}
            <div className="preview-modal-footer">
              <a
                href={previewPhoto}
                download={`aurum-pose-${selectedPose.id}-${Date.now()}.jpg`}
                className="btn btn-primary"
                style={{ flex: 1 }}
              >
                <Download size={16} /> Save to Photos
              </a>
              <button
                className="btn btn-secondary"
                onClick={() => setPreviewPhoto(null)}
              >
                Back to Viewfinder
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
