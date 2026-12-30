// Telefondan telefona doğrudan bağlantı (WebRTC veri kanalı). Firebase yalnız iki tarafı tanıştırır.
// Kurulamazsa ya da koparsa oda eski yoldan (Firebase) sürer; oyun bunu fark etmez.
const STUN = [{ urls: ['stun:stun.l.google.com:19302', 'stun:stun.cloudflare.com:3478'] }], CANLI = 1300, DENE = 5;
export const varMi = () => typeof RTCPeerConnection !== 'undefined' && !(typeof location !== 'undefined' && /[?&]dolayli\b/.test(location.search));
export class Hat {
  // kur: teklifi bu taraf mı yapar · yolla: tanışma mesajı · al: karşıdan gelen veri
  constructor({ kur, yolla, al }) { this.kur = kur; this.yolla = yolla; this.al = al; this.n = 0; this.rtt = 0; this.son = 0; this.bas = performance.now(); this.tik = setInterval(() => this.nabiz(), 400); if (kur) this.teklif(); }
  get acik() { return !this.bitti && this.k?.readyState === 'open' && performance.now() - this.son < CANLI; }
  yeni() { this.birak(); const pc = (this.pc = new RTCPeerConnection({ iceServers: STUN })); pc.ondatachannel = (e) => this.kanal(e.channel); return pc; }
  birak() { try { this.k && (this.k.onmessage = this.k.onopen = null); this.pc && (this.pc.ondatachannel = null); this.pc?.close(); } catch { /* kapalı */ } this.pc = this.k = null; }
  kanal(k) { this.k = k; k.onopen = () => { this.son = performance.now(); this.nabiz(); }; k.onmessage = (e) => { this.son = performance.now(); let m; try { m = JSON.parse(e.data); } catch { return; } if (m._p !== undefined) this.ham({ _r: m._p }); else if (m._r !== undefined) { const r = this.son - m._r; this.rtt = this.rtt ? this.rtt * 0.8 + r * 0.2 : r; } else this.al(m); }; }
  ham(o) { try { if (this.k?.readyState === 'open' && this.k.bufferedAmount < 60000) { this.k.send(JSON.stringify(o)); return true; } } catch { /* koptu */ } return false; }
  gonder(o) { return this.acik && this.ham(o); }
  // adaylar toplanınca tek mesaj gider; geciken adres beklenmez
  topla(pc) { return new Promise((r) => { if (pc.iceGatheringState === 'complete') return r(); const t = setTimeout(r, 1800); pc.addEventListener('icegatheringstatechange', () => { if (pc.iceGatheringState === 'complete') { clearTimeout(t); r(); } }); return undefined; }); }
  async teklif() { if (this.bitti) return; this.n++; this.bas = performance.now(); try { const pc = this.yeni(), no = (this.no = Math.floor(Math.random() * 1e9)); this.kanal(pc.createDataChannel('o', { ordered: false, maxRetransmits: 0 })); await pc.setLocalDescription(await pc.createOffer()); await this.topla(pc); if (this.pc === pc) this.yolla({ y: 'o', no, s: pc.localDescription.sdp }); } catch { /* sonraki denemede */ } }
  async sinyal(m) { if (this.bitti) return; try { if (m.y === 'o' && !this.kur) { const pc = this.yeni(); this.bas = performance.now(); await pc.setRemoteDescription({ type: 'offer', sdp: m.s }); await pc.setLocalDescription(await pc.createAnswer()); await this.topla(pc); if (this.pc === pc) this.yolla({ y: 'a', no: m.no, s: pc.localDescription.sdp }); } else if (m.y === 'a' && this.kur && m.no === this.no && this.pc?.signalingState === 'have-local-offer') await this.pc.setRemoteDescription({ type: 'answer', sdp: m.s }); } catch { /* sonraki denemede */ } }
  nabiz() { if (this.bitti) return; const s = performance.now(); this.ham({ _p: s }); if (this.acik) { this.n = Math.min(this.n, 1); this.bas = s; } else if (this.kur && this.n < DENE && s - this.bas > 6000 + this.n * 2500) this.teklif(); }
  kapat() { this.bitti = 1; clearInterval(this.tik); this.birak(); }
}
