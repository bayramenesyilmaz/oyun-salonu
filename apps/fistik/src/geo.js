// Yumuşak şekiller ve tek parça birleştirici: bir nesnenin bütün parçaları köşe renkleriyle tek geometriye iner (tek çizim).
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
export { THREE };
export const PI = Math.PI, TAU = PI * 2;
export const lerp = (a, b, k) => a + (b - a) * k, clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), sinir = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
export const yaklas = (a, b, k, dt) => lerp(a, b, 1 - Math.exp(-k * dt));
export const acfark = (a, b) => { let d = (b - a) % TAU; if (d > PI) d -= TAU; if (d < -PI) d += TAU; return d; };
export const tohum = (s) => () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
export const kure = (r = 1, w = 16, h = 12) => new THREE.SphereGeometry(r, w, h);
export const yarim = (r = 1, a = 0.5, w = 18, h = 9) => new THREE.SphereGeometry(r, w, h, 0, TAU, 0, PI * a);
export const kutu = (w, h, d, r = 0.08, s = 2) => new RoundedBoxGeometry(w, h, d, s, Math.min(r, w / 2.01, h / 2.01, d / 2.01));
export const sil = (r0, r1, h, n = 16) => new THREE.CylinderGeometry(r0, r1, h, n);
export const koni = (r, h, n = 14) => new THREE.ConeGeometry(r, h, n);
export const kapsul = (r, l, n = 10) => new THREE.CapsuleGeometry(r, l, 5, n);
export const halka = (r, t, n = 20, m = 8, a = TAU) => new THREE.TorusGeometry(r, t, m, n, a);
export const torna = (P, n = 18) => new THREE.LatheGeometry(P.map((p) => new THREE.Vector2(p[0], p[1])), n);
export const boru = (P, r, n = 14, m = 7) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(P.map((p) => new THREE.Vector3(...p))), n, r, m);
export function levha(ciz, d = 0.1, y = 0.03) { const s = new THREE.Shape(); ciz(s); return new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: true, bevelSize: y, bevelThickness: y, bevelSegments: 2, curveSegments: 10 }).translate(0, 0, -d / 2); }
export const yildizG = (r = 1, d = 0.3, ic = 0.52) => levha((s) => { for (let i = 0; i < 10; i++) { const a = PI / 2 + (i * PI) / 5, q = i % 2 ? r * ic : r; s[i ? 'lineTo' : 'moveTo'](Math.cos(a) * q, Math.sin(a) * q); } s.closePath(); }, d, r * 0.13);
export const kalpG = (r = 1, d = 0.3) => levha((s) => { s.moveTo(0, -0.9 * r); s.bezierCurveTo(-1.5 * r, 0.1 * r, -0.8 * r, 1.15 * r, 0, 0.45 * r); s.bezierCurveTo(0.8 * r, 1.15 * r, 1.5 * r, 0.1 * r, 0, -0.9 * r); }, d, r * 0.12);
const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), EU = new THREE.Euler(), V = new THREE.Vector3(), SS = new THREE.Vector3(), C = new THREE.Color(), C2 = new THREE.Color();
export class Yapi {
  constructor() { this.L = []; }
  // renk: tek renk ya da [alt, üst] geçişi. p konum, r dönüş, s ölçek (sayı ya da üçlü)
  e(geo, renk, p = [0, 0, 0], r = [0, 0, 0], s = 1) {
    const g = geo; g.deleteAttribute('uv'); for (const a of Object.keys(g.attributes)) if (a !== 'position' && a !== 'normal') g.deleteAttribute(a); if (g.morphAttributes) g.morphAttributes = {}; g.clearGroups();
    const n = g.attributes.position.count, A = new Float32Array(n * 3); if (Array.isArray(renk)) { g.computeBoundingBox(); const b = g.boundingBox, h = b.max.y - b.min.y || 1; C.set(renk[0]); C2.set(renk[1]); for (let i = 0; i < n; i++) { const k = (g.attributes.position.getY(i) - b.min.y) / h; A[i * 3] = lerp(C.r, C2.r, k); A[i * 3 + 1] = lerp(C.g, C2.g, k); A[i * 3 + 2] = lerp(C.b, C2.b, k); } } else { C.set(renk); for (let i = 0; i < n; i++) { A[i * 3] = C.r; A[i * 3 + 1] = C.g; A[i * 3 + 2] = C.b; } }
    g.setAttribute('color', new THREE.BufferAttribute(A, 3)); if (!g.index) g.setIndex([...Array(n).keys()]);
    if (typeof s === 'number') SS.setScalar(s); else SS.set(...s); g.applyMatrix4(M.compose(V.set(...p), Q.setFromEuler(EU.set(...r)), SS)); this.L.push(g); return this;
  }
  // başka bir yapıyı yerleştir
  koy(y, p = [0, 0, 0], r = [0, 0, 0], s = 1) { if (typeof s === 'number') SS.setScalar(s); else SS.set(...s); const m = new THREE.Matrix4().compose(V.set(...p), Q.setFromEuler(EU.set(...r)), SS); for (const g of y.L) this.L.push(g.clone().applyMatrix4(m)); return this; }
  geo() { const g = this.L.length > 1 ? mergeGeometries(this.L, false) : this.L[0]; this.L = []; return g; }
  mesh(mat, golge = true) { const m = new THREE.Mesh(this.geo(), mat); m.castShadow = golge; m.receiveShadow = true; return m; }
}
// Renk geri gelme: dünya gri başlar, kurtarılan yerlerin çevresinde renk yayılır. uR: [x, z, yarıçap, -]
export const renkU = { uR: { value: Array.from({ length: 10 }, () => new THREE.Vector4(0, 0, -1, 0)) }, uGri: { value: 0 }, uT: { value: 0 }, uP: { value: new THREE.Vector3(0, -99, 0) } };
const kenarKod = (k) => `float kn=pow(1.0-abs(dot(normalize(vViewPosition),normal)),2.6);outgoingLight+=diffuseColor.rgb*kn*${k.toFixed(2)};`;
export function mat(o = {}) {
  const { kenar = 0.35, gri = false, dalga = 0, ...q } = o, m = new THREE.MeshLambertMaterial({ vertexColors: true, ...q });
  m.onBeforeCompile = (s) => {
    s.fragmentShader = s.fragmentShader.replace('#include <opaque_fragment>', kenarKod(kenar) + (gri ? `float rk=0.0;for(int i=0;i<10;i++){float d=distance(vWp.xz,uR[i].xy)+sin(vWp.x*1.3+vWp.z*.9)*.7;rk=max(rk,smoothstep(uR[i].z,uR[i].z-3.0,d)*step(0.0,uR[i].z));}float lu=dot(outgoingLight,vec3(.3,.55,.15));outgoingLight=mix(outgoingLight,vec3(lu*.66,lu*.68,lu*.8)+.05,uGri*(1.0-rk));` : '') + '\n#include <opaque_fragment>');
    if (gri || dalga) { Object.assign(s.uniforms, renkU); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWp;uniform float uT;').replace('#include <project_vertex>', `vec4 wq=vec4(transformed,1.0);\n#ifdef USE_INSTANCING\nwq=instanceMatrix*wq;\n#endif\nvWp=(modelMatrix*wq).xyz;${dalga ? `transformed.x+=sin(uT*1.7+vWp.x*.5+vWp.z*.7)*${dalga.toFixed(3)}*max(0.0,position.y);` : ''}\n#include <project_vertex>`); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vWp;uniform vec4 uR[10];uniform float uGri;uniform vec3 uP;'); if (gri) s.fragmentShader = s.fragmentShader.replace('#include <clipping_planes_fragment>', '#include <clipping_planes_fragment>\nif(vWp.y>uP.y-.35){vec3 ka=uP-cameraPosition;float kl=length(ka);ka/=kl;vec3 kv=vWp-cameraPosition;float kt=dot(kv,ka);if(kt<kl-.9&&kt>0.0){float kp=length(kv-ka*kt);float ks=smoothstep(.75,1.7,kp+(kl-.9-kt<1.0?(1.0-(kl-.9-kt))*.8:0.0));vec2 kq=mod(floor(gl_FragCoord.xy),2.0);float kb=(kq.x*2.0+kq.y*3.0-4.0*kq.x*kq.y+.5)*.25;if(ks<kb*.93+.07)discard;}}'); }
  };
  m.customProgramCacheKey = () => `f${kenar}${gri}${dalga}`; return m;
}
export const MK = mat({ kenar: 0.55 }), MD = mat({ gri: true }), MP = new THREE.MeshPhongMaterial({ vertexColors: true, shininess: 90, specular: '#ffffff' });
export const sil3 = (o) => o.traverse((q) => { if (q.geometry && !q.userData.ortak) q.geometry.dispose(); });
