// İki kişilik gerçek zamanlı oyunlar için ağ köprüsü: Hodri odasını sendState/sendEvent arayüzüne çevirir.
export function ikili(room, meta) {
  const o = meta.order.find((u) => u !== room.uid), net = { room, kapali: 0, _s: null, _e: null, _q: [], son: null,
    sendState: (s) => !net.kapali && room.sendPos({ a: JSON.stringify(s), x: 0, y: 0 }), sendEvent: (e) => !net.kapali && room.sendEv({ t: 'g', a: JSON.stringify(e) }),
    set onState(f) { net._s = f; if (f && net.son) f(net.son); }, get onState() { return net._s; }, set onEvent(f) { net._e = f; if (f) while (net._q.length) f(net._q.shift()); }, get onEvent() { return net._e; }, onLeave: null, leave() { if (net.kapali) return; net.kapali = 1; room.leave(); } }, coz = (v) => { try { return JSON.parse(v); } catch { return null; } }, git = () => { if (!net.kapali) net.onLeave?.(); };
  room.on('pos', (u, v) => { if (u !== o || !v?.a) return; const s = coz(v.a); if (s) { net.son = s; net._s?.(s); } }); room.on('ev', (u, v) => { if (u !== o || v?.t !== 'g') return; const e = coz(v.a); if (e) { if (net._e) net._e(e); else net._q.push(e); } }); room.on('players', (p) => { if (!p[o]) git(); }); room.on('closed', git); return { net, host: meta.order[0] === room.uid, adlar: meta.order.map((u) => room.players[u]?.n || 'Oyuncu'), bilgi: meta.order.map((u) => room.players[u] || {}) };
}
