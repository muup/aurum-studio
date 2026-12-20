import { NavLink, useLocation, useNavigate } from 'react-router-dom'
import { Grid, Bookmark, BookOpen, CheckSquare, Camera } from 'lucide-react'
import { useSavedPoses } from '../context/SavedPosesContext'
import './MobileBottomNav.css'

export default function MobileBottomNav() {
  const location = useLocation()
  const navigate = useNavigate()
  const { savedCount } = useSavedPoses()

  const isSavedActive = location.pathname === '/' && location.search.includes('saved=true')
  const isPosesActive = location.pathname === '/' && !location.search.includes('saved=true')
  const isCoachActive = location.pathname === '/coach' || location.pathname === '/camera'
  const isGuideActive = location.pathname === '/guide' && !location.hash.includes('checklist')
  const isChecklistActive = location.pathname === '/guide' && location.hash.includes('checklist')

  const handleChecklistClick = (e: React.MouseEvent) => {
    e.preventDefault()
    if (location.pathname === '/guide') {
      const el = document.getElementById('checklist')
      if (el) {
        el.scrollIntoView({ behavior: 'smooth' })
        window.location.hash = 'checklist'
      }
    } else {
      navigate('/guide#checklist')
    }
  }

  return (
    <nav className="mobile-bottom-nav" aria-label="Mobile Navigation">
      <NavLink
        to="/"
        className={`mobile-tab-btn ${isPosesActive ? 'active' : ''}`}
        aria-label="Poses Feed"
      >
        <div className="tab-icon-wrap">
          <Grid size={21} />
        </div>
        <span className="tab-label">Poses</span>
        {isPosesActive && <span className="tab-active-dot" />}
      </NavLink>

      <NavLink
        to="/?saved=true"
        className={`mobile-tab-btn ${isSavedActive ? 'active' : ''}`}
        aria-label="Saved Poses"
      >
        <div className="tab-icon-wrap">
          <Bookmark size={21} fill={isSavedActive ? 'currentColor' : 'none'} />
          {savedCount > 0 && <span className="mobile-tab-badge">{savedCount}</span>}
        </div>
        <span className="tab-label">Saved</span>
        {isSavedActive && <span className="tab-active-dot" />}
      </NavLink>

      {/* Prominent Live Coach Central Tab */}
      <NavLink
        to="/coach"
        className={`mobile-tab-btn mobile-coach-tab ${isCoachActive ? 'active' : ''}`}
        aria-label="Live Camera Coach"
      >
        <div className="tab-icon-wrap coach-shutter-wrap">
          <Camera size={22} />
        </div>
        <span className="tab-label">Coach</span>
        {isCoachActive && <span className="tab-active-dot" />}
      </NavLink>

      <NavLink
        to="/guide"
        className={`mobile-tab-btn ${isGuideActive ? 'active' : ''}`}
        aria-label="Photography Guide"
      >
        <div className="tab-icon-wrap">
          <BookOpen size={21} />
        </div>
        <span className="tab-label">Guide</span>
        {isGuideActive && <span className="tab-active-dot" />}
      </NavLink>

      <a
        href="/guide#checklist"
        onClick={handleChecklistClick}
        className={`mobile-tab-btn ${isChecklistActive ? 'active' : ''}`}
        aria-label="Pre-Shoot Checklist"
      >
        <div className="tab-icon-wrap">
          <CheckSquare size={21} />
        </div>
        <span className="tab-label">Checklist</span>
        {isChecklistActive && <span className="tab-active-dot" />}
      </a>
    </nav>
  )
}
