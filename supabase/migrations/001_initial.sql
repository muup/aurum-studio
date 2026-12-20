-- ============================================================
-- Aurum Studio — Supabase Migration
-- Run this in your Supabase project: SQL Editor → New Query
-- ============================================================

-- Users
CREATE TABLE IF NOT EXISTS users (
  id BIGSERIAL PRIMARY KEY,
  username TEXT UNIQUE NOT NULL,
  email TEXT UNIQUE NOT NULL,
  password TEXT NOT NULL,
  display_name TEXT,
  avatar_url TEXT,
  bio TEXT,
  instagram_handle TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Poses
CREATE TABLE IF NOT EXISTS poses (
  id BIGSERIAL PRIMARY KEY,
  title TEXT NOT NULL,
  description TEXT,
  category TEXT,
  mood TEXT,
  difficulty TEXT DEFAULT 'Easy',
  image_url TEXT,
  source TEXT,
  source_url TEXT,
  tips TEXT,
  tags TEXT,
  likes_count INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- User Posts (community feed)
CREATE TABLE IF NOT EXISTS user_posts (
  id BIGSERIAL PRIMARY KEY,
  user_id BIGINT REFERENCES users(id) ON DELETE CASCADE,
  pose_id BIGINT REFERENCES poses(id) ON DELETE SET NULL,
  image_url TEXT,
  caption TEXT,
  instagram_url TEXT,
  likes_count INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Comments
CREATE TABLE IF NOT EXISTS comments (
  id BIGSERIAL PRIMARY KEY,
  post_id BIGINT REFERENCES user_posts(id) ON DELETE CASCADE,
  user_id BIGINT REFERENCES users(id) ON DELETE CASCADE,
  content TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Bookmarks
CREATE TABLE IF NOT EXISTS bookmarks (
  id BIGSERIAL PRIMARY KEY,
  user_id BIGINT REFERENCES users(id) ON DELETE CASCADE,
  pose_id BIGINT REFERENCES poses(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(user_id, pose_id)
);

-- Likes
CREATE TABLE IF NOT EXISTS likes (
  id BIGSERIAL PRIMARY KEY,
  user_id BIGINT REFERENCES users(id) ON DELETE CASCADE,
  post_id BIGINT REFERENCES user_posts(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(user_id, post_id)
);

-- Scheduled Posts
CREATE TABLE IF NOT EXISTS scheduled_posts (
  id BIGSERIAL PRIMARY KEY,
  user_id BIGINT REFERENCES users(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  caption TEXT,
  platform TEXT,
  scheduled_date TEXT,
  scheduled_time TEXT,
  status TEXT DEFAULT 'draft',
  hashtags TEXT,
  content_type TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Wardrobe Items
CREATE TABLE IF NOT EXISTS wardrobe_items (
  id BIGSERIAL PRIMARY KEY,
  user_id BIGINT REFERENCES users(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  category TEXT NOT NULL,
  image_url TEXT,
  cleaned_image_url TEXT,
  colors_json TEXT DEFAULT '[]',
  tags TEXT DEFAULT '',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Saved Outfits
CREATE TABLE IF NOT EXISTS outfits (
  id BIGSERIAL PRIMARY KEY,
  user_id BIGINT REFERENCES users(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  items_json TEXT DEFAULT '[]',
  avatar_config_json TEXT DEFAULT '{}',
  preview_image_url TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Avatar Configurations
CREATE TABLE IF NOT EXISTS avatar_configs (
  id BIGSERIAL PRIMARY KEY,
  user_id BIGINT UNIQUE REFERENCES users(id) ON DELETE CASCADE,
  config_json TEXT DEFAULT '{}',
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================
-- Seed Data — 20 Demo Poses
-- ============================================================
INSERT INTO poses (title, description, category, mood, difficulty, image_url, tips, tags) VALUES
('Golden Hour Silhouette', 'Stand against a warm sunset backdrop with arms slightly away from the body.', 'Solo', 'Dreamy', 'Easy', 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=800', 'Position yourself so the sun is directly behind you — this creates a glowing rim effect.', 'silhouette,golden hour,solo,portrait'),
('Confident Power Stance', 'Arms crossed or hands on hips, chin slightly raised, direct eye contact.', 'Solo', 'Confident', 'Easy', 'https://images.unsplash.com/photo-1531746020798-e6953c6e8e04?w=800', 'Keep your weight slightly on your back foot and lean forward just 5 degrees for presence.', 'confident,power,standing,solo'),
('Romantic Forehead Touch', 'Couple leaning foreheads together, eyes closed, soft smiles.', 'Couple', 'Romantic', 'Easy', 'https://images.unsplash.com/photo-1516589178581-6cd7833ae3b2?w=800', 'Ask subjects to breathe slowly together — it naturally relaxes their expressions.', 'couple,romantic,intimate,love'),
('Editorial Floor Sit', 'Seated on the floor with one knee up, arm resting on knee, looking off-camera.', 'Solo', 'Casual', 'Easy', 'https://images.unsplash.com/photo-1529626455594-4ff0802cfb7e?w=800', 'Angle body 45 degrees from the camera to avoid a flat, front-on look.', 'sitting,editorial,casual,floor'),
('Urban Wall Lean', 'Lean back against a textured wall, one foot propped behind, arms loose.', 'Solo', 'Cool', 'Easy', 'https://images.unsplash.com/photo-1520813792240-56fc4a3765a7?w=800', 'Tilt your head slightly toward the wall — it creates a more natural, relaxed feel.', 'urban,street,standing,cool'),
('Couple Spin & Laugh', 'One partner spins the other — capture the motion and the genuine laughter.', 'Couple', 'Happy', 'Medium', 'https://images.unsplash.com/photo-1537907510278-e3b3c63b9bc2?w=800', 'Use burst mode. The best shot is always frame 3-5 of the spin, not the first.', 'couple,motion,joy,candid'),
('Group Power Walk', 'Three or more people walking directly toward the camera with confidence.', 'Group', 'Energetic', 'Medium', 'https://images.unsplash.com/photo-1529156069898-49953e39b3ac?w=800', 'Start them 10 meters back and shoot as they approach — movement adds energy.', 'group,walking,energetic,team'),
('Close-Up Headshot', 'Face forward slightly turned, chin slightly down, eyes leading.', 'Headshot', 'Confident', 'Easy', 'https://images.unsplash.com/photo-1531746020798-e6953c6e8e04?w=800', 'Shoot from just above eye level — it is the most universally flattering headshot angle.', 'headshot,portrait,face,professional'),
('Dress Twirl', 'Subject twirls in a full-length dress, capturing the swirl of fabric.', 'Full Body', 'Playful', 'Medium', 'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?w=800', 'Use at least 1/500s shutter speed to freeze the dress mid-spin cleanly.', 'dress,twirl,full body,movement'),
('Window Light Portrait', 'Subject seated next to a large window, soft natural light one side.', 'Solo', 'Thoughtful', 'Easy', 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=800', 'Position the shadow side toward the camera for Rembrandt-style depth.', 'window,natural light,portrait,indoor'),
('Staircase Descent', 'Subject walking down stairs, hand trailing the railing, glancing back.', 'Solo', 'Dramatic', 'Medium', 'https://images.unsplash.com/photo-1492446845049-9c50cc313f00?w=800', 'Shoot from below the staircase to add drama and elongate the figure.', 'staircase,dramatic,walking,architectural'),
('Couple Dance Dip', 'One partner dips the other backward in a classic dance pose.', 'Couple', 'Romantic', 'Hard', 'https://images.unsplash.com/photo-1474552226712-ac0f0961a954?w=800', 'Have them practice the dip 3 times before shooting so it feels natural.', 'couple,dance,dip,romantic'),
('Candid Coffee Moment', 'Subject gazing into a coffee cup, cozy indoor or cafe setting.', 'Solo', 'Cozy', 'Easy', 'https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?w=800', 'Ask them to genuinely smell the coffee — it creates an authentic, closed-eye moment.', 'coffee,cozy,candid,indoor'),
('Nature Walk', 'Subject strolling through dappled forest light, looking ahead.', 'Solo', 'Adventurous', 'Easy', 'https://images.unsplash.com/photo-1441974231531-c6227db76b6e?w=800', 'Shoot back-lit through the trees — the lens flare adds magic.', 'nature,forest,walking,adventure'),
('Rooftop Skyline', 'Subject at the edge of a rooftop, city skyline stretched behind.', 'Solo', 'Dramatic', 'Medium', 'https://images.unsplash.com/photo-1518481852452-9415b262eba4?w=800', 'Shoot at blue hour (20 min after sunset) — city lights glow and the sky is electric.', 'rooftop,city,skyline,dramatic'),
('Beach Silhouette', 'Two figures standing at the water edge at sunset, silhouetted.', 'Couple', 'Dreamy', 'Easy', 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=800', 'Expose for the sky, not the subjects — this darkens them into clean silhouettes.', 'beach,sunset,silhouette,couple'),
('Seated Stoop', 'Subject sitting on front steps with elbows on knees, direct camera gaze.', 'Solo', 'Casual', 'Easy', 'https://images.unsplash.com/photo-1509631179647-0177331693ae?w=800', 'Have them lean slightly forward — it creates intimacy with the viewer.', 'sitting,steps,urban,casual'),
('Friends Group Hug', 'Tight group hug shot from slightly above, everyone laughing.', 'Group', 'Happy', 'Easy', 'https://images.unsplash.com/photo-1529156069898-49953e39b3ac?w=800', 'Shoot from standing on a step or slight elevation looking down at the group.', 'group,friends,hug,happy'),
('Mirror Reflection', 'Subject reflected in a full-length mirror, camera visible but stylish.', 'Solo', 'Creative', 'Medium', 'https://images.unsplash.com/photo-1485518882345-15568b007407?w=800', 'Position yourself so only the lens is visible in the frame — it becomes part of the art.', 'mirror,reflection,creative,self-portrait'),
('Oversized Blazer Pose', 'Subject in an oversized blazer, one shoulder dropped, hip popped.', 'Full Body', 'Confident', 'Easy', 'https://images.unsplash.com/photo-1490481651871-ab68de25d43d?w=800', 'Have them push one shoulder slightly forward — it adds dimension to the outfit.', 'blazer,fashion,full body,editorial')
ON CONFLICT DO NOTHING;
