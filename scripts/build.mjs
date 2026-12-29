import fs from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {build} from 'esbuild';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const dist=path.join(root,'dist');
const src=(...p)=>path.join(root,...p);
const dest=(...p)=>path.join(dist,...p);
async function copy(from,to,options={}){await fs.mkdir(path.dirname(to),{recursive:true});await fs.cp(from,to,{recursive:true,force:true,...options});}
await fs.mkdir(dist,{recursive:true});
// Keep each existing site self-contained and preserve its relative asset paths.
for(const name of ['Kissan','Wedding']){
  await copy(src(name),dest(name.toLowerCase()),{filter:p=>!p.endsWith('Kissan_Immersive_Website_Showreel.mp4')});
}
await fs.mkdir(dest('aruvi','build'),{recursive:true});
for(const name of ['index.html','style.css','phone.css','atelier.css','motion.css','interactive.css','refinements.css']) await copy(src('Aruvi',name),dest('aruvi',name));
await copy(src('Aruvi','assets'),dest('aruvi','assets'),{filter:p=>!p.toLowerCase().endsWith('.png')});
await build({absWorkingDir:src('Aruvi'),entryPoints:['src/main.jsx'],bundle:true,jsx:'automatic',format:'iife',target:'es2020',minify:true,legalComments:'linked',define:{'process.env.NODE_ENV':'"production"'},outfile:dest('aruvi','build','aruvi.js')});
for(const name of ['style.css','scenes.css','mobile.css','app.js','art.js','catalog.js','motion.js','type.js','assets']) await copy(src('Bunzo',name),dest('bunzo',name));
const html=await fs.readFile(src('Bunzo','index.html'),'utf8');
await fs.writeFile(dest('bunzo','index.html'),html.replaceAll('node_modules/lenis/dist/','vendor/lenis/'));
for(const name of ['lenis.css','lenis.min.js']) await copy(src('node_modules','lenis-bunzo','dist',name),dest('bunzo','vendor','lenis',name));
await copy(src('gallery','index.html'),dest('index.html'));
await copy(src('gallery','gallery.css'),dest('gallery.css'));
await copy(src('gallery','favicon.svg'),dest('favicon.svg'));
await copy(src('gallery','images'),dest('images'));
await copy(src('gallery','fonts'),dest('fonts'));
await copy(src('gallery','brand.svg'),dest('brand.svg'));
await build({entryPoints:[src('gallery','main.jsx')],bundle:true,jsx:'automatic',format:'esm',target:'es2020',minify:true,define:{'process.env.NODE_ENV':'"production"'},outfile:dest('gallery-bundle.js')});
for(const rel of ['index.html','kissan/index.html','wedding/index.html','aruvi/index.html','bunzo/index.html','aruvi/build/aruvi.js','bunzo/vendor/lenis/lenis.min.js']) await fs.access(dest(rel));
console.log('Showcase built: gallery + /kissan/ /wedding/ /aruvi/ /bunzo/');