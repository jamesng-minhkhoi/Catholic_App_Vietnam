import ExpoModulesCore
import Foundation

public final class JournalPrivacyModule: Module {
  public func definition() -> ModuleDefinition {
    Name("JournalPrivacy")

    AsyncFunction("secureDirectory") { (path: String) -> Bool in
      self.protect(path, create: true)
    }
    AsyncFunction("isDirectoryProtected") { (path: String) -> Bool in
      self.protect(path, create: false)
    }
  }

  private func journalDirectory(_ path: String) -> URL? {
    guard let configured = appContext?.config.documentDirectory,
          let documents = FileManager.default.urls(for: .documentDirectory, in: .userDomainMask).first,
          configured.resolvingSymlinksInPath().standardizedFileURL.path == documents.resolvingSymlinksInPath().standardizedFileURL.path,
          let supplied = URL(string: path), supplied.isFileURL,
          supplied.host == nil || supplied.host == "",
          supplied.query == nil, supplied.fragment == nil else { return nil }
    let expected = configured.appendingPathComponent("journal", isDirectory: true)
    guard supplied.path == expected.path else { return nil }
    let canonical = expected.resolvingSymlinksInPath().standardizedFileURL.path
    let intended = configured.resolvingSymlinksInPath().standardizedFileURL.appendingPathComponent("journal", isDirectory: true).path
    guard canonical == intended else { return nil }
    // Reject an existing or dangling symbolic link before mkdir/metadata writes.
    guard (try? FileManager.default.destinationOfSymbolicLink(atPath: expected.path)) == nil else { return nil }
    return expected
  }

  private func protect(_ path: String, create: Bool) -> Bool {
    guard var directory = journalDirectory(path) else { return false }
    do {
      var isDirectory: ObjCBool = false
      if !FileManager.default.fileExists(atPath: directory.path, isDirectory: &isDirectory) {
        guard create else { return false }
        try FileManager.default.createDirectory(at: directory, withIntermediateDirectories: false)
      } else if !isDirectory.boolValue {
        return false
      }
      guard journalDirectory(path) != nil else { return false }
      if create {
        var values = URLResourceValues()
        values.isExcludedFromBackup = true
        try directory.setResourceValues(values)
      }
      // Use new URL to avoid stale cached resource values after update.
      let verified = URL(fileURLWithPath: directory.path, isDirectory: true)
      let values = try verified.resourceValues(forKeys: [.isDirectoryKey, .isExcludedFromBackupKey])
      return values.isDirectory == true && values.isExcludedFromBackup == true
    } catch {
      return false
    }
  }
}
