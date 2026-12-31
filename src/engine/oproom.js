// Çok oyunculu (en çok 4 kişi) oda altyapısı: Firebase Realtime Database + anonim giriş (ücretsiz Spark plan).
// Oda yapısı:  ops/KOD/meta (kurucu, harita, durum) · ops/KOD/pl/UID (oyuncu bilgisi) · ops/KOD/pos/UID (konum)
//              ops/KOD/world (kurucunun dünya görüntüsü) · ops/KOD/ev/UID/* (kısa ömürlü olaylar)
// Mantık Room sınıfında; ağ kısmı "backend" ile değişir (Firebase ya da test için bellek içi).
import { FIREBASE_CONFIG } from './firebaseConfig.js';
import { OnlineError, explain } from './online.js';
import { Hat, varMi } from './dogrudan.js';

export { OnlineError, explain };
const CODE_CHARS = 'ABCDEFGHJKLMNPRSTUVYZ23456789';
const genCode = () => Array.from({ length: 4 }, () => CODE_CHARS[Math.floor(Math.random() * CODE_CHARS.length)]).join('');
export const MAX_PLAYERS = 4;
const SABIR = 14000, BOS = 20 * 6e4; // kopan oyuncu bu kadar beklenir · kurucusu bu kadar uzakta kalan oda kapanmış sayılır

const withTimeout = (p, ms = 15000) => Promise.race([p, new Promise((_, rej) => setTimeout(() => rej(new Error('zaman aşımı')), ms))]);

// ---------- Firebase backend ----------
let fbPromise = null;
let openRooms = 0;
const lineUp = (B) => { openRooms++; B.line?.(true); };
const lineDown = (B) => { openRooms = Math.max(0, openRooms - 1); setTimeout(() => openRooms === 0 && B.line?.(false), 1500); }; // silme istekleri gitsin diye biraz bekler
// Firebase undefined değeri reddeder ve o anda hata fırlatır; göndermeden önce ayıklanır
const sade = (v) => (v && typeof v === 'object' ? JSON.parse(JSON.stringify(v)) : v ?? null);
async function firebaseBackend() {
  // geliştirme testinde aynı sayfadaki iki pencere bellek içi odayı paylaşır
  if (import.meta.env.DEV && window.parent.__hub) return window.parent.__hub.backend((window.__uid ||= 'u' + Math.random().toString(36).slice(2, 9)));
  if (!fbPromise) {
    fbPromise = (async () => {
      const [{ initializeApp }, auth, m] = await Promise.all([import('firebase/app'), import('firebase/auth'), import('firebase/database')]);
      // geliştirme testinde yerel sunucuya bağlanılır: gerçek kopma ve gecikme denenir
      const yerel = import.meta.env.DEV && window.__rtdb, app = initializeApp(yerel ? { ...FIREBASE_CONFIG, databaseURL: yerel } : FIREBASE_CONFIG, 'ops');
      const a = yerel ? { currentUser: { uid: window.__uid } } : auth.getAuth(app);
      if (!yerel) { await a.authStateReady?.(); if (!a.currentUser) await auth.signInAnonymously(a); }
      const db = m.getDatabase(app);
      const ref = (p) => m.ref(db, p);
      let fark = 0; m.onValue(m.ref(db, '.info/serverTimeOffset'), (s) => { fark = s.val() || 0; }); // telefonların saati farklı olabilir
      return {
        uid: a.currentUser.uid,
        line: (on) => (on ? m.goOnline(db) : m.goOffline(db)),
        get: async (p) => (await m.get(ref(p))).val(),
        set: (p, v) => m.set(ref(p), sade(v)),
        update: (p, v) => m.update(ref(p), sade(v)),
        push: (p, v) => m.push(ref(p), sade(v)).key,
        remove: (p) => m.remove(ref(p)),
        watch: (p, cb, er) => m.onValue(ref(p), (s) => cb(s.val()), (e) => er?.(e)),
        watchAdded: (p, cb) => m.onChildAdded(ref(p), (s) => cb(s.key, s.val())),
        onDisconnectRemove: (p) => m.onDisconnect(ref(p)).remove(),
        onDisconnectSaat: (p) => m.onDisconnect(ref(p)).set(m.serverTimestamp()),
        onDisconnectIptal: (p) => m.onDisconnect(ref(p)).cancel(),
        bagli: (cb) => m.onValue(m.ref(db, '.info/connected'), (s) => cb(!!s.val())),
        saat: () => Date.now() + fark,
        top: async (p, by, n, ar) => (await m.get(m.query(ref(p), m.orderByChild(by), ...(ar ? [m.startAt(ar[0]), m.endAt(ar[1])] : []), m.limitToLast(n)))).val(),
      };
    })();
    fbPromise.catch(() => (fbPromise = null));
  }
  return fbPromise;
}

