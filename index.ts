// Supabase Edge Function: inatuma arifa (FCM) kwa simu zote tangazo jipya linapowekwa.
// Secrets zinazohitajika: FIREBASE_SERVICE_ACCOUNT (JSON nzima), PUSH_SECRET (lazima liwe sawa na lililowekwa kwenye Vault: vault.create_secret(..., 'push_secret')).
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const SA = JSON.parse(Deno.env.get('FIREBASE_SERVICE_ACCOUNT') ?? '{}');
const SECRET = Deno.env.get('PUSH_SECRET') ?? '';

// Ulinganisho usiovuja muda (timing-safe) ili siri isikisiwe kwa kupima kasi ya jibu.
const safeEq = (a: string, b: string) => {
  const x = new TextEncoder().encode(a), y = new TextEncoder().encode(b);
  let d = x.length ^ y.length;
  for (let i = 0; i < Math.max(x.length, y.length); i++) d |= (x[i] ?? 0) ^ (y[i] ?? 0);
  return d === 0;
};
const MUTE_COL: Record<string, string> = { chat: 'mute_chat', give: 'mute_give', ann: 'mute_ann' };
const db = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!);

const b64url = (data: ArrayBuffer | string) => {
  const bytes = typeof data === 'string' ? new TextEncoder().encode(data) : new Uint8Array(data);
  let s = '';
  bytes.forEach((b) => (s += String.fromCharCode(b)));
  return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
};

async function accessToken(): Promise<string> {
  const now = Math.floor(Date.now() / 1000);
  const header = b64url(JSON.stringify({ alg: 'RS256', typ: 'JWT' }));
  const claim = b64url(JSON.stringify({
    iss: SA.client_email, scope: 'https://www.googleapis.com/auth/firebase.messaging',
    aud: 'https://oauth2.googleapis.com/token', iat: now, exp: now + 3600,
  }));
  const pem = String(SA.private_key).replace(/-----[^-]+-----/g, '').replace(/\s+/g, '');
  const der = Uint8Array.from(atob(pem), (c) => c.charCodeAt(0));
  const key = await crypto.subtle.importKey('pkcs8', der, { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' }, false, ['sign']);
  const sig = await crypto.subtle.sign('RSASSA-PKCS1-v1_5', key, new TextEncoder().encode(`${header}.${claim}`));
  const r = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({ grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer', assertion: `${header}.${claim}.${b64url(sig)}` }),
  });
  const j = await r.json();
  if (!j.access_token) throw new Error('No access token: ' + JSON.stringify(j));
  return j.access_token;
}

Deno.serve(async (req) => {
  if (!SECRET || !safeEq(req.headers.get('x-webhook-secret') ?? '', SECRET)) return new Response('forbidden', { status: 403 });
  const { title, body, user_ids, screen, category, conversation_id, chat_title } = await req.json();
  if (!title) return new Response('no title', { status: 400 });

  if (Array.isArray(user_ids) && user_ids.length === 0) return new Response(JSON.stringify({ sent: 0, total: 0 }), { status: 200 });
  let q = db.from('push_tokens').select('token');
  if (Array.isArray(user_ids)) q = q.in('user_id', user_ids);
  if (typeof category === 'string' && MUTE_COL[category]) q = q.eq(MUTE_COL[category], false); // mtumiaji aliyezima aina hii ya arifa
  const { data: rows } = await q;
  const tokens = (rows ?? []).map((r: any) => r.token as string);
  if (!tokens.length) return new Response(JSON.stringify({ sent: 0 }), { status: 200 });

  const at = await accessToken();
  const url = `https://fcm.googleapis.com/v1/projects/${SA.project_id}/messages:send`;
  let sent = 0;
  for (let i = 0; i < tokens.length; i += 50) {
    await Promise.all(tokens.slice(i, i + 50).map(async (token) => {
      const r = await fetch(url, {
        method: 'POST', headers: { Authorization: `Bearer ${at}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: { token, notification: { title, body: String(body ?? '').slice(0, 180) }, data: Object.fromEntries(Object.entries({ screen, conversation_id, chat_title, category }).filter(([,v]) => v !== undefined && v !== null && v !== '').map(([k,v]) => [k, String(v)])), android: { priority: 'HIGH', notification: { channel_id: 'chuini_alerts_v2', sound: 'default' } } } }),
      });
      if (r.ok) sent++;
      else if (r.status === 404 || r.status === 400) await db.from('push_tokens').delete().eq('token', token); // token iliyokufa
    }));
  }
  return new Response(JSON.stringify({ sent, total: tokens.length }), { status: 200 });
});
