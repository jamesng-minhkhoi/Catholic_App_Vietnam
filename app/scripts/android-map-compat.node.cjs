const assert = require('node:assert/strict');
const { test } = require('node:test');
const appConfig = require('../app.config');
const project = require('../package.json');

test('Android list-only build keeps maps dependency for iOS but excludes native Android maps', () => {
  assert.ok(project.dependencies['expo-maps']);
  assert.ok(project.expo.autolinking.android.exclude.includes('expo-maps'));
  assert.ok(!project.expo.autolinking.apple?.exclude?.includes('expo-maps'));
  assert.ok(!project.expo.autolinking.android.exclude.includes('expo-location'));
});

test('list-only configuration explicitly clears a stale enabled flag and fails closed on a supplied key', () => {
  const previousKey = process.env.NGAYMOI_ANDROID_MAPS_KEY;
  const previousBeta = process.env.APP_BETA;
  try {
    delete process.env.APP_BETA;
    delete process.env.NGAYMOI_ANDROID_MAPS_KEY;
    const config = { extra: { androidMapsConfigured: true }, android: {} };
    assert.equal(appConfig({ config }).extra.androidMapsConfigured, false);
    process.env.NGAYMOI_ANDROID_MAPS_KEY = 'test-key-not-a-secret';
    assert.throws(() => appConfig({ config }), /list-only/);
  } finally {
    if (previousKey === undefined) delete process.env.NGAYMOI_ANDROID_MAPS_KEY;
    else process.env.NGAYMOI_ANDROID_MAPS_KEY = previousKey;
    if (previousBeta === undefined) delete process.env.APP_BETA;
    else process.env.APP_BETA = previousBeta;
  }
});
