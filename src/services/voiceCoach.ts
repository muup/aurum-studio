// Audio & Speech Coach for Aurum Studio Live Camera

class VoiceCoachService {
  private enabled: boolean = true
  private lastSpokenText: string = ''
  private lastSpokenTime: number = 0
  private audioCtx: AudioContext | null = null

  constructor() {
    // Check localStorage preference
    const saved = localStorage.getItem('aurum_voice_coach')
    if (saved !== null) {
      this.enabled = saved === 'true'
    }
  }

  public isEnabled(): boolean {
    return this.enabled
  }

  public setEnabled(val: boolean) {
    this.enabled = val
    localStorage.setItem('aurum_voice_coach', String(val))
  }

  public toggle(): boolean {
    this.setEnabled(!this.enabled)
    return this.enabled
  }

  /**
   * Speak coaching advice aloud with natural rate and pitch, debounced to avoid chatter
   */
  public speak(phrase: string, minIntervalMs: number = 4000) {
    if (!this.enabled || !phrase) return
    if (!('speechSynthesis' in window)) return

    const now = Date.now()
    // Don't repeat the exact same sentence within 6 seconds, or any sentence within minInterval
    if (phrase === this.lastSpokenText && now - this.lastSpokenTime < 6000) return
    if (now - this.lastSpokenTime < minIntervalMs) return

    try {
      window.speechSynthesis.cancel() // Cancel previous utterance
      const utterance = new SpeechSynthesisUtterance(phrase)
      utterance.rate = 1.05
      utterance.pitch = 1.0
      utterance.volume = 0.85

      // Prefer a natural English voice if available
      const voices = window.speechSynthesis.getVoices()
      const preferred = voices.find(v => v.lang.startsWith('en') && (v.name.includes('Natural') || v.name.includes('Google') || v.name.includes('Samantha') || v.name.includes('Daniel')))
      if (preferred) {
        utterance.voice = preferred
      }

      window.speechSynthesis.speak(utterance)
      this.lastSpokenText = phrase
      this.lastSpokenTime = now
    } catch {
      // Speech synthesis failed or blocked by browser policy
    }
  }

  /**
   * Play an elegant golden chime when the pose reaches 85%+ alignment
   */
  public playMatchChime() {
    if (!this.enabled) return
    try {
      const AudioCtxClass = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext
      if (!AudioCtxClass) return

      if (!this.audioCtx || this.audioCtx.state === 'suspended') {
        this.audioCtx = new AudioCtxClass()
      }

      const now = this.audioCtx.currentTime
      const osc1 = this.audioCtx.createOscillator()
      const osc2 = this.audioCtx.createOscillator()
      const gain = this.audioCtx.createGain()

      // Two harmonic frequencies (E6 + G#6) for a luxury golden sound
      osc1.type = 'sine'
      osc1.frequency.setValueAtTime(1318.51, now) // E6
      osc2.type = 'triangle'
      osc2.frequency.setValueAtTime(1661.22, now + 0.08) // G#6

      gain.gain.setValueAtTime(0.001, now)
      gain.gain.exponentialRampToValueAtTime(0.2, now + 0.05)
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.5)

      osc1.connect(gain)
      osc2.connect(gain)
      gain.connect(this.audioCtx.destination)

      osc1.start(now)
      osc2.start(now + 0.08)
      osc1.stop(now + 0.5)
      osc2.stop(now + 0.55)
    } catch {
      // AudioContext unavailable or blocked
    }
  }

  /**
   * Play camera shutter sound
   */
  public playShutterSound() {
    try {
      const AudioCtxClass = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext
      if (!AudioCtxClass) return

      if (!this.audioCtx || this.audioCtx.state === 'suspended') {
        this.audioCtx = new AudioCtxClass()
      }

      const now = this.audioCtx.currentTime
      const osc = this.audioCtx.createOscillator()
      const gain = this.audioCtx.createGain()

      osc.type = 'sine'
      osc.frequency.setValueAtTime(800, now)
      osc.frequency.exponentialRampToValueAtTime(150, now + 0.08)

      gain.gain.setValueAtTime(0.3, now)
      gain.gain.exponentialRampToValueAtTime(0.01, now + 0.12)

      osc.connect(gain)
      gain.connect(this.audioCtx.destination)

      osc.start(now)
      osc.stop(now + 0.12)
    } catch {
      // AudioContext blocked
    }
  }
}

export const voiceCoach = new VoiceCoachService()
