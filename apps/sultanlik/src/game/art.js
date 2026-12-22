// Değiştirilebilir görseller: public/art/<klasör>/<ad>.png (ya da .webp).
// Dosya varsa oyun onu kullanır, yoksa koddaki çizimi gösterir. Liste: GORSELLER.md
export const EXTS = ['png', 'webp'];
export const artUrl = (folder, name, i = 0) => `./art/${folder}/${name}.${EXTS[i]}`;

const cache = {};
export function art(folder, name) {
  if (typeof Image === 'undefined') return null;
  const key = folder + '/' + name;
  let e = cache[key];
  if (!e) {
    e = cache[key] = { img: null };
    const load = (i) => {
      if (i >= EXTS.length) return;
      const im = new Image();
      im.onload = () => { e.img = im; };
      im.onerror = () => load(i + 1);
      im.src = artUrl(folder, name, i);
    };
    load(0);
  }
  return e.img;
}
// Alt-orta noktası (x, y) olacak şekilde, verilen genişlikte çizer.
export function drawArt(ctx, img, x, y, width) {
  const h = (width * img.height) / img.width;
  ctx.drawImage(img, x - width / 2, y - h, width, h);
}
