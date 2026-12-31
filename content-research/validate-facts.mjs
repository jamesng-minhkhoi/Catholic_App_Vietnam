/** Validate structure and provenance of staging data, never assert ecclesiastical/content verification. */
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const dir = path.dirname(fileURLToPath(import.meta.url));
const calendars = readdirSync(dir).filter(name => /^hanoi-.*\.facts\.json$/.test(name)).sort();
const seenDates = new Set();
const observations = new Map();
const datesBetween = (from, to) => {
  const result = [];
  const end = new Date(to + 'T00:00:00Z').getTime();
  for (let date = new Date(from + 'T00:00:00Z'); Number(date) <= end; date.setUTCDate(date.getUTCDate() + 1)) {
    result.push(date.toISOString().slice(0, 10));
  }
  return result;
};
const official = url => {
  const value = new URL(url);
  assert.equal(value.protocol, 'https:');
  assert.ok(['www.tonggiaophanhanoi.org', 'tgpsaigon.net'].includes(value.hostname), url);
};
const assertRefs = refs => {
  assert.ok(Array.isArray(refs));
  for (const ref of refs) assert.match(ref, /^[A-Za-z0-9]+\.[0-9][0-9a-z.,-]{0,72}$/i, ref);
};

for (const file of calendars) {
  const pack = JSON.parse(readFileSync(path.join(dir, file), 'utf8'));
  assert.equal(pack.schema, 'research.calendar-facts.v1');
  assert.equal(pack.production_approved, false);
  assert.equal(pack.jurisdiction, 'VN-Hanoi');
  const dates = datesBetween(pack.coverage_start, pack.coverage_end);
  assert.deepEqual(pack.items.map(day => day.date), dates);
  for (const record of pack.items) {
    assert.ok(!seenDates.has(record.date), 'Duplicate in calendar packs: ' + record.date);
    seenDates.add(record.date);
    observations.set(record.date, record);
    official(record.source_url ?? pack.source_url);
    assert.equal(record.obligation, null);
    if (record.review_status === 'missing-local-source') {
      for (const key of ['lunar_day', 'lunar_month', 'season', 'observed_rank', 'observed_color', 'celebration_id']) {
        assert.equal(record[key], null, 'Missing-date field must be null: ' + record.date + ':' + key);
      }
      assert.deepEqual(record.source_references, []);
    } else {
      assert.ok(record.lunar_day >= 1 && record.lunar_day <= 30);
      assert.ok(record.lunar_month >= 1 && record.lunar_month <= 12);
    }
    assert.ok(record.review_status && record.review_status !== 'verified');
    assertRefs(record.source_references);
    for (const variant of record.reading_variants ?? []) assertRefs(variant.references);
    assert.ok(!('text' in record) && !('paragraphs' in record) && !('scripture_text' in record));
  }
  process.stdout.write(file + ': ' + dates.length + ' structurally valid candidate dates\n');
}
const parishIds = new Set();
let schedules = 0;
const parishFiles = readdirSync(dir).filter(name => /^parishes-pilot(?:-[0-9]+)?\.facts\.json$/.test(name));
for (const file of parishFiles) {
  const parishes = JSON.parse(readFileSync(path.join(dir, file), 'utf8'));
  assert.equal(parishes.timeZone, 'Asia/Ho_Chi_Minh');
  for (const record of parishes.records) {
  assert.ok(record.id && record.address && record.name);
  assert.ok(!parishIds.has(record.id));
  parishIds.add(record.id);
  official(record.sourceUrl);
  assert.equal(record.productionApproved, false);
  assert.equal(record.secondSourceStatus, 'pending');
  assert.equal(record.coordinates, null);
  assert.ok(!('phone' in record) && !('email' in record));
  for (const schedule of record.schedules) {
    schedules++;
    assert.ok(schedule.isoWeekdays.length && schedule.isoWeekdays.every(day => Number.isInteger(day) && day >= 1 && day <= 7));
    assert.ok(schedule.timesLocal.length && schedule.timesLocal.every(time => /^([01][0-9]|2[0-3]):[0-5][0-9]$/.test(time)));
    assert.ok(['mass', 'anticipated_sunday_mass'].includes(schedule.serviceType));
  }
}
}
process.stdout.write(parishIds.size + ' parish candidates / ' + schedules + ' schedule groups validated for structure only\n');
const missing = [...observations.values()].filter(record => record.review_status === 'missing-local-source').length;
process.stdout.write(seenDates.size + ' slots; ' + (seenDates.size - missing) + ' observed; ' + missing + ' missing-local-source; NOT production-approved\n');

// Shared Roman Rite dates independently cross-checked with the USCCB 2027
// calendar. This does not validate Vietnamese transfers, local feasts, or texts.
const anchors = {
  '2027-02-10': 'ash-wednesday',
  '2027-03-21': 'palm-sunday',
  '2027-03-28': 'easter-sunday',
  '2027-05-16': 'pentecost',
  '2027-05-23': 'trinity',
};
for (const [date, id] of Object.entries(anchors)) {
  const observed = observations.get(date);
  if (observed) assert.equal(observed.celebration_id, id, 'Shared calendar anchor differs at ' + date);
}
process.stdout.write('Covered shared calendar anchors pass; local review still required\n');
