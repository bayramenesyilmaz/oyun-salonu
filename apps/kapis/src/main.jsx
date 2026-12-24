import '@fontsource/baloo-2/latin-600.css'; import '@fontsource/baloo-2/latin-ext-600.css'; import '@fontsource/baloo-2/latin-700.css'; import '@fontsource/baloo-2/latin-ext-700.css'; import '@fontsource/baloo-2/latin-800.css'; import '@fontsource/baloo-2/latin-ext-800.css';
import { createRoot } from 'react-dom/client';
import { App as Cap } from '@capacitor/app';
import { Share } from '@capacitor/share';
import { OYUN } from '../../../src/parti/liste.js';
import { ads } from './reklam.js';
// Davet bağlantısı siteyi açar: uygulaması olmayan (ya da iPhone'lu) arkadaş aynı odaya tarayıcıdan girer.
window.__app = true; window.__home = '/'; window.__site = 'https://oyun-salonu.vercel.app'; window.__ads = ads;
navigator.share = (o) => Share.share({ title: o.title, text: o.text, url: o.url, dialogTitle: 'Arkadaşını çağır' });
const o = OYUN.find((x) => location.pathname.replace(/\/+$/, '') === '/' + x.id);
if (o) ads.banner(false);
Cap.addListener('backButton', () => { const b = document.querySelector('.ms-x,.yk-top>button,.rl-link'); if (b) b.click(); else if (o) location.href = '/'; else Cap.exitApp(); });
(o ? o.load() : import('../../../src/parti/Parti.jsx')).then((mod) => createRoot(document.getElementById("root")).render(<mod.default />));
