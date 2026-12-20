import dotenv from 'dotenv';
dotenv.config({ path: '../.env' });

const CATEGORIES = ['Solo', 'Couple', 'Group', 'Sitting', 'Standing', 'Headshot', 'Full Body'];
const MOODS = ['Casual', 'Romantic', 'Energetic', 'Dreamy', 'Confident', 'Playful', 'Dramatic', 'Creative', 'Cozy', 'Cool', 'Thoughtful', 'Adventurous', 'Happy', 'Relaxed', 'Supportive'];

/**
 * Uses Gemini API (or smart fallback) to analyze an image or caption and auto-categorize it.
 */
export async function categorizeAndAnalyzeImage({ title = '', caption = '', image_url = '' }) {
  const apiKey = process.env.GEMINI_API_KEY;

  if (apiKey && apiKey !== 'your-gemini-api-key-here') {
    try {
      const prompt = `Analyze this photo/pose description for a photography app:
Title/Caption: "${title} ${caption}"
Image URL: "${image_url}"

Return ONLY a JSON object with these exact keys:
{
  "category": (Choose exactly ONE from: ${JSON.stringify(CATEGORIES)}),
  "mood": (Choose exactly ONE from: ${JSON.stringify(MOODS)}),
  "difficulty": (Choose ONE from: "Easy", "Medium", "Hard"),
  "tips": (A 1-2 sentence photography/posing tip for this pose),
  "tags": (Comma-separated string of 3-5 relevant lowercase tags)
}`;

      let res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            contents: [{ parts: [{ text: prompt }] }],
            generationConfig: { response_mime_type: 'application/json' }
          })
        }
      );
      if (!res.ok) {
        res = await fetch(
          `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${apiKey}`,
          {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              contents: [{ parts: [{ text: prompt }] }],
              generationConfig: { response_mime_type: 'application/json' }
            })
          }
        );
      }

      if (res.ok) {
        const data = await res.json();
        const text = data.candidates?.[0]?.content?.parts?.[0]?.text;
        if (text) {
          const parsed = JSON.parse(text);
          return {
            category: CATEGORIES.includes(parsed.category) ? parsed.category : 'Solo',
            mood: MOODS.includes(parsed.mood) ? parsed.mood : 'Casual',
            difficulty: parsed.difficulty || 'Easy',
            tips: parsed.tips || 'Find natural light and maintain relaxed posture.',
            tags: parsed.tags || 'portrait, pose, photography'
          };
        }
      }
    } catch (err) {
      console.warn('Gemini API call failed or misconfigured, using smart heuristic categorizer:', err.message);
    }
  }

  // Smart Heuristic Fallback (Keyword analysis)
  const text = `${title} ${caption}`.toLowerCase();
  
  let category = 'Solo';
  if (text.includes('couple') || text.includes('hug') || text.includes('forehead') || text.includes('love') || text.includes('partner') || text.includes('kiss')) {
    category = 'Couple';
  } else if (text.includes('group') || text.includes('friends') || text.includes('team') || text.includes('party')) {
    category = 'Group';
  } else if (text.includes('sit') || text.includes('chair') || text.includes('steps') || text.includes('bench') || text.includes('floor')) {
    category = 'Sitting';
  } else if (text.includes('stand') || text.includes('wall') || text.includes('lean') || text.includes('street')) {
    category = 'Standing';
  } else if (text.includes('face') || text.includes('headshot') || text.includes('eyes') || text.includes('portrait')) {
    category = 'Headshot';
  } else if (text.includes('dress') || text.includes('walk') || text.includes('outfit') || text.includes('twirl')) {
    category = 'Full Body';
  }

  let mood = 'Casual';
  if (text.includes('sunset') || text.includes('glow') || text.includes('light')) mood = 'Dreamy';
  else if (text.includes('love') || text.includes('intimate')) mood = 'Romantic';
  else if (text.includes('jump') || text.includes('run') || text.includes('action')) mood = 'Energetic';
  else if (text.includes('power') || text.includes('boss')) mood = 'Confident';
  else if (text.includes('fun') || text.includes('laugh')) mood = 'Playful';

  return {
    category,
    mood,
    difficulty: 'Easy',
    tips: 'Keep shoulders relaxed and angle your body slightly away from the camera for depth.',
    tags: `${category.toLowerCase()}, ${mood.toLowerCase()}, portrait`
  };
}

/**
 * Generates AI pose recommendations for the AI Suggester page.
 */
export async function generatePoseSuggestions({ setting = '', people = '1', occasion = '' }) {
  const apiKey = process.env.GEMINI_API_KEY;

  if (apiKey && apiKey !== 'your-gemini-api-key-here') {
    try {
      const prompt = `Act as an expert celebrity photographer and fashion director. Suggest 4 creative photography poses for:
Setting/Location: "${setting}"
Number of People: "${people}"
Occasion/Vibe: "${occasion}"

Return ONLY a JSON array with 4 pose objects having this structure:
[
  {
    "pose": "Name of Pose",
    "tip": "Step-by-step posing instruction for the subject and photographer",
    "difficulty": "Easy" | "Medium" | "Hard",
    "mood": "Casual" | "Dramatic" | "Romantic" | "Energetic" | "Creative"
  }
]`;

      let res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            contents: [{ parts: [{ text: prompt }] }],
            generationConfig: { response_mime_type: 'application/json' }
          })
        }
      );
      if (!res.ok) {
        res = await fetch(
          `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${apiKey}`,
          {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              contents: [{ parts: [{ text: prompt }] }],
              generationConfig: { response_mime_type: 'application/json' }
            })
          }
        );
      }

      if (res.ok) {
        const data = await res.json();
        const text = data.candidates?.[0]?.content?.parts?.[0]?.text;
        if (text) return JSON.parse(text);
      }
    } catch (err) {
      console.warn('Gemini API call failed for pose suggestions, using smart templates:', err.message);
    }
  }

  // Fallback preset suggestions based on setting/people
  return [
    { pose: `${setting || 'Location'} Golden Hour Rim`, tip: `Position subject so the sunlight catches the edge of their profile. Angle body at 45 degrees.`, difficulty: 'Easy', mood: 'Dreamy' },
    { pose: 'Seated Editorial Angle', tip: `Sit relaxed on the ground or a ledge. Extend one leg forward toward the lens to elongate body lines.`, difficulty: 'Easy', mood: 'Casual' },
    { pose: 'Candid Motion Walk', tip: `Have the subject walk slowly past the camera while glancing back over their shoulder with a soft smile.`, difficulty: 'Medium', mood: 'Energetic' },
    { pose: 'Architectural Framing', tip: `Use natural lines (doorways, pillars, shadows) in ${setting || 'your environment'} to frame the subject.`, difficulty: 'Medium', mood: 'Creative' },
  ];
}
