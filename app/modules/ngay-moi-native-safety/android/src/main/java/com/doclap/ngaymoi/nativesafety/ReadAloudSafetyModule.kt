package com.doclap.ngaymoi.nativesafety

import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent
import android.content.IntentFilter
import android.content.pm.PackageManager
import android.media.AudioAttributes
import android.media.AudioFocusRequest
import android.media.AudioManager
import android.os.Build
import android.os.Handler
import android.os.Looper
import android.speech.tts.TextToSpeech
import android.speech.tts.Voice
import expo.modules.kotlin.Promise
import expo.modules.kotlin.functions.Queues
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition

class ReadAloudSafetyModule : Module() {
  private val handler = Handler(Looper.getMainLooper())
  private var activeContext: Context? = null
  private var focusManager: AudioManager? = null
  private var focusRequest: AudioFocusRequest? = null
  private var receiverRegistered = false
  private var monitoring = false
  private var alive = true
  private val voiceQueries = mutableSetOf<VoiceQuery>()

  private val focusListener = AudioManager.OnAudioFocusChangeListener { change ->
    if (change < 0) handler.post { interrupt("audio-focus") }
  }

  private val noisyReceiver = object : BroadcastReceiver() {
    override fun onReceive(context: Context?, intent: Intent?) {
      if (intent?.action == AudioManager.ACTION_AUDIO_BECOMING_NOISY) interrupt("audio-route")
    }
  }

  override fun definition() = ModuleDefinition {
    Name("ReadAloudSafety")
    Events("onInterrupted")

    AsyncFunction("offlineVoiceIdentifiers") { promise: Promise ->
      val context = appContext.reactContext?.applicationContext
      if (!alive || context == null) {
        promise.resolve(emptyList<String>())
      } else {
        VoiceQuery(context, promise).also { query ->
          voiceQueries.add(query)
          query.start()
        }
      }
    }.runOnQueue(Queues.MAIN)

    AsyncFunction("openVoiceSettings") { -> openVoiceSettings() }.runOnQueue(Queues.MAIN)
    AsyncFunction("startMonitoring") { -> startMonitoring() }.runOnQueue(Queues.MAIN)
    AsyncFunction("stopMonitoring") { -> releaseMonitoring() }.runOnQueue(Queues.MAIN)

    OnActivityEntersBackground {
      handler.post { interrupt("background") }
    }
    OnDestroy {
      handler.post {
        alive = false
        releaseMonitoring()
        voiceQueries.toList().forEach { it.finish(false) }
      }
    }
  }

  // The platform TTS instance is only used to inspect local voice metadata,
  // never to speak, request downloads or transmit text. An uninitialized or
  // timed-out engine exposes no voices, so JS cannot fall back to a default.
  private inner class VoiceQuery(private val context: Context, private val promise: Promise) {
    private var engine: TextToSpeech? = null
    private var finished = false
    private val timeout = Runnable { finish(false) }

    fun start() {
      handler.postDelayed(timeout, 6000L)
      try {
        engine = TextToSpeech(context) { status ->
          handler.post { finish(status == TextToSpeech.SUCCESS) }
        }
      } catch (_: Exception) {
        finish(false)
      }
    }

    fun finish(success: Boolean) {
      if (finished) return
      finished = true
      handler.removeCallbacks(timeout)
      voiceQueries.remove(this)
      val identifiers = if (success && alive) runCatching {
        engine?.voices.orEmpty().filter(::localInstalledVoice).map { it.name }.distinct().sorted()
      }.getOrDefault(emptyList()) else emptyList()
      runCatching { engine?.shutdown() }
      engine = null
      runCatching { promise.resolve(identifiers) }
    }
  }

  private fun localInstalledVoice(voice: Voice): Boolean =
    !voice.isNetworkConnectionRequired && voice.name.isNotBlank() &&
      !voice.features.orEmpty().contains(TextToSpeech.Engine.KEY_FEATURE_NOT_INSTALLED)

  // Caller must invoke only from an explicit user action. Use the documented
  // system TTS install activity and resolve its installed handler before launch.
  // A successful launch is not evidence that voice data was installed.
  private fun openVoiceSettings(): Boolean {
    val activity = appContext.currentActivity ?: return false
    if (!alive) return false
    return runCatching {
      val manager = activity.packageManager
      val intent = Intent(TextToSpeech.Engine.ACTION_INSTALL_TTS_DATA)
      val handler = manager.resolveActivity(intent, PackageManager.MATCH_DEFAULT_ONLY)?.activityInfo ?: return false
      val service = Intent(TextToSpeech.Engine.INTENT_ACTION_TTS_SERVICE).setPackage(handler.packageName)
      if (manager.queryIntentServices(service, 0).isEmpty()) return false
      intent.setClassName(handler.packageName, handler.name)
      activity.startActivity(intent)
      true
    }.getOrDefault(false)
  }

  private fun startMonitoring(): Boolean {
    if (!alive || appContext.currentActivity == null) return false
    if (monitoring) return true
    val context = appContext.reactContext?.applicationContext ?: return false
    val manager = context.getSystemService(Context.AUDIO_SERVICE) as? AudioManager ?: return false
    activeContext = context
    focusManager = manager
    return try {
      val granted = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
        val request = AudioFocusRequest.Builder(AudioManager.AUDIOFOCUS_GAIN_TRANSIENT)
          .setAudioAttributes(AudioAttributes.Builder().setUsage(AudioAttributes.USAGE_MEDIA)
            .setContentType(AudioAttributes.CONTENT_TYPE_SPEECH).build())
          .setWillPauseWhenDucked(true)
          .setOnAudioFocusChangeListener(focusListener, handler)
          .build()
        focusRequest = request
        manager.requestAudioFocus(request) == AudioManager.AUDIOFOCUS_REQUEST_GRANTED
      } else {
        @Suppress("DEPRECATION")
        manager.requestAudioFocus(focusListener, AudioManager.STREAM_MUSIC,
          AudioManager.AUDIOFOCUS_GAIN_TRANSIENT) == AudioManager.AUDIOFOCUS_REQUEST_GRANTED
      }
      if (!granted) {
        releaseMonitoring()
        false
      } else {
        val filter = IntentFilter(AudioManager.ACTION_AUDIO_BECOMING_NOISY)
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
          context.registerReceiver(noisyReceiver, filter, Context.RECEIVER_NOT_EXPORTED)
        } else {
          @Suppress("DEPRECATION")
          context.registerReceiver(noisyReceiver, filter)
        }
        receiverRegistered = true
        monitoring = true
        true
      }
    } catch (_: Exception) {
      releaseMonitoring()
      false
    }
  }

  private fun interrupt(reason: String) {
    if (!monitoring) return
    // JS stops the expo-speech session. Release the focus/receiver and never
    // automatically resume, even if focus is regained or a headset returns.
    releaseMonitoring()
    runCatching { sendEvent("onInterrupted", mapOf("reason" to reason)) }
  }

  private fun releaseMonitoring() {
    monitoring = false
    val manager = focusManager
    if (receiverRegistered) runCatching { activeContext?.unregisterReceiver(noisyReceiver) }
    receiverRegistered = false
    if (manager != null) runCatching {
      if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
        focusRequest?.let { manager.abandonAudioFocusRequest(it) }
      } else {
        @Suppress("DEPRECATION")
        manager.abandonAudioFocus(focusListener)
      }
    }
    focusRequest = null
    focusManager = null
    activeContext = null
  }
}
