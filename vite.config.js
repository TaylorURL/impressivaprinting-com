import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { readFileSync } from 'node:fs';
import { fileURLToPath, URL } from 'node:url';

// Vendor code is split from app code so a route change ships only the route. Test order matters:
// lucide-react and react-router both contain "react" in their paths.
function manualChunks(id) {
  if (!id.includes('node_modules')) return undefined;
  if (id.includes('lucide-react')) return 'icons';
  if (id.includes('@supabase')) return 'supabase';
  if (id.includes('react-router') || id.includes('react-dom') || id.includes('scheduler')) {
    return 'react';
  }
  if (/node_modules\/react\//.test(id)) return 'react';
  return 'vendor';
}

// The error reporter is written into index.html as a plain inline script, so it
// runs before the module bundle and still reports a bundle that fails to load.
const REPORTER_TAG = '<script data-inline="/src/services/errors/ErrorReporterService.js"></script>';
const REPORTER_FILE = fileURLToPath(
  new URL('./src/services/errors/ErrorReporterService.js', import.meta.url),
);

function inlineErrorReporter() {
  return {
    name: 'inline-error-reporter',
    transformIndexHtml: {
      order: 'pre',
      handler(html) {
        if (!html.includes(REPORTER_TAG)) throw new Error('index.html lost the error reporter tag');
        const body = readFileSync(REPORTER_FILE, 'utf8')
          .trimEnd()
          .split('\n')
          .map((line) => (line ? '      ' + line : line))
          .join('\n');
        return html.replace(REPORTER_TAG, () => `<script>\n${body}\n    </script>`);
      },
    },
  };
}

export default defineConfig({
  plugins: [inlineErrorReporter(), react()],
  build: {
    // The floor is the oldest browser that can reach the bundle at all, not the newest syntax
    // the code happens to use: the document loads a module script that calls import() and uses
    // an optional catch binding, so Chrome 66, Edge 79, Firefox 67 and Safari 11.1 all get that
    // far. ES2020's own `?.` and `??` postdate every one of them, so naming es2020 here shipped
    // an entry chunk those browsers fetch and cannot parse. Naming the browsers instead makes
    // the build lower that syntax while keeping the dynamic imports the code splitting needs.
    target: ['chrome66', 'edge79', 'firefox67', 'safari11.1'],
    rollupOptions: {
      output: { manualChunks },
    },
  },
  resolve: {
    // One copy of each for the whole graph, so no dependency pulls in a second React or
    // a second Supabase client.
    dedupe: ['react', 'react-dom', 'react-router', 'react-router-dom', '@supabase/supabase-js'],
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
      '@components': fileURLToPath(new URL('./src/components', import.meta.url)),
      '@views': fileURLToPath(new URL('./src/views', import.meta.url)),
      '@constants': fileURLToPath(new URL('./src/constants', import.meta.url)),
      '@context': fileURLToPath(new URL('./src/context', import.meta.url)),
      '@hooks': fileURLToPath(new URL('./src/hooks', import.meta.url)),
      '@utils': fileURLToPath(new URL('./src/utils', import.meta.url)),
    },
  },
});
