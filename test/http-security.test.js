'use strict';

const test=require('node:test');
const assert=require('node:assert/strict');
const security=require('../http-security');

test('admin session expires or is revoked on the server',()=>{
 let now=100;
 const sessions=security.createAdminSessions(()=>now);
 const first=sessions.create(),second=sessions.create();
 assert.equal(sessions.has(first),true);
 sessions.revoke(first);
 assert.equal(sessions.has(first),false);
 assert.equal(sessions.has(second),true);
 now+=8*3_600_000;
 assert.equal(sessions.has(second),false);
});

test('request throttling stays bounded and recovers after its window',()=>{
 let now=500;
 const limited=security.createLimiter(()=>now);
 assert.equal(limited('test',2,100),false);
 assert.equal(limited('test',2,100),false);
 for(let i=0;i<100;i++)assert.equal(limited('test',2,100),true);
 now+=100;
 assert.equal(limited('test',2,100),false);
});

test('only explicitly public pages and supported media types are routed',()=>{
 assert.deepEqual(security.assetRequest('/'),{name:'index.html',media:false});
 assert.deepEqual(security.assetRequest('/assets/audio/sample.mp3'),{name:'assets/audio/sample.mp3',media:true});
 assert.equal(security.assetRequest('/storage/users.sqlite'),null);
 assert.equal(security.assetRequest('/http-security.js'),null);
 assert.equal(security.assetRequest('/data/reading-batch/00.json'),null);
});

test('same-origin policy checks the scheme and configured public site',()=>{
 const request={headers:{host:'localhost:3002',origin:'http://localhost:3002'}};
 assert.equal(security.sameOrigin(request,false,null),true);
 assert.equal(security.sameOrigin(request,true,null),false);
 request.headers.origin='https://toeic.example';
 assert.equal(security.sameOrigin(request,true,'https://toeic.example'),true);
 request.headers['sec-fetch-site']='same-site';
 assert.equal(security.sameOrigin(request,true,'https://toeic.example'),false);
});
