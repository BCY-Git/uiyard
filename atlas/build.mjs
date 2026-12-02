import {workflows} from './workflows.mjs';
import {readFile} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import {join} from 'node:path';
const here=new URL('./',import.meta.url);
const read=(path,encoding='utf8')=>readFile(new URL(path,here),encoding);
export async function buildAtlas({build,nodeModules,proRoot=null,covers=true}){
  const catalog=JSON.parse(await read('catalog.json'));
  let models=JSON.parse(await read('models.json')), css=await read('studio.css');
  if(proRoot){
    models={...models,...JSON.parse(await readFile(new URL('studios/models.json',proRoot),'utf8'))};
    css+='\n'+await readFile(new URL('studios/themes.css',proRoot),'utf8');
  }
  catalog.push(...workflows.map(w=>w.meta));
  for(const {meta,model} of workflows)models[meta.id]=model;
  css+='\n'+await read('operations.css');
  const images={};
  for(const {photo} of Object.values(models)){
    if(!photo||Object.hasOwn(images,photo))continue;
    const path=['tidal','bench'].includes(photo)?new URL('materials/'+photo+'.jpg',here):new URL('src/assets/'+photo+'.jpg',proRoot);
    images[photo]='data:image/jpeg;base64,'+await readFile(path,'base64');
  }
  const result=await build({entryPoints:[fileURLToPath(new URL('studio.jsx',here))],bundle:true,write:false,jsx:'automatic',
    minify:true,legalComments:'eof',nodePaths:[nodeModules],platform:'browser',define:{'process.env.NODE_ENV':'"production"'}});
  const posters={};
  if(covers)for(const {id} of catalog)posters[id]='data:image/jpeg;base64,'+await read('covers/'+id+'.jpg','base64');
  const notices=await Promise.all(['react','react-dom','scheduler'].map(async name=>name+'\n'+await readFile(join(nodeModules,name,'LICENSE'),'utf8')));
  const license=[await read('SHADCN-LICENSE'),...notices].join('\n\n');
  return {pro:!!proRoot,catalog,models,images,posters,css,runtime:result.outputFiles[0].text,license};
}
