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

test('foreground location hardware is optional, without changing other features or permissions', () => {
  const { makeLocationOptional } = require('../plugins/with-optional-location.cjs');
  const manifest = {
    'uses-feature': [
      { $: { 'android:name': 'android.hardware.wifi', 'android:required': 'true' } },
      { $: { 'android:name': 'android.hardware.location', 'android:required': 'true' } },
    ],
    'uses-permission': [{ $: { 'android:name': 'android.permission.ACCESS_COARSE_LOCATION' } }],
  };
  const result = makeLocationOptional(manifest);
  const features = result['uses-feature'];
  for (const name of ['android.hardware.location', 'android.hardware.location.gps', 'android.hardware.location.network']) {
    assert.deepEqual(features.filter(feature => feature.$['android:name'] === name), [
      { $: { 'android:name': name, 'android:required': 'false' } },
    ]);
  }
  assert.deepEqual(features[0], { $: { 'android:name': 'android.hardware.wifi', 'android:required': 'true' } });
  assert.deepEqual(result['uses-permission'], [{ $: { 'android:name': 'android.permission.ACCESS_COARSE_LOCATION' } }]);
  assert.deepEqual(makeLocationOptional(result)['uses-feature'], features);
  assert.ok(require('../app.json').expo.plugins.includes('./plugins/with-optional-location.cjs'));
});
