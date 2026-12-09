'use strict';
// Integrates with existing cookie/auth and same-origin checks.
async function readingRoute({req,res,url,user,admin,store,body,reply}){
 const p=url.pathname,m=req.method,query=Object.fromEntries(url.searchParams);
 if(!p.startsWith('/api/reading/')&&!p.startsWith('/api/admin/reading/'))return false;
 const isAdmin=p.startsWith('/api/admin/reading/');
 if(isAdmin?!admin:!user){reply(res,401,{error:isAdmin?'Cần đăng nhập quản trị':'Cần đăng nhập học viên'});return true;}
 const send=(value,status=200)=>{reply(res,status,value);return true;};
 try{
  if(isAdmin){
   if(p==='/api/admin/reading/units'&&m==='GET')return send(store.adminList(query));
   if(p==='/api/admin/reading/units'&&m==='POST')return send(store.saveUnit(null,await body(req,256*1024)),201);
   if(p==='/api/admin/reading/import'&&m==='POST'){const b=await body(req,8*1024*1024);return send(store.importRows(b.units,b.preview,b.token));}
   if(p==='/api/admin/reading/sets'&&m==='POST')return send(store.createSet(await body(req,64*1024)),201);
   let a=p.match(/^\/api\/admin\/reading\/units\/([a-f0-9-]+)(\/status)?$/);
   if(a){if(m==='GET'&&!a[2]){const v=store.getUnit(a[1]);return v?send(v):send({error:'Không tìm thấy nhóm'},404);}if(m==='PATCH'&&a[2])return send(store.changeStatus(a[1],(await body(req,4096)).status));if(m==='PATCH'&&!a[2])return send(store.saveUnit(a[1],await body(req,256*1024)));}
   a=p.match(/^\/api\/admin\/reading\/sets\/([a-f0-9-]+)\/status$/);if(a&&m==='PATCH')return send(store.changeSet(a[1],(await body(req,4096)).status));
  }else{
   if(p==='/api/reading/summary'&&m==='GET')return send(store.summary(user.id));
   if(p==='/api/reading/options'&&m==='GET')return send(store.options(query));
   if(p==='/api/reading/history'&&m==='GET')return send(store.history(user.id,query.page));
   if(p==='/api/reading/errors'&&m==='GET')return send(store.errors(user.id,query.page));
   if(p==='/api/reading/attempts'&&m==='POST')return send(store.start(user.id,await body(req,8192)),201);
   const a=p.match(/^\/api\/reading\/attempts\/([a-f0-9-]+)(\/submit|\/abandon)?$/);
   if(a){if(!a[2]&&m==='GET')return send(store.get(user.id,a[1]));if(!a[2]&&m==='PATCH')return send(store.update(user.id,a[1],await body(req,8192)));if(m==='POST'&&a[2])return send(store.finish(user.id,a[1],a[2]==='/abandon'));}
  }
  return send({error:'Không thấy API Reading'},404);
 }catch(error){
  if(Number.isInteger(error.status)&&error.status>=400&&error.status<500)return send({error:error.message},error.status);
  console.error('Reading request failed:',error.code||error.name);
  return send({error:'Máy chủ chưa xử lý được yêu cầu Reading'},500);
 }
}
module.exports=readingRoute;
