import { defineConfig } from 'vite';
import dts from 'vite-plugin-dts';
import { resolve } from 'path';

// Generate both regular and minified builds
export default defineConfig(({ mode }) => {
  const isMinified = mode === 'production-min';
  
  return {
    plugins: [
      dts({
        include: ['src'],
        outDir: 'dist',
        rollupTypes: true,
      }),
    ],
    build: {
      lib: {
        entry: resolve(__dirname, 'src/index.ts'),
        name: 'ChatWidget',
        fileName: () => isMinified ? 'chat-widget.min.js' : 'chat-widget.js',
        formats: ['umd'],
      },
      outDir: 'dist',
      emptyOutDir: false, // Don't clear dist between builds
      sourcemap: true,
      minify: isMinified ? 'terser' : false,
      terserOptions: isMinified ? {
        compress: {
          drop_console: false,
        },
      } : undefined,
    },
  };
});
