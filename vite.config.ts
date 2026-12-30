import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import fs from 'fs';
import path from 'path';
import {defineConfig} from 'vite';

export default defineConfig(() => {
  return {
    base: './',
    plugins: [
      react(),
      tailwindcss(),
      // Copies src/assets into dist/ so root-relative URLs like
      // "/src/assets/images/..." (e.g. generate_image output) still resolve
      // in production builds. Do not remove.
      {
        name: 'copy-unbundled-src-assets',
        apply: 'build',
        closeBundle(error?: Error): void {
          if (error) {
            return;
          }
          const distDir = path.resolve(__dirname, 'dist');
          if (!fs.existsSync(distDir)) {
            return;
          }
          const srcAssets = path.resolve(__dirname, 'src/assets');
          const distAssets = path.resolve(distDir, 'src/assets');
          if (fs.existsSync(srcAssets)) {
            fs.cpSync(srcAssets, distAssets, {recursive: true, force: true});
          }
          const rootGamesJson = path.resolve(__dirname, 'games.json');
          if (fs.existsSync(rootGamesJson)) {
            fs.copyFileSync(rootGamesJson, path.resolve(distDir, 'games.json'));
          }
          const rootGamesDir = path.resolve(__dirname, 'games');
          if (fs.existsSync(rootGamesDir)) {
            fs.cpSync(rootGamesDir, path.resolve(distDir, 'games'), {recursive: true, force: true});
          }
          const rootWallpapersJson = path.resolve(__dirname, 'wallpapers.json');
          if (fs.existsSync(rootWallpapersJson)) {
            fs.copyFileSync(rootWallpapersJson, path.resolve(distDir, 'wallpapers.json'));
          }
          const rootWallpapersDir = path.resolve(__dirname, 'wallpapers');
          if (fs.existsSync(rootWallpapersDir)) {
            fs.cpSync(rootWallpapersDir, path.resolve(distDir, 'wallpapers'), {recursive: true, force: true});
          }
          const rootAnimatedWallpapersDir = path.resolve(__dirname, 'animated-wallpapers');
          if (fs.existsSync(rootAnimatedWallpapersDir)) {
            fs.cpSync(rootAnimatedWallpapersDir, path.resolve(distDir, 'animated-wallpapers'), {
              recursive: true,
              force: true,
            });
          }
          const rootCoiSw = path.resolve(__dirname, 'coi-serviceworker.js');
          if (fs.existsSync(rootCoiSw)) {
            fs.copyFileSync(rootCoiSw, path.resolve(distDir, 'coi-serviceworker.js'));
          }
        },
      },
    ],
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    server: {
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modify—file watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
