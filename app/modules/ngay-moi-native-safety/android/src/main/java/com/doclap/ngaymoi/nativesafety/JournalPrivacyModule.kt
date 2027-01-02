package com.doclap.ngaymoi.nativesafety

import android.content.Context
import android.content.res.XmlResourceParser
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition
import org.xmlpull.v1.XmlPullParser
import java.io.File
import java.net.URI

private const val JOURNAL = "journal"
private const val ANDROID_NS = "http://schemas.android.com/apk/res/android"

class JournalPrivacyModule : Module() {
  override fun definition() = ModuleDefinition {
    Name("JournalPrivacy")

    AsyncFunction("secureDirectory") { path: String ->
      protect(path, create = true)
    }
    AsyncFunction("isDirectoryProtected") { path: String ->
      protect(path, create = false)
    }
  }

  private fun protect(path: String, create: Boolean): Boolean = runCatching {
    val context = appContext.reactContext ?: return false
    val directory = journalDirectory(context, path) ?: return false
    // Do not create or touch any journal files until the installed APK's
    // backup rules are verified. Do not trust an Expo config/JS constant.
    if (!hasInstalledBackupRules(context)) return false
    if (!directory.exists() && create && !directory.mkdir()) return false
    directory.isDirectory && journalDirectory(context, path) == directory
  }.getOrDefault(false)

  private fun journalDirectory(context: Context, path: String): File? {
    val root = context.filesDir.absoluteFile
    if (appContext.persistentFilesDirectory.canonicalFile != root.canonicalFile) return null
    val uri = URI(path)
    if (uri.scheme != "file" || uri.authority != null || uri.query != null || uri.fragment != null) return null
    val candidate = File(uri).absoluteFile
    val expected = File(root, JOURNAL)
    // Require the exact app-private directory, not a sibling, descendant,
    // traversal, or symlink with a coincidentally matching canonical path.
    if (candidate.path != expected.path) return null
    if (expected.canonicalFile != File(root.canonicalFile, JOURNAL)) return null
    return expected
  }

  private fun hasInstalledBackupRules(context: Context): Boolean {
    val ids = context.assets.openXmlResourceParser("AndroidManifest.xml").use { parser ->
      applicationBackupRules(parser)
    } ?: return false
    if (ids.first == 0 || ids.second == 0) return false
    val full = context.resources.getXml(ids.first).use { parser ->
      hasJournalExclusions(parser, "full-backup-content", setOf("full-backup-content"))
    }
    val extraction = context.resources.getXml(ids.second).use { parser ->
      hasJournalExclusions(parser, "data-extraction-rules", setOf("cloud-backup", "device-transfer"))
    }
    return full && extraction
  }

  private fun applicationBackupRules(parser: XmlResourceParser): Pair<Int, Int>? {
    while (parser.eventType != XmlPullParser.END_DOCUMENT) {
      if (parser.eventType == XmlPullParser.START_TAG && parser.name == "application" && parser.depth == 2) {
        return Pair(
          parser.getAttributeResourceValue(ANDROID_NS, "fullBackupContent", 0),
          parser.getAttributeResourceValue(ANDROID_NS, "dataExtractionRules", 0)
        )
      }
      parser.next()
    }
    return null
  }

  private fun hasJournalExclusions(parser: XmlResourceParser, root: String, required: Set<String>): Boolean {
    val found = mutableSetOf<String>()
    var section: String? = null
    while (parser.eventType != XmlPullParser.END_DOCUMENT) {
      if (parser.eventType == XmlPullParser.START_TAG) {
        when {
          parser.depth == 1 -> {
            if (parser.name != root) return false
            if (root == "full-backup-content") section = root
          }
          root == "data-extraction-rules" && parser.depth == 2 -> section = parser.name
          parser.name == "exclude" && parser.depth == (if (root == "full-backup-content") 2 else 3) -> {
            if (parser.getAttributeValue(null, "domain") == "file" &&
              parser.getAttributeValue(null, "path") == JOURNAL
            ) section?.let(found::add)
          }
        }
      } else if (parser.eventType == XmlPullParser.END_TAG &&
        root == "data-extraction-rules" && parser.depth == 2
      ) {
        section = null
      }
      parser.next()
    }
    return found.containsAll(required)
  }
}
