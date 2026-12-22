const T = {
  boom: ['PATLAT!', 'BLAST!'], retry: ['Tekrar', 'Retry'], next: ['Sonraki', 'Next'], map: ['Harita', 'Map'],
  play: ['OYNA', 'PLAY'], shop: ['Efektler', 'Effects'], goal: ['Çizginin altına indir', 'Bring it below the line'],
  more: ['+1 Bomba', '+1 Bomb'], hint: ['İpucu', 'Hint'], dbl: ['2 kat para', 'Double coins'], ad: ['reklam izle', 'watch ad'],
  win: ['YIKILDI!', 'DEMOLISHED!'], lose: ['OLMADI...', 'SO CLOSE...'], left: ['m fazla kaldı', 'm too tall'],
  c1: ['Bina çizginin altında', 'Building below the line'], c2: ['En çok {n} bomba', 'At most {n} bomb(s)'], c3a: ['Komşu sapasağlam', 'Neighbour is safe'], c3b: ['Altın çizginin altında', 'Below the gold line'],
  tip1: ['Bombayı bir kolona sürükle, sonra kırmızı düğmeye bas!', 'Drag the bomb onto a pillar, then hit the red button!'],
  tip2: ['Hangi kolon en çok yük taşıyor? Oraya koy!', 'Which pillar carries the most? Put it there!'],
  tip3: ['Uzun bina devrilir. Hangi yana yıkılsın?', 'Tall buildings tip over. Which way?'],
  tip5: ['Aman ha! Çay ocağına bir şey olmasın!', 'Careful! Not a scratch on the tea house!'],
  tip6: ['Yeni bomba! Dokun: 1, 2 veya 3 saniye sonra patlar.', 'New bomb! Tap it: explodes after 1, 2 or 3 seconds.'],
  tip7: ['Gri kolonlar betondur. Bombayı tam üstüne koy.', 'Grey pillars are concrete. Hit them dead centre.'],
  tip8: ['Biri ötekinin üstüne devrilse... tek bomba yeter mi?', 'If one falls on the other... is one bomb enough?'],
  tip10: ['İşte patron bina! Sakin ol, zayıf yerini bul.', 'The boss building! Stay calm, find its weak spot.'],
  hintT: ['İşaretli yere koy!', 'Place it on the mark!'], buy: ['Al', 'Buy'], use: ['Seç', 'Use'], used: ['Seçili', 'In use'], close: ['Kapat', 'Close'],
  fx0: ['Klasik', 'Classic'], fx1: ['Pembe Bulut', 'Pink Cloud'], fx2: ['Buz Mavisi', 'Ice Blue'], fx3: ['Konfeti', 'Confetti'],
  end: ['Mahalle temizlendi! Çarşı yakında...', 'Neighbourhood cleared! Downtown coming soon...'], sub: ['Doğru yere koy, koca binayı indir!', 'Right spot, one blast, down it goes!'],
};
export let lang = 0;
export const setLang = (v) => { lang = v; document.documentElement.lang = v ? 'en' : 'tr'; };
export const t = (k, o) => { let s = T[k] ? T[k][lang] : ''; if (o) for (const i in o) s = s.replace(`{${i}}`, o[i]); return s; };
