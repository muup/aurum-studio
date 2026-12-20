package com.aurum.poses.ui.components

import androidx.compose.foundation.Canvas
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.runtime.Composable
import androidx.compose.ui.Modifier
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.PathEffect
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.unit.dp

enum class GridMode {
    RULE_OF_THIRDS,
    CENTERED,
    OFF
}

@Composable
fun CompositionGridOverlay(
    gridMode: GridMode,
    modifier: Modifier = Modifier,
    color: Color = Color.White.copy(alpha = 0.4f)
) {
    if (gridMode == GridMode.OFF) return

    Canvas(modifier = modifier.fillMaxSize()) {
        val w = size.width
        val h = size.height

        when (gridMode) {
            GridMode.RULE_OF_THIRDS -> {
                val stroke = Stroke(width = 1.dp.toPx())
                val dotRadius = 4.dp.toPx()

                // Vertical lines at 1/3 and 2/3
                val v1 = w / 3f
                val v2 = (w * 2f) / 3f
                drawLine(color, Offset(v1, 0f), Offset(v1, h), strokeWidth = stroke.width)
                drawLine(color, Offset(v2, 0f), Offset(v2, h), strokeWidth = stroke.width)

                // Horizontal lines at 1/3 and 2/3
                val h1 = h / 3f
                val h2 = (h * 2f) / 3f
                drawLine(color, Offset(0f, h1), Offset(w, h1), strokeWidth = stroke.width)
                drawLine(color, Offset(0f, h2), Offset(w, h2), strokeWidth = stroke.width)

                // Power intersection points
                val accentColor = Color(0xFF26A69A).copy(alpha = 0.8f)
                drawCircle(accentColor, radius = dotRadius, center = Offset(v1, h1))
                drawCircle(accentColor, radius = dotRadius, center = Offset(v2, h1))
                drawCircle(accentColor, radius = dotRadius, center = Offset(v1, h2))
                drawCircle(accentColor, radius = dotRadius, center = Offset(v2, h2))
            }

            GridMode.CENTERED -> {
                val stroke = Stroke(width = 1.dp.toPx())
                val cx = w / 2f
                val cy = h / 2f

                // Center crosshair
                drawLine(color, Offset(cx, cy - h * 0.25f), Offset(cx, cy + h * 0.25f), strokeWidth = stroke.width)
                drawLine(color, Offset(cx - w * 0.25f, cy), Offset(cx + w * 0.25f, cy), strokeWidth = stroke.width)

                // Center focus box
                val boxWidth = w * 0.45f
                val boxHeight = h * 0.35f
                drawRect(
                    color = color,
                    topLeft = Offset(cx - boxWidth / 2f, cy - boxHeight / 2f),
                    size = Size(boxWidth, boxHeight),
                    style = Stroke(
                        width = 1.5.dp.toPx(),
                        pathEffect = PathEffect.dashPathEffect(floatArrayOf(15f, 15f))
                    )
                )

                // Center bullseye
                drawCircle(
                    color = Color(0xFF26A69A).copy(alpha = 0.7f),
                    radius = 8.dp.toPx(),
                    center = Offset(cx, cy),
                    style = Stroke(width = 1.5.dp.toPx())
                )
            }

            GridMode.OFF -> {}
        }
    }
}
