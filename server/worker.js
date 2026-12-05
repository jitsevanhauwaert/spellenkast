/* Shelf & Share – controle van aankopen (Cloudflare Worker, gratis abonnement).

   POST /verify
     header  Authorization: Bearer <Firebase ID-token van de ingelogde gebruiker>
     body    {"purchaseToken":"…","productId":"volledige_versie"}

   Stappen:
   1. Firebase ID-token controleren → we weten welke gebruiker (uid) het is.
   2. Bij Google Play nagaan of de aankoop echt betaald is (Google Play Developer API).
   3. In Firestore vastleggen dat dit aankoopbewijs bij deze uid hoort (aankopen/{hash}),
      zodat één aankoop niet door meerdere accounts gebruikt wordt.
   4. premium/{uid} schrijven.
   5. De aankoop bevestigen (acknowledge) bij Google. Anders betaalt Google na 3 dagen terug.

   Geheimen staan NIET in deze code. Zet ze in Cloudflare als "secret":
     SA_EMAIL        e-mailadres van het serviceaccount (…@….iam.gserviceaccount.com)
     SA_KEY          private key van dat serviceaccount (de tekst "-----BEGIN PRIVATE KEY----- …")
   Gewone instellingen (wrangler.toml → [vars]):
     PROJECT_ID      spellenkast-e8fe4
     PACKAGE         io.github.jitsevanhauwaert.shelfshare
     ORIGIN          https://jitsevanhauwaert.github.io
*/

const SKUS = ['volledige_versie'];

export default {
  async fetch(req, env) {
    const cors = {
      'access-control-allow-origin': env.ORIGIN,
      'access-control-allow-methods': 'POST, OPTIONS',
      'access-control-allow-headers': 'authorization, content-type',
      'access-control-max-age': '86400',
    };
    const json = (obj, status = 200) =>
      new Response(JSON.stringify(obj), { status, headers: { ...cors, 'content-type': 'application/json' } });

    if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: cors });
    const url = new URL(req.url);
    if (req.method !== 'POST' || url.pathname !== '/verify') return json({ ok: false, error: 'not-found' }, 404);

    try {
      // 1. wie is het?
      const idToken = (req.headers.get('authorization') || '').replace(/^Bearer\s+/i, '');
      const user = await checkFirebaseToken(idToken, env.PROJECT_ID);
      if (!user) return json({ ok: false, error: 'login' }, 401);

      const body = await req.json().catch(() => ({}));
      const token = String(body.purchaseToken || '');
      const sku = String(body.productId || '');
      if (!token || token.length > 2000 || !SKUS.includes(sku)) return json({ ok: false, error: 'invoer' }, 400);

      const access = await googleAccessToken(env, [
        'https://www.googleapis.com/auth/androidpublisher',
        'https://www.googleapis.com/auth/datastore',
      ]);

      // 2. echt betaald?
      const base = `https://androidpublisher.googleapis.com/androidpublisher/v3/applications/${env.PACKAGE}/purchases/products/${sku}/tokens/${encodeURIComponent(token)}`;
      const pr = await fetch(base, { headers: { authorization: 'Bearer ' + access } });
      if (!pr.ok) return json({ ok: false, error: 'onbekend' }, 400);
      const p = await pr.json();
      if (p.purchaseState !== 0) return json({ ok: false, error: 'niet-betaald' }, 402); // 0 = betaald, 1 = geannuleerd, 2 = in behandeling

      // 3. hoort deze aankoop al bij iemand anders?
      const hash = await sha256hex(token);
      const fs = `https://firestore.googleapis.com/v1/projects/${env.PROJECT_ID}/databases/(default)/documents`;
      const auth = { authorization: 'Bearer ' + access, 'content-type': 'application/json' };
      const bestaand = await fetch(`${fs}/aankopen/${hash}`, { headers: auth });
      if (bestaand.ok) {
        const d = await bestaand.json();
        const eigenaar = d.fields && d.fields.uid && d.fields.uid.stringValue;
        if (eigenaar && eigenaar !== user.uid) return json({ ok: false, error: 'in-gebruik' }, 409);
      }

      // 4. vastleggen + premium aanzetten (in één keer)
      const nu = new Date().toISOString();
      const commit = await fetch(`${fs}:commit`, {
        method: 'POST',
        headers: auth,
        body: JSON.stringify({
          writes: [
            { update: { name: `projects/${env.PROJECT_ID}/databases/(default)/documents/aankopen/${hash}`,
                fields: { uid: { stringValue: user.uid }, sku: { stringValue: sku },
                          order: { stringValue: p.orderId || '' }, t: { timestampValue: nu } } } },
            { update: { name: `projects/${env.PROJECT_ID}/databases/(default)/documents/premium/${user.uid}`,
                fields: { door: { stringValue: 'play' }, order: { stringValue: p.orderId || '' }, t: { timestampValue: nu } } } },
          ],
        }),
      });
      if (!commit.ok) return json({ ok: false, error: 'opslaan' }, 500);

      // 5. bevestigen bij Google (0 = nog niet bevestigd)
      if (p.acknowledgementState === 0) {
        await fetch(base + ':acknowledge', { method: 'POST', headers: auth, body: '{}' });
      }
      return json({ ok: true });
    } catch (e) {
      return json({ ok: false, error: 'server' }, 500);
    }
  },
};

