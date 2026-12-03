import {readFile, copyFile, mkdir, writeFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';

export const motionPlaceholder = '__UIYARD_MOTION_MEDIA__';

export async function readMotionLibrary() {
  const studies = JSON.parse(await readFile(new URL('motion-studies.json', import.meta.url), 'utf8'));
  const studioFilms = JSON.parse(await readFile(new URL('studio-films.json', import.meta.url), 'utf8'));
  const english = {};
  const media = [];
  function register([en, zh]) { english[zh] = en; }
  async function loadMedia(id, withSteps = false) {
    const data = async (suffix, mime) => 'data:' + mime + ';base64,' +
      await readFile(new URL('media/' + id + suffix, import.meta.url), 'base64');
    const [poster, film, steps] = await Promise.all([
      data('.jpg', 'image/jpeg'), data('.mp4', 'video/mp4'),
      withSteps ? data('-steps.jpg', 'image/jpeg') : undefined
    ]);
    return [id, withSteps ? {poster, film, steps} : {poster, film}];
  }
  for (const study of studies) {
    [study.name, study.medium, study.description, study.setup].forEach(register);
    for (const effect of study.effects) {
      [effect.name, effect.description, ...effect.steps].forEach(register);
      media.push(loadMedia(effect.id, true));
    }
  }
  for (const film of studioFilms) {
    [film.name,film.medium,film.description].forEach(register);
    for (const [,en,zh] of film.chapters) register([en,zh]);
    media.push(loadMedia(film.id));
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
    for (const key of Object.keys(assets)) {
      const extension = key === 'film' ? 'mp4' : 'jpg';
      const basename = key === 'steps' ? id + '-steps' : id;
      const source = new URL('media/'+basename+'.'+extension, import.meta.url);
      const version = createHash('sha256').update(assets[key]).digest('hex').slice(0,10);
      item[key] = 'media/'+basename+'-'+version+'.'+extension;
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
