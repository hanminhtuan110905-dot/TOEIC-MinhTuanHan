"use strict";

const crypto = require("node:crypto");
const fs = require("node:fs");
const path = require("node:path");
const {assetRequest, publicFile} = require("./http-security");

function createTrialCatalog({root, readingStore, readListening, resolveQuestion, previewMedia, readPreviewMedia}) {
  const cached = new Map();
  const preview = new Set(previewMedia);
  const assetPath = asset => {
    if(typeof asset!=="string")return null;
    try {return assetRequest("/"+encodeURI(asset))?.media ? path.join(root,asset) : null;}
    catch {return null;}
  };
  const exists = asset => {
    const file=assetPath(asset);
    if(!file)return false;
    if(preview.has(asset))return true;
    try {return fs.realpathSync(file)===file&&fs.statSync(file).isFile();}
    catch {return false;}
  };
  function listening(part) {
    const library=readListening();
    for (const set of library.sets) {
      if(!set.published||set.available===false)continue;
      const rows=library.questions.filter(q=>q.setId===set.id&&q.part===part);
      const groups=new Map();
      for(const q of rows){
        if(part>=3&&!q.groupId)continue;
        const key=part>=3?q.groupId:q.id;
        if(!groups.has(key))groups.set(key,[]);
        groups.get(key).push(resolveQuestion(q,library));
      }
      const ready=[...groups.values()].filter(qs=>(part<3||qs.length===3)&&
        qs.every(q=>exists(q.audio)&&(part!==1||exists(q.image))&&(!q.image||exists(q.image))&&Number.isInteger(q.answer)));
      if(ready.length)return ready.slice(0,part>=3?1:5).map(qs=>({
        audio:qs[0].audio,image:qs.find(q=>q.image)?.image || "",
        questions:qs.map(q=>({text:part<=2?"Chọn đáp án bạn nghe được.":q.question,
          options:part<=2?q.options.map((_,i)=>String.fromCharCode(65+i)):q.options,
          reviewOptions:part<=2?q.options:null,answer:q.answer,explanation:q.explanation}))
      }));
    }
    return [];
  }
  function get(part) {
    if(cached.has(part))return cached.get(part);
    const groups=part<=4?listening(part):readingStore.trialUnits(part).map(unit=>({
      documents:unit.documents,
      questions:unit.questions.map(q=>({text:q.question,options:q.options,answer:q.answer,explanation:q.explanation}))
    }));
    const bundle={groups, id:crypto.createHash("sha256").update(JSON.stringify(groups)).digest("hex").slice(0,20)};
    if(groups.length)cached.set(part,bundle);
    return bundle;
  }
  function publicBundle(part,bundle) {
    return {id:bundle.id,groups:bundle.groups.map((group,i)=>({
      documents:group.documents,
      audio:group.audio?"/api/trial/media/"+part+"/"+i+"/audio":undefined,
      image:group.image?"/api/trial/media/"+part+"/"+i+"/image":undefined,
      questions:group.questions.map(q=>({text:q.text,options:q.options}))
    }))};
  }
  async function media(part,index,kind){
    const asset=get(part).groups[index]?.[kind];
    const file=assetPath(asset);
    if(!file)return null;
    let bytes;
    if(preview.has(asset))bytes=await readPreviewMedia(root,asset).catch(()=>null);
    else if(await publicFile(root,asset))bytes=await fs.promises.readFile(file).catch(()=>null);
    return bytes?{bytes,ext:path.extname(file).toLowerCase()}:null;
  }
  return {get, publicBundle, media, invalidate:()=>cached.clear()};
}
module.exports={createTrialCatalog};
