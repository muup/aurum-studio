import { useState } from 'react'
import { NavLink } from 'react-router-dom'
import { Camera, BookOpen, Grid, Bookmark, Smartphone } from 'lucide-react'
import { useSavedPoses } from '../context/SavedPosesContext'
import InstallAppModal from './InstallAppModal'
import './Navbar.css'

export default function Navbar() {
  const { savedCount } = useSavedPoses()
  const [showInstallModal, setShowInstallModal] = useState(false)

  return (
    <>
      <header className="site-header">
        <div className="site-header-inner">
          <NavLink to="/" className="site-logo">
            <div className="site-logo-icon">
              <Camera size={20} />
            </div>
            <div className="site-logo-text">
              <span className="site-logo-brand gold-text">AURUM</span>
              <span className="site-logo-tag">MALE POSES</span>
            </div>
          </NavLink>

          {/* Desktop Nav Tabs */}
          <nav className="site-nav-tabs">
            <NavLink
              to="/"
              end
              className={({ isActive }) => `nav-tab-btn ${isActive ? 'active' : ''}`}
            >
              <Grid size={15} />
              <span>Pose Gallery</span>
            </NavLink>

            <NavLink
              to="/?saved=true"
              className={({ isActive }) => `nav-tab-btn ${isActive ? 'active' : ''}`}
            >
              <Bookmark size={15} />
              <span>Saved</span>
              {savedCount > 0 && <span className="nav-count-badge">{savedCount}</span>}
            </NavLink>

            <NavLink
              to="/coach"
              className={({ isActive }) => `nav-tab-btn ${isActive ? 'active' : ''}`}
            >
              <Camera size={15} />
              <span>Live Coach</span>
              <span className="nav-new-pill" style={{ background: 'var(--gradient-gold)', color: '#0F0D0A', fontWeight: 800 }}>LIVE AI</span>
            </NavLink>

            <NavLink
              to="/guide"
              className={({ isActive }) => `nav-tab-btn ${isActive ? 'active' : ''}`}
            >
              <BookOpen size={15} />
              <span>Photography Guide</span>
              <span className="nav-new-pill">PRO TIPS</span>
            </NavLink>
          </nav>

          <div className="site-header-right">
            {/* Install App Button */}
            <button
              className="install-app-pill-btn"
              onClick={() => setShowInstallModal(true)}
              title="Install mobile app on home screen"
            >
              <Smartphone size={14} />
              <span>Get App</span>
            </button>

            <span className="header-pill">
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="ig-icon" style={{ color: '#E1306C' }}>
                <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
                <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
                <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
              </svg>
              <span>4:5 Ready</span>
            </span>
          </div>
        </div>
      </header>

      <InstallAppModal isOpen={showInstallModal} onClose={() => setShowInstallModal(false)} />
    </>
  )
}
