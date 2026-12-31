// Development fixtures are deliberately blocked from release configuration.
function betaConfig(config) {
  if (!config.ios?.bundleIdentifier || !config.android?.package || !config.owner || !config.extra?.eas?.projectId) {
    throw new Error('Beta identity and EAS project must be configured for the approved owner before building.');
  }
  const icon = './assets/beta-icon.png';
  return {
    ...config,
    name: 'Ngày Mới (Beta)',
    icon,
    ios: { ...config.ios, icon },
    android: { ...config.android, icon, adaptiveIcon: undefined },
    extra: { ...config.extra, betaFixtureBuild: true },
  };
}

module.exports = ({ config }) => {
  const release = process.env.APP_RELEASE === '1' || process.env.EAS_BUILD_PROFILE === 'production';
  if (release) {
    throw new Error('Release blocked: the live DataProvider still uses synthetic sample repositories. Replace with validated, rights-cleared content packs and complete the release checklist in STATUS.md before enabling production builds.');
  }
  return process.env.APP_BETA === '1' ? betaConfig(config) : config;
};
