const API_BASE = '/api'

function getHeaders(token?: string | null): Record<string, string> {
  const h: Record<string, string> = { 'Content-Type': 'application/json' }
  if (token) h['Authorization'] = `Bearer ${token}`
  return h
}

async function safeFetchJson(url: string, options?: RequestInit) {
  const res = await fetch(url, options)
  const text = await res.text()
  let data: any = {}
  if (text) {
    try {
      data = JSON.parse(text)
    } catch (_) {
      data = { error: text }
    }
  }
  if (!res.ok) {
    throw new Error(data?.error || data?.message || `Request failed (${res.status})`)
  }
  return data
}

// ---- POSES ----
export async function fetchPoses(filters?: { category?: string; mood?: string; search?: string }) {
  const params = new URLSearchParams()
  if (filters?.category) params.set('category', filters.category)
  if (filters?.mood) params.set('mood', filters.mood)
  if (filters?.search) params.set('search', filters.search)
  const qs = params.toString() ? `?${params}` : ''
  return safeFetchJson(`${API_BASE}/poses${qs}`)
}

export async function fetchPose(id: number) {
  return safeFetchJson(`${API_BASE}/poses/${id}`)
}

export async function importInstagramPose(url: string, category: string, mood: string, token: string) {
  return safeFetchJson(`${API_BASE}/poses/import-instagram`, {
    method: 'POST',
    headers: getHeaders(token),
    body: JSON.stringify({ url, category, mood }),
  })
}

export async function fetchAiPoseSuggestions(data: { setting: string; people: string; occasion: string }) {
  return safeFetchJson(`${API_BASE}/poses/ai-suggest`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data)
  })
}

// ---- POSTS ----
export async function fetchPosts() {
  return safeFetchJson(`${API_BASE}/posts`)
}

export async function createPost(data: { pose_id?: number; caption: string; image_url?: string; instagram_url?: string }, token: string) {
  return safeFetchJson(`${API_BASE}/posts`, {
    method: 'POST',
    headers: getHeaders(token),
    body: JSON.stringify(data),
  })
}

export async function toggleLike(postId: number, token: string) {
  return safeFetchJson(`${API_BASE}/posts/${postId}/like`, {
    method: 'POST',
    headers: getHeaders(token),
  })
}

export async function fetchComments(postId: number) {
  return safeFetchJson(`${API_BASE}/posts/${postId}/comments`)
}

export async function addComment(postId: number, content: string, token: string) {
  return safeFetchJson(`${API_BASE}/posts/${postId}/comments`, {
    method: 'POST',
    headers: getHeaders(token),
    body: JSON.stringify({ content }),
  })
}

// ---- BOOKMARKS ----
export async function fetchBookmarks(token: string) {
  return safeFetchJson(`${API_BASE}/bookmarks`, { headers: getHeaders(token) })
}

export async function toggleBookmark(poseId: number, token: string) {
  return safeFetchJson(`${API_BASE}/bookmarks/${poseId}`, {
    method: 'POST',
    headers: getHeaders(token),
  })
}

// ---- SCHEDULE ----
export async function fetchSchedule(token: string) {
  return safeFetchJson(`${API_BASE}/schedule`, { headers: getHeaders(token) })
}

export async function createScheduledPost(data: {
  title: string; caption: string; platform: string;
  scheduled_date: string; scheduled_time: string;
  hashtags?: string; content_type?: string
}, token: string) {
  return safeFetchJson(`${API_BASE}/schedule`, {
    method: 'POST',
    headers: getHeaders(token),
    body: JSON.stringify(data),
  })
}

export async function updateScheduledPost(id: number, data: Record<string, unknown>, token: string) {
  return safeFetchJson(`${API_BASE}/schedule/${id}`, {
    method: 'PUT',
    headers: getHeaders(token),
    body: JSON.stringify(data),
  })
}

export async function deleteScheduledPost(id: number, token: string) {
  return safeFetchJson(`${API_BASE}/schedule/${id}`, {
    method: 'DELETE',
    headers: getHeaders(token),
  })
}
