import assert from 'node:assert/strict';
import test from 'node:test';
import {
  CreateProjectSchema,
  UpdateProjectSchema,
} from '../src/lib/types/project';
import { SECTION_SCHEMAS } from '../src/lib/types/page-content';
import {
  CreateSliderMediaSchema,
  UpdateSliderMediaSchema,
} from '../src/lib/types/slider';
import {
  DEFAULT_HERO_CONTENT,
  DEFAULT_SHOWREEL_CONTENT,
  DEFAULT_SERVICES_CONTENT,
  DEFAULT_CTA_CONTENT,
} from '../src/lib/defaults/home-defaults';

test('a partial project update preserves omitted video and software fields', () => {
  assert.deepEqual(
    UpdateProjectSchema.parse({ id: 1, title: 'Titre modifié' }),
    {
      id: 1,
      title: 'Titre modifié',
    }
  );
  assert.deepEqual(
    UpdateProjectSchema.parse({ id: 1, videos: [], software: [] }),
    {
      id: 1,
      videos: [],
      software: [],
    }
  );
});

test('project dates, links and video providers are validated before database writes', () => {
  const valid = {
    title: 'Projet',
    category: 'Motion Design',
    date: '2024-02-29',
    description: '<p>Description</p>',
    images: ['https://example.com/image.jpg'],
  };
  assert.equal(CreateProjectSchema.safeParse(valid).success, true);
  for (const invalid of [
    { date: '2026-02-30' },
    { date: 'not-a-date' },
    { date: '2026-11-14T00:00:00Z' },
    { title: '   ' },
    { link: 'javascript:alert(1)' },
    { images: ['invalid'] },
    { videos: [{ type: 'youtube', url: 'https://example.com/not-a-video' }] },
  ])
    assert.equal(
      CreateProjectSchema.safeParse({ ...valid, ...invalid }).success,
      false,
      JSON.stringify(invalid)
    );
});

test('slider validation preserves omitted fields and rejects malformed writes', () => {
  const valid = { title: 'Image', mediaUrl: 'https://example.com/image.jpg' };
  assert.equal(CreateSliderMediaSchema.safeParse(valid).success, true);
  assert.deepEqual(UpdateSliderMediaSchema.parse({ title: 'Modifié' }), {
    title: 'Modifié',
  });
  for (const invalid of [
    { title: ' ' },
    { mediaUrl: 'invalid' },
    { mediaType: 'video' },
    { order: -1 },
    { isActive: 'false' },
  ]) {
    assert.equal(
      CreateSliderMediaSchema.safeParse({ ...valid, ...invalid }).success,
      false
    );
  }
});

test('project creation retains defaults and French validation errors', () => {
  const project = CreateProjectSchema.parse({
    title: 'Test',
    category: 'Motion Design',
    date: '2026-09-20',
    description: '<p>Description</p>',
    images: ['https://example.com/image.jpg'],
  });
  assert.deepEqual(project.videos, []);
  assert.deepEqual(project.software, []);
  const invalid = CreateProjectSchema.safeParse({
    ...project,
    category: 'invalid',
  });
  assert.equal(invalid.success, false);
  if (!invalid.success)
    assert.equal(invalid.error.issues[0].message, 'Catégorie invalide');
});

test('the homepage seed remains valid for all section schemas', () => {
  const sections = {
    hero: DEFAULT_HERO_CONTENT,
    showreel: DEFAULT_SHOWREEL_CONTENT,
    services: DEFAULT_SERVICES_CONTENT,
    cta: DEFAULT_CTA_CONTENT,
  };
  for (const section of Object.keys(sections) as (keyof typeof sections)[]) {
    assert.equal(
      SECTION_SCHEMAS[section].safeParse(sections[section]).success,
      true,
      section
    );
  }
});
