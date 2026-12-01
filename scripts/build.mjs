import {build} from 'esbuild';
import {fileURLToPath} from 'node:url';
import {buildAtlas} from '../atlas/build.mjs';
import {navigation} from '../gallery/navigation.mjs';
import {readFile,writeFile,mkdir} from 'node:fs/promises';
const root=new URL('../',import.meta.url);
const read=(name,encoding='utf8')=>readFile(new URL(name,root),encoding);
const media=await Promise.all(['paper-peel','light-sweep','card-float'].map(async id=>[id,{
  poster:'data:image/jpeg;base64,'+await read('gallery/media/'+id+'.jpg','base64'),
  film:'data:video/mp4;base64,'+await read('gallery/media/'+id+'.mp4','base64')
}]));
const literal=value=>JSON.stringify(value).replace(/</g,'\\u003c');
const data='const workAssets='+literal({motion:Object.fromEntries(media)})+';\nconst pressPage='+literal(await read('examples/press/index.html'))+';';
const atlas=await buildAtlas({build,nodeModules:fileURLToPath(new URL('node_modules',root))});
const atlasScript='const atlasData='+literal(atlas)+';\n'+await read('atlas/gallery.js');
const styles=(await read('gallery/home.css'))+'\n'+await read('gallery/motion.css');
const gallery=await read('gallery/motion.js');
const locale='const yardEnglish='+literal(JSON.parse(await read('gallery/english.json')))+';\n'+await read('gallery/locale.js');
const navCSS=await read('gallery/navigation.css')+'\n'+await read('atlas/gallery.css');
const html=(await read('gallery/index.html'))
  .replace('/* EDITION_STYLES */',()=>styles+'\n'+navCSS)
  .replace('<!-- YARD_NAV -->',()=>navigation({work:'#dashboards'}))
  .replace('/* ATLAS_SCRIPT */',()=>atlasScript)
  .replace('/* YARD_LOCALE */',()=>locale)
  .replace('/* EDITION_DATA */',()=>data)
  .replace('/* GALLERY_SCRIPT */',()=>gallery);
await mkdir(new URL('dist/',root),{recursive:true});
const notices='\n<!--\n'+await read('LICENSE')+'\n'+await read('ASSETS.md')+'\n-->\n';
await writeFile(new URL('dist/index.html',root),html+notices);
