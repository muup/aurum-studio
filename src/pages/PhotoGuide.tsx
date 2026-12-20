import { useState } from 'react'
import { Link } from 'react-router-dom'
import {
  Maximize2,
  Copy,
  Check,
  Camera,
  CheckSquare,
  Square,
  ArrowRight,
  Sparkles,
  AlertTriangle,
  Lightbulb,
  Compass,
  Eye,
  Sliders,
  ShieldCheck,
  Layers
} from 'lucide-react'
import './PhotoGuide.css'

export default function PhotoGuide() {
  const [copiedBrief, setCopiedBrief] = useState(false)
  const [activeComparison, setActiveComparison] = useState<'focal' | 'angle' | 'exposure'>('focal')

  // Interactive Checklist State
  const [checklist, setChecklist] = useState({
    lensClean: false,
    emptyPockets: false,
    telephotoSelected: false,
    phoneInverted: false,
    underexposeSet: false,
    propReady: false,
    jawEngaged: false,
  })

  const toggleCheck = (key: keyof typeof checklist) => {
    setChecklist(prev => ({ ...prev, [key]: !prev[key] }))
  }

  const completedCount = Object.values(checklist).filter(Boolean).length
  const totalCount = Object.keys(checklist).length

  const photographerBriefText = `Hey! Quick favor when taking this photo:
1. Flip the phone upside-down and hold it around your waist or belt level.
2. Put my shoes right near the bottom line of your screen grid.
3. Keep the phone completely straight (don't tilt it forward or backward).
4. Tap on my chest to focus, drag the little sun down slightly, and hold the shutter for burst mode while I walk or move! Thanks!`

  const handleCopyBrief = () => {
    navigator.clipboard.writeText(photographerBriefText)
    setCopiedBrief(true)
    setTimeout(() => setCopiedBrief(false), 2500)
  }

  return (
    <div className="guide-page">
      {/* Hero Section */}
      <section className="guide-hero">
        <div className="hero-kicker">
          <Sparkles size={14} /> Masterclass & Field Guide
        </div>
        <h1 className="guide-hero-title">
          How to Shoot <span className="gold-text">Magazine-Quality</span> Photos on Your Phone
        </h1>
        <p className="guide-hero-subtitle">
          The researched, technical blueprint for men. Eliminate awkward angles, fix smartphone lens distortion, direct your photographer, and master lighting for Instagram.
        </p>

        {/* Quick jump navigation chips */}
        <div className="guide-quick-nav">
          <Link to="/coach" className="quick-chip" style={{ background: 'var(--gradient-gold)', color: '#0F0D0A', fontWeight: 700, borderColor: 'var(--gold-300)' }}>
            📸 Launch Live Camera Coach
          </Link>
          <a href="#camera-setup" className="quick-chip">📱 1. Camera Settings & 2x Rule</a>
          <a href="#lighting" className="quick-chip">☀️ 2. Lighting Mastery</a>
          <a href="#brief" className="quick-chip">🗣️ 3. Directing Your Photographer</a>
          <a href="#composition" className="quick-chip">🎨 4. 4:5 Instagram Composition</a>
          <a href="#proportions" className="quick-chip">📐 5. 5'4" Lean Build Blueprint</a>
          <a href="#checklist" className="quick-chip">✅ 6. Pre-Shoot Checklist</a>
        </div>
      </section>

      {/* SECTION 1: The Camera Setup & 2x Trap */}
      <section id="camera-setup" className="guide-section">
        <div className="section-header">
          <div className="section-number">01</div>
          <div>
            <h2 className="section-title">The Smartphone Camera Setup</h2>
            <p className="section-tagline">Why default phone settings ruin male portraits and how to fix them in 10 seconds.</p>
          </div>
        </div>

        <div className="guide-grid-2">
          {/* Card 1: The 2x / 3x Rule */}
          <div className="guide-card glass-card">
            <div className="card-top-icon">
              <Camera size={22} />
            </div>
            <h3>The 2x / 3x Focal Length Rule</h3>
            <p className="guide-card-p">
              <strong>The Trap:</strong> The default <strong>1x camera lens</strong> on smartphones is an ultra-wide 24mm equivalent. When shooting people close-up with 1x, it creates severe "barrel distortion": your nose looks 20% larger, edges stretch, and your shoulders appear narrow and sloped.
            </p>
            <div className="pro-callout">
              <Lightbulb size={16} />
              <span><strong>The Pro Fix:</strong> Step back 6 to 10 feet and switch to <strong>2x</strong> (approx. 50mm) or <strong>3x</strong> (approx. 77mm). This compresses the background, broadens your shoulders, and keeps facial anatomy proportionally true.</span>
            </div>
          </div>

          {/* Card 2: Exposure Slider */}
          <div className="guide-card glass-card">
            <div className="card-top-icon">
              <Sliders size={22} />
            </div>
            <h3>Underexpose by -0.3 to -0.7 EV</h3>
            <p className="guide-card-p">
              <strong>The Trap:</strong> Smartphone AI tries to make everything aggressively bright, blowing out highlights and making skin look pasty and garments look flat.
            </p>
            <div className="pro-callout">
              <Lightbulb size={16} />
              <span><strong>The Pro Fix:</strong> Tap the screen to focus on your clothing, then drag the yellow sun icon DOWN slightly (-0.3 to -0.7 EV). This deepens rich shadows, brings out cashmere and raw denim textures, and creates an expensive editorial tone.</span>
            </div>
          </div>
        </div>

        {/* === VISUAL TUTORIAL: 2x Zoom & Low Angle in Action === */}
        <div className="tutorial-image-panel glass-card">
          <div className="tutorial-panel-header">
            <Camera size={16} />
            <span>Tutorial: 2x Zoom + Inverted Phone — The Result</span>
          </div>
          <div className="tutorial-image-grid">
            <div className="tutorial-img-item">
              <img
                src="/pose-images/pose_01_crosswalk_stride.jpg"
                alt="2x zoom crosswalk stride tutorial example"
                className="tutorial-img"
              />
              <div className="tutorial-img-caption">
                <span className="tut-badge good">✓ 2x Telephoto</span>
                Background compresses naturally, legs elongate, outfit stays sharp
              </div>
            </div>
            <div className="tutorial-img-item">
              <img
                src="/pose-images/pose_12_half_turn.jpg"
                alt="Inverted phone low angle tutorial example"
                className="tutorial-img"
              />
              <div className="tutorial-img-caption">
                <span className="tut-badge good">✓ Inverted Phone (Knee Level)</span>
                Camera lens at hip height — legs look dramatically longer, city stays in frame
              </div>
            </div>
          </div>
          <p className="tutorial-note">
            📌 <strong>Key difference:</strong> Both photos above were shot with the phone flipped upside-down at waist height, using 2x zoom from ~8 feet away. Notice how vertical lines (buildings, crosswalk stripes) stay perfectly straight.
          </p>
        </div>

        {/* Interactive Comparison Tabs */}

        <div className="interactive-comparison-widget glass-card">
          <div className="widget-header">
            <h4><Eye size={18} /> Interactive Rule Breakdown</h4>
            <div className="tab-pill-group">
              <button
                className={`tab-pill ${activeComparison === 'focal' ? 'active' : ''}`}
                onClick={() => setActiveComparison('focal')}
              >
                1x Wide vs 2x Telephoto
              </button>
              <button
                className={`tab-pill ${activeComparison === 'angle' ? 'active' : ''}`}
                onClick={() => setActiveComparison('angle')}
              >
                Chest Height vs Inverted Waist
              </button>
              <button
                className={`tab-pill ${activeComparison === 'exposure' ? 'active' : ''}`}
                onClick={() => setActiveComparison('exposure')}
              >
                Auto Exposure vs -0.5 EV
              </button>
            </div>
          </div>

          <div className="comparison-content">
            {activeComparison === 'focal' && (
              <div className="comparison-grid">
                <div className="comparison-column mistake-col">
                  <div className="col-status"><AlertTriangle size={15} /> 1x Default (Wide Angle)</div>
                  <ul>
                    <li>Stretches edges and limbs near the corners of the frame</li>
                    <li>Nose and center of face appear magnified</li>
                    <li>Shoulders appear narrower and recede into background</li>
                    <li>Background looks deep, chaotic, and distracting</li>
                  </ul>
                </div>
                <div className="comparison-column pro-col">
                  <div className="col-status"><ShieldCheck size={15} /> 2x or 3x Optical Zoom</div>
                  <ul>
                    <li>Background compresses close behind you with natural blur</li>
                    <li>Shoulders square up, creating a strong athletic silhouette</li>
                    <li>Facial features retain natural handsome proportions</li>
                    <li>Outfit textures and silhouette pop crisply</li>
                  </ul>
                </div>
              </div>
            )}

            {activeComparison === 'angle' && (
              <div className="comparison-grid">
                <div className="comparison-column mistake-col">
                  <div className="col-status"><AlertTriangle size={15} /> Chest / Eye Level</div>
                  <ul>
                    <li>Camera tilts down toward your feet</li>
                    <li>Makes legs appear shorter and torso disproportionately long</li>
                    <li>Background tilts backward awkwardly</li>
                    <li>Looks like a casual snapshot taken by a bystander</li>
                  </ul>
                </div>
                <div className="comparison-column pro-col">
                  <div className="col-status"><ShieldCheck size={15} /> Inverted Phone at Waist Level</div>
                  <ul>
                    <li>Lenses sit at hip height; camera tilts up 5 degrees</li>
                    <li>Elongates legs by 2–3 inches naturally</li>
                    <li>Keeps architecture, pillars, and doorways completely vertical</li>
                    <li>Commanding, confident, editorial street presence</li>
                  </ul>
                </div>
              </div>
            )}

            {activeComparison === 'exposure' && (
              <div className="comparison-grid">
                <div className="comparison-column mistake-col">
                  <div className="col-status"><AlertTriangle size={15} /> Default Phone Exposure</div>
                  <ul>
                    <li>Over-brightens the scene to average out gray</li>
                    <li>Sky gets completely blown out to pure white</li>
                    <li>Black or navy clothing looks faded and washed out</li>
                    <li>Skin tones look pale and lose contrast</li>
                  </ul>
                </div>
                <div className="comparison-column pro-col">
                  <div className="col-status"><ShieldCheck size={15} /> Drag Sun Down (-0.5 EV)</div>
                  <ul>
                    <li>Rich, velvety blacks and deep charcoal tones</li>
                    <li>Sky retains vibrant blue or golden hour colors</li>
                    <li>Highlights on jawline and cheekbones stay controlled</li>
                    <li>Instant cinematic, high-fashion magazine aesthetic</li>
                  </ul>
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* SECTION 2: Lighting Mastery */}
      <section id="lighting" className="guide-section">
        <div className="section-header">
          <div className="section-number">02</div>
          <div>
            <h2 className="section-title">Lighting: The Secret to Chiseled Depth</h2>
            <p className="section-tagline">How to work with daylight so you never end up with raccoon eyes or blown-out skin.</p>
          </div>
        </div>

        <div className="lighting-cards-grid">
          {/* Technique 1 */}
          <div className="lighting-card glass-card">
            <div className="lighting-badge">#1 Secret</div>
            <h3>The Open Shade Technique</h3>
            <p>
              The most reliable lighting in street photography. Stand directly under the edge of building shade, an awning, or an alleyway entrance, <strong>facing outward toward the open sky</strong>.
            </p>
            <div className="lighting-tip">
              <strong>Why it works:</strong> The overhead roof blocks harsh top-down sun (no eye shadows), while the open horizon acts as a massive natural softbox light filling your face evenly.
            </div>
          </div>

          {/* Technique 2 */}
          <div className="lighting-card glass-card">
            <div className="lighting-badge">Masculine Jawline</div>
            <h3>45° Window Light (Rembrandt Effect)</h3>
            <p>
              When shooting indoors at a cafe or lounge, position yourself so a large window hits one side of your face at a 45-degree angle.
            </p>
            <div className="lighting-tip">
              <strong>Why it works:</strong> Creates gentle falloff shadow on the opposite cheek. This shadow chisels the jawline and gives your face 3D dimensional depth instead of a flat passport look.
            </div>
          </div>

          {/* Technique 3 */}
          <div className="lighting-card glass-card">
            <div className="lighting-badge">Magic Times</div>
            <h3>Golden Hour vs. Blue Hour</h3>
            <p>
              <strong>Golden Hour (20 min before sunset):</strong> Shoot with the sun slightly behind your shoulder. It wraps hair and coat collars in a glowing amber rim.
            </p>
            <div className="lighting-tip">
              <strong>Blue Hour (15 min after sunset):</strong> Electric cool blue sky with warm urban streetlights. Unbeatable for tailored suits, trench coats, and sleek nightlife aesthetics.
            </div>
          </div>

          {/* Technique 4 */}
          <div className="lighting-card glass-card">
            <div className="lighting-badge">Emergency Fix</div>
            <h3>Shooting in Harsh Midday Sun (12 PM)</h3>
            <p>
              If you have to shoot during peak sun, never face directly into it (you'll squint) and never shoot top-down (dark eye sockets).
            </p>
            <div className="lighting-tip">
              <strong>The Fix:</strong> Put on stylish dark sunglasses, turn your back to the sun (backlit), and have the photographer expose for your face.
            </div>
          </div>
        </div>

        {/* === VISUAL TUTORIAL: Lighting Examples === */}
        <div className="tutorial-image-panel glass-card">
          <div className="tutorial-panel-header">
            <Lightbulb size={16} />
            <span>Tutorial: See Lighting Techniques in Action</span>
          </div>
          <div className="tutorial-image-grid tutorial-image-grid--3">
            <div className="tutorial-img-item">
              <img
                src="/pose-images/pose_08_reading_cafe.jpg"
                alt="45 degree window Rembrandt lighting tutorial"
                className="tutorial-img"
              />
              <div className="tutorial-img-caption">
                <span className="tut-badge good">✓ 45° Window Light</span>
                Soft Rembrandt falloff sculpts the jawline from the left. One side lit, one side shadowed — instant editorial depth.
              </div>
            </div>
            <div className="tutorial-img-item">
              <img
                src="/pose-images/pose_07_rooftop_view.jpg"
                alt="Golden hour rim light tutorial"
                className="tutorial-img"
              />
              <div className="tutorial-img-caption">
                <span className="tut-badge good">✓ Golden Hour Rim Light</span>
                Warm amber glow wraps the hoodie and shoulders. The last 20 minutes before sunset produce this orange-gold edge.
              </div>
            </div>
            <div className="tutorial-img-item">
              <img
                src="/pose-images/pose_09_jacket_shoulder.jpg"
                alt="Blue hour city light tutorial"
                className="tutorial-img"
              />
              <div className="tutorial-img-caption">
                <span className="tut-badge good">✓ Blue Hour / Overcast</span>
                Cool city light with no harsh shadows — perfect for suits, dark outfits, and symmetrical architecture shots.
              </div>
            </div>
          </div>
          <p className="tutorial-note">
            📌 <strong>Pro tip:</strong> Notice how none of these shots have harsh overhead noon shadows under the eyes or nose. The light always comes from the side or slightly in front — never directly above.
          </p>
        </div>
      </section>

      {/* SECTION 3: The Photographer Brief */}

      <section id="brief" className="guide-section">
        <div className="section-header">
          <div className="section-number">03</div>
          <div>
            <h2 className="section-title">The "Photographer Brief"</h2>
            <p className="section-tagline">How to get anyone (friend, partner, or stranger) to take a 10/10 shot of you in 30 seconds.</p>
          </div>
        </div>

        <div className="brief-container glass-card">
          <div className="brief-explanation">
            <h3>The Golden 4-Sentence Rule</h3>
            <p>
              The biggest reason guys get bad photos isn't how they look—it's that whoever is holding the phone holds it at chest height, stands 2 feet away, and snaps one blurry photo.
            </p>
            <p>
              Send this exact message or read these 4 instructions to your friend before handing over your phone:
            </p>

            <div className="brief-speech-bubble">
              <div className="bubble-header">
                <span>Copyable Photographer Script</span>
                <button className="copy-brief-btn" onClick={handleCopyBrief}>
                  {copiedBrief ? (
                    <>
                      <Check size={14} /> Copied to Clipboard!
                    </>
                  ) : (
                    <>
                      <Copy size={14} /> Copy Script
                    </>
                  )}
                </button>
              </div>
              <pre className="brief-text-block">{photographerBriefText}</pre>
            </div>
          </div>

          <div className="solo-shooter-box">
            <h4><Compass size={18} /> Shooting Solo? Use The 4K Video Hack</h4>
            <p>
              Don't sprint back and forth with a 10-second timer. Set your phone on a mini-tripod or ledge, switch to <strong>4K 60fps Video</strong>, and hit record.
            </p>
            <p>
              Slowly move through 4 to 5 poses over 40 seconds (walking, adjusting jacket, looking away). Afterwards, scrub through the video and take high-resolution frame grabs. 4K video frames yield crisp 8-megapixel photos!
            </p>
          </div>
        </div>
      </section>

      {/* SECTION 4: Instagram 4:5 Composition */}
      <section id="composition" className="guide-section">
        <div className="section-header">
          <div className="section-number">04</div>
          <div>
            <h2 className="section-title">Composition & Negative Space</h2>
            <p className="section-tagline">Framing rules engineered specifically for the Instagram feed algorithm.</p>
          </div>
        </div>

        <div className="guide-grid-3">
          <div className="guide-card glass-card">
            <div className="card-top-icon">
              <Maximize2 size={20} />
            </div>
            <h3>Why 4:5 Always Beats 1:1 & 16:9</h3>
            <p className="guide-card-p">
              A 4:5 vertical portrait (1080 x 1350 px) occupies <strong>78% more screen real estate</strong> than a 1:1 square when users scroll their feed. More screen presence stops the thumb, increases dwell time, and triggers Instagram's reach algorithm.
            </p>
          </div>

          <div className="guide-card glass-card">
            <div className="card-top-icon">
              <Layers size={20} />
            </div>
            <h3>The 40% Negative Space Rule</h3>
            <p className="guide-card-p">
              Leave the top 35–40% of the photo clean (open sky, textured concrete wall, or minimal architectural facade). Framing yourself in the lower two-thirds makes the image look like a high-end designer lookbook rather than a cramped selfie.
            </p>
          </div>

          <div className="guide-card glass-card">
            <div className="card-top-icon">
              <Compass size={20} />
            </div>
            <h3>Leading Lines & Depth</h3>
            <p className="guide-card-p">
              Position yourself along crosswalk stripes, staircase handrails, brick alleyways, or bridge beams. These natural lines guide the viewer's eye straight toward your outfit and silhouette.
            </p>
          </div>
        </div>

        {/* === VISUAL TUTORIAL: 4:5 Framing & Negative Space === */}
        <div className="tutorial-image-panel glass-card">
          <div className="tutorial-panel-header">
            <Maximize2 size={16} />
            <span>Tutorial: 4:5 Ratio & Negative Space Composition</span>
          </div>
          <div className="tutorial-image-grid tutorial-image-grid--3">
            <div className="tutorial-img-item">
              <div className="tutorial-img-wrap">
                <img
                  src="/pose-images/pose_02_wall_lean.jpg"
                  alt="40 percent negative space tutorial example"
                  className="tutorial-img"
                />
                <div className="viewfinder-overlay">
                  <div className="viewfinder-crosshair" />
                  <span className="viewfinder-ratio-tag">4:5</span>
                </div>
              </div>
              <div className="tutorial-img-caption">
                <span className="tut-badge good">✓ 40% Negative Space</span>
                Upper 40% clean concrete texture; model grounded in lower two-thirds. Creates an expensive, breathing editorial feel.
              </div>
            </div>

            <div className="tutorial-img-item">
              <div className="tutorial-img-wrap">
                <img
                  src="/pose-images/pose_11_architectural_frame.jpg"
                  alt="Architectural symmetry and framing tutorial"
                  className="tutorial-img"
                />
                <div className="viewfinder-overlay">
                  <div className="viewfinder-crosshair" />
                  <span className="viewfinder-ratio-tag">4:5</span>
                </div>
              </div>
              <div className="tutorial-img-caption">
                <span className="tut-badge good">✓ Architectural Framing</span>
                Pillars frame the lean silhouette dead center. Symmetrical vertical lines draw direct focus to the outfit.
              </div>
            </div>

            <div className="tutorial-img-item">
              <div className="tutorial-img-wrap">
                <img
                  src="/pose-images/pose_01_crosswalk_stride.jpg"
                  alt="Leading lines street tutorial"
                  className="tutorial-img"
                />
                <div className="viewfinder-overlay">
                  <div className="viewfinder-crosshair" />
                  <span className="viewfinder-ratio-tag">4:5</span>
                </div>
              </div>
              <div className="tutorial-img-caption">
                <span className="tut-badge good">✓ Ground Leading Lines</span>
                White crosswalk lines create diagonal depth leading right to the moving sneakers and elongated stride.
              </div>
            </div>
          </div>
          <p className="tutorial-note">
            📌 <strong>Feed secret:</strong> Keep shoes within 5% of the bottom screen edge and leave 35–40% open air/architecture above. This single composition rule makes any height look statuesque on Instagram.
          </p>
        </div>
      </section>

      {/* SECTION 5: The 5'4" Slender Model Proportion Blueprint */}
      <section id="proportions" className="guide-section">
        <div className="section-header">
          <div className="section-number">05</div>
          <div>
            <h2 className="section-title">The 5'4" Slender Proportion Blueprint</h2>
            <p className="section-tagline">Angles, posture, and styling geometry tailored specifically for lean, 5'4" builds to look statuesque on camera.</p>
          </div>
        </div>

        <div className="guide-grid-2">
          <div className="guide-card glass-card">
            <div className="card-top-icon">
              <Layers size={22} />
            </div>
            <h3>1. The 70/30 Leg-to-Torso Ratio</h3>
            <p className="guide-card-p">
              When you have a lean, 5'4" frame, visual waist placement determines everything. Tuck shirts or wear jackets that end precisely at the belt line. This creates the visual illusion of 70% legs and 30% torso, making you read as significantly taller on camera.
            </p>
            <div className="pro-callout">
              <Lightbulb size={16} />
              <span><strong>Actionable Tip:</strong> Avoid longline tees or oversized hoodies that drape past mid-thigh, as they visually cut leg length in half.</span>
            </div>
          </div>

          <div className="guide-card glass-card">
            <div className="card-top-icon">
              <Compass size={22} />
            </div>
            <h3>2. Asymmetrical Leg Stride (The Forward Extension)</h3>
            <p className="guide-card-p">
              Standing with feet parallel shoulder-width apart squares your silhouette into a block. Always stagger your stance: extend one foot 6–8 inches forward toward the camera edge and transfer 80% of your weight to the back foot.
            </p>
            <div className="pro-callout">
              <Lightbulb size={16} />
              <span><strong>Actionable Tip:</strong> The forward leg creates a continuous leading diagonal that naturally elongates your vertical silhouette.</span>
            </div>
          </div>
        </div>

        {/* Visual proportion tutorial */}
        <div className="tutorial-image-panel glass-card">
          <div className="tutorial-panel-header">
            <ShieldCheck size={16} />
            <span>Tutorial: Proportion Mastery in Practice</span>
          </div>
          <div className="tutorial-image-grid">
            <div className="tutorial-img-item">
              <div className="tutorial-img-wrap">
                <img
                  src="/pose-images/pose_10_hands_in_pockets.jpg"
                  alt="Proportion tutorial hands in pockets"
                  className="tutorial-img"
                />
                <div className="viewfinder-overlay">
                  <span className="viewfinder-ratio-tag">ELONGATED</span>
                </div>
              </div>
              <div className="tutorial-img-caption">
                <span className="tut-badge good">✓ Standing Line Mastery</span>
                Belt-level framing + thumbs-hooked waist definition. Notice how clean ankle breaks and upright posture create an effortless, tall presence.
              </div>
            </div>

            <div className="tutorial-img-item">
              <div className="tutorial-img-wrap">
                <img
                  src="/pose-images/pose_13_seated_steps.jpg"
                  alt="Seated proportion tutorial"
                  className="tutorial-img"
                />
                <div className="viewfinder-overlay">
                  <span className="viewfinder-ratio-tag">BALANCED</span>
                </div>
              </div>
              <div className="tutorial-img-caption">
                <span className="tut-badge good">✓ Seated Figure-4 Angle</span>
                Seated posing equalizes height differences completely. Crossing one ankle over the knee creates sharp geometry and showcases shoe/trouser drape.
              </div>
            </div>
          </div>
          <p className="tutorial-note">
            📌 <strong>Pro summary:</strong> When shooting lean, 5'4" silhouettes, never photograph from above eye level. The camera should always be at belt level or knee level, tilted slightly upward.
          </p>
        </div>
      </section>

      {/* SECTION 6: Interactive 60-Second Checklist */}
      <section id="checklist" className="guide-section">
        <div className="section-header">
          <div className="section-number">06</div>
          <div>
            <h2 className="section-title">The 60-Second Pre-Shoot Checklist</h2>
            <p className="section-tagline">Run through these 7 points right before the shutter clicks.</p>
          </div>
        </div>

        <div className="checklist-container glass-card">
          <div className="checklist-progress-bar-wrap">
            <div className="checklist-status-text">
              <span>Readiness Score: <strong>{completedCount} of {totalCount} Completed</strong></span>
              <span className="checklist-percent">{Math.round((completedCount / totalCount) * 100)}%</span>
            </div>
            <div className="progress-track">
              <div
                className="progress-fill"
                style={{ width: `${(completedCount / totalCount) * 100}%` }}
              />
            </div>
          </div>

          <div className="checklist-items-grid">
            <div
              className={`checklist-item ${checklist.lensClean ? 'done' : ''}`}
              onClick={() => toggleCheck('lensClean')}
            >
              {checklist.lensClean ? <CheckSquare size={20} className="check-icon" /> : <Square size={20} className="uncheck-icon" />}
              <div>
                <strong>1. Wipe camera lens on your shirt</strong>
                <p>Pocket lint and skin oils cause fuzzy light streaks and blurry photos.</p>
              </div>
            </div>

            <div
              className={`checklist-item ${checklist.emptyPockets ? 'done' : ''}`}
              onClick={() => toggleCheck('emptyPockets')}
            >
              {checklist.emptyPockets ? <CheckSquare size={20} className="check-icon" /> : <Square size={20} className="uncheck-icon" />}
              <div>
                <strong>2. Empty all front pockets</strong>
                <p>Bulky phone and key shapes ruin the clean drape of trousers and suits.</p>
              </div>
            </div>

            <div
              className={`checklist-item ${checklist.telephotoSelected ? 'done' : ''}`}
              onClick={() => toggleCheck('telephotoSelected')}
            >
              {checklist.telephotoSelected ? <CheckSquare size={20} className="check-icon" /> : <Square size={20} className="uncheck-icon" />}
              <div>
                <strong>3. Select 2x or 3x telephoto mode</strong>
                <p>Step back to eliminate wide-angle barrel distortion.</p>
              </div>
            </div>

            <div
              className={`checklist-item ${checklist.phoneInverted ? 'done' : ''}`}
              onClick={() => toggleCheck('phoneInverted')}
            >
              {checklist.phoneInverted ? <CheckSquare size={20} className="check-icon" /> : <Square size={20} className="uncheck-icon" />}
              <div>
                <strong>4. Invert phone to waist height</strong>
                <p>Hold phone upside down to elongate legs and keep verticals straight.</p>
              </div>
            </div>

            <div
              className={`checklist-item ${checklist.underexposeSet ? 'done' : ''}`}
              onClick={() => toggleCheck('underexposeSet')}
            >
              {checklist.underexposeSet ? <CheckSquare size={20} className="check-icon" /> : <Square size={20} className="uncheck-icon" />}
              <div>
                <strong>5. Drag exposure sun down (-0.5 EV)</strong>
                <p>Preserves fabric weave textures and prevents blown-out sky highlights.</p>
              </div>
            </div>

            <div
              className={`checklist-item ${checklist.propReady ? 'done' : ''}`}
              onClick={() => toggleCheck('propReady')}
            >
              {checklist.propReady ? <CheckSquare size={20} className="check-icon" /> : <Square size={20} className="uncheck-icon" />}
              <div>
                <strong>6. Ready 1 functional prop</strong>
                <p>Coffee cup, sunglasses, bag strap, or watch to immediately cure awkward hands.</p>
              </div>
            </div>

            <div
              className={`checklist-item ${checklist.jawEngaged ? 'done' : ''}`}
              onClick={() => toggleCheck('jawEngaged')}
            >
              {checklist.jawEngaged ? <CheckSquare size={20} className="check-icon" /> : <Square size={20} className="uncheck-icon" />}
              <div>
                <strong>7. Tongue to roof of mouth</strong>
                <p>Forehead forward 1 inch, chin down 5 degrees, tongue pressed up to define jawline.</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Call to Action to return to Gallery */}
      <section className="guide-cta-section glass-card">
        <div className="cta-content">
          <div className="cta-icon-badge">
            <Camera size={24} />
          </div>
          <h2>Ready to Put These Photography Rules Into Practice?</h2>
          <p>
            Explore our curated gallery of 30 male poses for Instagram, complete with hand placement cues, camera angles, and copyable captions.
          </p>
          <Link to="/" className="btn btn-primary btn-lg cta-btn">
            <span>Explore The Male Pose Gallery</span>
            <ArrowRight size={18} />
          </Link>
        </div>
      </section>
    </div>
  )
}
