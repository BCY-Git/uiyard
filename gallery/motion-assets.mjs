import {readFile} from 'node:fs/promises';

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
