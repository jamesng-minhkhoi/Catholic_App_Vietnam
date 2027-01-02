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

module.exports = ({ config }) => {
  const release = process.env.APP_RELEASE === '1' || process.env.EAS_BUILD_PROFILE === 'production';
  if (release) {
    throw new Error('Release blocked: the live DataProvider still uses synthetic sample repositories. Replace with validated, rights-cleared content packs and complete the release checklist in STATUS.md before enabling production builds.');
  }
  // Android Maps uses a separately provisioned, package/certificate-restricted SDK key.
  // Do not enable Google Places, map IDs, or any other billable service.
  const key = process.env.NGAYMOI_ANDROID_MAPS_KEY?.trim();
  const configured = key ? {
    ...config,
    android: { ...config.android, config: { ...config.android?.config, googleMaps: { apiKey: key } } },
    extra: { ...config.extra, androidMapsConfigured: true },
  } : config;
  return process.env.APP_BETA === '1' ? betaConfig(configured) : configured;
};
