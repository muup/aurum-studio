import { useEffect, useState, useRef } from 'react'

export type GridMode = 'thirds' | 'centered' | 'leading-lines' | 'off'

interface CompositionGridProps {
  gridMode: GridMode
  showHorizonLevel: boolean
  aspectRatio: '4-5' | '9-16' | '1-1'
}

export default function CompositionGrid({
  gridMode,
  showHorizonLevel,
  aspectRatio,
}: CompositionGridProps) {
  const [rollAngle, setRollAngle] = useState<number>(0)
  const [_pitchAngle, setPitchAngle] = useState<number>(0)
  const [hasOrientationSensor, setHasOrientationSensor] = useState<boolean>(false)
  const lastVibrateRef = useRef<number>(0)

  // Listen for device orientation (mobile gyroscope/accelerometer)
  useEffect(() => {
    if (!showHorizonLevel) return

    const handleOrientation = (e: DeviceOrientationEvent) => {
      if (e.gamma !== null && e.beta !== null) {
        setHasOrientationSensor(true)
        // In portrait mode, gamma is left/right roll (-90 to +90)
        // Normalize roll
        let roll = e.gamma
        if (roll > 45) roll = 45
        if (roll < -45) roll = -45

        setRollAngle(Math.round(roll * 10) / 10)
        setPitchAngle(Math.round(e.beta * 10) / 10)

        // Haptic feedback when crossing exact level
        if (Math.abs(roll) <= 0.7) {
          const now = Date.now()
          if (now - lastVibrateRef.current > 2000) {
            if ('vibrate' in navigator) {
              navigator.vibrate(25)
            }
            lastVibrateRef.current = now
          }
        }
      }
    }

    if (window.DeviceOrientationEvent) {
      window.addEventListener('deviceorientation', handleOrientation, true)
    }

    return () => {
      window.removeEventListener('deviceorientation', handleOrientation, true)
    }
  }, [showHorizonLevel])

  const isLevel = Math.abs(rollAngle) <= 0.8

  return (
    <div
      className={`composition-grid-overlay aspect-${aspectRatio}`}
      style={{
        position: 'absolute',
        inset: 0,
        pointerEvents: 'none',
        zIndex: 20,
        overflow: 'hidden',
      }}
    >
      {/* 1. Rule of Thirds Grid */}
      {gridMode === 'thirds' && (
        <div style={{ position: 'absolute', inset: 0 }}>
          {/* Vertical Third Lines */}
          <div
            style={{
              position: 'absolute',
              top: 0,
              bottom: 0,
              left: '33.333%',
              width: 1,
              backgroundColor: 'rgba(212, 168, 83, 0.35)',
              boxShadow: '0 0 4px rgba(0,0,0,0.5)',
            }}
          />
          <div
            style={{
              position: 'absolute',
              top: 0,
              bottom: 0,
              left: '66.666%',
              width: 1,
              backgroundColor: 'rgba(212, 168, 83, 0.35)',
              boxShadow: '0 0 4px rgba(0,0,0,0.5)',
            }}
          />

          {/* Horizontal Third Lines */}
          <div
            style={{
              position: 'absolute',
              left: 0,
              right: 0,
              top: '33.333%',
              height: 1,
              backgroundColor: 'rgba(212, 168, 83, 0.35)',
              boxShadow: '0 0 4px rgba(0,0,0,0.5)',
            }}
          />
          <div
            style={{
              position: 'absolute',
              left: 0,
              right: 0,
              top: '66.666%',
              height: 1,
              backgroundColor: 'rgba(212, 168, 83, 0.35)',
              boxShadow: '0 0 4px rgba(0,0,0,0.5)',
            }}
          />

          {/* Power Intersection Points (Golden dots) */}
          {[
            { top: '33.333%', left: '33.333%' },
            { top: '33.333%', left: '66.666%' },
            { top: '66.666%', left: '33.333%' },
            { top: '66.666%', left: '66.666%' },
          ].map((pt, i) => (
            <div
              key={i}
              style={{
                position: 'absolute',
                top: pt.top,
                left: pt.left,
                width: 10,
                height: 10,
                transform: 'translate(-50%, -50%)',
                borderRadius: '50%',
                border: '1.5px solid var(--gold-400)',
                backgroundColor: 'rgba(212, 168, 83, 0.45)',
                boxShadow: '0 0 8px rgba(212, 168, 83, 0.6)',
              }}
            />
          ))}
        </div>
      )}

      {/* 2. Centered Grid (Crosshair & Center Golden Box) */}
      {gridMode === 'centered' && (
        <div style={{ position: 'absolute', inset: 0 }}>
          {/* Vertical Center */}
          <div
            style={{
              position: 'absolute',
              top: '10%',
              bottom: '10%',
              left: '50%',
              width: 1,
              backgroundColor: 'rgba(212, 168, 83, 0.4)',
              boxShadow: '0 0 4px rgba(0,0,0,0.6)',
            }}
          />
          {/* Horizontal Center */}
          <div
            style={{
              position: 'absolute',
              left: '10%',
              right: '10%',
              top: '50%',
              height: 1,
              backgroundColor: 'rgba(212, 168, 83, 0.4)',
              boxShadow: '0 0 4px rgba(0,0,0,0.6)',
            }}
          />

          {/* Golden Center Target Box */}
          <div
            style={{
              position: 'absolute',
              top: '50%',
              left: '50%',
              width: '42%',
              height: '52%',
              transform: 'translate(-50%, -50%)',
              border: '1.5px dashed rgba(212, 168, 83, 0.65)',
              borderRadius: 16,
              boxShadow: 'inset 0 0 20px rgba(212, 168, 83, 0.08), 0 0 12px rgba(212, 168, 83, 0.2)',
            }}
          >
            {/* Center target circle */}
            <div
              style={{
                position: 'absolute',
                top: '50%',
                left: '50%',
                width: 18,
                height: 18,
                transform: 'translate(-50%, -50%)',
                borderRadius: '50%',
                border: '1.5px solid var(--gold-300)',
                boxShadow: '0 0 10px rgba(237, 203, 110, 0.6)',
              }}
            />
          </div>
        </div>
      )}

      {/* 3. Leading Lines (Street & Architecture Vanishing Point) */}
      {gridMode === 'leading-lines' && (
        <svg
          style={{
            position: 'absolute',
            inset: 0,
            width: '100%',
            height: '100%',
          }}
        >
          {/* Vanishing Point perspective lines towards center-low horizon */}
          <line x1="0%" y1="100%" x2="50%" y2="52%" stroke="rgba(212, 168, 83, 0.5)" strokeWidth="1.5" strokeDasharray="6 4" />
          <line x1="100%" y1="100%" x2="50%" y2="52%" stroke="rgba(212, 168, 83, 0.5)" strokeWidth="1.5" strokeDasharray="6 4" />
          <line x1="0%" y1="0%" x2="50%" y2="52%" stroke="rgba(212, 168, 83, 0.3)" strokeWidth="1" strokeDasharray="4 4" />
          <line x1="100%" y1="0%" x2="50%" y2="52%" stroke="rgba(212, 168, 83, 0.3)" strokeWidth="1" strokeDasharray="4 4" />
          {/* Horizon line */}
          <line x1="10%" y1="52%" x2="90%" y2="52%" stroke="rgba(212, 168, 83, 0.6)" strokeWidth="1" />
          {/* Vanishing point star */}
          <circle cx="50%" cy="52%" r="4" fill="var(--gold-300)" />
        </svg>
      )}

      {/* 4. Electronic Gyroscopic Horizon Level */}
      {showHorizonLevel && (
        <div
          className="horizon-level-widget"
          style={{
            position: 'absolute',
            inset: 0,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            pointerEvents: 'none',
          }}
        >
          {/* Tilting Horizon Bar */}
          <div
            style={{
              position: 'relative',
              width: '74%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              transform: `rotate(${rollAngle}deg)`,
              transition: 'transform 0.08s ease-out, filter 0.2s ease',
            }}
          >
            {/* Left Horizon Wing */}
            <div
              style={{
                flex: 1,
                height: isLevel ? 2.5 : 1.5,
                background: isLevel
                  ? 'linear-gradient(90deg, transparent, #EDCB6E)'
                  : 'linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.6))',
                boxShadow: isLevel ? '0 0 10px rgba(237, 203, 110, 0.8)' : 'none',
              }}
            />

            {/* Center Degree Bubble & Status */}
            <div
              style={{
                padding: '3px 10px',
                borderRadius: 14,
                backgroundColor: isLevel ? 'rgba(212, 168, 83, 0.3)' : 'rgba(0, 0, 0, 0.65)',
                border: isLevel ? '1.5px solid var(--gold-300)' : '1px solid rgba(255, 255, 255, 0.3)',
                color: isLevel ? '#FAF0D4' : '#E0E0E0',
                fontSize: 11,
                fontWeight: 700,
                letterSpacing: '0.04em',
                display: 'flex',
                alignItems: 'center',
                gap: 5,
                backdropFilter: 'blur(8px)',
                boxShadow: isLevel ? '0 0 16px rgba(212, 168, 83, 0.7)' : '0 2px 8px rgba(0,0,0,0.5)',
              }}
            >
              <span
                style={{
                  width: 7,
                  height: 7,
                  borderRadius: '50%',
                  backgroundColor: isLevel ? '#EDCB6E' : '#B8A88A',
                  boxShadow: isLevel ? '0 0 8px #EDCB6E' : 'none',
                }}
              />
              <span>{isLevel ? 'LEVEL' : `${rollAngle > 0 ? '+' : ''}${rollAngle}°`}</span>
            </div>

            {/* Right Horizon Wing */}
            <div
              style={{
                flex: 1,
                height: isLevel ? 2.5 : 1.5,
                background: isLevel
                  ? 'linear-gradient(90deg, #EDCB6E, transparent)'
                  : 'linear-gradient(90deg, rgba(255, 255, 255, 0.6), transparent)',
                boxShadow: isLevel ? '0 0 10px rgba(237, 203, 110, 0.8)' : 'none',
              }}
            />
          </div>

          {/* Desktop Fallback Simulator note if no device orientation */}
          {!hasOrientationSensor && (
            <div
              style={{
                position: 'absolute',
                bottom: 12,
                fontSize: 10,
                color: 'rgba(255, 255, 255, 0.6)',
                backgroundColor: 'rgba(0,0,0,0.6)',
                padding: '2px 8px',
                borderRadius: 10,
              }}
            >
              Gyro level active (tilt device on mobile)
            </div>
          )}
        </div>
      )}
    </div>
  )
}
