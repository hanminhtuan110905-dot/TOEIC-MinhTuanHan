'use strict';
const fs=require('node:fs');
const path=require('node:path');
const crypto=require('node:crypto');
const rules=require('./js/exam-rules');
const fixture=require('./.listening-preview.json');
const assets = [...new Set([...fixture.questions, ...fixture.groups].flatMap(q => [q.audio, q.image]).filter(Boolean))];
function mediaFile(root, asset) { return path.join(root, '.intern-listening-media', path.basename(asset)); }
function isFile(filename){return fs.statSync(filename,{throwIfNoEntry:false})?.isFile()===true;}
function loadPreview(root){
 const exists = asset => isFile(mediaFile(root, asset));
 if (assets.some(asset => !exists(asset))) return null;
 for(const set of fixture.sets)if(!rules.inspect(set,fixture.questions,fixture.groups,exists).ready)return null;
 return fixture;
}
async function readPreviewMedia(root,asset){
 if (!assets.includes(asset)) throw Error('Unknown Listening asset');
 const data = await fs.promises.readFile(mediaFile(root, asset));
 if(crypto.createHash('sha256').update(data).digest('hex')!==path.parse(asset).name)throw Error('Listening asset checksum mismatch');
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
