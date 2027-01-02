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
import android.os.Bundle
import android.os.Handler
import android.os.Looper
import android.speech.tts.TextToSpeech
import android.speech.tts.UtteranceProgressListener
import android.speech.tts.Voice
import expo.modules.kotlin.Promise
import expo.modules.kotlin.functions.Queues
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition
import java.util.UUID

class ReadAloudSafetyModule : Module() {
  private val handler = Handler(Looper.getMainLooper())
  private var activeContext: Context? = null
  private var focusManager: AudioManager? = null
  private var focusRequest: AudioFocusRequest? = null
  private var receiverRegistered = false
  private var monitoring = false
  private var alive = true
  private val voiceQueries = mutableSetOf<VoiceQuery>()
  private var activeOfflineSpeech: OfflineSpeech? = null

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

    AsyncFunction("speakOffline") { text: String, voiceId: String, rate: Double, promise: Promise ->
      speakOffline(text, voiceId, rate, promise)
    }.runOnQueue(Queues.MAIN)
    AsyncFunction("stopOfflineSpeech") { -> stopOfflineSpeech() }.runOnQueue(Queues.MAIN)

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

  private fun speakOffline(text: String, voiceId: String, rate: Double, promise: Promise) {
    // Fail before handing any content to the engine unless active monitoring,
    // an exact requested identifier, and bounded text/rate are provided.
    val context = appContext.reactContext?.applicationContext
    if (!alive || !monitoring || context == null || text.isBlank() ||
      text.length > minOf(2000, TextToSpeech.getMaxSpeechInputLength()) ||
      voiceId.isBlank() || voiceId.length > 512 || !rate.isFinite() || rate !in 0.5..2.0
    ) {
      promise.resolve(false)
      return
    }
    stopOfflineSpeech()
    OfflineSpeech(context, text, voiceId, rate.toFloat(), promise).also { speech ->
      activeOfflineSpeech = speech
      speech.start()
    }
  }

  private fun stopOfflineSpeech() {
    activeOfflineSpeech?.finish(false)
  }

  // A dedicated TTS instance both validates the selected voice and synthesizes
  // this exact bounded utterance. A metadata probe on a different instance is
  // not sufficient: engines/voices can change between selection and speaking.
  // All actions and completion handling are serialized on the main handler.
  private inner class OfflineSpeech(
    private val context: Context,
    private var text: String?,
    private val voiceId: String,
    private val rate: Float,
    private val promise: Promise
  ) {
    private val utteranceId = UUID.randomUUID().toString()
    private var engine: TextToSpeech? = null
    private var finished = false
    private val initTimeout = Runnable { finish(false) }
    private val playbackTimeout = Runnable { finish(false) }

    fun start() {
      handler.postDelayed(initTimeout, 6000L)
      try {
        engine = TextToSpeech(context) { status ->
          handler.post {
            if (status == TextToSpeech.SUCCESS) speakWithExactVoice()
            else finish(false)
          }
        }
      } catch (_: Exception) {
        finish(false)
      }
    }

    private fun speakWithExactVoice() {
      if (finished || activeOfflineSpeech !== this) return
      handler.removeCallbacks(initTimeout)
      val started = runCatching {
        val tts = engine ?: return@runCatching false
        val content = text ?: return@runCatching false
        if (!alive || !monitoring) return@runCatching false
        val selected = tts.voices.orEmpty().singleOrNull { it.name == voiceId && localInstalledVoice(it) }
          ?: return@runCatching false
        if (tts.setVoice(selected) != TextToSpeech.SUCCESS) return@runCatching false
        if (tts.setSpeechRate(rate) != TextToSpeech.SUCCESS) return@runCatching false
        if (tts.setOnUtteranceProgressListener(progressListener) != TextToSpeech.SUCCESS) return@runCatching false
        // Check the effective voice again on this same engine immediately
        // before speak(). Never accept an engine default or fallback voice.
        val effective = tts.voice ?: return@runCatching false
        if (effective.name != voiceId || !localInstalledVoice(effective)) return@runCatching false
        if (!alive || !monitoring || activeOfflineSpeech !== this) return@runCatching false
        handler.postDelayed(playbackTimeout, 300000L)
        val result = tts.speak(content, TextToSpeech.QUEUE_FLUSH, Bundle(), utteranceId)
        text = null
        result == TextToSpeech.SUCCESS
      }.getOrDefault(false)
      if (!started) finish(false)
    }

    private val progressListener = object : UtteranceProgressListener() {
      override fun onStart(id: String?) = Unit
      override fun onDone(id: String?) = complete(id, true)
      @Suppress("DEPRECATION")
      override fun onError(id: String?) = complete(id, false)
      override fun onError(id: String?, errorCode: Int) = complete(id, false)
      override fun onStop(id: String?, interrupted: Boolean) = complete(id, false)
    }

    private fun complete(id: String?, success: Boolean) {
      if (id != utteranceId) return
      handler.post {
        if (!finished && activeOfflineSpeech === this) finish(success && alive && monitoring)
      }
    }

    fun finish(success: Boolean) {
      if (finished) return
      finished = true
      if (activeOfflineSpeech === this) activeOfflineSpeech = null
      handler.removeCallbacks(initTimeout)
      handler.removeCallbacks(playbackTimeout)
      text = null
      val current = engine
      engine = null
      if (!success) runCatching { current?.stop() }
      runCatching { current?.shutdown() }
      runCatching { promise.resolve(success) }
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
    // Cancel native Android synthesis before releasing focus and notifying JS.
    // Never automatically resume, even if focus is regained or a headset returns.
    releaseMonitoring()
    runCatching { sendEvent("onInterrupted", mapOf("reason" to reason)) }
  }

  private fun releaseMonitoring() {
    monitoring = false
    stopOfflineSpeech()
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
