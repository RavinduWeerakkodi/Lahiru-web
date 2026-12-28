// Run: node --test src/lib/visitReport.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { buildReport, detectBrowser, detectDevice, rangeStart, sriLankaDay } from './visitReport.js';

const now = Date.parse('2026-12-28T12:00:00+05:30');
const visit = (time, over = {}) => {
  const startedAt = Date.parse(`${time}+05:30`);
  return { startedAt, lastActiveAt: startedAt, prev: '', device: 'mobile', browser: 'chrome', country: 'LK', whatsapp: 0, ...over };
};
const visits = [
  visit('2026-12-21T23:59:00'), // just before the 7 days
  visit('2026-12-22T00:01:00', { prev: '2026-12-21' }), // same browser, first time inside the 7 days
  visit('2026-12-28T00:10:00', { prev: '2026-12-22', whatsapp: 2 }), // and again today
  visit('2026-12-28T11:58:00', { country: 'US', device: 'desktop' }), // new and still here
  visit('2026-12-28T11:59:00', { prev: '2026-12-28' }), // second visit today
];

test('days follow Sri Lanka time', () => {
  assert.equal(sriLankaDay(Date.parse('2026-12-27T18:30:00Z')), '2026-12-28');
  assert.equal(rangeStart(1, now), Date.parse('2026-12-27T18:30:00Z'));
});

test('a browser counts once per period, however often it returns', () => {
  const week = buildReport(visits, 7, now);
  assert.deepEqual([week.visits, week.visitors, week.returning, week.whatsapp, week.whatsappRate], [4, 2, 3, 2, 25]);
  assert.equal(week.trend.length, 7);
  assert.deepEqual(week.trend[0], { label: '12-22', visits: 1, visitors: 1, whatsapp: 0 });
  assert.deepEqual(week.trend[6], { label: '12-28', visits: 3, visitors: 2, whatsapp: 2 });
  assert.equal(week.live.length, 2);
  assert.deepEqual(week.countries[0], { name: 'LK', count: 3, percent: 75 });
});

test('today is split by hour and an empty period is all zeros', () => {
  const today = buildReport(visits, 1, now);
  assert.equal(today.trend.length, 24);
  assert.deepEqual([today.trend[0].visits, today.trend[11].visits, today.visitors], [1, 2, 2]);
  const empty = buildReport([], 30, now);
  assert.deepEqual([empty.visits, empty.whatsappRate, empty.countries.length, empty.trend.length], [0, 0, 0, 30]);
});

test('browsers that imitate others are told apart', () => {
  const chrome = 'Mozilla/5.0 (Windows NT 10.0) AppleWebKit/537.36 Chrome/158.0.0.0 Safari/537.36';
  assert.equal(detectBrowser(chrome), 'chrome');
  assert.equal(detectBrowser(`${chrome} Edg/158.0.0.0`), 'edge');
  assert.equal(detectDevice(chrome), 'desktop');
  assert.equal(detectDevice('Mozilla/5.0 (Linux; Android 10; K) Chrome/158.0.0.0 Mobile Safari/537.36'), 'mobile');
  assert.equal(detectDevice('Mozilla/5.0 (Linux; Android 13; SM-X200) Chrome/158.0.0.0 Safari/537.36'), 'tablet');
});
