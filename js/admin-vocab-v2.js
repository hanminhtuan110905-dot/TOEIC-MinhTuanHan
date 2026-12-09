/* Extends the existing admin tab; no replacement of legacy collections. */
let adminVocabIndex=0;
function resetAdminVocabPage(){adminVocabIndex=0;}
function adminVocabPage(words){
 const q=$('v2AdminQuery').value,review=$('v2AdminReview').value,level=$('v2AdminLevel').value,part=$('v2AdminPart').value;
 const list=words.filter(w=>VocabRules.matches(w,{q,level,part})&&(!review||(w.reviewStatus||'draft')===review));
 const size=40,max=Math.max(0,Math.ceil(list.length/size)-1);adminVocabIndex=Math.min(max,Math.max(0,adminVocabIndex));
 $('v2AdminPaging').innerHTML='<span>'+list.length+' mục · Trang '+(adminVocabIndex+1)+'/'+(max+1)+'</span><button type="button" class="btn btn-ghost btn-sm" id="v2AdminPrev">Trước</button><button type="button" class="btn btn-ghost btn-sm" id="v2AdminNext">Sau</button>';
 $('v2AdminPrev').disabled=adminVocabIndex===0;$('v2AdminNext').disabled=adminVocabIndex===max;
 $('v2AdminPrev').onclick=()=>{adminVocabIndex--;drawVocab();};$('v2AdminNext').onclick=()=>{adminVocabIndex++;drawVocab();};
 return list.slice(adminVocabIndex*size,(adminVocabIndex+1)*size);
}
for(const id of ['v2AdminQuery','v2AdminReview','v2AdminLevel','v2AdminPart'])$(id).addEventListener(id==='v2AdminQuery'?'input':'change',()=>{resetAdminVocabPage();drawVocab();});
$('v2Import').onclick=async()=>{
 const b=$('v2Import'),status=$('v2ImportStatus'),file=$('v2ImportFile').files[0];if(!file){status.textContent='Chọn file JSON trước.';return;}
 if(file.size>10*1024*1024){status.textContent='File tối đa 10 MB.';return;}
 b.disabled=true;status.textContent='Đang kiểm tra...';
 try{
  const data=JSON.parse(await file.text());const words=Array.isArray(data)?data:data.words;
  if(data.revision){
   const p=await api('/api/admin/vocab-revision','POST',{revision:data.revision,preview:true});
   const summary=p.updated+' mục sửa · '+p.already+' đã cập nhật · '+p.conflicts+' khác bản gốc · '+p.reviewed+' đã được admin kiểm định · '+p.missing+' không có trong Master.';
   status.textContent=summary;
   if(!p.updated)return;
   const examples=p.examples.map(x=>x.word+': '+x.oldMeaning+' ('+x.oldType+') → '+x.newMeaning+' ('+x.newType+')').join('\n');
   if(!await askNotice(summary+'\n\n'+examples+'\n\nChỉ sửa trường nội dung khớp bản gốc, tự sao lưu content.json; không xóa từ hay đổi ID. Áp dụng?'))return;
   const result=await api('/api/admin/vocab-revision','POST',{revision:data.revision,preview:false,fingerprint:p.fingerprint});
   selectedCollection=result.collectionId;resetAdminVocabPage();await refresh();
   status.textContent='Đã cập nhật '+result.updated+' mục. Giữ nguyên ID, xuất bản và tiến độ. Sao lưu: '+(result.backup||'không có thay đổi')+'. '+result.conflicts+' mục khác bản gốc và '+result.reviewed+' mục đã kiểm định được giữ nguyên.';
   return;
  }
  const preview=await api('/api/admin/vocab-import','POST',{words,preview:true});
  const summary=preview.input+' mục · '+preview.added+' mục mới · '+preview.skipped+' trùng trong Master · '+preview.duplicatesOtherCollections+' đã có ở bộ cũ (giữ nguyên bộ cũ).';
  status.textContent=summary;
  if(preview.published&&preview.added){status.textContent+=' Hãy ẩn bộ Master trước khi nhập thêm.';return;}
  if(!preview.added||!await askNotice(summary+'\nNhập vào bộ nháp TOEIC Master 3000?'))return;
  const result=await api('/api/admin/vocab-import','POST',{words,preview:false});
  selectedCollection=result.collectionId;resetAdminVocabPage();await refresh();
  status.textContent='Đã nhập '+result.added+' mục; bỏ qua '+result.skipped+'. Kiểm tra trước khi xuất bản.';
 }catch(e){status.textContent=e.message;}finally{b.disabled=false;}
};
function editAdminVocab(w){
 if(!w)return;const d=document.createElement('dialog');d.className='v2-edit-dialog';const a=escapeHtml;
 const inp=(label,name,value)=>'<label>'+label+'<input name="'+name+'" value="'+a(value||'')+'"></label>';
 d.innerHTML='<form><h3>Chỉnh sửa từ vựng</h3><div class="v2-filters">'+inp('Từ','word',w.word)+inp('Nghĩa','meaning',w.meaning)+inp('IPA','phonetic',w.phonetic)+inp('IPA UK','ipaUk',w.ipaUk)+inp('IPA US','ipaUs',w.ipaUs)+inp('Từ loại','type',w.type)+inp('Chủ đề (cách nhau bởi |)','topics',(w.topics||[w.topic]).filter(Boolean).join('|'))+inp('Part (1,2...)','parts',(w.parts||[]).join(','))+'</div>'+inp('Ví dụ tiếng Anh','example',w.example)+inp('Dịch ví dụ','exampleVi',w.exampleVi)+inp('Các nghĩa khác (cách nhau bởi |)','meanings',(w.meanings||[]).join('|'))+'<div class="v2-filters"><label>Cấp độ<select name="level"><option value="">Chưa phân loại</option>'+VocabRules.levels.map(l=>'<option '+(w.level===l?'selected':'')+'>'+l+'</option>').join('')+'</select></label><label>Kiểm định<select name="reviewStatus"><option value="draft">Cần kiểm tra</option><option value="reviewed" '+(w.reviewStatus==='reviewed'?'selected':'')+'>Đã kiểm tra</option></select></label></div><p class="muted">Nguồn: '+a((w.sources||[]).join(' · '))+'</p><p role="status"></p><div class="v2-actions"><button type="button" class="btn btn-ghost" id="v2EditCancel">Hủy</button><button class="btn btn-primary">Lưu</button></div></form>';
 document.body.append(d);d.addEventListener('close',()=>d.remove());d.querySelector('#v2EditCancel').onclick=()=>d.close();d.querySelector('form').onsubmit=async e=>{
  e.preventDefault();const values=Object.fromEntries(new FormData(e.target));values.topics=values.topics.split('|').map(x=>x.trim()).filter(Boolean);values.parts=values.parts.split(',').filter(x=>x.trim()).map(Number);values.meanings=values.meanings.split('|').map(x=>x.trim()).filter(Boolean);
  if(values.parts.some(x=>!Number.isInteger(x)||x<1||x>7)){d.querySelector('[role=status]').textContent='Part chỉ từ 1 đến 7';return;}
  if(values.ipaUk!==String(w.ipaUk||''))values.ipaUkOrigin='admin edit';if(values.ipaUs!==String(w.ipaUs||''))values.ipaUsOrigin='admin edit';if(values.example!==String(w.example||'')||values.exampleVi!==String(w.exampleVi||''))values.exampleOrigin='admin edit';
  const submit=e.target.querySelector('button[type=submit],button.btn-primary');submit.disabled=true;
  try{await api('/api/admin/vocab-words/'+w.id,'PATCH',values);d.close();await refresh();message('Đã lưu từ vựng.');}catch(err){d.querySelector('[role=status]').textContent=err.message;submit.disabled=false;}
 };d.showModal();
}