package com.aurum.poses.ui.components

import androidx.compose.animation.animateColorAsState
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.aurum.poses.R
import java.util.Locale
import kotlin.math.abs

@Composable
fun HorizonLevelIndicator(
    rollAngle: Float,
    isLevel: Boolean,
    modifier: Modifier = Modifier
) {
    val levelColor by animateColorAsState(
        targetValue = if (isLevel) Color(0xFF26A69A) else Color.White.copy(alpha = 0.7f),
        label = "levelColor"
    )

    Box(
        modifier = modifier.fillMaxWidth(),
        contentAlignment = Alignment.Center
    ) {
        Row(
            modifier = Modifier
                .fillMaxWidth(0.72f)
                .graphicsLayer {
                    rotationZ = rollAngle
                },
            verticalAlignment = Alignment.CenterVertically
        ) {
            // Left horizon bar
            Box(
                modifier = Modifier
                    .weight(1f)
                    .height(if (isLevel) 2.5.dp else 1.5.dp)
                    .background(levelColor)
            )

            // Center readout bubble
            Box(
                modifier = Modifier
                    .padding(horizontal = 8.dp)
                    .background(Color.Black.copy(alpha = 0.65f), RoundedCornerShape(12.dp))
                    .border(1.dp, levelColor, RoundedCornerShape(12.dp))
                    .padding(horizontal = 10.dp, vertical = 4.dp),
                contentAlignment = Alignment.Center
            ) {
                Row(verticalAlignment = Alignment.CenterVertically) {
                    Box(
                        modifier = Modifier
                            .width(6.dp)
                            .height(6.dp)
                            .background(levelColor, CircleShape)
                    )
                    Text(
                        text = if (isLevel) {
                            stringResource(R.string.level_aligned)
                        } else {
                            val sign = if (rollAngle > 0) "+" else ""
                            String.format(Locale.US, "%s%.1f°", sign, rollAngle)
                        },
                        color = Color.White,
                        fontSize = 11.sp,
                        fontWeight = FontWeight.Bold,
                        modifier = Modifier.padding(start = 6.dp)
                    )
                }
            }

            // Right horizon bar
            Box(
                modifier = Modifier
                    .weight(1f)
                    .height(if (isLevel) 2.5.dp else 1.5.dp)
                    .background(levelColor)
            )
        }
    }
}
