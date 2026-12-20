import { X, Sparkles, Smartphone } from 'lucide-react'

interface Props {
  isOpen: boolean
  onClose: () => void
}

export default function PoseCheatSheetModal({ isOpen, onClose }: Props) {
  if (!isOpen) return null

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal cheat-sheet-modal" onClick={e => e.stopPropagation()} style={{ maxWidth: 680, maxHeight: '90vh', overflowY: 'auto' }}>
        <div className="modal-header">
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: 'var(--gold-400)', fontSize: 'var(--text-xs)', fontWeight: 600, letterSpacing: 1, textTransform: 'uppercase' }}>
              <Sparkles size={14} /> Master The Lens
            </div>
            <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 'var(--text-2xl)', marginTop: 4 }}>
              The 5 Golden Rules for Male Instagram Posing
            </h2>
          </div>
          <button className="btn btn-icon btn-ghost" onClick={onClose} aria-label="Close modal">
            <X size={20} />
          </button>
        </div>

        <div className="modal-body" style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-lg)' }}>
          {/* Rule 1 */}
          <div className="rule-card glass-card" style={{ padding: 'var(--space-md)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 6 }}>
              <span className="rule-number-badge">1</span>
              <h3 style={{ fontSize: 'var(--text-base)', fontFamily: 'var(--font-body)', fontWeight: 600, color: 'var(--text-primary)' }}>
                The "Triangle Rule" (Never Glue Arms to Your Sides)
              </h3>
            </div>
            <p style={{ color: 'var(--text-secondary)', fontSize: 'var(--text-sm)', lineHeight: 1.6 }}>
              When your arms press flat against your ribs, you look wider and stiff. Always create "triangles" with your body: hook a thumb in your pocket, touch your watch, lean one elbow on a ledge, or hold a coffee cup.
            </p>
          </div>

          {/* Rule 2 */}
          <div className="rule-card glass-card" style={{ padding: 'var(--space-md)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 6 }}>
              <span className="rule-number-badge">2</span>
              <h3 style={{ fontSize: 'var(--text-base)', fontFamily: 'var(--font-body)', fontWeight: 600, color: 'var(--text-primary)' }}>
                Weight on the Back Foot (Kill the Soldier Stance)
              </h3>
            </div>
            <p style={{ color: 'var(--text-secondary)', fontSize: 'var(--text-sm)', lineHeight: 1.6 }}>
              Equal weight on both feet makes you look like a toy soldier. Shift 70-80% of your weight to your rear leg. Let your front leg relax and extend slightly forward. This automatically drops one hip and creates an easy, masculine posture.
            </p>
          </div>

          {/* Rule 3 */}
          <div className="rule-card glass-card" style={{ padding: 'var(--space-md)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 6 }}>
              <span className="rule-number-badge">3</span>
              <h3 style={{ fontSize: 'var(--text-base)', fontFamily: 'var(--font-body)', fontWeight: 600, color: 'var(--text-primary)' }}>
                Chisel Your Jawline (Forehead Forward & Down)
              </h3>
            </div>
            <p style={{ color: 'var(--text-secondary)', fontSize: 'var(--text-sm)', lineHeight: 1.6 }}>
              To eliminate any double-chin and define your jawline against your neck: push your forehead 1 inch forward toward the camera, then tilt your chin 5 degrees down. Press your tongue against the roof of your mouth.
            </p>
          </div>

          {/* Rule 4 */}
          <div className="rule-card glass-card" style={{ padding: 'var(--space-md)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 6 }}>
              <span className="rule-number-badge">4</span>
              <h3 style={{ fontSize: 'var(--text-base)', fontFamily: 'var(--font-body)', fontWeight: 600, color: 'var(--text-primary)' }}>
                The 2-Second Micro-Movement Rule
              </h3>
            </div>
            <p style={{ color: 'var(--text-secondary)', fontSize: 'var(--text-sm)', lineHeight: 1.6 }}>
              Holding a rigid pose for 10 seconds looks unnatural. Instead, keep moving in slow motion! Take slow deliberate strides, turn your head away then back, fix your jacket collar. Have your photographer shoot <strong>Burst Mode</strong> (burst 5 frames per second).
            </p>
          </div>

          {/* Rule 5 */}
          <div className="rule-card glass-card" style={{ padding: 'var(--space-md)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 6 }}>
              <span className="rule-number-badge">5</span>
              <h3 style={{ fontSize: 'var(--text-base)', fontFamily: 'var(--font-body)', fontWeight: 600, color: 'var(--text-primary)' }}>
                The Phone-Inversion Camera Trick
              </h3>
            </div>
            <p style={{ color: 'var(--text-secondary)', fontSize: 'var(--text-sm)', lineHeight: 1.6 }}>
              Instruct your friend or photographer to flip their smartphone <strong>upside-down</strong> so the lens sits at waist level. Tilt the phone up slightly (5-10 degrees). This dramatically elongates your legs, improves outfit proportions, and gives an imposing, confident look.
            </p>
          </div>

          <div style={{ background: 'rgba(212, 168, 83, 0.08)', border: '1px solid var(--border-gold)', borderRadius: 'var(--radius-md)', padding: 'var(--space-md)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: 'var(--gold-400)', fontWeight: 600, marginBottom: 6 }}>
              <Smartphone size={16} /> Instagram Aspect Ratio Tip
            </div>
            <p style={{ fontSize: 'var(--text-sm)', color: 'var(--text-secondary)', margin: 0 }}>
              Always shoot for <strong>4:5 Vertical Portrait</strong> (1080 x 1350 px). It occupies maximum vertical screen real estate in the Instagram feed, giving your post twice the visibility and stopping power compared to square or landscape photos.
            </p>
          </div>
        </div>

        <div className="modal-footer" style={{ borderTop: '1px solid var(--border-subtle)', padding: 'var(--space-md) var(--space-xl)', display: 'flex', justifyContent: 'flex-end' }}>
          <button className="btn btn-primary" onClick={onClose}>
            Got It, Let's Pose
          </button>
        </div>
      </div>
    </div>
  )
}
