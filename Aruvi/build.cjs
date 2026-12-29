const fs = require('node:fs')
const esbuild = require('esbuild')
const keys = ['shot', 'end', 'corridor', ...Array.from({ length: 8 }, (_, j) => 'editor' + j)]
// WebGL forbids uploads from opaque file origins. Only direct-file previews load this copy.
const inline = Object.fromEntries(
  keys.map((k) => [
    k,
    'data:image/webp;base64,' + fs.readFileSync('assets/' + k + '.webp').toString('base64'),
  ]),
)
fs.mkdirSync('build', { recursive: true })
fs.writeFileSync('build/local-textures.js', 'window.localTextures=' + JSON.stringify(inline))
const config = {
  entryPoints: ['src/main.jsx'],
  bundle: true,
  jsx: 'automatic',
  format: 'iife',
  target: 'es2020',
  minify: true,
  legalComments: 'linked',
  define: { 'process.env.NODE_ENV': '"production"' },
  outfile: 'build/aruvi.js',
}
if (process.argv.includes('--watch')) esbuild.context(config).then((ctx) => ctx.watch())
else esbuild.buildSync(config)
