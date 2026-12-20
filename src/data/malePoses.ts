export interface MalePose {
  id: number
  title: string
  subtitle: string
  category: string
  mood: string
  difficulty: 'Easy' | 'Medium' | 'Hard'
  shotType: 'Full Body' | 'Half Body' | 'Close-Up' | 'Candid Motion'
  image_url: string
  description: string
  handsGuide: string
  bodyStance: string
  cameraAngle: string
  commonMistakes: string
  tips: string
  tags: string[]
  captions: string[]
  hashtags: string[]
}

export const CATEGORIES = [
  'All',
  'Streetwear & Casual',
  'Walking & In-Motion',
  'Wall & Architecture',
  'Sitting & Steps',
  'Sartorial & Suits',
  'Cafe & Lifestyle',
  'Golden Hour & Moody',
  'Details & Accessories',
] as const

export const MOODS = [
  'All',
  'Chill & Relaxed',
  'Confident & Bold',
  'Old Money Classic',
  'Moody & Mysterious',
  'Candid & Natural',
  'Editorial Fashion',
] as const

export const SHOT_TYPES = [
  'All',
  'Full Body',
  'Half Body',
  'Close-Up',
  'Candid Motion',
] as const

export const MALE_POSES: MalePose[] = [
  {
    id: 1,
    title: 'The Crosswalk Stride',
    subtitle: 'Dynamic in-motion street photo',
    category: 'Walking & In-Motion',
    mood: 'Confident & Bold',
    difficulty: 'Easy',
    shotType: 'Full Body',
    image_url: '/pose-images/pose_01_crosswalk_stride.jpg',
    description: 'A signature male Instagram pose. Walking forward naturally creates authentic folds in your clothes and avoids the stiff "standing like a soldier" look.',
    handsGuide: 'Let arms swing naturally, or tuck one thumb into your front pocket while the other arm swings slightly away from the body.',
    bodyStance: 'Weight transferred to the front foot mid-stride. Chest proud, shoulders pushed down and back.',
    cameraAngle: 'Hold the camera upside down at knee-to-waist height. Tilt slightly up to elongate your silhouette against the skyline.',
    commonMistakes: 'Walking too fast or staring frozen at the lens. Look 10 feet past the photographer.',
    tips: 'Set camera to burst mode (3-5 fps) and do 4 continuous slow-motion strides across the street.',
    tags: ['walking', 'streetwear', 'ootd', 'motion', 'city', 'casual'],
    captions: [
      'In transit. Always moving forward.',
      'City pace, calm mind.',
      'Sunday stroll in the concrete jungle.'
    ],
    hashtags: ['#mensstyle', '#streetwear', '#ootdmen', '#citywalk', '#mensfashionpost', '#urbanstreetwear']
  },
  {
    id: 2,
    title: 'The Low-Angle Wall Lean',
    subtitle: 'Relaxed urban architecture portrait',
    category: 'Wall & Architecture',
    mood: 'Chill & Relaxed',
    difficulty: 'Easy',
    shotType: 'Full Body',
    image_url: '/pose-images/pose_02_wall_lean.jpg',
    description: 'Resting one shoulder or shoulder blade against a textured wall adds depth and breaks up flat background symmetry.',
    handsGuide: 'One hand tucked into pocket up to the knuckles, other hand adjusting your jacket collar or resting at your side.',
    bodyStance: 'Bend the leg closest to the camera slightly, keeping the back leg straight to create natural asymmetrical lines.',
    cameraAngle: 'Slightly low angle (stomach level), angled 30 degrees to capture both your profile and the vanishing line of the wall.',
    commonMistakes: 'Pressing your entire back flat against the wall like a mugshot. Only touch one shoulder blade.',
    tips: 'Look across the street at a 45-degree angle instead of straight into the lens for that effortless candid vibe.',
    tags: ['wall lean', 'urban', 'architecture', 'casual', 'denim', 'relax'],
    captions: [
      'Catching breath in the city.',
      'Neutral tones and quiet corners.',
      'Between destinations.'
    ],
    hashtags: ['#streetstylemen', '#menswear', '#minimalmenswear', '#outfitinspo', '#urbanfashion']
  },
  {
    id: 3,
    title: 'The Coffee Stroll',
    subtitle: 'Everyday lifestyle candid',
    category: 'Cafe & Lifestyle',
    mood: 'Candid & Natural',
    difficulty: 'Easy',
    shotType: 'Half Body',
    image_url: '/pose-images/pose_03_coffee_stroll.jpg',
    description: 'Props solve the biggest male posing dilemma: what to do with your hands. An iced coffee or ceramic cup adds organic lifestyle storytelling.',
    handsGuide: 'Hold the coffee cup naturally with one hand at chest level; keep the opposite hand relaxed in your jacket pocket or holding your sunglasses.',
    bodyStance: 'Casual lean against a cafe exterior or light mid-step on a sidewalk.',
    cameraAngle: 'Eye-level, 50mm or 2x telephoto to softly blur the cafe background (bokeh).',
    commonMistakes: 'Gripping the cup like a barbell. Hold it lightly near the upper rim or sleeve.',
    tips: 'Take a sip, lower the cup, and look away right as the shutter clicks to capture a micro-moment.',
    tags: ['coffee', 'candid', 'lifestyle', 'cafe', 'morning', 'relaxed'],
    captions: [
      'Espresso first, questions later.',
      'Morning ritual in my favorite neighborhood.',
      'Fuel for the weekend.'
    ],
    hashtags: ['#menslifestyle', '#coffeetime', '#aestheticvibes', '#casualstyle', '#streetcandid']
  },
  {
    id: 4,
    title: 'The NYC Stoop Slouch',
    subtitle: 'Effortless stairs & curb sitting',
    category: 'Sitting & Steps',
    mood: 'Chill & Relaxed',
    difficulty: 'Easy',
    shotType: 'Full Body',
    image_url: '/pose-images/pose_04_stoop_slouch.jpg',
    description: 'Sitting on steps creates distinct levels and natural angles. Great for showing off footwear, pants drape, and layered tops.',
    handsGuide: 'Rest both elbows on your knees with hands lightly clasped, or rest one arm back on the step above you.',
    bodyStance: 'Keep your knees apart (hip width or wider) and lean your upper body slightly forward to create intimacy.',
    cameraAngle: 'Shoot from 3-4 steps below you, looking slightly up to emphasize your posture and shoes.',
    commonMistakes: 'Slouching your spine too much into a hunchback. Hinge from the hips, keeping the upper spine lengthened.',
    tips: 'Drop one foot one step lower than the other to create dynamic asymmetry.',
    tags: ['sitting', 'stoop', 'stairs', 'sneakers', 'hoodie', 'casual'],
    captions: [
      'Just taking it in.',
      'Levels to this.',
      'Step by step, block by block.'
    ],
    hashtags: ['#streetstyle', '#sneakerhead', '#mensfashion', '#nycstoop', '#casualwear']
  },
  {
    id: 5,
    title: 'The Cufflink Adjustment',
    subtitle: 'Classic tailoring & sartorial focus',
    category: 'Sartorial & Suits',
    mood: 'Old Money Classic',
    difficulty: 'Easy',
    shotType: 'Half Body',
    image_url: '/pose-images/pose_05_cufflink_adjustment.jpg',
    description: 'The definitive formal menswear pose. It gives your hands purpose and directs attention to suit details, watch, and wrist accessories.',
    handsGuide: 'Use your right hand to gently touch or button your left cufflink/sleeve, fingers curved naturally.',
    bodyStance: 'Stand tall with weight on the rear leg. Chest slightly rotated 30 degrees toward the light.',
    cameraAngle: 'Chest-to-waist level. Clean 85mm portrait focal length to highlight the fabric texture.',
    commonMistakes: 'Looking overly tense or stiff. Breathe out right before the click and drop your shoulders.',
    tips: 'Gaze slightly downward toward your wrist or adjust your watch crown for a focused, thoughtful expression.',
    tags: ['suit', 'oldmoney', 'sartorial', 'blazer', 'watch', 'gentleman'],
    captions: [
      'The details make the gentleman.',
      'Sharp edges and quiet confidence.',
      'Classic never goes out of style.'
    ],
    hashtags: ['#oldmoneyaesthetic', '#sartorialist', '#bespoke', '#menssuit', '#dapper', '#gentleman']
  },
  {
    id: 6,
    title: 'The Piercing Direct Gaze',
    subtitle: 'High-impact portrait & headshot',
    category: 'Streetwear & Casual',
    mood: 'Editorial Fashion',
    difficulty: 'Medium',
    shotType: 'Close-Up',
    image_url: '/pose-images/pose_06_direct_gaze_portrait.jpg',
    description: 'A striking portrait that stops the Instagram scroll. Strong jawline, confident eyes, and clean framing make this perfect for profile avatars or carousel openers.',
    handsGuide: 'Keep hands out of frame or lightly rest two fingertips under the jawline.',
    bodyStance: 'Shoulders angled 15 degrees off-axis. Turn face directly toward lens.',
    cameraAngle: 'Direct eye level. Focus sharp on the pupil of the eye closer to the lens.',
    commonMistakes: 'Wide "deer in headlights" eyes. Narrow your lower eyelids slightly ("squinch") to project confidence.',
    tips: 'Push your forehead 1 inch forward and down toward the camera to chisel your jawline cleanly.',
    tags: ['portrait', 'headshot', 'gaze', 'eyes', 'jawline', 'editorial'],
    captions: [
      'Focus.',
      'Clear eyes, full vision.',
      'Silence speaks.'
    ],
    hashtags: ['#maleportrait', '#portraitphotography', '#mensface', '#eyes', '#editorialphotography']
  },
  {
    id: 7,
    title: 'The Jacket Sling',
    subtitle: 'Casual coat over the shoulder',
    category: 'Walking & In-Motion',
    mood: 'Chill & Relaxed',
    difficulty: 'Easy',
    shotType: 'Full Body',
    image_url: '/pose-images/pose_09_jacket_shoulder.jpg',
    description: 'Slings your jacket or overcoat over one shoulder with a single thumb or finger. Effortless, relaxed, and shows off your inner shirt layer.',
    handsGuide: 'Hook your index finger into the jacket collar loop over your rear shoulder. Other hand rests in your trouser pocket.',
    bodyStance: 'Weight on the back foot. Hips slightly canted for a relaxed silhouette.',
    cameraAngle: 'Waist-height, facing you straight on or at a slight 3/4 angle.',
    commonMistakes: 'Tensing the shoulder holding the coat. Keep the trapezius loose.',
    tips: 'Let the jacket drape naturally down your back — great for windy days where fabric moves.',
    tags: ['jacket', 'overcoat', 'casual', 'motion', 'effortless', 'layering'],
    captions: [
      'Unstructured days.',
      'Layers off, easy pace.',
      'Autumn transitions.'
    ],
    hashtags: ['#fallmenswear', '#menslayers', '#streetstyledaily', '#outfitideas', '#casualcool']
  },
  {
    id: 8,
    title: 'The Sunglasses Adjust',
    subtitle: 'Accessory flex & mysterious vibe',
    category: 'Details & Accessories',
    mood: 'Moody & Mysterious',
    difficulty: 'Easy',
    shotType: 'Half Body',
    image_url: '/pose-images/pose_12_half_turn.jpg',
    description: 'Adjusting or pulling down your sunglasses provides a natural action that breaks eye contact and adds cinematic coolness.',
    handsGuide: 'Use thumb and index finger to gently touch the sunglasses frame temple or bridge.',
    bodyStance: 'Standing in bright sunlight or open shade with head tilted 10 degrees down.',
    cameraAngle: 'Eye-level or slightly elevated to capture the sunglasses reflection and brow line.',
    commonMistakes: 'Blocking your entire face with your palm or wrist. Keep fingers curved and delicate.',
    tips: 'Gaze right over the top rim of the lenses towards the camera for an intense cinematic shot.',
    tags: ['sunglasses', 'accessories', 'leather jacket', 'shades', 'cool', 'mysterious'],
    captions: [
      'Shades on, world muted.',
      'Keeping it low profile.',
      'Golden hour reflections.'
    ],
    hashtags: ['#sunglassesfashion', '#mensaccessories', '#cinematiclook', '#moodyportrait', '#leatherjacket']
  },
  {
    id: 9,
    title: 'The Looking-Back Stroll',
    subtitle: 'Candid over-the-shoulder glance',
    category: 'Walking & In-Motion',
    mood: 'Candid & Natural',
    difficulty: 'Medium',
    shotType: 'Full Body',
    image_url: '/pose-images/pose_12_half_turn.jpg',
    description: 'Walking away from the camera and briefly turning your head back over one shoulder. It feels spontaneous and tells a story of journey.',
    handsGuide: 'Hands swinging or one hand reaching into a back pocket / coat pocket.',
    bodyStance: 'Torso angled 45 degrees away from camera, head turned back over rear shoulder.',
    cameraAngle: 'Chest level, following from behind at 15-20 feet distance with 2x zoom.',
    commonMistakes: 'Twisting your neck too far so you get neck strain lines. Turn your upper chest with your head.',
    tips: 'Have the photographer say your name as you walk away, then turn naturally with a slight smirk.',
    tags: ['walking away', 'look back', 'candid', 'motion', 'storytelling'],
    captions: [
      'Catch you on the flip side.',
      'On to better things.',
      'Heading out.'
    ],
    hashtags: ['#candidshots', '#lookback', '#streetgrammers', '#mensstyleguide', '#ootdmagazine']
  },
  {
    id: 10,
    title: 'The Executive Suit Stance',
    subtitle: 'Classic power stance & authority',
    category: 'Sartorial & Suits',
    mood: 'Confident & Bold',
    difficulty: 'Easy',
    shotType: 'Full Body',
    image_url: '/pose-images/pose_10_hands_in_pockets.jpg',
    description: 'The pinnacle of professional confidence. Direct, commanding, and impeccably aligned for modern LinkedIn & Instagram carousels.',
    handsGuide: 'One hand buttoning the top blazer button, other hand resting loosely at your side.',
    bodyStance: 'Feet planted shoulder-width apart, 60% weight on front leg, spine elongated.',
    cameraAngle: 'Waist level. Use straight vertical perspective lines to reinforce tall architecture behind.',
    commonMistakes: 'Buttoning the bottom button of a suit jacket. Never button the bottom one!',
    tips: 'Keep your chin level and look directly through the camera glass with calm assurance.',
    tags: ['suit', 'power stance', 'executive', 'tailored', 'business', 'confidence'],
    captions: [
      'Built with intent.',
      'Quiet rooms, big moves.',
      'Standard set.'
    ],
    hashtags: ['#businessformal', '#mensuits', '#gentlemanstyle', '#poweroutfit', '#luxuryfashion']
  },
  {
    id: 11,
    title: 'The Golden Hour Silhouette',
    subtitle: 'Backlit rim light & mood',
    category: 'Golden Hour & Moody',
    mood: 'Moody & Mysterious',
    difficulty: 'Medium',
    shotType: 'Full Body',
    image_url: '/pose-images/pose_07_rooftop_view.jpg',
    description: 'Shooting directly into the setting sun creates golden rim lighting around your hair and shoulders, turning a simple pose into pure art.',
    handsGuide: 'Keep arms slightly away from torso to create clear negative space in the silhouette.',
    bodyStance: 'Turn 90 degrees in profile or 45 degrees so the light sculpts your jaw and nose bridge.',
    cameraAngle: 'Block the sun slightly with your body or position it just over your shoulder for golden flare.',
    commonMistakes: 'Overexposing the camera. Tap the brightest part of the sky on your phone screen to lock dramatic shadows.',
    tips: 'Shoot during the final 20 minutes before sunset ("magic hour") for the richest amber glow.',
    tags: ['golden hour', 'sunset', 'silhouette', 'rim light', 'moody', 'warmth'],
    captions: [
      'Golden hour never misses.',
      'Chasing the last rays of sun.',
      'Magic hour mood.'
    ],
    hashtags: ['#goldenhourlight', '#sunsetportrait', '#moodygrams', '#warmtones', '#aestheticman']
  },
  {
    id: 12,
    title: 'The Cafe Table Lean',
    subtitle: 'Intimate conversation perspective',
    category: 'Cafe & Lifestyle',
    mood: 'Chill & Relaxed',
    difficulty: 'Easy',
    shotType: 'Half Body',
    image_url: '/pose-images/pose_08_reading_cafe.jpg',
    description: 'Seated across a wooden cafe table. Leaning in with forearms on the table creates an authentic point-of-view date or chat aesthetic.',
    handsGuide: 'Rest both forearms on the table surface, fingers relaxed around a cup or notebook.',
    bodyStance: 'Lean torso 15 degrees forward from the chair. Relax your shoulders completely.',
    cameraAngle: 'Shoot directly across the table at seated eye-level, leaving table elements in the soft foreground.',
    commonMistakes: 'Cluttering the table with too many items. Keep it minimal: 1 cup, 1 phone or book.',
    tips: 'Look slightly off-camera toward an imaginary window as if lost in thoughtful conversation.',
    tags: ['cafe', 'table', 'lifestyle', 'candid', 'thoughtful', 'indoor'],
    captions: [
      'Conversations over cold brew.',
      'Slow mornings are the best mornings.',
      'Between thoughts.'
    ],
    hashtags: ['#cafelifestyle', '#coffeemeetup', '#mensdaily', '#relaxedvibes', '#aestheticfeed']
  },
  {
    id: 13,
    title: 'The Streetwear Pocket Hook',
    subtitle: 'Classic thumbs-in-pockets casual',
    category: 'Streetwear & Casual',
    mood: 'Chill & Relaxed',
    difficulty: 'Easy',
    shotType: 'Full Body',
    image_url: '/pose-images/pose_10_hands_in_pockets.jpg',
    description: 'The "rule of thumbs": tuck thumbs into belt loops or pockets while letting the four fingers rest outside, instantly framing your waist.',
    handsGuide: 'Thumbs hooked inside pocket hems; fingers splayed flat and relaxed down the front of the trousers.',
    bodyStance: 'Weight 80% on one leg, letting the other foot rest slightly forward and relaxed.',
    cameraAngle: 'Waist-height with slight upward tilt to make oversized streetwear fit cleanly.',
    commonMistakes: 'Shoving your entire hands deep down into pockets, which makes your hands look amputated.',
    tips: 'Pair with an oversized crewneck, hoodie, or utility jacket for peak streetwear proportions.',
    tags: ['streetwear', 'pockets', 'casual', 'baggy', 'hoodie', 'sneakers'],
    captions: [
      'Comfort first, style always.',
      'Neutral textures for autumn.',
      'Off-duty uniform.'
    ],
    hashtags: ['#snobshots', '#streetwearfits', '#highsnobiety', '#outfitoftheday', '#menstyleguide']
  },
  {
    id: 14,
    title: 'The Watch Check Glance',
    subtitle: 'Subtle luxury accessory moment',
    category: 'Details & Accessories',
    mood: 'Old Money Classic',
    difficulty: 'Easy',
    shotType: 'Half Body',
    image_url: '/pose-images/pose_05_cufflink_adjustment.jpg',
    description: 'Lifting your wrist to check your timepiece creates an elegant 90-degree arm triangle that draws the eye naturally.',
    handsGuide: 'Raise left wrist to chest level, while right hand rests casually on the watch bezel or strap.',
    bodyStance: 'Stand balanced with shoulders square. Head tilted downward at a 45-degree angle.',
    cameraAngle: '45-degree front angle, focused sharp on the watch face and cufflinks.',
    commonMistakes: 'Exaggerating the gesture so it looks like you are staring frantically at the time. Keep it casual.',
    tips: 'Roll your shirt cuff back just enough to show 1 inch of bracelet or timepiece steel.',
    tags: ['watch', 'luxury', 'oldmoney', 'timepiece', 'details', 'classic'],
    captions: [
      'Time is the ultimate currency.',
      'Precision in every choice.',
      'Running on my own schedule.'
    ],
    hashtags: ['#watchcollector', '#mensaccessories', '#oldmoneylifestyle', '#timepiece', '#dappermen']
  },
  {
    id: 15,
    title: 'The Candid Laughter Smile',
    subtitle: 'Warm approachable natural expression',
    category: 'Streetwear & Casual',
    mood: 'Candid & Natural',
    difficulty: 'Easy',
    shotType: 'Close-Up',
    image_url: '/pose-images/pose_06_direct_gaze_portrait.jpg',
    description: 'High engagement on Instagram always follows authentic warmth. Laughing mid-conversation creates crinkles around the eyes that look genuinely attractive.',
    handsGuide: 'One hand touching the back of your neck or adjusting your collar as you laugh.',
    bodyStance: 'Slight head tilt back or to the side, posture open and welcoming.',
    cameraAngle: 'Slightly above eye level for a flattering, energetic headshot perspective.',
    commonMistakes: 'Fake toothy grimace. Think of an actual funny joke or have the shooter say something ridiculous.',
    tips: 'Exhale audibly right before smiling — it instantly relaxes your facial muscles.',
    tags: ['smile', 'laugh', 'candid', 'warm', 'friendly', 'natural'],
    captions: [
      'Good times and genuine laughs.',
      'Unscripted moments are always the best.',
      'Energy speaks louder than words.'
    ],
    hashtags: ['#smilemore', '#candidphotography', '#authentic', '#goodvibes', '#mensportrait']
  },
  {
    id: 16,
    title: 'The Modern Tailored Sit',
    subtitle: 'Sleek seated architecture pose',
    category: 'Sitting & Steps',
    mood: 'Editorial Fashion',
    difficulty: 'Medium',
    shotType: 'Full Body',
    image_url: '/pose-images/pose_13_seated_steps.jpg',
    description: 'Seated in a modern lounge chair, concrete bench, or minimalist ledge with one ankle crossed over the opposite knee.',
    handsGuide: 'One hand resting casually on your crossed ankle, other arm draped over the chair back or armrest.',
    bodyStance: 'Figure-4 seated leg cross. Keep posture upright without appearing tense.',
    cameraAngle: 'Shoot straight on at waist level to capture both your shoes, trouser break, and upper silhouette.',
    commonMistakes: 'Hunching shoulders forward. Keep chest open and chin high.',
    tips: 'Showcase sock details or clean loafers in this pose — the crossed leg is the focal point.',
    tags: ['sitting', 'tailored', 'shoes', 'loafers', 'architecture', 'classy'],
    captions: [
      'Unwinding in style.',
      'Form meets function.',
      'Midday pause.'
    ],
    hashtags: ['#modernclassic', '#menswearstyle', '#loafers', '#seatedpose', '#minimalistfashion']
  },
  {
    id: 17,
    title: 'The Car Door Rest',
    subtitle: 'Automotive lifestyle aesthetic',
    category: 'Cafe & Lifestyle',
    mood: 'Confident & Bold',
    difficulty: 'Easy',
    shotType: 'Full Body',
    image_url: '/pose-images/pose_02_wall_lean.jpg',
    description: 'Leaning lightly against an open vehicle door or hood. Adds high production value and automotive lifestyle appeal.',
    handsGuide: 'One hand resting atop the car door frame, other hand in front pocket or holding keys.',
    bodyStance: 'Body angled toward the camera, one foot grounded, one heel resting behind.',
    cameraAngle: 'Low angle to capture the car roofline and your silhouette against the sky.',
    commonMistakes: 'Sitting directly on the hood like a model catalog from 2005. Keep it casual and subtle.',
    tips: 'Shoot during overcast light or twilight so car reflections don’t blow out the exposure.',
    tags: ['car', 'automotive', 'lifestyle', 'travel', 'roadtrip', 'urban'],
    captions: [
      'Miles ahead.',
      'The journey is the reward.',
      'Weekend escape route.'
    ],
    hashtags: ['#carlifestyle', '#roadtripinspo', '#menslookbook', '#automotivephotography', '#driveway']
  },
  {
    id: 18,
    title: 'The Minimalist Pillar Lean',
    subtitle: 'Architectural symmetry & geometry',
    category: 'Wall & Architecture',
    mood: 'Editorial Fashion',
    difficulty: 'Easy',
    shotType: 'Full Body',
    image_url: '/pose-images/pose_11_architectural_frame.jpg',
    description: 'Framing yourself between concrete columns, museum colonnades, or modern glass facades. Architecture does half the visual work.',
    handsGuide: 'Arms relaxed naturally at sides or one hand resting lightly on the pillar edge.',
    bodyStance: 'Position yourself right in the rule of thirds or exact dead center between pillars for striking symmetry.',
    cameraAngle: 'Keep vertical pillar lines completely straight (avoid lens distortion tilt).',
    commonMistakes: 'Standing completely flat to the camera. Turn shoulders 15 degrees to add three-dimensional depth.',
    tips: 'Wear contrasting monochrome clothing (all black against stone, or cream against dark slate).',
    tags: ['architecture', 'pillars', 'symmetry', 'minimalism', 'museum', 'clean'],
    captions: [
      'Angles and echoes.',
      'Structure.',
      'Finding balance in stone.'
    ],
    hashtags: ['#architecturephotography', '#minimalaesthetic', '#structure', '#streetclassics', '#mensfashions']
  },
  {
    id: 19,
    title: 'The Hoodie Pull & Gaze Down',
    subtitle: 'Edgy streetwear & moody contour',
    category: 'Streetwear & Casual',
    mood: 'Moody & Mysterious',
    difficulty: 'Easy',
    shotType: 'Half Body',
    image_url: '/pose-images/pose_04_stoop_slouch.jpg',
    description: 'Pulling the drawstrings or rim of a heavy cotton hoodie while looking down. Gives moody mysterious vibes and highlights streetwear graphics.',
    handsGuide: 'Both hands gently holding hoodie drawstring aglets or adjusting the hood hem.',
    bodyStance: 'Shoulders slightly curved forward, head bowed 30 degrees toward shoes.',
    cameraAngle: 'Slightly high angle looking down, or straight eye level.',
    commonMistakes: 'Covering too much of your face with fabric. Keep eyes or jaw visible.',
    tips: 'Use strong directional sunlight or streetlights at night for harsh dramatic shadows across the fabric.',
    tags: ['hoodie', 'streetwear', 'moody', 'dark', 'edgy', 'gaze down'],
    captions: [
      'Head down, work in silence.',
      'Quiet mode.',
      'Layers on lock.'
    ],
    hashtags: ['#hoodiestyle', '#darkaesthetic', '#streetwearbrand', '#edgyfashion', '#streetwearbeast']
  },
  {
    id: 20,
    title: 'The Athletic Bench Reset',
    subtitle: 'Active lifestyle & physique candid',
    category: 'Details & Accessories',
    mood: 'Confident & Bold',
    difficulty: 'Easy',
    shotType: 'Full Body',
    image_url: '/pose-images/pose_13_seated_steps.jpg',
    description: 'Sitting on an outdoor bleacher, track bench, or gym seat catching your breath. Highlights fitness discipline without looking staged.',
    handsGuide: 'Hands resting on thighs or elbows on knees, fingers loose.',
    bodyStance: 'Legs wide, chest open, shoulders relaxed and lowered.',
    cameraAngle: 'Low 45-degree angle to emphasize shoulder breadth and leg definition.',
    commonMistakes: 'Flexing so hard your face turns purple. Keep face calm while muscles hold natural tone.',
    tips: 'Spritz a light mist of water or shoot immediately after a workout for real skin sheen.',
    tags: ['fitness', 'workout', 'athletic', 'gym', 'active', 'healthy'],
    captions: [
      'Earned, never given.',
      'Day by day, rep by rep.',
      'Post-session headspace.'
    ],
    hashtags: ['#fitnessaesthetic', '#mensphysique', '#gymmotivation', '#activewear', '#athleticfit']
  },
  {
    id: 21,
    title: 'The Overcoat In-Flight',
    subtitle: 'Winter fashion motion & drape',
    category: 'Walking & In-Motion',
    mood: 'Editorial Fashion',
    difficulty: 'Medium',
    shotType: 'Full Body',
    image_url: '/pose-images/pose_01_crosswalk_stride.jpg',
    description: 'Walking briskly while a wool overcoat or trench catches the wind. Creates dramatic silhouette lines that make you look like you own the boulevard.',
    handsGuide: 'One hand tucked in trouser pocket under the coat, other arm swinging forward.',
    bodyStance: 'Long purposeful stride forward. Head held high, looking straight down the sidewalk.',
    cameraAngle: 'Ground-level phone angle, 10 meters away, shooting continuous burst as you pass.',
    commonMistakes: 'Wearing a stiff coat that doesn’t move. Unbutton the coat so the panels flare behind you.',
    tips: 'Best shot on windy autumn days or right as you exit a revolving building door.',
    tags: ['overcoat', 'trench', 'wind', 'motion', 'winter', 'wool'],
    captions: [
      'Winter uniform active.',
      'Cutting through the breeze.',
      'Cold mornings, sharp lines.'
    ],
    hashtags: ['#overcoatseason', '#menswinterfashion', '#tailoredcoat', '#fashionstreet', '#ootdguide']
  },
  {
    id: 22,
    title: 'The Ring & Hands Close-Up',
    subtitle: 'Jewelry & texture macro shot',
    category: 'Details & Accessories',
    mood: 'Old Money Classic',
    difficulty: 'Easy',
    shotType: 'Close-Up',
    image_url: '/pose-images/pose_05_cufflink_adjustment.jpg',
    description: 'A dedicated detail photo for Instagram carousels. Showcases silver signet rings, wristbands, linen texture, and grooming.',
    handsGuide: 'One hand resting lightly over the back of the other hand, or adjusting a ring band on your pinky/index finger.',
    bodyStance: 'Seated or leaning forward, hands brought up to mid-torso level.',
    cameraAngle: 'Top-down or 45-degree macro angle, focused pinpoint on the jewelry.',
    commonMistakes: 'Dry hands or dirty nails. Moisturize hands before shooting detail close-ups!',
    tips: 'Place a cup or textured wool trousers beneath the hands to ground the composition.',
    tags: ['rings', 'jewelry', 'silver', 'details', 'accessories', 'signet'],
    captions: [
      'It’s all in the subtle details.',
      'Silver notes.',
      'Subtle accents make the outfit.'
    ],
    hashtags: ['#mensjewelry', '#signetring', '#detailsmatter', '#ringsoftheday', '#accessoriesformen']
  },
  {
    id: 23,
    title: 'The Sidewalk Phone Glance',
    subtitle: 'The modern candid moment',
    category: 'Cafe & Lifestyle',
    mood: 'Candid & Natural',
    difficulty: 'Easy',
    shotType: 'Half Body',
    image_url: '/pose-images/pose_03_coffee_stroll.jpg',
    description: 'Looking up from your smartphone with a natural micro-reaction. Extremely organic and fits right into daily Instagram story feeds.',
    handsGuide: 'Hold phone comfortably in one hand at chest level; other hand rests in jacket pocket.',
    bodyStance: 'Paused mid-walk or leaning against a crosswalk pole.',
    cameraAngle: '45-degree angle from the sidewalk curb, eye-level.',
    commonMistakes: 'Staring blankly down at the blank phone screen. Look up right as if someone caught your eye.',
    tips: 'Hold the phone naturally with fingers wrapped around the back case.',
    tags: ['phone', 'candid', 'lifestyle', 'city', 'modern', 'casual'],
    captions: [
      'On the line.',
      'Notifications off, focus on.',
      'Out and about.'
    ],
    hashtags: ['#candidstreet', '#modernlifestyle', '#dailyoutfits', '#citystroll', '#casualfit']
  },
  {
    id: 24,
    title: 'The Staircase Descend Glance',
    subtitle: 'Architectural level progression',
    category: 'Sitting & Steps',
    mood: 'Confident & Bold',
    difficulty: 'Medium',
    shotType: 'Full Body',
    image_url: '/pose-images/pose_04_stoop_slouch.jpg',
    description: 'Walking down a grand stone staircase or modern subway entrance. Shows off outfit layering from a high-impact elevated angle.',
    handsGuide: 'One hand trailing lightly along the handrail, other hand in pocket or swinging.',
    bodyStance: 'Mid-step going downstairs, weight on front foot, torso upright.',
    cameraAngle: 'Position the shooter at the bottom of the stairs looking up 30 degrees.',
    commonMistakes: 'Looking straight down at your feet the entire time. Keep eyes forward or glanced toward the railing.',
    tips: 'The bottom-to-top perspective makes you appear commanding and lengthens legs dramatically.',
    tags: ['stairs', 'steps', 'descend', 'handrail', 'stone', 'architectural'],
    captions: [
      'Down to business.',
      'Making steps count.',
      'Next chapter begins.'
    ],
    hashtags: ['#stairsphotography', '#outfitpost', '#menswearjournal', '#streetphotography', '#ootd']
  },
  {
    id: 25,
    title: 'The Warm Shadow Play',
    subtitle: 'Artistic window blinds & cast light',
    category: 'Golden Hour & Moody',
    mood: 'Moody & Mysterious',
    difficulty: 'Medium',
    shotType: 'Close-Up',
    image_url: '/pose-images/pose_06_direct_gaze_portrait.jpg',
    description: 'Sunlight filtering through Venetian blinds, leaves, or architectural slats casting bold geometric shadows across your face.',
    handsGuide: 'One hand raised near the cheekbone or touching the temple to interact with the light beam.',
    bodyStance: 'Seated or standing directly in the light beam, rest of body in deep falloff shadow.',
    cameraAngle: 'Close macro portrait, exposing strictly for the bright sunbeam highlight.',
    commonMistakes: 'Squinting into harsh direct sun. Angle face so the eye is in soft shadow while the jaw or cheek catches the beam.',
    tips: 'Turn down exposure slider on your phone camera by -1 EV to make shadows rich and velvety black.',
    tags: ['shadows', 'light play', 'window', 'blinds', 'artistic', 'portrait'],
    captions: [
      'Light and shadow.',
      'Between the lines.',
      'Golden contrasts.'
    ],
    hashtags: ['#shadowplay', '#chasinglight', '#artisticportrait', '#moodyports', '#dramaticlighting']
  },
  {
    id: 26,
    title: 'The High-Fashion Sartorial Stride',
    subtitle: 'Runway-inspired tailored movement',
    category: 'Sartorial & Suits',
    mood: 'Editorial Fashion',
    difficulty: 'Hard',
    shotType: 'Full Body',
    image_url: '/pose-images/pose_09_jacket_shoulder.jpg',
    description: 'Full bespoke tailoring captured in motion. Sharp shoulders, crisp trousers crease, and unmistakable luxury presence.',
    handsGuide: 'One hand resting lightly in the trouser pocket; opposite arm holds a leather briefcase or folio at your side.',
    bodyStance: 'Long confident stride with forward momentum. Chin up, shoulders back.',
    cameraAngle: 'Low perspective (knee height) with a fast shutter speed to freeze suit drape mid-stride.',
    commonMistakes: 'Wearing a wrinkled suit or bunching pockets with bulky wallet/keys.',
    tips: 'Empty your pockets completely before shooting to maintain clean, tailored silhouette lines.',
    tags: ['suit', 'bespoke', 'runway', 'fashion week', 'luxury', 'stride'],
    captions: [
      'Precision in every stitch.',
      'On schedule.',
      'Elevated standards.'
    ],
    hashtags: ['#mensstyleofficial', '#bespoketailoring', '#runwaymen', '#highfashion', '#gentlemansstyle']
  },
  {
    id: 27,
    title: 'The Headshot 3/4 Turn',
    subtitle: 'Universally flattering jawline profile',
    category: 'Details & Accessories',
    mood: 'Editorial Fashion',
    difficulty: 'Easy',
    shotType: 'Close-Up',
    image_url: '/pose-images/pose_12_half_turn.jpg',
    description: 'The golden ratio of male headshots. Turning your face 45 degrees shows both the front of your face and your jawline contour simultaneously.',
    handsGuide: 'Hands resting below frame on lap or chest.',
    bodyStance: 'Body angled 45 degrees, head turned back slightly toward camera lens.',
    cameraAngle: 'Just above eye level (2 inches) tilted down 5 degrees for the most slimming jaw angle.',
    commonMistakes: 'Turning head 90 degrees full profile (unless specifically aiming for silhouette). Keep both eyes visible.',
    tips: 'Push your tongue to the roof of your mouth to naturally tighten the neck and submental area.',
    tags: ['headshot', 'profile', 'jawline', 'portrait', 'clean', 'face'],
    captions: [
      'Perspective.',
      'Looking forward.',
      'Clean slate.'
    ],
    hashtags: ['#maleheadshot', '#portraitvision', '#mensgrooming', '#classicportrait', '#photoguide']
  },
  {
    id: 28,
    title: 'The Editorial Minimalist Stand',
    subtitle: 'Modern stark studio / gallery aesthetic',
    category: 'Wall & Architecture',
    mood: 'Editorial Fashion',
    difficulty: 'Medium',
    shotType: 'Full Body',
    image_url: '/pose-images/pose_11_architectural_frame.jpg',
    description: 'Standing in a stark gallery or clean concrete backdrop with asymmetric shoulder drop. High fashion and artistic.',
    handsGuide: 'One arm completely relaxed at side; other hand lightly gripping the wrist or cuff.',
    bodyStance: 'Drop one shoulder 2 inches lower than the other. Shift all weight onto the hip of the dropped shoulder.',
    cameraAngle: 'Dead center eye-level, generous negative headroom space above.',
    commonMistakes: 'Standing completely symmetrical like a passport photo. Asymmetry is the secret to fashion posing.',
    tips: 'Leave 40% empty headroom in the framing — Instagram carousel users love this minimalist layout.',
    tags: ['minimal', 'gallery', 'editorial', 'asymmetry', 'monochrome', 'fashion'],
    captions: [
      'Less is more.',
      'Subtle forms.',
      'Simplicity is the ultimate sophistication.'
    ],
    hashtags: ['#minimaliststyle', '#highfashionmen', '#scandinavianstyle', '#monochrome', '#editorialfashion']
  },
  {
    id: 29,
    title: 'The Rooftop Horizon Stance',
    subtitle: 'Skyline vantage point & open space',
    category: 'Golden Hour & Moody',
    mood: 'Confident & Bold',
    difficulty: 'Easy',
    shotType: 'Full Body',
    image_url: '/pose-images/pose_07_rooftop_view.jpg',
    description: 'Standing on a rooftop ledge or scenic overlook gazing out over the city or mountains. Represents ambition and scale.',
    handsGuide: 'Hands resting on rooftop railing, or one hand shielding eyes from the setting sun.',
    bodyStance: 'Feet wide, shoulders squared toward the landscape, head turned 3/4 toward camera.',
    cameraAngle: 'Shoot from behind or side-angle, using wide 24mm framing to capture the vast expanse.',
    commonMistakes: 'Shooting at midday when harsh overhead sun creates raccoon eyes. Wait for dusk or blue hour.',
    tips: 'Wear dark clothing against a bright sky so you pop cleanly against the horizon.',
    tags: ['rooftop', 'skyline', 'cityscape', 'horizon', 'landscape', 'vantage'],
    captions: [
      'View from the top.',
      'Always keeping the bigger picture in mind.',
      'City limits.'
    ],
    hashtags: ['#rooftopview', '#cityskyline', '#menstravel', '#vantagepoint', '#wanderlust']
  },
  {
    id: 30,
    title: 'The Beanie / Cap Rim Touch',
    subtitle: 'Streetwear headwear gesture',
    category: 'Details & Accessories',
    mood: 'Chill & Relaxed',
    difficulty: 'Easy',
    shotType: 'Half Body',
    image_url: '/pose-images/pose_10_hands_in_pockets.jpg',
    description: 'Touching or adjusting the brim of a fitted cap or roll of a fisherman beanie. Naturally raises arms to frame the upper face.',
    handsGuide: 'One hand touching the cap brim or pulling down the beanie cuff with fingertips; other hand in pocket.',
    bodyStance: 'Relaxed lean with shoulders canted 20 degrees away from camera.',
    cameraAngle: 'Eye-level or slightly lower to see under the cap brim clearly.',
    commonMistakes: 'Pulling the cap so low your eyes are completely buried in shadow.',
    tips: 'Tilt your chin slightly up toward the main light source so your eyes catch natural catchlights.',
    tags: ['cap', 'beanie', 'accessories', 'streetwear', 'casual', 'headwear'],
    captions: [
      'Capped off.',
      'Weekend uniform.',
      'Keeping it simple.'
    ],
    hashtags: ['#streetwearheadwear', '#fittedcap', '#beaniestyle', '#casualmenswear', '#mensfits']
  }
]
