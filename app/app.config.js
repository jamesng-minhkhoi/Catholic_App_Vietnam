// Development fixtures are deliberately blocked from release configuration.
module.exports = ({ config }) => {
  const release = process.env.APP_RELEASE === '1' || process.env.EAS_BUILD_PROFILE === 'production';
  if (release) {
    throw new Error('Release blocked: the live DataProvider still uses synthetic sample repositories. Replace with validated, rights-cleared content packs and complete the release checklist in STATUS.md before enabling production builds.');
  }
  return config;
};
