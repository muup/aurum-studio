import React, { createContext, useContext, useState, useEffect } from 'react'

const STORAGE_KEY = 'aurum_male_poses_saved_ids'

interface SavedPosesContextType {
  savedIds: Set<number>
  toggleBookmark: (id: number) => void
  isSaved: (id: number) => boolean
  savedCount: number
}

const SavedPosesContext = createContext<SavedPosesContextType | undefined>(undefined)

export function SavedPosesProvider({ children }: { children: React.ReactNode }) {
  const [savedIds, setSavedIds] = useState<Set<number>>(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY)
      return stored ? new Set(JSON.parse(stored)) : new Set()
    } catch {
      return new Set()
    }
  })

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(Array.from(savedIds)))
    } catch {
      // storage full or disabled
    }
  }, [savedIds])

  const toggleBookmark = (id: number) => {
    setSavedIds(prev => {
      const next = new Set(prev)
      if (next.has(id)) {
        next.delete(id)
      } else {
        next.add(id)
      }
      return next
    })
  }

  const isSaved = (id: number) => savedIds.has(id)

  return (
    <SavedPosesContext.Provider value={{ savedIds, toggleBookmark, isSaved, savedCount: savedIds.size }}>
      {children}
    </SavedPosesContext.Provider>
  )
}

export function useSavedPoses() {
  const context = useContext(SavedPosesContext)
  if (!context) {
    throw new Error('useSavedPoses must be used within a SavedPosesProvider')
  }
  return context
}
