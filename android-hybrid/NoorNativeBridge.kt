package com.example.data.hybrid

import android.content.Context
import android.content.Intent
import android.hardware.Sensor
import android.hardware.SensorEvent
import android.hardware.SensorEventListener
import android.hardware.SensorManager
import android.net.Uri
import android.os.Build
import android.os.Handler
import android.os.Looper
import android.os.VibrationEffect
import android.os.Vibrator
import android.os.VibratorManager
import android.webkit.JavascriptInterface
import android.webkit.WebView
import com.example.ui.screens.hybrid.HybridHostPolicy
import org.json.JSONObject
import java.util.concurrent.CountDownLatch
import java.util.concurrent.TimeUnit
import java.util.concurrent.atomic.AtomicBoolean

/**
 * Hardened native-to-web JavaScript bridge exposed as `window.NoorNativeBridge`.
 *
 * Security controls:
 * 1. Verifies the calling WebView page belongs to `https://mukz3467.github.io/Noor-e-hidayat-9/` on every call.
 * 2. Validates all method inputs (strict allowlists for muezzin, key names, duration bounds, and HTTPS URLs).
 * 3. Delegates prayer notifications, Azan playback, GPS, and audio to existing native managers.
 */
class NoorNativeBridge(
    private val context: Context,
    private val webView: WebView,
    private val appVersionName: String,
    private val onSchedulePrayerAlerts: (scheduleJson: String) -> Boolean,
    private val onPlayAzan: (muezzin: String) -> Boolean,
    private val onStopAzan: () -> Unit,
    private val onRequestLocation: (callback: (Double, Double) -> Unit) -> Unit,
    private val onPlayBackgroundAudio: (url: String, title: String) -> Boolean,
    private val onPauseBackgroundAudio: () -> Unit,
) {
    private val mainHandler = Handler(Looper.getMainLooper())
    private val prefs = context.getSharedPreferences("noor_hybrid_offline", Context.MODE_PRIVATE)
    private val allowedMuezzins = setOf("makkah", "madina", "fajr")
    private val safeKeyRegex = Regex("^[a-zA-Z0-9_\\-]{1,64}$")

    private var sensorManager: SensorManager? = null
    private var headingListener: SensorEventListener? = null

    private fun isCallerOriginTrusted(): Boolean {
        if (Looper.myLooper() == Looper.getMainLooper()) {
            return HybridHostPolicy.isTrustedAppUri(webView.url?.let(Uri::parse))
        }
        val trusted = AtomicBoolean(false)
        val latch = CountDownLatch(1)
        mainHandler.post {
            trusted.set(HybridHostPolicy.isTrustedAppUri(webView.url?.let(Uri::parse)))
            latch.countDown()
        }
        latch.await(1500, TimeUnit.MILLISECONDS)
        return trusted.get()
    }

    @JavascriptInterface
    fun getAppInfo(): String {
        if (!isCallerOriginTrusted()) return "{}"
        return JSONObject()
            .put("package", context.packageName)
            .put("version", appVersionName)
            .put("platform", "android-hybrid")
            .toString()
    }

    @JavascriptInterface
    fun schedulePrayerNotifications(scheduleJson: String): Boolean {
        if (!isCallerOriginTrusted()) return false
        if (scheduleJson.length > 4096) return false
        return runCatching {
            // Ensure payload is valid JSON object before delegating
            JSONObject(scheduleJson)
            onSchedulePrayerAlerts(scheduleJson)
        }.getOrDefault(false)
    }

    @JavascriptInterface
    fun playAzan(muezzin: String): Boolean {
        if (!isCallerOriginTrusted()) return false
        val normalized = muezzin.lowercase().trim()
        if (normalized !in allowedMuezzins) return false
        return runCatching { onPlayAzan(normalized) }.getOrDefault(false)
    }

    @JavascriptInterface
    fun stopAzan() {
        if (!isCallerOriginTrusted()) return
        mainHandler.post { runCatching { onStopAzan() } }
    }

    @JavascriptInterface
    fun requestLocation() {
        if (!isCallerOriginTrusted()) return
        mainHandler.post {
            onRequestLocation { lat, lon ->
                if (lat.isFinite() && lon.isFinite() && lat in -90.0..90.0 && lon in -180.0..180.0) {
                    mainHandler.post {
                        webView.evaluateJavascript(
                            "window.__noorLocationCallback && window.__noorLocationCallback($lat, $lon);",
                            null
                        )
                    }
                }
            }
        }
    }

    @JavascriptInterface
    fun startQiblaSensor() {
        if (!isCallerOriginTrusted()) return
        mainHandler.post {
            stopQiblaSensorInternal()
            val sm = context.getSystemService(Context.SENSOR_SERVICE) as? SensorManager ?: return@post
            val sensor = sm.getDefaultSensor(Sensor.TYPE_ROTATION_VECTOR) ?: return@post
            val rotationMatrix = FloatArray(9)
            val orientation = FloatArray(3)
            val listener = object : SensorEventListener {
                override fun onSensorChanged(event: SensorEvent) {
                    SensorManager.getRotationMatrixFromVector(rotationMatrix, event.values)
                    SensorManager.getOrientation(rotationMatrix, orientation)
                    val azimuthDeg = ((Math.toDegrees(orientation[0].toDouble()) + 360.0) % 360.0)
                    if (azimuthDeg.isFinite()) {
                        webView.evaluateJavascript(
                            "window.__noorHeadingCallback && window.__noorHeadingCallback($azimuthDeg);",
                            null
                        )
                    }
                }

                override fun onAccuracyChanged(sensor: Sensor?, accuracy: Int) = Unit
            }
            sensorManager = sm
            headingListener = listener
            sm.registerListener(listener, sensor, SensorManager.SENSOR_DELAY_UI)
        }
    }

    @JavascriptInterface
    fun stopQiblaSensor() {
        if (!isCallerOriginTrusted()) return
        mainHandler.post { stopQiblaSensorInternal() }
    }

    private fun stopQiblaSensorInternal() {
        headingListener?.let { listener ->
            sensorManager?.unregisterListener(listener)
        }
        headingListener = null
    }

    @JavascriptInterface
    fun vibrate(durationMs: Int) {
        if (!isCallerOriginTrusted()) return
        val safeMs = durationMs.coerceIn(5, 200).toLong()
        mainHandler.post {
            runCatching {
                val vibrator = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S) {
                    val vm = context.getSystemService(Context.VIBRATOR_MANAGER_SERVICE) as? VibratorManager
                    vm?.defaultVibrator
                } else {
                    @Suppress("DEPRECATION")
                    context.getSystemService(Context.VIBRATOR_SERVICE) as? Vibrator
                }
                if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
                    vibrator?.vibrate(VibrationEffect.createOneShot(safeMs, VibrationEffect.DEFAULT_AMPLITUDE))
                } else {
                    @Suppress("DEPRECATION")
                    vibrator?.vibrate(safeMs)
                }
            }
        }
    }

    @JavascriptInterface
    fun playBackgroundAudio(url: String, title: String): Boolean {
        if (!isCallerOriginTrusted()) return false
        val uri = runCatching { Uri.parse(url) }.getOrNull() ?: return false
        if (!HybridHostPolicy.isTrustedAppUri(uri)) return false
        val safeTitle = title.take(120)
        return runCatching { onPlayBackgroundAudio(uri.toString(), safeTitle) }.getOrDefault(false)
    }

    @JavascriptInterface
    fun pauseBackgroundAudio() {
        if (!isCallerOriginTrusted()) return
        mainHandler.post { runCatching { onPauseBackgroundAudio() } }
    }

    @JavascriptInterface
    fun saveOfflineContent(key: String, jsonPayload: String): Boolean {
        if (!isCallerOriginTrusted()) return false
        if (!safeKeyRegex.matches(key) || jsonPayload.length > 512_000) return false
        prefs.edit().putString(key, jsonPayload).apply()
        return true
    }

    @JavascriptInterface
    fun readOfflineContent(key: String): String? {
        if (!isCallerOriginTrusted()) return null
        if (!safeKeyRegex.matches(key)) return null
        return prefs.getString(key, null)
    }

    @JavascriptInterface
    fun openExternalUrl(url: String) {
        if (!isCallerOriginTrusted()) return
        val uri = runCatching { Uri.parse(url) }.getOrNull() ?: return
        if (!uri.scheme.equals("https", ignoreCase = true)) return
        mainHandler.post {
            runCatching {
                context.startActivity(
                    Intent(Intent.ACTION_VIEW, uri).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
                )
            }
        }
    }
}
