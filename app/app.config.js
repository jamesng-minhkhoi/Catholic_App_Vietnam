// Development fixtures are deliberately blocked from release configuration.
function validateBetaIdentity(config) {
  if (!config.ios?.bundleIdentifier || !config.android?.package || !config.owner || !config.extra?.eas?.projectId) {
    throw new Error('Beta identity and EAS project must be configured for the approved owner before building.');
  }
}

function betaConfig(config) {
  validateBetaIdentity(config);
  const icon = './assets/beta-icon.png';
  // EAS and Expo Prebuild normalize accented names differently. Use a stable native target
  // for iOS only, retaining the exact Vietnamese Home Screen display name.
  const iosNativeTarget = process.env.APP_IOS_ASCII_TARGET === '1';
  const displayName = 'Ngày Mới (Beta)';
  return {
    ...config,
    name: iosNativeTarget ? 'Ngay Moi Beta' : displayName,
    icon,
    ios: { ...config.ios, icon, ...(iosNativeTarget ? { infoPlist: { ...config.ios.infoPlist, CFBundleDisplayName: displayName } } : {}) },
    android: { ...config.android, icon, adaptiveIcon: undefined },
    extra: { ...config.extra, betaFixtureBuild: true },
  };
}

function configureAndroidMaps(config) {
  // Android Maps uses a separately provisioned, package/certificate-restricted SDK key.
  // Do not enable Google Places, map IDs, or any other billable service.
  const key = process.env.NGAYMOI_ANDROID_MAPS_KEY?.trim();
  // Keep list-only Android builds free of the native Maps dependency/GLES2 requirement.
  // iOS remains autolinked. Enabling a Google Maps key is a separate native build decision:
  // explicitly re-enable Android autolinking and verify device capability/fallback first.
  const androidMapsExcluded = require('./package.json').expo?.autolinking?.android?.exclude?.includes('expo-maps') === true;
  if (key && androidMapsExcluded) {
    throw new Error('Android Maps is list-only in this build. Re-enable native Android Maps and verify device compatibility before configuring a key.');
  }
  return key ? {
    ...config,
    android: { ...config.android, config: { ...config.android?.config, googleMaps: { apiKey: key } } },
    extra: { ...config.extra, androidMapsConfigured: true },
  } : { ...config, extra: { ...config.extra, androidMapsConfigured: false } };
}

module.exports = ({ config }) => {
  const release = process.env.APP_RELEASE === '1' || process.env.EAS_BUILD_PROFILE === 'production';
  if (release) {
    throw new Error('Release blocked: the live DataProvider still uses synthetic sample repositories. Replace with validated, rights-cleared content packs and complete the release checklist in STATUS.md before enabling production builds.');
  }
  const configured = configureAndroidMaps(config);
  return process.env.APP_BETA === '1' ? betaConfig(configured) : configured;
};
