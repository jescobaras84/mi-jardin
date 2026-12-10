import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
import {dueTasks} from './tasks.js';
import {encrypt,encode,validEndpoint,sendPush} from './webpush.js';
const html=readFileSync(new URL('../../../app/index.html',import.meta.url),'utf8');
const extract=(start,end)=>html.slice(html.indexOf(start),html.indexOf(end,html.indexOf(start)));
test('Paridad con tareas de la app: tierra, húmeda, hidro, tratamiento y recordatorios',()=>{
  const date='2026-12-09';
  const state={plants:[
    {id:'a',created:'2026-11-01',water:3,feed:21,thumb:'x',reminders:[{id:'r',label:'Podar',every:10}]},
    {id:'h',type:'hidro',created:'2026-12-01',check:3,sol:14},
    {id:'t',created:'2026-12-01',treatment:{active:true,start:'2026-12-01',steps:[{id:'s',action:'Revisar',day:2},{id:'done',done:true}],followup:5}}
  ],log:[{id:'1',plantId:'a',kind:'agua',d:date,t:1},{id:'2',plantId:'a',kind:'humeda',d:date,t:2,dias:2},{id:'3',plantId:'t',kind:'foto',d:'2026-12-08',thumb:'x'}]};
  const ctx=vm.createContext({S:state});
  vm.runInContext(extract('function pad(n)','function nice(s)')+extract('function plantLog(id)','/* tareas de cada planta */')+extract('function tasksFor(p)','function prioOf(t)')+extract('function timeline(p)','var ICON=')+`\ntoday=function(){return '${date}';};`,ctx);
  const expected=vm.runInContext('S.plants.flatMap(tasksFor).filter(t=>t.due<=today())',ctx);
  assert.deepEqual(JSON.parse(JSON.stringify(dueTasks(state,date))),JSON.parse(JSON.stringify(expected)));
  assert.ok(!dueTasks(state,date).some(t=>t.kind==='agua'&&t.p.id==='a'));
  assert.ok(dueTasks(state,date).some(t=>t.kind==='medicion'));
});
test('Cifrado aes128gcm: receptor independiente recupera el mensaje',async()=>{
  const pair=await crypto.subtle.generateKey({name:'ECDH',namedCurve:'P-256'},true,['deriveBits']);
  const receiver=new Uint8Array(await crypto.subtle.exportKey('raw',pair.publicKey));
  const auth=crypto.getRandomValues(new Uint8Array(16));
  const bytes=await encrypt({keys:{p256dh:encode(receiver),auth:encode(auth)}},{body:'Tareas de prueba'});
  const salt=bytes.slice(0,16),sender=bytes.slice(21,86);
  assert.equal(new DataView(bytes.buffer).getUint32(16),4096);assert.equal(bytes[20],65);
  const pub=await crypto.subtle.importKey('raw',sender,{name:'ECDH',namedCurve:'P-256'},false,[]);
  const shared=await crypto.subtle.deriveBits({name:'ECDH',public:pub},pair.privateKey,256);
  async function derive(raw,salt,info,length){const key=await crypto.subtle.importKey('raw',raw,'HKDF',false,['deriveBits']);return crypto.subtle.deriveBits({name:'HKDF',hash:'SHA-256',salt,info},key,length*8);}
  const utf=s=>new TextEncoder().encode(s);
  const info=new Uint8Array(14+130);info.set(utf('WebPush: info\0'));info.set(receiver,14);info.set(sender,79);
  const ikm=await derive(shared,auth,info,32);
  const cek=await derive(ikm,salt,utf('Content-Encoding: aes128gcm\0'),16);
  const nonce=await derive(ikm,salt,utf('Content-Encoding: nonce\0'),12);
  const key=await crypto.subtle.importKey('raw',cek,'AES-GCM',false,['decrypt']);
  const plain=new Uint8Array(await crypto.subtle.decrypt({name:'AES-GCM',iv:nonce},key,bytes.slice(86)));
  assert.equal(plain.at(-1),2);assert.equal(JSON.parse(new TextDecoder().decode(plain.slice(0,-1))).body,'Tareas de prueba');
});
test('Endpoints impiden HTTP, localhost, credenciales y redirecciones arbitrarias',()=>{
  for(const url of ['http://fcm.googleapis.com/x','https://127.0.0.1/x','https://fcm.googleapis.com.evil.test/x','https://u:p@fcm.googleapis.com/x'])assert.equal(validEndpoint(url),false);
  for(const url of ['https://web.push.apple.com/x','https://fcm.googleapis.com/x','https://updates.push.services.mozilla.com/x'])assert.equal(validEndpoint(url),true);
});
test('VAPID firma ES256 verificable y audiencia del servicio',async()=>{
  const vapid=await crypto.subtle.generateKey({name:'ECDSA',namedCurve:'P-256'},true,['sign','verify']);
  const receiver=await crypto.subtle.generateKey({name:'ECDH',namedCurve:'P-256'},true,['deriveBits']);
  const sub={endpoint:'https://fcm.googleapis.com/prueba',keys:{p256dh:encode(await crypto.subtle.exportKey('raw',receiver.publicKey)),auth:encode(crypto.getRandomValues(new Uint8Array(16)))}};
  const original=globalThis.fetch;let call;
  globalThis.fetch=async(url,opts)=>{call=opts;return new Response(null,{status:201});};
  try{await sendPush(sub,{body:'prueba'},await crypto.subtle.exportKey('jwk',vapid.privateKey),'mailto:prueba@example.com');}finally{globalThis.fetch=original;}
  const token=call.headers.Authorization.split('t=')[1].split(',')[0];const [h,p,s]=token.split('.');
  const signature=Buffer.from(s,'base64url');
  assert.ok(await crypto.subtle.verify({name:'ECDSA',hash:'SHA-256'},vapid.publicKey,signature,new TextEncoder().encode(h+'.'+p)));
  assert.equal(JSON.parse(Buffer.from(p,'base64url')).aud,'https://fcm.googleapis.com');assert.equal(call.redirect,'error');
});
