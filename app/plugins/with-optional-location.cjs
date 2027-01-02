// Location is an opt-in convenience, never required for browsing or manual search.
// Explicit optional features override Google Play's implied hardware requirement
// from ACCESS_COARSE_LOCATION and ACCESS_FINE_LOCATION.
const { withAndroidManifest } = require('expo/config-plugins');
const optionalFeatures = [
  'android.hardware.location',
  'android.hardware.location.gps',
  'android.hardware.location.network',
];

function makeLocationOptional(manifest) {
  const features = manifest['uses-feature'] ?? [];
  manifest['uses-feature'] = [
    ...features.filter(feature => !optionalFeatures.includes(feature.$?.['android:name'])),
    ...optionalFeatures.map(name => ({
      $: { 'android:name': name, 'android:required': 'false' },
    })),
  ];
  return manifest;
}

function withOptionalLocation(config) {
  return withAndroidManifest(config, mod => {
    makeLocationOptional(mod.modResults.manifest);
    return mod;
  });
}

module.exports = withOptionalLocation;
module.exports.makeLocationOptional = makeLocationOptional;
