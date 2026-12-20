package com.aurum.poses.camera

import android.content.Context
import android.hardware.Sensor
import android.hardware.SensorEvent
import android.hardware.SensorEventListener
import android.hardware.SensorManager
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlin.math.abs
import kotlin.math.atan2

class HorizonSensor(context: Context) : SensorEventListener {
    private val sensorManager = context.getSystemService(Context.SENSOR_SERVICE) as? SensorManager
    private val accelerometer: Sensor? = sensorManager?.getDefaultSensor(Sensor.TYPE_ACCELEROMETER)

    private val _rollAngle = MutableStateFlow(0f)
    val rollAngle: StateFlow<Float> = _rollAngle.asStateFlow()

    private val _isLevel = MutableStateFlow(false)
    val isLevel: StateFlow<Boolean> = _isLevel.asStateFlow()

    fun start() {
        accelerometer?.let {
            sensorManager?.registerListener(this, it, SensorManager.SENSOR_DELAY_UI)
        }
    }

    fun stop() {
        sensorManager?.unregisterListener(this)
    }

    override fun onSensorChanged(event: SensorEvent?) {
        if (event == null || event.sensor.type != Sensor.TYPE_ACCELEROMETER) return

        val x = event.values[0]
        val y = event.values[1]

        // Roll in degrees (screen rotation angle around Z axis in portrait)
        val angleRad = atan2(-x.toDouble(), y.toDouble())
        val angleDeg = Math.toDegrees(angleRad).toFloat()

        // Normalize angle around 0 in portrait
        var normalizedRoll = angleDeg
        if (normalizedRoll > 90f) normalizedRoll = 90f
        if (normalizedRoll < -90f) normalizedRoll = -90f

        _rollAngle.value = normalizedRoll
        _isLevel.value = abs(normalizedRoll) <= 1.0f
    }

    override fun onAccuracyChanged(sensor: Sensor?, accuracy: Int) {}
}
