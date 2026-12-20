package com.aurum.poses.coach

/**
 * Manages live visual cues on the viewfinder.
 * Ensures at most 2 hints are shown simultaneously with a minimum 1.5s display duration to prevent flickering.
 */
class AntiFlickerHintScheduler(
    private val minDisplayDurationMs: Long = 1500L,
    private val maxHintsCount: Int = 2
) {
    private data class ScheduledHint(
        val text: String,
        val timestamp: Long
    )

    private val activeHints = mutableListOf<ScheduledHint>()

    /**
     * Submit raw live hints from the current frame analysis and receive a stable, anti-flickered list.
     */
    @Synchronized
    fun update(candidateHints: List<String>, now: Long = System.currentTimeMillis()): List<String> {
        // 1. Remove expired hints if candidate hints no longer contain them
        val iterator = activeHints.iterator()
        while (iterator.hasNext()) {
            val current = iterator.next()
            val timeShown = now - current.timestamp
            // If shown for at least min duration and no longer in candidates, remove
            if (timeShown >= minDisplayDurationMs && !candidateHints.contains(current.text)) {
                iterator.remove()
            }
        }

        // 2. Add or update new candidates up to maxHintsCount
        for (candidate in candidateHints) {
            if (activeHints.any { it.text == candidate }) {
                continue // Already showing
            }

            if (activeHints.size < maxHintsCount) {
                activeHints.add(ScheduledHint(candidate, now))
            } else {
                // If we have an existing hint that has exceeded min duration, replace it
                val replaceableIndex = activeHints.indexOfFirst { (now - it.timestamp) >= minDisplayDurationMs }
                if (replaceableIndex != -1) {
                    activeHints[replaceableIndex] = ScheduledHint(candidate, now)
                }
            }
        }

        return activeHints.map { it.text }.take(maxHintsCount)
    }

    /**
     * Clear all scheduled hints immediately.
     */
    @Synchronized
    fun clear() {
        activeHints.clear()
    }
}
