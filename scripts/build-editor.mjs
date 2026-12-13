import { build } from 'esbuild';
// two pages share the Remotion composition: the video editor and the explainer studio
for (const [entry, out] of [['src/editor/main.tsx', 'public/editor.js'], ['src/editor/studio.tsx', 'public/studio.js']]) {
  await build({
    entryPoints: [entry],
    bundle: true,
    minify: true,
    jsx: 'automatic',
    outfile: out,
    define: { 'process.env.NODE_ENV': '"production"' },
    logLevel: 'warning',
  });
  console.log(`built -> ${out}`);
}
