'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const test = require('node:test');
const fixture = require('../.listening-preview.json');
const economy = require('../.listening-economy-vol1-test01.json');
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
    assert.equal(preview.sets.length, 26);
    assert.deepEqual(preview.sets.filter(set => set.available).map(set => set.id), [lesson.id]);
    assert.equal(preview.questions.length, lesson.target);
    assert.equal(preview.groups.length, lesson.target / 3);

    fs.unlinkSync(path.join(media, path.basename(image)));
    preview = loadPreview(root);
    assert.equal(preview.sets.length, 26);
    assert.equal(preview.sets.some(set => set.available), false);
    assert.deepEqual(preview.questions, []);
    assert.deepEqual(preview.groups, []);
  } finally {
    fs.rmSync(root, { recursive: true, force: true });
  }
});


test('Economy import is idempotent and leaves all 905 Intern questions intact', () => {
  const first = withPreview(fixture, economy);
  const second = withPreview(first, economy);
  assert.equal(second.questions.length, 1005);
  assert.equal(second.sets.length, 26);
  assert.equal(second.groups.length, 140);
  assert.deepEqual(second.questions.filter(q => q.listeningBook === 'intern'), fixture.questions);
  assert.deepEqual(second.questions.filter(q => q.listeningBook === 'economy-v1-t01')
    .map(q => q.sourceId), Array.from({ length: 100 }, (_, i) => 'V1T01Q' + String(i + 1).padStart(3, '0')));
});
