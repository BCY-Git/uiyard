import {readFile, copyFile, mkdir, writeFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';

export const motionPlaceholder = '__UIYARD_MOTION_MEDIA__';

export async function readMotionLibrary() {
  const studies = JSON.parse(await readFile(new URL('motion-studies.json', import.meta.url), 'utf8'));
  const studioFilms = JSON.parse(await readFile(new URL('studio-films.json', import.meta.url), 'utf8'));
  const english = {};
  const media = [];
  function register([en, zh]) { english[zh] = en; }
  function loadMedia(id) {
    const file = ext => readFile(new URL('media/'+id+ext, import.meta.url), 'base64');
    media.push(Promise.all([file('.jpg'),file('.mp4')]).then(([poster, film])=>[
      id, {poster:'data:image/jpeg;base64,'+poster, film:'data:video/mp4;base64,'+film}
    ]));
  }
  for (const study of studies) {
    [study.name, study.medium, study.description].forEach(register);
    for (const effect of study.effects) {
      [effect.name, effect.description].forEach(register);
      const [en, zh] = effect.name;
      english['复制'+zh+'的制作需求'] = 'Copy the '+en+' brief';
      english['已复制「'+zh+'」的制作需求，可发给制作方。'] = en+' brief copied.';
      english['请复制下方「'+zh+'」的制作需求。'] = 'Copy the '+en+' brief below.';
      loadMedia(effect.id);
    }
  }
  for (const film of studioFilms) {
    [film.name,film.medium,film.description].forEach(register);
    for (const [,en,zh] of film.chapters) register([en,zh]);
    loadMedia(film.id);
  }
  return {studies, studioFilms, motion:Object.fromEntries(await Promise.all(media)), english};
}

// Assemble the same document with embedded films for offline use or file URLs for hosting.
export async function writeMotionEditions(dist, html, motion, offlineMotion = motion) {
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
    writeFile(new URL('index.html',dist), documentWith(offlineMotion)),
    writeFile(new URL('index.html',web), documentWith(external))
  ]);
}
