import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import fs from 'fs';
import path from 'path';
import {defineConfig} from 'vite';

const ROOT_STATIC_FILES = [
  'worker.js',
  'worker.encoded.js',
  'dashboard.html',
  'subscription.html',
  'portal.html',
  'clash.yml',
  'singbox.json',
  'v.json',
  'version',
  'tailwindcss.js',
  'wrangler.toml',
  '_routes.json',
];

export default defineConfig(() => {
  return {
    plugins: [
      react(),
      tailwindcss(),
      {
        name: 'copy-unbundled-src-assets',
        apply: 'build',
        closeBundle(error?: Error): void {
          if (error) {
            return;
          }
          const distDir = path.resolve(__dirname, 'dist');
          const srcAssets = path.resolve(__dirname, 'src/assets');
          const distAssets = path.resolve(distDir, 'src/assets');
          if (fs.existsSync(distDir) && fs.existsSync(srcAssets)) {
            fs.cpSync(srcAssets, distAssets, {recursive: true, force: true});
          }
          if (fs.existsSync(distDir)) {
            for (const file of ROOT_STATIC_FILES) {
              const srcFile = path.resolve(__dirname, file);
              const dstFile = path.resolve(distDir, file);
              if (fs.existsSync(srcFile)) {
                fs.copyFileSync(srcFile, dstFile);
              }
            }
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
      hmr: process.env.DISABLE_HMR !== 'true',
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
