'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const test = require('node:test');
const fixture = require('../.listening-preview.json');
const test01 = require('../.listening-economy-vol1-test01.json');
const tests02to10 = require('../.listening-economy-vol1-tests02-10.json');
const { loadPreview, withPreview } = require('../listening-preview');

test('Listening enables complete lessons and keeps incomplete lessons in the catalogue', () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'toeic-listening-'));
  try {
    const media = path.join(root, '.intern-listening-media');
    fs.mkdirSync(media);
    const lesson = fixture.sets.find(set => set.part === 3);
    const rows = [...fixture.questions, ...fixture.groups].filter(item => item.setId === lesson.id);
    const assets = [...new Set(rows.flatMap(item => [item.audio, item.image]).filter(Boolean))];
    const image = assets.find(asset => asset.startsWith('assets/images/'));
    assert.ok(image);
    for (const asset of assets) fs.writeFileSync(path.join(media, path.basename(asset)), '');

    let preview = loadPreview(root);
    assert.equal(preview.sets.length, 62);
    assert.deepEqual(preview.sets.filter(set => set.available).map(set => set.id), [lesson.id]);
    assert.equal(preview.questions.length, lesson.target);
    assert.equal(preview.groups.length, lesson.target / 3);

    fs.unlinkSync(path.join(media, path.basename(image)));
    preview = loadPreview(root);
    assert.equal(preview.sets.length, 62);
    assert.equal(preview.sets.some(set => set.available), false);
    assert.deepEqual(preview.questions, []);
    assert.deepEqual(preview.groups, []);
  } finally {
    fs.rmSync(root, { recursive: true, force: true });
  }
});


test('The two Economy fixtures merge once and preserve Intern and Test 01', () => {
  const pilot = withPreview(fixture, test01);
  const complete = withPreview(pilot, tests02to10);
  const reimported = withPreview(withPreview(complete, test01), tests02to10);
  assert.deepEqual(reimported, complete);
  assert.equal(complete.questions.length, 1892);
  assert.equal(complete.sets.length, 62);
  assert.equal(complete.groups.length, 319);
  assert.deepEqual(complete.questions.slice(0, 1005), pilot.questions);
  assert.equal(new Set(complete.questions.map(q => q.id)).size, 1892);
  assert.equal(new Set(complete.groups.map(g => g.id)).size, 319);

  const omitted = new Map([[2,[77,78,79]],[3,[29]],[4,[19,35]],[5,[21]],
    [6,[22]],[8,[15,18,23]],[10,[24,40]]]);
  for (let number = 2; number <= 10; number++) {
    const testCode = String(number).padStart(2, '0');
    const expected = Array.from({ length: 100 }, (_, i) => i + 1)
      .filter(q => !omitted.get(number)?.includes(q));
    const actual = tests02to10.questions.filter(q => q.setId.startsWith('economy-v1-t' + testCode + '-'));
    assert.deepEqual(actual.map(q => q.sourceNumber), expected);
  }
  for (const group of tests02to10.groups) {
    const rows = tests02to10.questions.filter(q => q.groupId === group.id);
    assert.equal(rows.length, 3);
    assert(rows.every((q, i) => q.setId === group.setId && q.sourceNumber === rows[0].sourceNumber + i));
  }
});

test('Test 01 works from either the original media folder or the full Vol 1 folder', () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'toeic-economy-'));
  try {
    const original = path.join(root, '.economy-vol1-test01-media');
    const full = path.join(root, '.economy-vol1-media');
    fs.mkdirSync(original);
    const lesson = test01.sets.find(set => set.part === 1);
    const media = test01.questions.filter(q => q.setId === lesson.id).flatMap(q => [q.image, q.audio]);
    for (const asset of media) {
      fs.writeFileSync(path.join(original, path.basename(asset).replace(/^economy-v1-t01-/, '')), '');
    }
    const ready = () => loadPreview(root).sets.filter(s => s.available).map(s => s.id);
    assert.deepEqual(ready(), [lesson.id]);
    fs.renameSync(original, full);
    assert.deepEqual(ready(), [lesson.id]);
  } finally {
    fs.rmSync(root, { recursive: true, force: true });
  }
});
