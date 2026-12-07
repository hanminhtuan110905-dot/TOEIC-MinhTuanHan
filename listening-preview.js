'use strict';
const fs=require('node:fs');
const path=require('node:path');
const crypto=require('node:crypto');
const rules=require('./js/exam-rules');
const fixture=require('./.listening-preview.json');
const assets=Array.from(new Set([...fixture.questions,...fixture.groups].flatMap(q=>[q.audio,q.image]).filter(Boolean)));
function packedFile(root,asset){return path.join(root,'.listening-media',path.basename(asset)+'.b64');}
function isFile(filename){return fs.statSync(filename,{throwIfNoEntry:false})?.isFile()===true;}
function loadPreview(root){
 const exists=asset=>isFile(packedFile(root,asset))||isFile(path.join(root,asset));
 for(const set of fixture.sets)if(!rules.inspect(set,fixture.questions,fixture.groups,exists).ready)return null;
 return fixture;
}
async function readPreviewMedia(root,asset){
 if(!assets.includes(asset))throw Error('Unknown Listening asset');
 const name=packedFile(root,asset);
 const data=isFile(name)?Buffer.from(await fs.promises.readFile(name,'ascii'),'base64'):await fs.promises.readFile(path.join(root,asset));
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
