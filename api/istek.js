// İstek, öneri ve şikâyetleri Telegram'a iletir. Anahtarlar Vercel'deki ortam değişkenlerinde durur: TELEGRAM_BOT_TOKEN, TELEGRAM_CHAT_ID
const son = new Map();
const temiz = (v, n) => String(v ?? '').replace(/[\u0000-\u0008\u000b-\u001f]/g, '').slice(0, n);
export default async function handler(req, res) {
  const k = req.headers.origin || ''; if (/^https:\/\/([a-z0-9-]+\.)?vercel\.app$|^https?:\/\/localhost(:\d+)?$|^capacitor:\/\/localhost$/.test(k)) res.setHeader('Access-Control-Allow-Origin', k); res.setHeader('Vary', 'Origin'); res.setHeader('Access-Control-Allow-Headers', 'content-type'); res.setHeader('Access-Control-Allow-Methods', 'POST');
  if (req.method === 'OPTIONS') return res.status(204).end(); if (req.method !== 'POST') return res.status(405).json({ ok: false });
  const { TELEGRAM_BOT_TOKEN: t, TELEGRAM_CHAT_ID: c } = process.env; if (!t || !c) return res.status(503).json({ ok: false, neden: 'kurulmadi' });
  const ip = String(req.headers['x-forwarded-for'] || '').split(',')[0], z = Date.now(); if (z - (son.get(ip) || 0) < 20000) return res.status(429).json({ ok: false }); if (son.size > 500) son.clear(); son.set(ip, z);
  const b = req.body || {}, m = temiz(b.m, 1000).trim(); if (m.length < 3) return res.status(400).json({ ok: false });
  const text = [`Hodri · ${temiz(b.t, 20)}`, m, `Yazan: ${temiz(b.ad, 14) || 'isimsiz'}${b.i ? ` · Ulaşım: ${temiz(b.i, 80)}` : ''}`, b.kim ? `Hakkında: ${temiz(b.kim, 60)}` : '', `Kaynak: ${temiz(b.s, 12)}`].filter(Boolean).join('\n');
  try { const r = await fetch(`https://api.telegram.org/bot${t}/sendMessage`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ chat_id: c, text }) }); return res.status(r.ok ? 200 : 502).json({ ok: r.ok }); } catch { return res.status(502).json({ ok: false }); }
}
