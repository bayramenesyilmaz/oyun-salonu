// node tools/satranc-taslar.mjs  → src/games/masa/satranc/taslar.webp (6 sütun: piyon at fil kale vezir şah, 2 satır: beyaz siyah)
import { createRequire } from 'node:module'; import fs from 'node:fs'; import { execFileSync } from 'node:child_process';
const { chromium } = createRequire(process.env.PW || '/opt/node22/lib/node_modules/x.js')('playwright'), b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader'] }), p = await b.newPage({ viewport: { width: 480, height: 660 } });
p.on('pageerror', (e) => console.log('HATA', e.message)); await p.goto('http://localhost:5301/tools/satranc-taslar.html'); await p.waitForFunction(() => window.hazir); fs.mkdirSync('/tmp/tas', { recursive: true });
for (const w of [1, 0]) for (let i = 1; i < 7; i++) fs.writeFileSync(`/tmp/tas/${w}_${i}.png`, Buffer.from((await p.evaluate(([i, w]) => window.ciz(i, w), [i, w])).split(',')[1], 'base64')); await b.close();
execFileSync('python3', ['-c', `from PIL import Image
W=Image.new('RGBA',(6*400,2*550))
for r,w in enumerate((1,0)):
  for i in range(1,7): W.paste(Image.open(f'/tmp/tas/{w}_{i}.png').resize((400,550),3),((i-1)*400,r*550))
W.save('src/games/masa/satranc/taslar.webp',quality=86,method=6)
B=Image.new('RGBA',W.size,(120,90,70,255));B.alpha_composite(W);B.convert('RGB').resize((1440,660)).save('/tmp/tas/T.jpg')`]);
