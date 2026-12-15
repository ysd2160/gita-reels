import { build } from 'esbuild';
// the video editor page (uses the same Remotion composition as the final render)
await build({
  entryPoints: ['src/editor/main.tsx'],
  bundle: true,
  minify: true,
  jsx: 'automatic',
  outfile: 'public/editor.js',
  define: { 'process.env.NODE_ENV': '"production"' },
  logLevel: 'warning',
});
console.log('built -> public/editor.js');
