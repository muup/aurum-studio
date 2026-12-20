import { useState, useEffect, useMemo } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import {
  Search,
  Bookmark,
  Sparkles,
  Smartphone,
  Copy,
  Check,
  ChevronLeft,
  ChevronRight,
  X,
  Camera,
  Layers,
  HelpCircle,
  Link2,
  SlidersHorizontal,
  RotateCcw,
  BookOpen
} from 'lucide-react'
import { MALE_POSES, type MalePose, CATEGORIES, MOODS, SHOT_TYPES } from '../data/malePoses'
import { useSavedPoses } from '../context/SavedPosesContext'
import PoseCheatSheetModal from '../components/PoseCheatSheetModal'
import './Gallery.css'

type AspectRatioMode = '4-5' | '1-1' | '9-16'

export default function Gallery() {
  const [poses, setPoses] = useState<MalePose[]>(MALE_POSES)
  const [search, setSearch] = useState('')
  const [selectedCategory, setSelectedCategory] = useState<string>('All')
  const [selectedMood, setSelectedMood] = useState<string>('All')
  const [selectedShotType, setSelectedShotType] = useState<string>('All')
  const [aspectRatio, setAspectRatio] = useState<AspectRatioMode>('4-5')
  const [selectedPose, setSelectedPose] = useState<MalePose | null>(null)
  const [showCheatSheet, setShowCheatSheet] = useState(false)
  const [showAddModal, setShowAddModal] = useState(false)
  const [copiedCaptionIdx, setCopiedCaptionIdx] = useState<number | null>(null)
  const [copiedTags, setCopiedTags] = useState(false)

  // Global bookmarks from context
  const { savedIds, toggleBookmark } = useSavedPoses()

  // URL search params for saved filter
  const [searchParams, setSearchParams] = useSearchParams()
  const onlySaved = searchParams.get('saved') === 'true'

  const setOnlySaved = (val: boolean) => {
    if (val) {
      setSearchParams({ saved: 'true' })
    } else {
      setSearchParams({})
    }
  }

  // Custom pose input state
  const [newPoseUrl, setNewPoseUrl] = useState('')
  const [newPoseTitle, setNewPoseTitle] = useState('')
  const [newPoseCategory, setNewPoseCategory] = useState('Streetwear & Casual')

  // Try to load any extra poses from the local backend if available, merging them with MALE_POSES
  useEffect(() => {
    fetch('/api/poses')
      .then(r => (r.ok ? r.json() : null))
      .then(serverPoses => {
        if (Array.isArray(serverPoses) && serverPoses.length > 0) {
          // Merge unique server poses
          setPoses(prev => {
            const existingIds = new Set(prev.map(p => p.id))
            const newFromServer: MalePose[] = serverPoses
              .filter((sp: any) => !existingIds.has(sp.id))
              .map((sp: any) => ({
                id: sp.id,
                title: sp.title || 'Imported Pose',
                subtitle: sp.description ? sp.description.slice(0, 50) : 'Instagram Pose',
                category: sp.category || 'Streetwear & Casual',
                mood: sp.mood || 'Chill & Relaxed',
                difficulty: (sp.difficulty as any) || 'Easy',
                shotType: 'Full Body',
                image_url: sp.image_url,
                description: sp.description || 'Imported pose reference.',
                handsGuide: sp.tips || 'Keep hands natural and relaxed.',
                bodyStance: 'Weight on back leg with slight angle.',
                cameraAngle: 'Waist height, 4:5 vertical framing.',
                commonMistakes: 'Avoid freezing or staring directly into lens.',
                tips: sp.tips || 'Maintain natural posture.',
                tags: sp.tags ? sp.tags.split(',') : ['instagram', 'male pose'],
                captions: ['Moments caught on camera.', 'Everyday aesthetic.'],
                hashtags: ['#mensstyle', '#streetwear', '#poseguide']
              }))
            return [...prev, ...newFromServer]
          })
        }
      })
      .catch(() => {
        // Backend offline: silently use client dataset
      })
  }, [])

  // Filtered poses computation
  const filteredPoses = useMemo(() => {
    return poses.filter(pose => {
      if (onlySaved && !savedIds.has(pose.id)) return false
      if (selectedCategory !== 'All' && pose.category !== selectedCategory) return false
      if (selectedMood !== 'All' && pose.mood !== selectedMood) return false
      if (selectedShotType !== 'All' && pose.shotType !== selectedShotType) return false
      if (search.trim()) {
        const q = search.toLowerCase()
        const matchTitle = pose.title.toLowerCase().includes(q)
        const matchSub = pose.subtitle.toLowerCase().includes(q)
        const matchDesc = pose.description.toLowerCase().includes(q)
        const matchCat = pose.category.toLowerCase().includes(q)
        const matchHands = pose.handsGuide.toLowerCase().includes(q)
        const matchTags = pose.tags.some(t => t.toLowerCase().includes(q))
        if (!matchTitle && !matchSub && !matchDesc && !matchCat && !matchHands && !matchTags) {
          return false
        }
      }
      return true
    })
  }, [poses, onlySaved, savedIds, selectedCategory, selectedMood, selectedShotType, search])

  // Navigation inside detail modal
  const currentIndex = selectedPose ? filteredPoses.findIndex(p => p.id === selectedPose.id) : -1

  const handleNextPose = (e: React.MouseEvent) => {
    e.stopPropagation()
    if (currentIndex >= 0 && currentIndex < filteredPoses.length - 1) {
      setSelectedPose(filteredPoses[currentIndex + 1])
    } else if (filteredPoses.length > 0) {
      setSelectedPose(filteredPoses[0])
    }
  }

  const handlePrevPose = (e: React.MouseEvent) => {
    e.stopPropagation()
    if (currentIndex > 0) {
      setSelectedPose(filteredPoses[currentIndex - 1])
    } else if (filteredPoses.length > 0) {
      setSelectedPose(filteredPoses[filteredPoses.length - 1])
    }
  }

  const handleCopyCaption = (text: string, idx: number) => {
    navigator.clipboard.writeText(text)
    setCopiedCaptionIdx(idx)
    setTimeout(() => setCopiedCaptionIdx(null), 2000)
  }

  const handleCopyTags = (tags: string[]) => {
    navigator.clipboard.writeText(tags.join(' '))
    setCopiedTags(true)
    setTimeout(() => setCopiedTags(false), 2000)
  }

  const handleAddCustomPose = () => {
    if (!newPoseUrl.trim()) return
    const newPose: MalePose = {
      id: Date.now(),
      title: newPoseTitle.trim() || 'Custom Male Pose',
      subtitle: 'User added Instagram reference',
      category: newPoseCategory,
      mood: 'Chill & Relaxed',
      difficulty: 'Easy',
      shotType: 'Full Body',
      image_url: newPoseUrl.trim(),
      description: 'Custom curated pose for your photoshoot inspiration.',
      handsGuide: 'One hand relaxed in pocket, one hand at side.',
      bodyStance: 'Shift weight to back foot for natural lean.',
      cameraAngle: '4:5 vertical framing at waist level.',
      commonMistakes: 'Avoid freezing completely between shots.',
      tips: 'Take multiple shots while moving slightly.',
      tags: ['custom', 'instagram', 'male pose'],
      captions: ['Captured today.', 'New perspectives.'],
      hashtags: ['#mensstyle', '#ootdmen', '#poseguide']
    }

    setPoses(prev => [newPose, ...prev])
    toggleBookmark(newPose.id)
    setNewPoseUrl('')
    setNewPoseTitle('')
    setShowAddModal(false)
  }

  const resetAllFilters = () => {
    setSearch('')
    setSelectedCategory('All')
    setSelectedMood('All')
    setSelectedShotType('All')
    setOnlySaved(false)
  }

  const hasActiveFilters =
    search !== '' ||
    selectedCategory !== 'All' ||
    selectedMood !== 'All' ||
    selectedShotType !== 'All' ||
    onlySaved

  return (
    <div className="gallery-page">
      {/* Hero Header */}
      <header className="gallery-hero">
        <div className="gallery-hero-top">
          <div className="hero-title-group">
            <div className="hero-badge">
              <Sparkles size={13} /> Male Instagram Pose Directory
            </div>
            <h1>
              <span className="gold-text">Aurum</span> Male Poses
            </h1>
            <p className="hero-subtitle">
              The curated gallery of camera-ready male poses, hand placement breakdowns, and Instagram framing.
            </p>
          </div>

          <div className="hero-actions">
            <Link
              to="/guide"
              className="btn btn-secondary"
              title="Learn lighting, camera settings, and how to direct your photographer"
            >
              <BookOpen size={17} />
              <span>How To Shoot Guide</span>
            </Link>

            <button
              className="btn btn-secondary"
              onClick={() => setShowCheatSheet(true)}
              title="Learn the 5 golden rules of male posing"
            >
              <HelpCircle size={17} />
              <span>5 Rules Cheat Sheet</span>
            </button>

            <button
              className={`btn ${onlySaved ? 'btn-primary' : 'btn-secondary'}`}
              onClick={() => setOnlySaved(!onlySaved)}
              title="View only bookmarked poses"
            >
              <Bookmark size={17} fill={onlySaved ? 'currentColor' : 'none'} />
              <span>Saved ({savedIds.size})</span>
            </button>

            <button
              className="btn btn-primary"
              onClick={() => setShowAddModal(true)}
              title="Add a custom photo or Instagram URL"
            >
              <Link2 size={17} />
              <span>Add / Import</span>
            </button>
          </div>
        </div>

        {/* Controls Toolbar */}
        <div className="gallery-controls">
          <div className="controls-main-row">
            {/* Search Bar */}
            <div className="search-bar">
              <Search size={18} className="search-icon" />
              <input
                type="text"
                className="input search-input"
                placeholder="Search poses (e.g. coffee, suit, jacket, walking, wall, stairs)..."
                value={search}
                onChange={e => setSearch(e.target.value)}
              />
              {search && (
                <button
                  className="search-clear-btn"
                  onClick={() => setSearch('')}
                  aria-label="Clear search"
                >
                  <X size={15} />
                </button>
              )}
            </div>

            {/* Instagram Aspect Ratio Switcher */}
            <div className="aspect-ratio-selector">
              <button
                className={`ratio-btn ${aspectRatio === '4-5' ? 'active' : ''}`}
                onClick={() => setAspectRatio('4-5')}
                title="4:5 Vertical Portrait — Instagram Feed Standard"
              >
                <Smartphone size={14} /> 4:5 Feed
              </button>
              <button
                className={`ratio-btn ${aspectRatio === '1-1' ? 'active' : ''}`}
                onClick={() => setAspectRatio('1-1')}
                title="1:1 Square — Profile Grid View"
              >
                <Layers size={14} /> 1:1 Grid
              </button>
              <button
                className={`ratio-btn ${aspectRatio === '9-16' ? 'active' : ''}`}
                onClick={() => setAspectRatio('9-16')}
                title="9:16 Full Screen — Story / Reel Frame"
              >
                <Camera size={14} /> 9:16 Story
              </button>
            </div>
          </div>

          {/* Category Filter Pills */}
          <div className="filter-groups-bar">
            <div className="filter-pills-scroll">
              {CATEGORIES.map(cat => (
                <button
                  key={cat}
                  className={`filter-pill ${selectedCategory === cat ? 'active' : ''}`}
                  onClick={() => setSelectedCategory(cat)}
                >
                  {cat}
                </button>
              ))}
            </div>

            {/* Dropdown Filters (Mood & Shot Type) */}
            <div className="dropdown-filters">
              <div className="dropdown-group">
                <span className="dropdown-label">Vibe:</span>
                <div className="custom-select-wrapper">
                  <select
                    className="custom-select"
                    value={selectedMood}
                    onChange={e => setSelectedMood(e.target.value)}
                  >
                    {MOODS.map(m => (
                      <option key={m} value={m}>
                        {m}
                      </option>
                    ))}
                  </select>
                  <SlidersHorizontal size={12} className="select-arrow" />
                </div>
              </div>

              <div className="dropdown-group">
                <span className="dropdown-label">Shot Framing:</span>
                <div className="custom-select-wrapper">
                  <select
                    className="custom-select"
                    value={selectedShotType}
                    onChange={e => setSelectedShotType(e.target.value)}
                  >
                    {SHOT_TYPES.map(st => (
                      <option key={st} value={st}>
                        {st}
                      </option>
                    ))}
                  </select>
                  <SlidersHorizontal size={12} className="select-arrow" />
                </div>
              </div>

              {hasActiveFilters && (
                <button
                  className="btn btn-ghost btn-sm"
                  onClick={resetAllFilters}
                  style={{ color: 'var(--gold-400)', fontSize: 'var(--text-xs)', gap: 4 }}
                >
                  <RotateCcw size={13} /> Reset Filters
                </button>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* Gallery Stats Header */}
      <div className="gallery-status-bar">
        <div className="status-left">
          <span>Showing <strong className="status-highlight">{filteredPoses.length}</strong> male poses</span>
          {selectedCategory !== 'All' && <span>• Category: <strong>{selectedCategory}</strong></span>}
          {selectedMood !== 'All' && <span>• Vibe: <strong>{selectedMood}</strong></span>}
          {selectedShotType !== 'All' && <span>• Shot: <strong>{selectedShotType}</strong></span>}
          {onlySaved && <span>• <strong>Saved Bookmarks Only</strong></span>}
        </div>
        <div>
          <span>Framing: {aspectRatio === '4-5' ? '4:5 IG Feed' : aspectRatio === '1-1' ? '1:1 Square' : '9:16 Story'}</span>
        </div>
      </div>

      {/* Grid of Poses */}
      {filteredPoses.length === 0 ? (
        <div className="empty-gallery">
          <div className="empty-gallery-icon">
            <Search size={32} />
          </div>
          <h3 style={{ fontFamily: 'var(--font-display)', fontSize: 'var(--text-xl)', marginBottom: 8 }}>
            No male poses match your criteria
          </h3>
          <p style={{ color: 'var(--text-secondary)', fontSize: 'var(--text-sm)', maxWidth: 460, marginBottom: 16 }}>
            {onlySaved
              ? "You haven't bookmarked any poses yet. Click the bookmark icon on any card to save it here for your photoshoot."
              : "Try adjusting your search terms or clearing the selected category and vibe filters."}
          </p>
          <button className="btn btn-primary" onClick={resetAllFilters}>
            Show All Male Poses
          </button>
        </div>
      ) : (
        <div className="poses-grid">
          {filteredPoses.map(pose => {
            const isBookmarked = savedIds.has(pose.id)
            return (
              <article
                key={pose.id}
                className="pose-card"
                onClick={() => setSelectedPose(pose)}
              >
                {/* Media Image with selected Aspect Ratio */}
                <div className={`pose-card-media ratio-${aspectRatio}`}>
                  <img
                    src={pose.image_url}
                    alt={pose.title}
                    loading="lazy"
                  />

                  {/* Top Badges */}
                  <div className="media-badges-top">
                    <span className="card-pill-badge">{pose.shotType}</span>
                    <span className="card-pill-badge" style={{ color: 'var(--gold-300)' }}>{pose.mood}</span>
                  </div>

                  {/* Quick Coach Link Button */}
                  <Link
                    to={`/coach?poseId=${pose.id}`}
                    onClick={e => e.stopPropagation()}
                    className="card-quick-coach-btn"
                    title="Shoot with Live Camera Coach"
                  >
                    <Camera size={13} />
                    <span>Coach</span>
                  </Link>

                  {/* Bookmark Button */}
                  <button
                    className={`bookmark-top-btn ${isBookmarked ? 'active' : ''}`}
                    onClick={e => {
                      e.stopPropagation()
                      toggleBookmark(pose.id)
                    }}
                    aria-label={isBookmarked ? 'Remove bookmark' : 'Bookmark pose'}
                    title={isBookmarked ? 'Saved to bookmarks' : 'Save pose'}
                  >
                    <Bookmark size={17} fill={isBookmarked ? 'currentColor' : 'none'} />
                  </button>
                </div>

                {/* Card Info */}
                <div className="pose-card-content">
                  <h3 className="pose-card-title">{pose.title}</h3>
                  <p className="pose-card-subtitle">{pose.subtitle}</p>

                  {/* Hands Guide Highlight */}
                  <div className="card-hand-tip" title={pose.handsGuide}>
                    <Sparkles size={13} />
                    <span><strong>Hands:</strong> {pose.handsGuide}</span>
                  </div>
                </div>
              </article>
            )
          })}
        </div>
      )}

      {/* Detailed Pose Modal / Mobile Bottom Sheet */}
      {selectedPose && (
        <div className="modal-backdrop" onClick={() => setSelectedPose(null)}>
          <div
            className="modal pose-detail-dialog"
            onClick={e => e.stopPropagation()}
          >
            <div className="sheet-drag-handle" />
            <div className="modal-header">
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <span className="badge">{selectedPose.category}</span>
                <span className="badge" style={{ borderColor: 'var(--border-gold)', color: 'var(--gold-300)' }}>
                  {selectedPose.mood}
                </span>
                <span className="badge">{selectedPose.shotType}</span>
              </div>
              <button
                className="btn btn-icon btn-ghost"
                onClick={() => setSelectedPose(null)}
                aria-label="Close pose detail"
              >
                <X size={20} />
              </button>
            </div>

            <div className="modal-body">
              <div className="pose-detail-grid">
                {/* Left: 4:5 Instagram Framing Preview & Nav */}
                <div className="detail-image-container">
                  <div className="detail-aspect-frame">
                    <img src={selectedPose.image_url} alt={selectedPose.title} />
                    <div className="ig-feed-simulation-tag">
                      <Smartphone size={13} />
                      <span>4:5 Instagram Feed View</span>
                    </div>
                  </div>

                  {/* Prev / Next controls */}
                  <div className="detail-nav-buttons">
                    <button
                      className="btn btn-secondary btn-sm"
                      onClick={handlePrevPose}
                      style={{ flex: 1 }}
                    >
                      <ChevronLeft size={16} /> Previous Pose
                    </button>
                    <button
                      className="btn btn-secondary btn-sm"
                      onClick={handleNextPose}
                      style={{ flex: 1 }}
                    >
                      Next Pose <ChevronRight size={16} />
                    </button>
                  </div>
                </div>

                {/* Right: Detailed Execution Breakdown */}
                <div className="detail-info-pane">
                  <div>
                    <h2 className="detail-title">{selectedPose.title}</h2>
                    <p style={{ color: 'var(--gold-400)', fontSize: 'var(--text-sm)', marginTop: 2, marginBottom: 8 }}>
                      {selectedPose.subtitle}
                    </p>
                    <p className="detail-desc">{selectedPose.description}</p>
                  </div>

                  {/* What to do with your hands */}
                  <div className="detail-hands-box">
                    <h4>
                      <Sparkles size={16} /> What to Do With Your Hands (#1 Problem)
                    </h4>
                    <p>{selectedPose.handsGuide}</p>
                  </div>

                  {/* Body Stance & Camera Angle Breakdown */}
                  <div className="guide-accordion">
                    <div className="guide-item">
                      <div className="guide-item-title">
                        <Smartphone size={14} style={{ color: 'var(--gold-400)' }} />
                        <span>Camera Position for Your Photographer</span>
                      </div>
                      <p className="guide-item-content">{selectedPose.cameraAngle}</p>
                    </div>

                    <div className="guide-item">
                      <div className="guide-item-title">
                        <Layers size={14} style={{ color: 'var(--gold-400)' }} />
                        <span>Body Weight & Stance</span>
                      </div>
                      <p className="guide-item-content">{selectedPose.bodyStance}</p>
                    </div>

                    <div className="guide-item">
                      <div className="guide-item-title">
                        <HelpCircle size={14} style={{ color: '#E06C75' }} />
                        <span>Common Guy Mistake to Avoid</span>
                      </div>
                      <p className="guide-item-content">{selectedPose.commonMistakes}</p>
                    </div>
                  </div>

                  {/* Copyable Instagram Captions */}
                  <div className="caption-generator-box">
                    <div className="caption-header">
                      <span>Curated Instagram Captions</span>
                    </div>
                    {selectedPose.captions.map((caption, idx) => (
                      <div key={idx} className="caption-item">
                        <span>"{caption}"</span>
                        <button
                          className="btn btn-icon copy-mini-btn"
                          onClick={() => handleCopyCaption(caption, idx)}
                          title="Copy caption"
                        >
                          {copiedCaptionIdx === idx ? <Check size={14} color="var(--gold-400)" /> : <Copy size={14} />}
                        </button>
                      </div>
                    ))}
                  </div>

                  {/* Recommended Hashtags */}
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 4 }}>
                      <span style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)', textTransform: 'uppercase', fontWeight: 600 }}>
                        Aesthetic Hashtags
                      </span>
                      <button
                        className="btn btn-ghost btn-sm"
                        onClick={() => handleCopyTags(selectedPose.hashtags)}
                        style={{ fontSize: 11, padding: '2px 8px', color: 'var(--gold-400)' }}
                      >
                        {copiedTags ? <Check size={12} /> : <Copy size={12} />}
                        <span>{copiedTags ? 'Copied All!' : 'Copy Tags'}</span>
                      </button>
                    </div>
                    <div className="tag-cloud">
                      {selectedPose.hashtags.map(tag => (
                        <span key={tag} className="hashtag-pill">{tag}</span>
                      ))}
                    </div>
                  </div>

                  {/* Live Coach & Bookmark Buttons in Modal */}
                  <div style={{ marginTop: 'auto', paddingTop: 'var(--space-md)', display: 'flex', flexDirection: 'column', gap: 10 }}>
                    <Link
                      to={`/coach?poseId=${selectedPose.id}`}
                      className="btn btn-primary"
                      style={{ width: '100%', justifyContent: 'center', padding: '12px 20px', fontSize: 'var(--text-base)' }}
                    >
                      <Camera size={18} />
                      <span>Shoot with Live Camera Coach</span>
                    </Link>

                    <button
                      className={`btn ${savedIds.has(selectedPose.id) ? 'btn-secondary' : 'btn-ghost'}`}
                      style={{ width: '100%', borderColor: 'var(--border-gold)' }}
                      onClick={() => toggleBookmark(selectedPose.id)}
                    >
                      <Bookmark size={16} fill={savedIds.has(selectedPose.id) ? 'currentColor' : 'none'} />
                      <span>{savedIds.has(selectedPose.id) ? 'Saved to Your Photoshoot Moodboard' : 'Save Pose to Favorites'}</span>
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* Mobile Sticky Quick Action Bar */}
            <div className="mobile-sheet-action-bar">
              <Link
                to={`/coach?poseId=${selectedPose.id}`}
                className="btn btn-primary btn-lg"
                style={{ flex: 1.2, textDecoration: 'none', justifyContent: 'center' }}
              >
                <Camera size={18} />
                <span>Live Coach</span>
              </Link>
              <button
                className="btn btn-secondary btn-lg"
                style={{ flex: 1 }}
                onClick={() => handleCopyCaption(selectedPose.captions[0], 0)}
              >
                {copiedCaptionIdx === 0 ? <Check size={18} /> : <Copy size={18} />}
                <span>Caption</span>
              </button>
              <button
                className={`btn btn-lg ${savedIds.has(selectedPose.id) ? 'btn-primary' : 'btn-secondary'}`}
                onClick={() => toggleBookmark(selectedPose.id)}
                title={savedIds.has(selectedPose.id) ? 'Saved' : 'Save'}
              >
                <Bookmark size={20} fill={savedIds.has(selectedPose.id) ? 'currentColor' : 'none'} />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Add / Import Custom Pose Modal */}
      {showAddModal && (
        <div className="modal-backdrop" onClick={() => setShowAddModal(false)}>
          <div className="modal" onClick={e => e.stopPropagation()} style={{ maxWidth: 480 }}>
            <div className="modal-header">
              <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 'var(--text-xl)' }}>
                Add Custom Male Pose
              </h2>
              <button className="btn btn-icon btn-ghost" onClick={() => setShowAddModal(false)}>
                <X size={20} />
              </button>
            </div>
            <div className="modal-body" style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-md)' }}>
              <p style={{ color: 'var(--text-secondary)', fontSize: 'var(--text-sm)', margin: 0 }}>
                Paste any image URL or Instagram photo link to add it directly to your personal male pose collection.
              </p>
              <div className="input-group">
                <label>Photo or Image URL</label>
                <input
                  type="url"
                  className="input"
                  placeholder="https://images.unsplash.com/... or https://..."
                  value={newPoseUrl}
                  onChange={e => setNewPoseUrl(e.target.value)}
                />
              </div>
              <div className="input-group">
                <label>Pose Title (Optional)</label>
                <input
                  type="text"
                  className="input"
                  placeholder="e.g. Leather Jacket Sidewalk Stroll"
                  value={newPoseTitle}
                  onChange={e => setNewPoseTitle(e.target.value)}
                />
              </div>
              <div className="input-group">
                <label>Category</label>
                <select
                  className="input"
                  value={newPoseCategory}
                  onChange={e => setNewPoseCategory(e.target.value)}
                >
                  {CATEGORIES.filter(c => c !== 'All').map(c => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </div>
              <button
                className="btn btn-primary btn-lg"
                onClick={handleAddCustomPose}
                disabled={!newPoseUrl.trim()}
                style={{ width: '100%', marginTop: 'var(--space-sm)' }}
              >
                Add to My Gallery
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Cheat Sheet Modal */}
      <PoseCheatSheetModal
        isOpen={showCheatSheet}
        onClose={() => setShowCheatSheet(false)}
      />
    </div>
  )
}
