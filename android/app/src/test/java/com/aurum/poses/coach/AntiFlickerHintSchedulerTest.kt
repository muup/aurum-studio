package com.aurum.poses.coach

import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertTrue
import org.junit.Before
import org.junit.Test

class AntiFlickerHintSchedulerTest {

    private lateinit var scheduler: AntiFlickerHintScheduler

    @Before
    fun setUp() {
        // 1500ms minimum display duration, max 2 hints
        scheduler = AntiFlickerHintScheduler(minDisplayDurationMs = 1500L, maxHintsCount = 2)
    }

    @Test
    fun testMaxTwoHintsDisplayed() {
        val candidates = listOf("Tilt camera right", "Raise chin", "Straighten left arm", "Step back")
        val result = scheduler.update(candidates, now = 1000L)

        assertEquals("Should display at most 2 hints", 2, result.size)
        assertEquals("Tilt camera right", result[0])
        assertEquals("Raise chin", result[1])
    }

    @Test
    fun testHintsDoNotFlickerBeforeMinDuration() {
        // Frame 1 at t = 1000ms
        val initial = scheduler.update(listOf("Leave more headroom", "Face in shadow"), now = 1000L)
        assertEquals(2, initial.size)
        assertTrue(initial.contains("Leave more headroom"))
        assertTrue(initial.contains("Face in shadow"))

        // Frame 2 at t = 1500ms (500ms later, under 1500ms display duration)
        // Candidates change completely
        val interim = scheduler.update(listOf("Step back", "Tilt camera left"), now = 1500L)
        // Hints must NOT flicker away before 1500ms
        assertEquals("Hints must persist during minimum display duration", 2, interim.size)
        assertTrue("First hint should still be visible", interim.contains("Leave more headroom"))
        assertTrue("Second hint should still be visible", interim.contains("Face in shadow"))
    }

    @Test
    fun testHintsCanBeReplacedAfterMinDuration() {
        // Frame 1 at t = 1000ms
        scheduler.update(listOf("Leave more headroom", "Face in shadow"), now = 1000L)

        // Frame 2 at t = 2600ms (1600ms later, >= 1500ms) with new candidate
        val updated = scheduler.update(listOf("Straighten left arm"), now = 2600L)

        // "Leave more headroom" and "Face in shadow" have both expired and are absent from candidates.
        // "Straighten left arm" should now be present.
        assertTrue("New candidate should be accepted", updated.contains("Straighten left arm"))
        assertFalse("Old hint should be cleaned up", updated.contains("Leave more headroom"))
    }

    @Test
    fun testClearRemovesAllHints() {
        scheduler.update(listOf("Leave more headroom", "Face in shadow"), now = 1000L)
        scheduler.clear()
        val empty = scheduler.update(emptyList(), now = 1100L)
        assertTrue("Scheduler should be empty after clear", empty.isEmpty())
    }
}