/* ---------- hulpfuncties (zonder extra bibliotheken, alleen WebCrypto) ---------- */

const b64url = {
  enc: (buf) => btoa(String.fromCharCode(...new Uint8Array(buf))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''),
  encStr: (s) => b64url.enc(new TextEncoder().encode(s)),
  dec: (s) => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((s.length + 3) % 4)), (c) => c.charCodeAt(0)),
};

async function sha256hex(s) {
  const h = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s));
  return [...new Uint8Array(h)].map((b) => b.toString(16).padStart(2, '0')).join('');
}

let jwkCache = { t: 0, keys: [] };
async function firebaseKeys() {
  if (Date.now() - jwkCache.t < 3600e3 && jwkCache.keys.length) return jwkCache.keys;
  const r = await fetch('https://www.googleapis.com/service_accounts/v1/jwk/securetoken@system.gserviceaccount.com');
  const j = await r.json();
  jwkCache = { t: Date.now(), keys: j.keys || [] };
  return jwkCache.keys;
}

/* Controleert een Firebase ID-token volgens de regels van Firebase. Geeft {uid} of null. */
async function checkFirebaseToken(tok, projectId) {
  const parts = tok.split('.');
  if (parts.length !== 3) return null;
  const head = JSON.parse(new TextDecoder().decode(b64url.dec(parts[0])));
  const pl = JSON.parse(new TextDecoder().decode(b64url.dec(parts[1])));
  if (head.alg !== 'RS256') return null;
  const jwk = (await firebaseKeys()).find((k) => k.kid === head.kid);
  if (!jwk) return null;
  const key = await crypto.subtle.importKey('jwk', jwk, { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' }, false, ['verify']);
  const ok = await crypto.subtle.verify('RSASSA-PKCS1-v1_5', key, b64url.dec(parts[2]),
    new TextEncoder().encode(parts[0] + '.' + parts[1]));
  const now = Math.floor(Date.now() / 1000);
  if (!ok || pl.aud !== projectId || pl.iss !== 'https://securetoken.google.com/' + projectId ||
      !pl.sub || pl.exp < now || pl.iat > now + 300) return null;
  return { uid: pl.sub };
}

/* Haalt een toegangssleutel bij Google met het serviceaccount (JWT-bearer). */
let accessCache = { t: 0, tok: '' };
async function googleAccessToken(env, scopes) {
  if (Date.now() < accessCache.t && accessCache.tok) return accessCache.tok;
  const now = Math.floor(Date.now() / 1000);
  const head = b64url.encStr(JSON.stringify({ alg: 'RS256', typ: 'JWT' }));
  const claim = b64url.encStr(JSON.stringify({
    iss: env.SA_EMAIL, scope: scopes.join(' '), aud: 'https://oauth2.googleapis.com/token', iat: now, exp: now + 3600,
  }));
  const pem = env.SA_KEY.replace(/\\n/g, '\n').replace(/-----[^-]+-----/g, '').replace(/\s+/g, '');
  const key = await crypto.subtle.importKey('pkcs8', b64url.dec(pem.replace(/\+/g, '-').replace(/\//g, '_')),
    { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' }, false, ['sign']);
  const sig = await crypto.subtle.sign('RSASSA-PKCS1-v1_5', key, new TextEncoder().encode(head + '.' + claim));
  const r = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST',
    headers: { 'content-type': 'application/x-www-form-urlencoded' },
    body: 'grant_type=urn%3Aietf%3Aparams%3Aoauth%3Agrant-type%3Ajwt-bearer&assertion=' + head + '.' + claim + '.' + b64url.enc(sig),
  });
  const j = await r.json();
  if (!j.access_token) throw new Error('token');
  accessCache = { t: Date.now() + (j.expires_in - 120) * 1000, tok: j.access_token };
  return j.access_token;
}
