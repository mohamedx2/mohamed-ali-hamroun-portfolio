import { defineConfig } from 'vite';

// Baraqex JSX: every .tsx file gets `jsx` / `Fragment` injected automatically.
export default defineConfig({
  esbuild: {
    jsxFactory: 'jsx',
    jsxFragment: 'Fragment',
    jsxInject: `import { jsx, Fragment } from 'baraqex';`
  },
  define: {
    'process.env.NODE_ENV': JSON.stringify(process.env.NODE_ENV || 'development'),
    global: 'globalThis'
  },
  optimizeDeps: {
    include: ['baraqex'],
    exclude: ['express', 'mysql2', 'mongodb', 'pg', 'bcryptjs', 'jsonwebtoken', 'cors']
  },
  resolve: {
    mainFields: ['browser', 'module', 'main']
  }
});
