import { createRoot } from 'react-dom/client';
import { App as Cap } from '@capacitor/app';
import { Share } from '@capacitor/share';
import { ScreenOrientation } from '@capacitor/screen-orientation';
import { OYUN } from '../../../src/parti/liste.js';
import { ads } from './reklam.js';
// Davet bağlantısı siteyi açar: uygulaması olmayan (ya da iPhone'lu) arkadaş aynı odaya tarayıcıdan girer.
window.__app = true; window.__home = '/'; window.__site = 'https://oyun-salonu.vercel.app'; window.__ads = ads;
navigator.share = (o) => Share.share({ title: o.title, text: o.text, url: o.url, dialogTitle: 'Arkadaşını çağır' });
const o = OYUN.find((x) => location.pathname.replace(/\/+$/, '') === '/' + x.id);
if (o) ads.banner(false);
// yalnız futbol yan çevrilebilir, ötekiler dik oynanır
if (o?.id === 'kafa') ScreenOrientation.unlock().catch(() => {}); else ScreenOrientation.lock({ orientation: 'portrait' }).catch(() => {});
Cap.addListener('backButton', () => { const b = document.querySelector('.ms-x,.cn-x,.yk-top>button,.sz-x,.od-g,.ms-tp .yv'); if (b) b.click(); else if (o) location.href = '/'; else Cap.exitApp(); });
(o ? o.load() : import('../../../src/parti/Parti.jsx')).then((mod) => createRoot(document.getElementById("root")).render(<mod.default />));
