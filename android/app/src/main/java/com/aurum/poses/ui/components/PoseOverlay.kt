package com.aurum.poses.ui.components

import androidx.compose.foundation.gestures.awaitEachGesture
import androidx.compose.foundation.gestures.awaitFirstDown
import androidx.compose.foundation.gestures.calculatePan
import androidx.compose.foundation.gestures.calculateZoom
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.padding
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableFloatStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.input.pointer.pointerInput
import androidx.compose.ui.unit.dp
import com.aurum.poses.model.PropLine
import com.aurum.poses.model.SkeletonFigure

@Composable
fun PoseOverlay(
    skeletons: List<SkeletonFigure>,
    isVisible: Boolean,
    modifier: Modifier = Modifier,
    props: List<PropLine> = emptyList(),
    color: Color = Color.White,
    alpha: Float = 0.35f,
    onTransformStateChange: (Boolean) -> Unit = {}
) {
    if (!isVisible || skeletons.isEmpty()) return

    var offset by remember { mutableStateOf(Offset.Zero) }
    var scale by remember { mutableFloatStateOf(1.0f) }

    Box(
        modifier = modifier
            .fillMaxSize()
            .pointerInput(Unit) {
                awaitEachGesture {
                    awaitFirstDown(requireUnconsumed = false)
                    onTransformStateChange(true)
                    do {
                        val event = awaitPointerEvent()
                        val zoomChange = event.calculateZoom()
                        val panChange = event.calculatePan()

                        if (zoomChange != 1.0f || panChange != Offset.Zero) {
                            scale = (scale * zoomChange).coerceIn(0.5f, 2.5f)
                            offset = Offset(
                                x = (offset.x + panChange.x).coerceIn(-600f, 600f),
                                y = (offset.y + panChange.y).coerceIn(-800f, 800f)
                            )
                            event.changes.forEach { it.consume() }
                        }
                    } while (event.changes.any { it.pressed })
                    onTransformStateChange(false)
                }
            }
    ) {
        Box(
            modifier = Modifier
                .fillMaxSize()
                .padding(32.dp)
                .graphicsLayer {
                    translationX = offset.x
                    translationY = offset.y
                    scaleX = scale
                    scaleY = scale
                }
        ) {
            SkeletonRenderer(
                skeletons = skeletons,
                props = props,
                color = color,
                strokeWidth = 3.5.dp,
                alpha = alpha
            )
        }
    }
}
