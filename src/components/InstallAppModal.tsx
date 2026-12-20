import { useState, useEffect } from 'react'
import { Smartphone, Download, Share, PlusSquare, X, Check } from 'lucide-react'
import './InstallAppModal.css'

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>
}

export default function InstallAppModal({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) {
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null)
  const [installed, setInstalled] = useState(false)
  const [isIOS, setIsIOS] = useState(false)

  useEffect(() => {
    // Detect iOS
    const userAgent = window.navigator.userAgent.toLowerCase()
    setIsIOS(/iphone|ipad|ipod/.test(userAgent))

    const handleBeforeInstall = (e: Event) => {
      e.preventDefault()
      setDeferredPrompt(e as BeforeInstallPromptEvent)
    }

    const handleAppInstalled = () => {
      setInstalled(true)
      setDeferredPrompt(null)
    }

    window.addEventListener('beforeinstallprompt', handleBeforeInstall)
    window.addEventListener('appinstalled', handleAppInstalled)

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstall)
      window.removeEventListener('appinstalled', handleAppInstalled)
    }
  }, [])

  if (!isOpen) return null

  const handleInstallClick = async () => {
    if (deferredPrompt) {
      await deferredPrompt.prompt()
      const { outcome } = await deferredPrompt.userChoice
      if (outcome === 'accepted') {
        setInstalled(true)
      }
      setDeferredPrompt(null)
    }
  }

  return (
    <div className="install-modal-backdrop" onClick={onClose}>
      <div className="install-modal-card glass-card" onClick={e => e.stopPropagation()}>
        <button className="install-close-btn" onClick={onClose} aria-label="Close install modal">
          <X size={18} />
        </button>

        <div className="install-app-icon">
          <Smartphone size={32} />
        </div>

        <h3 className="install-title">Install Aurum Poses App</h3>
        <p className="install-subtitle">
          Run Aurum full-screen on your phone just like a native iOS or Android app — no browser bars during photoshoots!
        </p>

        {installed ? (
          <div className="install-success-msg">
            <Check size={20} />
            <span>App installed successfully! Look for Aurum on your home screen.</span>
          </div>
        ) : deferredPrompt ? (
          <button className="btn btn-primary btn-lg install-action-btn" onClick={handleInstallClick}>
            <Download size={18} />
            <span>Install Now</span>
          </button>
        ) : isIOS ? (
          <div className="ios-install-steps">
            <div className="ios-step">
              <span className="step-num">1</span>
              <div>
                Tap the <strong>Share</strong> button <Share size={15} className="inline-icon" /> at the bottom of Safari
              </div>
            </div>
            <div className="ios-step">
              <span className="step-num">2</span>
              <div>
                Scroll down and tap <strong>Add to Home Screen</strong> <PlusSquare size={15} className="inline-icon" />
              </div>
            </div>
            <div className="ios-step">
              <span className="step-num">3</span>
              <div>
                Tap <strong>Add</strong> in the top right corner. Done!
              </div>
            </div>
          </div>
        ) : (
          <div className="ios-install-steps">
            <div className="ios-step">
              <span className="step-num">1</span>
              <div>
                Tap the browser menu <strong>(⋮)</strong> in Chrome or Edge
              </div>
            </div>
            <div className="ios-step">
              <span className="step-num">2</span>
              <div>
                Select <strong>Install App</strong> or <strong>Add to Home Screen</strong>
              </div>
            </div>
          </div>
        )}

        <button className="btn btn-ghost btn-sm" onClick={onClose} style={{ marginTop: 12 }}>
          Continue in Browser
        </button>
      </div>
    </div>
  )
}