// ---------- bellek içi backend (testler için) ----------
// Firebase gibi katı davranır: undefined ve NaN hata verir, null ve boş nesne saklanmaz
const arin = (v, p) => {
  if (v === undefined || typeof v === 'function' || (typeof v === 'number' && !Number.isFinite(v))) throw new Error(`veritabanı: ${p} içinde geçersiz değer`);
  if (v === null || typeof v !== 'object') return v;
  const o = Array.isArray(v) ? [] : {};
  for (const k of Object.keys(v)) {
    if (/[.#$/[\]]/.test(k)) throw new Error(`veritabanı: geçersiz anahtar ${k}`);
    const d = arin(v[k], p + '/' + k);
    if (d != null) o[k] = d;
  }
  return Object.keys(o).length ? o : null;
};
export class MemHub {
  constructor() {
    this.data = {};
    this.subs = [];
    this.kop = {};
  }
  // database.rules.json içindeki silme kuralı (acik): sahibi siler ya da oda artık yoksa herkes siler
  silinir(uid, p) {
    const m = /^acik\/(\w+)$/.exec(p);
    return !m || this._get(p + '/h') === uid || !this._get('ops/' + m[1]);
  }
  // oyuncunun bağlantısı koptu: sunucuda kayıtlı silme emirleri çalışır
  kopar(uid) { for (const p of this.kopZ?.[uid] || []) this._put(p, Date.now()); delete this.kopZ?.[uid]; for (const p of this.kop[uid] || []) if (this.silinir(uid, p)) this._put(p, null); delete this.kop[uid]; }
  _get(p) {
    let o = this.data;
    for (const k of p.split('/').filter(Boolean)) {
      if (o == null || typeof o !== 'object') return undefined;
      o = o[k];
    }
    return o;
  }
  _put(p, v) {
    const ks = p.split('/').filter(Boolean);
    let o = this.data;
    for (let i = 0; i < ks.length - 1; i++) {
      if (o[ks[i]] == null || typeof o[ks[i]] !== 'object') o[ks[i]] = {};
      o = o[ks[i]];
    }
    const last = ks[ks.length - 1];
    const d = arin(v, p);
    if (d == null) delete o[last];
    else o[last] = d;
    if (this.gecik) setTimeout(() => this._notify(p), this.gecik * (0.4 + Math.random()));
    else this._notify(p);
  }
  _notify(p) {
    for (const s of this.subs.slice()) {
      if (s.kind === 'value' && (p.startsWith(s.path) || s.path.startsWith(p))) setTimeout(() => s.active && s.cb(this._get(s.path) === undefined ? null : JSON.parse(JSON.stringify(this._get(s.path)))), 0);
      if (s.kind === 'added' && p.startsWith(s.path + '/')) {
        const key = p.slice(s.path.length + 1).split('/')[0];
        const v = this._get(s.path + '/' + key);
        if (v !== undefined && !s.seen.has(key)) {
          s.seen.add(key);
          setTimeout(() => s.active && s.cb(key, JSON.parse(JSON.stringify(v))), 0);
        }
      }
    }
  }
  backend(uid) {
    const hub = this;
    return {
      uid,
      get: async (p) => (hub._get(p) === undefined ? null : JSON.parse(JSON.stringify(hub._get(p)))),
      set: (p, v) => { arin(v, p); hub._put(p, v); return Promise.resolve(); },
      update: (p, v) => { arin(v, p); Object.keys(v).forEach((k) => hub._put(p + '/' + k, v[k])); return Promise.resolve(); },
      push: (p, v) => {
        const k = 'k' + Math.random().toString(36).slice(2, 10);
        hub._put(p + '/' + k, v);
        return k;
      },
      remove: async (p) => { if (!hub.silinir(uid, p)) throw new Error('permission_denied'); hub._put(p, null); },
      watch: (p, cb) => {
        const s = { kind: 'value', path: p, cb, active: true };
        hub.subs.push(s);
        setTimeout(() => s.active && cb(hub._get(p) === undefined ? null : JSON.parse(JSON.stringify(hub._get(p)))), 0);
        return () => (s.active = false);
      },
      watchAdded: (p, cb) => {
        const s = { kind: 'added', path: p, cb, active: true, seen: new Set() };
        hub.subs.push(s);
        const cur = hub._get(p) || {};
        for (const k of Object.keys(cur)) {
          s.seen.add(k);
          setTimeout(() => s.active && cb(k, cur[k]), 0);
        }
        return () => (s.active = false);
      },
      onDisconnectRemove: async (p) => { if (!hub.silinir(uid, p)) throw new Error('permission_denied'); (hub.kop[uid] ||= new Set()).add(p); },
      onDisconnectSaat: async (p) => { ((hub.kopZ ||= {})[uid] ||= new Set()).add(p); },
      onDisconnectIptal: async (p) => { for (const k of [hub.kop, hub.kopZ ||= {}]) for (const y of [...(k[uid] || [])]) if (y.startsWith(p)) k[uid].delete(y); },
      saat: () => Date.now(),
      top: async (p, by, n, ar) => Object.fromEntries(Object.entries(hub._get(p) || {}).filter(([, v]) => !ar || (v[by] >= ar[0] && v[by] <= ar[1])).sort((a, b) => (a[1][by] < b[1][by] ? 1 : -1)).slice(0, n)),
    };
  }
}

// maç sırasında kopan bağlantıyı söyleyen küçük bant: oyunlar kendisi göstermiyorsa çıkar
let bantEl = null; const bant = (y) => { if (typeof document === 'undefined' || (!y && !bantEl)) return; if (!y) { bantEl.remove(); bantEl = null; return; } if (!bantEl) { bantEl = document.createElement('div'); bantEl.className = 'kopuk'; bantEl.setAttribute('role', 'status'); document.body.append(bantEl); } bantEl.textContent = y; };

// ---------- oda mantığı ----------
class Room {
  constructor(B, code, isHost) {
    this.B = B;
    this.code = code;
    this.isHost = isHost;
    this.uid = B.uid;
    this.base = 'ops/' + code + '/';
    this.players = {};
    this.meta = null;
    this.h = {};
    this.unsubs = [];
    this.watched = new Set();
    this.closed = false;
    this.kayip = {};
    this.sonPos = {};
    this.ham = {};
    this.hat = {};
    this.sira = {};
    this.gec = {};
  }
  on(ev, fn) {
    this.h[ev] = fn;
    // oyuna sonradan giren, önceki kayıtları da görsün
    if (ev === 'pos') for (const u of Object.keys(this.sonPos)) setTimeout(() => this.h.pos === fn && !this.closed && fn(u, this.sonPos[u]), 0);
    return this;
  }
  emit(ev, ...a) {
    this.h[ev]?.(...a);
  }
  start() {
    const B = this.B;
    if (B.bagli) this.unsubs.push(B.bagli((v) => { clearTimeout(this.kpz); if (v) { this.kopuk = 0; this.bantla(); } else this.kpz = setTimeout(() => { this.kopuk = 1; this.bantla(); }, 1500); }));
    this.unsubs.push(
      B.watch(this.base + 'pl', (v) => {
        if (this.closed) return;
        const gelen = {}, once = this.players;
        for (const [u, p] of Object.entries(v || {})) if (p && !p.gitti) gelen[u] = p; // 'gitti' yazıp çıkan beklenmez
        // kendi kaydım silinmişse bağlantım bir an kopmuştur: yerimi geri yaz
        if (this.vardim && !gelen[this.uid]) {
          const ben = once[this.uid];
          if (ben) {
            gelen[this.uid] = ben;
            B.set(this.base + 'pl/' + this.uid, ben).catch(() => {});
            this.cikinca();
          }
        } else if (gelen[this.uid]?.uz) { // beklerken başka uygulamaya geçmiştim, döndüm
          const { uz, ...ben } = gelen[this.uid]; void uz; gelen[this.uid] = ben; B.set(this.base + 'pl/' + this.uid, ben).catch(() => {}); this.cikinca();
        }
        if (gelen[this.uid]) this.vardim = true;
        // oyun sürerken kaybolan oyuncu birkaç saniye beklenir (tünel, uygulama değiştirme)
        for (const u of Object.keys(once)) {
          if (gelen[u] || (v && v[u] && v[u].gitti) || this.meta?.st !== 'play') { if (gelen[u]) delete this.kayip[u]; continue; }
          this.kayip[u] ||= Date.now();
          if (Date.now() - this.kayip[u] < SABIR) {
            gelen[u] = once[u];
            clearTimeout(this.kz);
            this.kz = setTimeout(() => this.yokla(), 1500);
            if (!this.hat[u]?.acik) this.emit('koptu', u, once[u]); this.bantla();
          } else delete this.kayip[u];
        }
        this.players = gelen; this.bantla();
        this.ham = v || {};
        this.kurucuBak();
        for (const u of Object.keys(this.players)) {
          if (u === this.uid || this.watched.has(u)) continue;
          this.watched.add(u);
          this.unsubs.push(B.watch(this.base + 'pos/' + u, (p) => this.konum(u, p)));
          const seen = new Set();
          this.unsubs.push(
            B.watchAdded(this.base + 'ev/' + u, (k, e) => {
              if (seen.has(k) || !e) return;
              seen.add(k);
              if (e.k === 'rtc') { if (e.h === this.uid) this.tanis(u, e); return; }
              this.olay(u, e);
            }),
          );
        }
        this.emit('players', this.players);
        this.hatlar();
      }),
      B.watch(this.base + 'meta', (v) => {
        const had = !!this.meta;
        this.meta = v;
        if (v && !this.closed) this.kurucuBak();
        if (!v && (had || !this.isHost) && !this.closed) this.emit('closed');
        else if (v) this.emit('meta', v);
      }),
    );
    if (!this.isHost) this.unsubs.push(B.watch(this.base + 'world', (v) => v && this.dunya(v)));
  }
  // bekleme süresi dolan kayıpları düşür
  yokla() {
    if (this.closed) return;
    let d = 0; clearTimeout(this.kz);
    for (const u of Object.keys(this.kayip)) {
      if (this.hat[u]?.acik) this.kayip[u] = Date.now(); // sunucu görmüyor ama telefonlar doğrudan bağlı: oyun sürer
      if (this.ham[u] && !this.ham[u].gitti) { delete this.kayip[u]; continue; }
      if (Date.now() - this.kayip[u] >= SABIR) { delete this.kayip[u]; delete this.players[u]; d = 1; }
    }
    this.bantla(); if (Object.keys(this.kayip).length) this.kz = setTimeout(() => this.yokla(), 1500);
    if (d) { this.kurucuBak(); this.emit('players', this.players); }
  }
  bantla() { const L = Object.keys(this.kayip).filter((u) => !this.hat[u]?.acik), o = this.closed || this.dogrudan || this.meta?.st !== 'play'; bant(o ? '' : this.kopuk ? 'Bağlantın koptu, yeniden bağlanıyor…' : L.length && !this.h.koptu ? `${this.players[L[0]]?.n || 'Arkadaşın'} koptu, bekleniyor…` : ''); }
  // kurucu çıktıysa (yalnız devredilebilen odalarda) kalanların ilki kurucu olur
  kurucuBak() {
    const m = this.meta, L = Object.keys(this.players).sort();
    if (!L.length || !this.players[this.uid]) return;
    // kurucu oyunun ortasında gitti ve dönmedi
    if (!m?.mg) { if (m?.st === 'play' && !this.isHost && this.vardim && !this.players[m.host] && !this.closed) this.emit('closed'); return; }
    if (this.players[m.host]) { this.isHost = m.host === this.uid; return; }
    if (L[0] === this.uid && !this.isHost) { this.isHost = true; this.setMeta({ host: this.uid }); this.emit('kurucu'); }
  }
  // bağlantı koparsa sunucu ne silsin
  cikinca() {
    // oyun başlamadan: kurucu bağlantıyı yollamak için uygulamadan çıkabilir, oda silinmez, yalnız "uzakta" yazılır
    const B = this.B, ben = this.base + 'pl/' + this.uid, yok = () => {};
    if (this.isHost && this.meta?.st !== 'play') { B.onDisconnectSaat(ben + '/uz')?.catch?.(yok); return; }
    B.onDisconnectIptal(ben)?.catch?.(yok);
    for (const y of ['pl/', 'pos/']) B.onDisconnectRemove(this.base + y + this.uid)?.catch?.(() => {});
  }
  setInfo(obj) {
    const { uz, ...cur } = this.players[this.uid] || {}; void uz;
    this.players[this.uid] = { ...cur, ...obj };
    return this.B.set(this.base + 'pl/' + this.uid, this.players[this.uid]).catch(() => {});
  }
  setMeta(obj) {
    const once = this.meta?.st; this.meta = { ...this.meta, ...obj }; if (obj.st === 'play' && once !== 'play') this.cikinca();
    return this.B.update(this.base + 'meta', obj).catch(() => {});
  }
  // ---- doğrudan bağlantı: hızlı oyunlar maç başında açar, ötekiler hiç kullanmaz
  hizlan() { if (!this.hz && !this.closed) { this.hz = 1; this.hatlar(); } }
  hatlar() {
    if (!this.hz || this.closed || !varMi()) return;
    for (const u of Object.keys(this.hat)) if (!this.players[u]) { this.hat[u].kapat(); delete this.hat[u]; }
    // kodlu odada herkesle; açık odada yalnız iki taraf da ayarlardan izin verdiyse (telefonlar birbirinin adresini görür)
    const ben = this.players[this.uid]?.w, uy = (w) => w && (this.meta?.gz || (w > 1 && ben > 1));
    for (const u of Object.keys(this.players)) if (u !== this.uid && uy(this.players[u].w) && !this.hat[u]) {
      this.hat[u] = new Hat({ kur: this.uid < u, yolla: (m) => this.evYaz({ k: 'rtc', h: u, ...m }), al: (m) => this.gelen(u, m) });
      const b = this.bekle?.[u]; if (b) { delete this.bekle[u]; for (const e of b) this.hat[u].sinyal(e); }
    }
  }
  tanis(u, e) { if (this.hat[u]) this.hat[u].sinyal(e); else if (e.y === 'c') ((this.bekle ||= {})[u] ||= []).push(e); else (this.bekle ||= {})[u] = [e]; }
  // doğrudan bağlı değilsek sebebi: bağlantı göstergesi bunu söyler
  neden() { const L = Object.keys(this.players).filter((u) => u !== this.uid); if (!L.length || this.dogrudan) return ''; if (!varMi()) return 'yok'; if (L.some((u) => !this.players[u].w)) return 'eski'; if (L.some((u) => !this.hat[u])) return 'acik'; return L.some((u) => !this.hat[u].acik && this.hat[u].n > 1) ? 'olmadi' : 'dene'; }
  // herkesle doğrudan bağlı mıyız (oyunlar o zaman daha sık gönderir)
  get dogrudan() { const L = Object.keys(this.players).filter((u) => u !== this.uid); return !!this.hz && L.length > 0 && L.every((u) => this.hat[u]?.acik); }
  // karşı tarafın verisi bize kaç saniyede geliyor (tek yön)
  gecikme(u = Object.keys(this.players).find((x) => x !== this.uid)) { const h = this.hat[u]; return h?.acik && h.rtt ? h.rtt / 2000 : this.gec[u]; }
  // doğrudan hattan gelen: konum, dünya görüntüsü ya da olay
  gelen(u, m) { if (this.closed) return; if (m._e) this.olay(u, m._e); else if (m._w) this.dunya(m._w); else this.konum(u, m); }
  olay(u, e) { if (e._i) { const G = (this.evg ||= new Set()); if (G.has(e._i)) return; G.add(e._i); } this.emit('ev', u, e); }
  dunya(w) { if (this.isHost) return; if (w._q) { if (w._q <= (this.dq || 0)) return; this.dq = w._q; } this.emit('world', w); }
  // iki yoldan da gelebilir: eski kalan atılır
  konum(u, p) {
    if (this.closed) return;
    if (Array.isArray(p)) { if (this.hat[u]?.acik) return; } // dizi gönderen oyunda yedek kayıt sıra taşımaz
    let ek = p; if (p?._d) { ek = p; p = p._d; }
    if (ek?.q) { if (ek.q <= (this.sira[u] || 0)) return; this.sira[u] = ek.q; if (ek.z) { const g = Math.min(1.5, Math.max(0.005, (this.B.saat() - ek.z) / 1000)); this.yas = g; // bu paketin yaşı: geç kalan paket ona göre ilerletilir
      this.gec[u] = this.gec[u] ? this.gec[u] * 0.85 + g * 0.15 : g; } }
    if (p) this.sonPos[u] = p; else delete this.sonPos[u];
    this.emit('pos', u, p);
  }
  yaz(o) { this.yt = Date.now(); clearTimeout(this.yz); this.yz = 0; this.B.set(this.base + 'pos/' + this.uid, o).catch(() => {}); }
  sendPos(o) {
    if (this.closed) return;
    if (!this.hz) { this.B.set(this.base + 'pos/' + this.uid, o).catch(() => {}); return; }
    const p = { ...o, q: (this.qn = Math.max((this.qn || 0) + 1, Date.now())), z: Math.round(this.B.saat()) }, L = Object.keys(this.players).filter((u) => u !== this.uid);
    const D = Array.isArray(o), g = D ? { _d: o, q: p.q, z: p.z } : p, v = D ? o : p;
    let hep = L.length > 0; for (const u of L) if (!this.hat[u]?.gonder(g)) hep = false;
    if (!hep) { this.yaz(v); return; }
    // yedek: son hâl saniyede bir veritabanına da yazılır
    this.yp = v; const k = 1000 - (Date.now() - (this.yt || 0)); if (k <= 0) this.yaz(v); else this.yz ||= setTimeout(() => { this.yz = 0; if (!this.closed) this.yaz(this.yp); }, k);
  }
  sendWorld(o) {
    if (this.closed) return;
    if (this.hz) {
      o = { ...o, _q: (this.wq = Math.max((this.wq || 0) + 1, Date.now())) };
      const L = Object.keys(this.players).filter((u) => u !== this.uid);
      let hep = L.length > 0; for (const u of L) if (!this.hat[u]?.gonder({ _w: o })) hep = false;
      if (hep && Date.now() - (this.wt || 0) < 1000) return;
      this.wt = Date.now();
    }
    this.B.set(this.base + 'world', o).catch(() => {});
  }
  // olaylar iki yoldan birden gider: hızlısı hemen işlenir, öteki kayıp olursa diye durur
  sendEv(o) { if (this.closed) return; if (this.hz) { o = { ...o, _i: Math.random().toString(36).slice(2, 10) }; for (const u of Object.keys(this.hat)) this.hat[u].gonder({ _e: o }); } this.evYaz(o); }
  evYaz(o) {
    if (this.closed) return;
    const k = this.B.push(this.base + 'ev/' + this.uid, o);
    setTimeout(() => this.B.remove(this.base + 'ev/' + this.uid + '/' + k).catch(() => {}), 6000);
  }
  leave() {
    if (this.closed) return;
    this.closed = true; if (this.isHost && notOku()?.c === this.code) notYaz(null);
    clearTimeout(this.yz); clearTimeout(this.kz); clearTimeout(this.kpz); this.bantla();
    for (const u of Object.keys(this.hat)) this.hat[u].kapat();
    lineDown(this.B);
    this.unsubs.forEach((u) => {
      try {
        u();
      } catch {}
    });
    try {
      const tek = Object.entries(this.ham).filter(([u, p]) => u !== this.uid && p && !p.gitti).length === 0;
      if (this.isHost && !this.meta?.mg) this.B.remove(this.base.slice(0, -1)).catch(() => {});
      else if (tek) Promise.resolve(this.B.remove(this.base + 'pl/' + this.uid)).then(() => this.B.remove(this.base.slice(0, -1))).catch(() => {});
      else {
        this.B.update(this.base + 'pl/' + this.uid, { gitti: 1 }).catch(() => {});
        // önce 'gitti' herkese ulaşsın, kayıt sonra silinsin
        setTimeout(() => {
          this.B.remove(this.base + 'pl/' + this.uid).catch(() => {});
          this.B.remove(this.base + 'pos/' + this.uid).catch(() => {});
        }, 500);
      }
    } catch {}
  }
}

// sıralama gibi odasız işler için kısa süreli bağlantı
export const baglan = async () => { const B = await withTimeout(firebaseBackend()); lineUp(B); return B; }, birak = (B) => lineDown(B);

// doğrudan bağlanabilen telefon bunu odada belli eder; eski sürümle karşılaşınca denenmez
const bilgi = (i) => (varMi() ? { ...i, w: i.w || 1 } : { ...i, w: 0 });
export async function createRoom(info, meta = {}, backend) {
  info = bilgi(info);
  const B = backend || (await withTimeout(firebaseBackend()));
  lineUp(B);
  try {
    return await openRoom(B, info, meta);
  } catch (e) {
    lineDown(B);
    throw e;
  }
}
// bu telefonun açık bıraktığı oda: sayfa yenilenirse aynı kodla sürer, yenisi açılınca eskisi silinir
const NOT = 'hodri-oda', notOku = () => { try { return JSON.parse(localStorage.getItem(NOT)) || null; } catch { return null; } }, notYaz = (o) => { try { if (o) { localStorage.setItem(NOT, JSON.stringify(o)); sessionStorage.setItem(NOT, o.c); } else localStorage.removeItem(NOT); } catch { /* yok */ } };
async function eskiOda(B, info, meta) {
  const n = notOku(); if (!n || n.u !== B.uid) return null; notYaz(null);
  const yol = `ops/${n.c}`, m = await withTimeout(B.get(yol + '/meta')).catch(() => null); if (!m || m.host !== B.uid) return null;
  if (m.st !== 'lobby' || m.game !== meta.game || Date.now() - n.z > BOS) { B.remove(yol).catch(() => {}); return null; }
  const pl = (await withTimeout(B.get(yol + '/pl'))) || {}; let bu = 0; try { bu = sessionStorage.getItem(NOT) === n.c; } catch { /* yok */ } if (pl[B.uid] && !pl[B.uid].uz && !bu) return null; // başka sekmede açık
  return { c: n.c, m };
}
async function openRoom(B, info, meta) {
  const e = await eskiOda(B, info, meta);
  if (e) {
    const room = new Room(B, e.c, true); room.meta = { ...e.m, ...meta }; await withTimeout(B.set(`ops/${e.c}/pl/${B.uid}`, info)); room.cikinca(); room.players[B.uid] = info; room.start(); notYaz({ c: e.c, u: B.uid, z: Date.now() }); return room;
  }
  for (let i = 0; i < 6; i++) {
    const code = genCode();
    if (await withTimeout(B.get(`ops/${code}/meta`))) continue; // eskiden kalmış boş oda da olsa başka kod dene
    await withTimeout(B.set(`ops/${code}/meta`, { host: B.uid, st: 'lobby', v: 1, ...meta }));
    const room = new Room(B, code, true);
    room.meta = { host: B.uid, st: 'lobby', ...meta };
    await withTimeout(B.set(`ops/${code}/pl/${B.uid}`, info));
    room.cikinca();
    room.players[B.uid] = info;
    room.start(); notYaz({ c: code, u: B.uid, z: Date.now() });
    return room;
  }
  throw new OnlineError('kod', 'Oda kodu üretilemedi, tekrar dene.');
}

// Koda bakıp odanın hangi oyuna ait olduğunu bulur (parti ekranındaki tek kod kutusu için).
export async function peekRoom(codeIn, backend) {
  const code = String(codeIn || '').trim().toUpperCase();
  if (!/^[A-Z0-9]{4,6}$/.test(code)) throw new OnlineError('kod', 'Oda kodu 4 harf/rakamdan oluşur.');
  const B = backend || (await withTimeout(firebaseBackend()));
  lineUp(B);
  try {
    const meta = await withTimeout(B.get(`ops/${code}/meta`));
    if (!meta) throw new OnlineError('yok', 'Bu oda kapanmış. Arkadaşından yeni davet iste.');
    return { code, ...meta };
  } finally {
    lineDown(B);
  }
}

export async function joinRoom(codeIn, info, backend) {
  info = bilgi(info);
  const code = String(codeIn || '').trim().toUpperCase();
  if (!/^[A-Z0-9]{4,6}$/.test(code)) throw new OnlineError('kod', 'Oda kodu 4 harf/rakamdan oluşur.');
  const B = backend || (await withTimeout(firebaseBackend()));
  lineUp(B);
  try {
    return await enterRoom(B, code, info);
  } catch (e) {
    lineDown(B);
    throw e;
  }
}
async function enterRoom(B, code, info) {
  const meta = await withTimeout(B.get(`ops/${code}/meta`));
  if (!meta) throw new OnlineError('yok', 'Bu oda kapanmış. Arkadaşından yeni davet iste.');
  if (meta.st !== 'lobby' && !(meta.st === 'play' && meta.bot > 0)) throw new OnlineError('basladi', 'Bu odada oyun başlamış.');
  const pl = Object.fromEntries(Object.entries((await withTimeout(B.get(`ops/${code}/pl`))) || {}).filter(([, p]) => p && !p.gitti));
  const hz = pl[meta.host]?.uz; if (!Object.keys(pl).length || (meta.st === 'lobby' && hz && B.saat() - hz > BOS)) throw new OnlineError('yok', 'Bu davet eskimiş. Arkadaşından yenisini iste.');
  if (!pl[B.uid] && Object.keys(pl).length >= (meta.max || MAX_PLAYERS)) throw new OnlineError('dolu', `Oda dolu (${meta.max || MAX_PLAYERS} kişi).`);
  try {
    await withTimeout(B.set(`ops/${code}/pl/${B.uid}`, info));
  } catch (e) {
    if (/permission[_-]denied/i.test(String(e.code || e.message))) throw new OnlineError('dolu', 'Oda dolu ya da kapanmış.');
    throw e;
  }
  const room = new Room(B, code, false);
  room.players = { ...pl, [B.uid]: info };
  room.meta = meta;
  room.cikinca();
  room.start();
  return room;
}
