import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { SavedPosesProvider } from './context/SavedPosesContext'
import Navbar from './components/Navbar'
import MobileBottomNav from './components/MobileBottomNav'
import Gallery from './pages/Gallery'
import PhotoGuide from './pages/PhotoGuide'
import CameraCoach from './pages/CameraCoach'

export default function App() {
  return (
    <SavedPosesProvider>
      <BrowserRouter>
        <div className="app-container" style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', background: 'var(--bg-primary)' }}>
          <Navbar />
          <main style={{ flex: 1, width: '100%' }}>
            <Routes>
              <Route path="/" element={<Gallery />} />
              <Route path="/coach" element={<CameraCoach />} />
              <Route path="/camera" element={<Navigate to="/coach" replace />} />
              <Route path="/guide" element={<PhotoGuide />} />
              {/* Any legacy route redirects to the home gallery */}
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </main>
          <MobileBottomNav />
        </div>
      </BrowserRouter>
    </SavedPosesProvider>
  )
}
