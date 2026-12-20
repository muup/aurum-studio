package com.aurum.poses.ui.components

import androidx.compose.foundation.Canvas
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.runtime.Composable
import androidx.compose.ui.Modifier
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.StrokeCap
import androidx.compose.ui.graphics.StrokeJoin
import androidx.compose.ui.graphics.drawscope.DrawScope
import androidx.compose.ui.graphics.drawscope.Fill
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp
import com.aurum.poses.model.PropLine
import com.aurum.poses.model.SkeletonFigure
import kotlin.math.sqrt

@Composable
fun SkeletonRenderer(
    skeletons: List<SkeletonFigure>,
    modifier: Modifier = Modifier,
    props: List<PropLine> = emptyList(),
    color: Color = Color(0xFF00897B),
    strokeWidth: Dp = 3.dp,
    alpha: Float = 1.0f
) {
    Canvas(modifier = modifier.fillMaxSize()) {
        val strokeWidthPx = strokeWidth.toPx()
        val drawColor = color.copy(alpha = alpha)

        // 1. Draw Props (thin lines for wall, chair, stairs)
        for (prop in props) {
            val start = Offset(
                prop.start.getOrElse(0) { 0.5f } * size.width,
                prop.start.getOrElse(1) { 0.5f } * size.height
            )
            val end = Offset(
                prop.end.getOrElse(0) { 0.5f } * size.width,
                prop.end.getOrElse(1) { 0.5f } * size.height
            )
            drawLine(
                color = drawColor.copy(alpha = (alpha * 0.60f).coerceIn(0.15f, 1f)),
                start = start,
                end = end,
                strokeWidth = strokeWidthPx * 0.65f,
                cap = StrokeCap.Round
            )
        }

        // 2. Draw Skeleton Figures
        skeletons.forEachIndexed { index, figure ->
            val isSec = figure.is_secondary || index > 0
            val figureColor = if (isSec) {
                drawColor.copy(alpha = (alpha * 0.62f).coerceIn(0.18f, 1f))
            } else {
                drawColor
            }
            val figureStrokePx = if (isSec) strokeWidthPx * 0.78f else strokeWidthPx

            drawSkeletonFigure(figure, figureColor, figureStrokePx)
        }
    }
}

private fun DrawScope.drawSkeletonFigure(
    figure: SkeletonFigure,
    color: Color,
    strokeWidthPx: Float
) {
    fun toOffset(point: List<Float>): Offset {
        val x = point.getOrElse(0) { 0.5f } * size.width
        val y = point.getOrElse(1) { 0.5f } * size.height
        return Offset(x, y)
    }

    val head = toOffset(figure.head)
    val neck = toOffset(figure.neck)
    val lShoulder = toOffset(figure.left_shoulder)
    val rShoulder = toOffset(figure.right_shoulder)
    val lElbow = toOffset(figure.left_elbow)
    val rElbow = toOffset(figure.right_elbow)
    val lWrist = toOffset(figure.left_wrist)
    val rWrist = toOffset(figure.right_wrist)
    val lHip = toOffset(figure.left_hip)
    val rHip = toOffset(figure.right_hip)
    val lKnee = toOffset(figure.left_knee)
    val rKnee = toOffset(figure.right_knee)
    val lAnkle = toOffset(figure.left_ankle)
    val rAnkle = toOffset(figure.right_ankle)

    val midHip = Offset((lHip.x + rHip.x) / 2f, (lHip.y + rHip.y) / 2f)

    val stroke = Stroke(
        width = strokeWidthPx,
        cap = StrokeCap.Round,
        join = StrokeJoin.Round
    )

    // 1. Head (outline circle, consistent radius proportional to canvas height)
    val headRadius = size.height * 0.052f
    drawCircle(
        color = color,
        radius = headRadius,
        center = head,
        style = stroke
    )

    // 2. Head turn / nose direction tick
    if (figure.nose != null) {
        val noseTarget = toOffset(figure.nose)
        val dx = noseTarget.x - head.x
        val dy = noseTarget.y - head.y
        val dist = sqrt(dx * dx + dy * dy).coerceAtLeast(0.001f)
        val dirX = dx / dist
        val dirY = dy / dist
        val tickStart = Offset(head.x + dirX * headRadius, head.y + dirY * headRadius)
        val tickLength = headRadius * 0.42f
        val tickEnd = Offset(tickStart.x + dirX * tickLength, tickStart.y + dirY * tickLength)
        drawLine(
            color = color,
            start = tickStart,
            end = tickEnd,
            strokeWidth = strokeWidthPx,
            cap = StrokeCap.Round
        )
    }

    // 3. Neck
    val neckConnection = if (figure.is_back_facing) {
        // Back of head connection
        head.copy(y = head.y + headRadius * 0.9f)
    } else {
        head.copy(y = head.y + headRadius)
    }
    drawLine(color = color, start = neckConnection, end = neck, strokeWidth = strokeWidthPx, cap = StrokeCap.Round)

    // 4. Shoulders
    drawLine(color = color, start = lShoulder, end = rShoulder, strokeWidth = strokeWidthPx, cap = StrokeCap.Round)

    // 5. Anatomical Spine (Neck to Pelvis Center) - shows torso twist & 30-45 deg angles clearly
    drawLine(color = color, start = neck, end = midHip, strokeWidth = strokeWidthPx * 0.9f, cap = StrokeCap.Round)

    // 6. Torso Sides
    drawLine(color = color, start = lShoulder, end = lHip, strokeWidth = strokeWidthPx, cap = StrokeCap.Round)
    drawLine(color = color, start = rShoulder, end = rHip, strokeWidth = strokeWidthPx, cap = StrokeCap.Round)

    // 7. Pelvis Line
    drawLine(color = color, start = lHip, end = rHip, strokeWidth = strokeWidthPx, cap = StrokeCap.Round)

    // 8. Arms (Shoulder -> Elbow -> Wrist) with distinct joint bends
    drawLine(color = color, start = lShoulder, end = lElbow, strokeWidth = strokeWidthPx, cap = StrokeCap.Round)
    drawLine(color = color, start = lElbow, end = lWrist, strokeWidth = strokeWidthPx, cap = StrokeCap.Round)

    drawLine(color = color, start = rShoulder, end = rElbow, strokeWidth = strokeWidthPx, cap = StrokeCap.Round)
    drawLine(color = color, start = rElbow, end = rWrist, strokeWidth = strokeWidthPx, cap = StrokeCap.Round)

    // 9. Legs (Hip -> Knee -> Ankle) with distinct knee bends
    drawLine(color = color, start = lHip, end = lKnee, strokeWidth = strokeWidthPx, cap = StrokeCap.Round)
    drawLine(color = color, start = lKnee, end = lAnkle, strokeWidth = strokeWidthPx, cap = StrokeCap.Round)

    drawLine(color = color, start = rHip, end = rKnee, strokeWidth = strokeWidthPx, cap = StrokeCap.Round)
    drawLine(color = color, start = rKnee, end = rAnkle, strokeWidth = strokeWidthPx, cap = StrokeCap.Round)

    // 10. Joint Markers at elbows and knees to accentuate bent limbs
    val jointRadius = strokeWidthPx * 0.75f
    val joints = listOf(lElbow, rElbow, lKnee, rKnee, lWrist, rWrist)
    for (joint in joints) {
        drawCircle(
            color = color,
            radius = jointRadius,
            center = joint,
            style = Fill
        )
    }
}
