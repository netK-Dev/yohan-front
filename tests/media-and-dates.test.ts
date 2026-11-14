import assert from 'node:assert/strict';
import test from 'node:test';
import { getEmbedUrl } from '../src/lib/types/video';
import { localCalendarDate, formatProjectDate } from '../src/lib/utils/dates';
import { parseDatabaseId } from '../src/lib/utils/ids';

test('video embeds support watch, short, live, embed and private Vimeo links', () => {
  for (const url of [
    'https://www.youtube.com/watch?v=_4_oc9oPMwY',
    'https://youtu.be/_4_oc9oPMwY',
    'https://www.youtube.com/shorts/_4_oc9oPMwY',
    'https://www.youtube.com/live/_4_oc9oPMwY',
    'https://www.youtube.com/embed/_4_oc9oPMwY',
    'https://m.youtube.com/watch?v=_4_oc9oPMwY',
  ])
    assert.equal(
      getEmbedUrl(url),
      'https://www.youtube.com/embed/_4_oc9oPMwY',
      url
    );
  assert.equal(
    getEmbedUrl('https://www.youtube-nocookie.com/embed/_4_oc9oPMwY'),
    'https://www.youtube-nocookie.com/embed/_4_oc9oPMwY'
  );
  assert.equal(
    getEmbedUrl('https://vimeo.com/123456789/abc123'),
    'https://player.vimeo.com/video/123456789?h=abc123'
  );
  assert.equal(
    getEmbedUrl('https://player.vimeo.com/video/123456789?h=abc123'),
    'https://player.vimeo.com/video/123456789?h=abc123'
  );
});

test('video embeds reject lookalike domains, invalid IDs and unsafe schemes', () => {
  for (const url of [
    'https://notyoutube.com/watch?v=_4_oc9oPMwY',
    'https://youtu.be.attacker.test/_4_oc9oPMwY',
    'https://vimeo.com.attacker.test/123456789',
    'javascript://youtube.com/watch?v=_4_oc9oPMwY',
    'https://www.youtube.com/watch?v=invalid',
    'https://vimeo.com/not-a-video',
    'invalid',
  ])
    assert.equal(getEmbedUrl(url), null, url);
});

test('database IDs reject numeric prefixes and values outside PostgreSQL serial range', () => {
  assert.equal(parseDatabaseId('1'), 1);
  assert.equal(parseDatabaseId('2147483647'), 2147483647);
  for (const id of [
    '1abc',
    '1.2',
    '1e2',
    '-1',
    '0',
    '01',
    '2147483648',
    '999999999999999999999',
    '',
  ]) {
    assert.equal(parseDatabaseId(id), null, id);
  }
});

test('project date inputs use the local day and displays retain the stored calendar day', () => {
  assert.equal(localCalendarDate(new Date(2026, 10, 14, 23, 30)), '2026-11-14');
  assert.equal(formatProjectDate('2026-11-14T00:00:00.000Z'), '14/11/2026');
});
