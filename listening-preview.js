'use strict';
const fs=require('node:fs');
const path=require('node:path');
const crypto=require('node:crypto');
const rules=require('./js/exam-rules');
const packs = [
 { fixture: require('./.listening-preview.json'), directory: '.intern-listening-media' },
 { fixture: require('./.listening-economy-vol1-test01.json'), directory: '.economy-vol1-test01-media' }
];
const media = new Map();
for (const {fixture, directory} of packs) {
 for (const asset of [...fixture.questions, ...fixture.groups].flatMap(item => [item.audio, item.image]).filter(Boolean)) {
  const filename = path.basename(asset).replace(/^economy-v1-t01-/, '');
  media.set(asset, { directory, filename });
 }
}
const assets = [...media.keys()];
function mediaFile(root, asset) {
 const { directory, filename } = media.get(asset);
 return path.join(root, directory, filename);
}
function isFile(filename){return fs.statSync(filename,{throwIfNoEntry:false})?.isFile()===true;}
function loadPreview(root){
 const exists = asset => isFile(mediaFile(root, asset));
 const fixture = packs.reduce((catalogue, pack) => withPreview(catalogue, pack.fixture),
  { sets: [], questions: [], groups: [] });
 const sets = fixture.sets.map(set => {
  const required = [...fixture.questions, ...fixture.groups]
   .filter(item => item.setId === set.id)
   .flatMap(item => [item.audio, item.image]).filter(Boolean);
  const available = required.every(exists) && rules.inspect(set, fixture.questions, fixture.groups, exists).ready;
  return { ...set, available };
 });
 const ready = new Set(sets.filter(set => set.available).map(set => set.id));
 return {
  sets,
  questions: fixture.questions.filter(item => ready.has(item.setId)),
  groups: fixture.groups.filter(item => ready.has(item.setId))
 };
}
async function readPreviewMedia(root,asset){
 if (!media.has(asset)) throw Error('Unknown Listening asset');
 const data = await fs.promises.readFile(mediaFile(root, asset));
 if(crypto.createHash('sha256').update(data).digest('hex')!==path.parse(media.get(asset).filename).name)throw Error('Listening asset checksum mismatch');
 return data;
}
function withPreview(data,preview){
 if(!preview)return data;
 if(preview.sets.some(s=>data.sets.some(d=>d.id===s.id)) ||
    preview.questions.some(q=>data.questions.some(d=>d.id===q.id)) ||
    preview.groups.some(g=>data.groups.some(d=>d.id===g.id))) return data;
 return {...data,sets:[...data.sets,...preview.sets],questions:[...data.questions,...preview.questions],groups:[...data.groups,...preview.groups]};
}
module.exports={loadPreview,withPreview,assets,readPreviewMedia};
