import { createRoot } from 'react-dom/client';
import { App as Cap } from '@capacitor/app';
import { Share } from '@capacitor/share';
import { ScreenOrientation } from '@capacitor/screen-orientation';
import { OYUN } from '../../../src/parti/liste.js';
import { oynandi } from '../../../src/parti/sayac.js';
import { ads } from './reklam.js';
// Davet bağlantısı siteyi açar: uygulaması olmayan (ya da iPhone'lu) arkadaş aynı odaya tarayıcıdan girer.
window.__app = true; window.__home = '/'; window.__site = 'https://beygame.vercel.app'; window.__ads = ads;
navigator.share = (o) => Share.share({ title: o.title, text: o.text, url: o.url, dialogTitle: 'Arkadaşını çağır' });
const o = OYUN.find((x) => location.pathname.replace(/\/+$/, '') === '/' + x.id);
if (o) { ads.banner(false); oynandi(o.id); }
// ekran telefonla birlikte döner (AndroidManifest: fullSensor); düğme ise elle çevirir
window.__cevir = async () => { const y = innerWidth > innerHeight ? 'portrait' : 'landscape'; try { await ScreenOrientation.lock({ orientation: y }); } catch { /* yok */ } };
Cap.addListener('backButton', () => { if ([...(navigator.getGamepads?.() || [])].some((g) => g?.buttons.some((b) => b.pressed))) return; const kd = [...document.querySelectorAll('.kd [data-geri],.kd-h .yv')].pop(); if (kd) { kd.click(); return; } const b = document.querySelector('.ms-top .ms-x,.cn-x,.yk-top>button,.sz-x,.od-g,.ms-tp .yv,.bl-u .yv,.ak-u .yv,.ak-s header .yv,.kp-u .yv'); const m = [...document.querySelectorAll('.ns,.tn-g')].pop(); if (m) m.click(); else if (b) b.click(); else if (location.hash) history.back(); else if (o) location.href = '/'; else Cap.exitApp(); });
(o ? o.load() : import('../../../src/parti/Parti.jsx')).then((mod) => createRoot(document.getElementById("root")).render(<mod.default />));
