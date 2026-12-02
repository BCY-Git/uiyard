import {readFile, copyFile, mkdir, writeFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';

export const motionPlaceholder = '__UIYARD_MOTION_MEDIA__';

export async function readMotionLibrary() {
  const studies = JSON.parse(await readFile(new URL('motion-studies.json', import.meta.url), 'utf8'));
  const english = {};
  const media = [];
  function register([en, zh]) { english[zh] = en; }
  for (const study of studies) {
    [study.name, study.medium, study.description].forEach(register);
    for (const effect of study.effects) {
      [effect.name, effect.description].forEach(register);
      const [en, zh] = effect.name;
      english['复制'+zh+'的制作需求'] = 'Copy the '+en+' brief';
      english['已复制「'+zh+'」的制作需求，可发给制作方。'] = en+' brief copied.';
      english['请复制下方「'+zh+'」的制作需求。'] = 'Copy the '+en+' brief below.';
      const file = ext => readFile(new URL('media/'+effect.id+ext, import.meta.url), 'base64');
      media.push(Promise.all([file('.jpg'),file('.mp4')]).then(([poster, film])=>[
        effect.id, {poster:'data:image/jpeg;base64,'+poster, film:'data:video/mp4;base64,'+film}
      ]));
    }
  }
  return {studies, motion:Object.fromEntries(await Promise.all(media)), english};
}

// Assemble the same document with embedded films for offline use or file URLs for hosting.
export async function writeMotionEditions(dist, html, motion) {
  const marker = JSON.stringify(motionPlaceholder);
  if (!html.includes(marker)) throw new Error('Missing motion media placeholder');
  const web = new URL('web/', dist);
  await mkdir(new URL('media/', web), {recursive:true});
  const external = {};
  for (const [id, assets] of Object.entries(motion)) {
    const item = {};
    for (const [key, extension] of [['poster','jpg'],['film','mp4']]) {
      const source = new URL('media/'+id+'.'+extension, import.meta.url);
      const version = createHash('sha256').update(assets[key]).digest('hex').slice(0,10);
      item[key] = 'media/'+id+'-'+version+'.'+extension;
      await copyFile(source, new URL(item[key],web));
    }
    external[id] = item;
  }
  const documentWith = media => html.replace(marker, () => JSON.stringify(media));
  await Promise.all([
    writeFile(new URL('index.html',dist), documentWith(motion)),
    writeFile(new URL('index.html',web), documentWith(external))
  ]);
}
