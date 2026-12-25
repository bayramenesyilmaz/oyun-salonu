import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { fileURLToPath } from 'node:url';
const nm = (p) => fileURLToPath(new URL('./node_modules/' + p, import.meta.url));
// Oyunların kaynağı üst klasördeki src'de; paketler bu klasörden gelir (site ile uygulama tek koddan çıkar)
export default defineConfig({ plugins: [react()], resolve: { alias: [{ find: /^three$/, replacement: nm('three/build/three.module.js') }, { find: /^three\/examples\/jsm/, replacement: nm('three/examples/jsm') }], dedupe: ['react', 'react-dom', 'firebase', 'three', '@dimforge/rapier3d-compat', '@fontsource-variable/outfit'] }, server: { fs: { allow: ['../..'] } }, build: { target: 'es2020', chunkSizeWarningLimit: 4000 } });
