// RFC 8291/8292, solo Web Crypto; sin dependencias adicionales.
export const decode = s => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0));
export const encode = b => btoa(String.fromCharCode(...new Uint8Array(b))).replace(/=/g, '').replace(/\+/g, '-').replace(/\//g, '_');
const utf = s => new TextEncoder().encode(s);
const cat = (...arrays) => { const out = new Uint8Array(arrays.reduce((n, a) => n + a.length, 0)); let pos = 0; for (const a of arrays) { out.set(a, pos); pos += a.length; } return out; };
async function hkdf(key, salt, info, bytes) {
  const k = await crypto.subtle.importKey('raw', key, 'HKDF', false, ['deriveBits']);
  return new Uint8Array(await crypto.subtle.deriveBits({name:'HKDF', hash:'SHA-256', salt, info}, k, bytes * 8));
}
export function validEndpoint(endpoint) {
  try { const u = new URL(endpoint); return u.protocol === 'https:' && u.port === '' && !u.username && !u.password &&
    (u.hostname === 'fcm.googleapis.com' || u.hostname === 'updates.push.services.mozilla.com' || u.hostname === 'web.push.apple.com' || u.hostname.endsWith('.push.apple.com')); } catch { return false; }
}
export async function encrypt(subscription, payload) {
  const receiver = decode(subscription.keys.p256dh), auth = decode(subscription.keys.auth);
  const pair = await crypto.subtle.generateKey({name:'ECDH', namedCurve:'P-256'}, true, ['deriveBits']);
  const sender = new Uint8Array(await crypto.subtle.exportKey('raw', pair.publicKey));
  const pub = await crypto.subtle.importKey('raw', receiver, {name:'ECDH', namedCurve:'P-256'}, false, []);
  const shared = new Uint8Array(await crypto.subtle.deriveBits({name:'ECDH', public:pub}, pair.privateKey, 256));
  const ikm = await hkdf(shared, auth, cat(utf('WebPush: info\0'), receiver, sender), 32);
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const cek = await hkdf(ikm, salt, utf('Content-Encoding: aes128gcm\0'), 16);
  const nonce = await hkdf(ikm, salt, utf('Content-Encoding: nonce\0'), 12);
  const plain = cat(utf(JSON.stringify(payload)), new Uint8Array([2]));
  if (plain.length + 16 > 3993) throw new Error('Aviso demasiado largo');
  const key = await crypto.subtle.importKey('raw', cek, 'AES-GCM', false, ['encrypt']);
  const encrypted = new Uint8Array(await crypto.subtle.encrypt({name:'AES-GCM', iv:nonce}, key, plain));
  return cat(salt, new Uint8Array([0,0,16,0,65]), sender, encrypted);
}
export async function sendPush(subscription, payload, jwk, subject) {
  if (!validEndpoint(subscription.endpoint)) throw new Error('Servicio push no permitido');
  const publicKey = cat(new Uint8Array([4]), decode(jwk.x), decode(jwk.y));
  const header = encode(utf(JSON.stringify({typ:'JWT', alg:'ES256'})));
  const claims = encode(utf(JSON.stringify({aud:new URL(subscription.endpoint).origin, exp:Math.floor(Date.now()/1000)+3600, sub:subject})));
  const input = header + '.' + claims;
  const key = await crypto.subtle.importKey('jwk', jwk, {name:'ECDSA', namedCurve:'P-256'}, false, ['sign']);
  const signature = await crypto.subtle.sign({name:'ECDSA', hash:'SHA-256'}, key, utf(input));
  return fetch(subscription.endpoint, {method:'POST', redirect:'error', signal:AbortSignal.timeout(10000), headers:{
    Authorization:'vapid t='+input+'.'+encode(signature)+', k='+encode(publicKey),
    TTL:'3600', Urgency:'normal', 'Content-Encoding':'aes128gcm', 'Content-Type':'application/octet-stream'
  }, body:await encrypt(subscription, payload)});
}
