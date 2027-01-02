// Optional camera and app-owned journal exclusion. Never make photo/voice hardware
// a requirement or allow broad storage permissions for this selected-photo flow.
const { withAndroidManifest, withDangerousMod } = require('expo/config-plugins');
const fs = require('node:fs/promises');
const path = require('node:path');
const features = [
  'android.hardware.camera', 'android.hardware.camera.any', 'android.hardware.camera.front',
  'android.hardware.camera.autofocus', 'android.hardware.camera.flash', 'android.hardware.microphone',
];
const fullBackup = '<?xml version="1.0" encoding="utf-8"?>\n<full-backup-content><exclude domain="file" path="journal"/></full-backup-content>\n';
const extraction = '<?xml version="1.0" encoding="utf-8"?>\n<data-extraction-rules><cloud-backup><exclude domain="file" path="journal"/></cloud-backup><device-transfer><exclude domain="file" path="journal"/></device-transfer></data-extraction-rules>\n';

function manifestForJournal(manifest) {
  const existing = manifest['uses-feature'] ?? [];
  // Preserve unrelated existing features; these particular features must be optional.
  manifest['uses-feature'] = [
    ...existing.filter(feature => !features.includes(feature.$?.['android:name'])),
    ...features.map(name => ({ $: { 'android:name': name, 'android:required': 'false' } })),
  ];
  const app = manifest.application?.[0];
  if (!app?.$) throw new Error('Missing application manifest');
  if ((app.$['android:fullBackupContent'] && app.$['android:fullBackupContent'] !== '@xml/journal_backup_rules') ||
      (app.$['android:dataExtractionRules'] && app.$['android:dataExtractionRules'] !== '@xml/journal_data_extraction_rules')) {
    throw new Error('Existing Android backup policy requires explicit merge; do not overwrite.');
  }
  app.$['android:fullBackupContent'] = '@xml/journal_backup_rules';
  app.$['android:dataExtractionRules'] = '@xml/journal_data_extraction_rules';
  return manifest;
}
function withPrivateJournal(config) {
  config = withAndroidManifest(config, mod => {
    manifestForJournal(mod.modResults.manifest);
    return mod;
  });
  return withDangerousMod(config, ['android', async mod => {
    const dir = path.join(mod.modRequest.platformProjectRoot,'app','src','main','res','xml');
    await fs.mkdir(dir, { recursive: true });
    await fs.writeFile(path.join(dir,'journal_backup_rules.xml'), fullBackup);
    await fs.writeFile(path.join(dir,'journal_data_extraction_rules.xml'), extraction);
    return mod;
  }]);
}
module.exports = withPrivateJournal;
module.exports.manifestForJournal = manifestForJournal;
