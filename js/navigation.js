/* Small history router. History entries contain view identifiers, never credentials or learning data. */
(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.AppNavigation=api;})(typeof globalThis!=='undefined'?globalThis:this,function(){
'use strict';
const views=['home','practice','theory','vocab','errors','roadmap','stats','settings','soon','profile','dashboard','mock','placement'];
function group(v){const kind=['level','part','topic'].includes(v?.group)?v.group:'';const value=typeof v?.value==='string'?v.value.slice(0,120):'';return kind&&value?{kind:'group',group:kind,value,page:Math.max(0,Math.min(10000,Math.floor(Number(v.page)||0)))}:{kind:'hub'};}
function normalizeVocab(v){if(v?.kind==='mine')return {kind:'mine',page:Math.max(0,Math.min(10000,Math.floor(Number(v.page)||0)))};if(v?.kind==='group')return group(v);if(v?.kind==='session'&&typeof v.id==='string')return {kind:'session',id:v.id.slice(0,80),from:v.from?.kind==='mine'?normalizeVocab(v.from):v.from?.kind==='group'?group(v.from):{kind:'hub'}};return {kind:'hub'};}
function normalize(route){const view=views.includes(route?.view)?route.view:'home';return view==='vocab'?{view,vocab:normalizeVocab(route.vocab)}:{view};}
function same(a,b){return JSON.stringify(normalize(a))===JSON.stringify(normalize(b));}
function fromHash(hash){return normalize({view:String(hash||'').replace(/^#/,'')||'home'});}
function create({history,location,apply}){
 function url(route){return location.pathname+location.search+(route.view==='home'?'':'#'+route.view);}
 function read(){const fallback=fromHash(location.hash),saved=history.state?.toeicRoute;return saved&&normalize(saved).view===fallback.view?normalize(saved):fallback;}
 function commit(route,replace=false){
  route=normalize(route);const before=read(),s=history.state||{};
  if(!replace&&s.toeicRoute&&same(before,route)){apply(route);return;}
  const next={toeicRoute:route,toeicPrevious:replace?s.toeicPrevious||null:s.toeicRoute?before:null};
  history[replace?'replaceState':'pushState'](next,'',url(route));apply(route);
 }
 function init(){commit(read(),true);}
 function pop(){const r=read();if(!history.state?.toeicRoute)commit(r,true);else apply(r);}
 function backVocab(fallback){
  const s=history.state;const target=normalize({view:'vocab',vocab:fallback});
  if(s?.toeicPrevious?.view==='vocab'&&same(s.toeicPrevious,target)){history.back();return;}
  commit(target,true);
 }
 return {init,pop,go:(view,vocab)=>commit({view,vocab}),replace:(view,vocab)=>commit({view,vocab},true),backVocab,read};
}
return {views,normalize,normalizeVocab,fromHash,create};
});