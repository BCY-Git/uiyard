'use strict';

function findMotionStudy(id) {
  return workAssets.motionStudies.find(study => study.id === id) || workAssets.motionStudies[0];
}

function motionPageTitle(id) {
  const title = 'CY Motion';
  const study = workAssets.motionStudies.find(item => item.id === id);
  return study ? title + ' · ' + atlasText(study.name) : title;
}

function motionCount(studies) {
  const count = studies.reduce((sum, study) => sum + study.effects.length, 0);
  return `<span>${studies.length}</span> <span>组作品</span> · <span>${count}</span> <span>支短片</span>`;
}

function filmTime(seconds) {
  return Math.floor(seconds / 60) + ':' + String(Math.floor(seconds % 60)).padStart(2, '0');
}

function studioFilmShelf() {
  const films = workAssets.studioFilms.map(film => {
    const chapters = film.chapters.map(([seconds, , zh]) => {
      return `<button type="button" data-seek="${seconds}" aria-controls="studio-${film.id}"><time>${filmTime(seconds)}</time> <span>${zh}</span></button>`;
    }).join('');
    return `<article class="studio-film" data-studio-film="${film.id}">
      <video controls muted playsinline preload="none" width="${film.width}" height="${film.height}"
        poster="${workAssets.motion[film.id].poster}" id="studio-${film.id}" aria-labelledby="film-name-${film.id}"></video>
      <div class="studio-meta"><span>${film.medium[1]}</span><span aria-hidden="true">/</span><time>${filmTime(film.duration)}</time></div>
      <h3 id="film-name-${film.id}">${film.name[1]}</h3><p>${film.description[1]}</p>
      <div class="studio-chapters" role="group" aria-label="跳到镜头">${chapters}</div>
    </article>`;
  }).join('');
  return `<section class="studio-program" aria-labelledby="studio-title">
    <div class="studio-heading"><h2 id="studio-title">完整短片</h2></div>
    <div class="studio-films">${films}</div>
  </section>`;
}

function mountStudioFilms(section, signal) {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const options = {signal};
  const players = [...section.querySelectorAll('.studio-film video')];
  for (const video of players) {
    const card = video.closest('.studio-film');
    const media = workAssets.motion[card.dataset.studioFilm];
    let visible = false;
    let autoplay = !reduce.matches;
    let pendingSeek = null;
    function load() {
      if (!video.hasAttribute('src')) video.src = media.film;
    }
    function play() {
      load();
      video.play().catch(() => {}); // Native controls remain available if autoplay is blocked.
    }
    function sync() {
      if (!visible || document.hidden) {
        if (!video.muted) autoplay = false;
        video.pause();
      } else {
        load();
        if (autoplay && video.muted && !video.ended) play();
      }
    }
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting && entry.intersectionRatio >= .2;
      sync();
    }, {threshold:[0,.2]});
    video.addEventListener('pause', () => {
      if (visible && !document.hidden) autoplay = false;
    }, options);
    video.addEventListener('play', () => { autoplay = true; }, options);
    video.addEventListener('volumechange', () => {
      if (!video.muted) players.forEach(other => { if (other !== video) other.muted = true; });
    }, options);
    video.addEventListener('loadedmetadata', () => {
      if (pendingSeek !== null) { video.currentTime = pendingSeek; pendingSeek = null; }
    }, options);
    card.querySelectorAll('[data-seek]').forEach(button => {
      button.addEventListener('click', () => {
        const at = Number(button.dataset.seek);
        load();
        if (video.readyState >= 1) video.currentTime = at;
        else pendingSeek = at;
        play();
      }, options);
    });
    document.addEventListener('visibilitychange', sync, options);
    reduce.addEventListener('change', () => {
      autoplay = !reduce.matches;
      if (reduce.matches) video.pause();
      sync();
    }, options);
    observer.observe(video);
    signal.addEventListener('abort', () => {
      observer.disconnect(); video.pause(); video.removeAttribute('src'); video.load();
    }, {once:true});
  }
}

function motionOverview() {
  const studies = workAssets.motionStudies;
  const cards = studies.map(study => {
    const playerId = 'preview-' + study.id;
    const effects = study.effects.map((effect, index) =>
      `<button type="button" data-effect="${index}" id="pick-${effect.id}" aria-controls="${playerId}"
        aria-pressed="${index === 0}">${effect.name[1]}</button>`
    ).join('');
    return `<article class="motion-card" data-series="${study.id}" aria-labelledby="series-${study.id}">
      <div class="motion-frame">
        <video id="${playerId}" width="1280" height="720" muted playsinline loading="lazy" preload="none"
          poster="${workAssets.motion[study.effects[0].id].poster}"
          aria-labelledby="series-${study.id} pick-${study.effects[0].id}"></video>
        <button class="motion-toggle" type="button" aria-controls="${playerId}" aria-describedby="series-${study.id}" aria-label="播放"><i aria-hidden="true"></i></button>
      </div>
      <header><span class="motion-card-medium">${study.medium[1]}</span>
        <h3 id="series-${study.id}"><a href="#motion/${study.id}">${study.name[1]} <span aria-hidden="true">↗</span></a></h3></header>
      <div class="motion-picks" role="group" aria-labelledby="series-${study.id}">${effects}</div>
    </article>`;
  }).join('');
  return `<section class="motion-edition motion-overview" aria-labelledby="motion-title"><div class="container">
    <header class="motion-intro"><h1 id="motion-title" lang="en" tabindex="-1">CY Motion</h1></header>
    ${studioFilmShelf()}
    <div class="study-heading"><h2>动效习作</h2><p>${motionCount(studies)}</p></div>
    <div class="motion-collection">${cards}</div>
  </div></section>`;
}

function mountMotionOverview(section) {
  const preference = matchMedia('(prefers-reduced-motion: reduce)');
  const listeners = new AbortController();
  const options = {signal: listeners.signal};
  mountStudioFilms(section, listeners.signal);
  const previews = new Map();
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      const preview = previews.get(entry.target);
      preview.visible = entry.isIntersecting && entry.intersectionRatio >= .15;
      sync(preview);
    }
  }, {threshold: [0, .15]});

  function showPlayback(preview, enabled) {
    preview.enabled = enabled;
    preview.toggle.dataset.playing = String(enabled);
    // The existing locale observer translates the new label when the language is English.
    preview.toggle.setAttribute('aria-label', enabled ? '暂停' : '播放');
  }

  function sync(preview) {
    const {video, study, index} = preview;
    const revision = ++preview.revision;
    if (!preview.visible || document.hidden) {
      video.pause();
      return;
    }
    const media = workAssets.motion[study.effects[index].id];
    if (!preview.enabled) {
      video.pause();
      return;
    }
    if (!video.hasAttribute('src')) video.src = media.film;
    if (video.paused) video.play().catch(error => {
      if (!listeners.signal.aborted && revision === preview.revision && error.name !== 'AbortError') {
        showPlayback(preview, false);
      }
    });
  }

  function select(preview, index) {
    const {video, study, picks} = preview;
    preview.index = index;
    video.pause();
    video.removeAttribute('src');
    video.poster = workAssets.motion[study.effects[index].id].poster;
    video.load();
    video.setAttribute('aria-labelledby', 'series-' + study.id + ' ' + picks[index].id);
    picks.forEach((pick, i) => pick.setAttribute('aria-pressed', String(i === index)));
    sync(preview);
  }

  for (const card of section.querySelectorAll('.motion-card')) {
    const study = findMotionStudy(card.dataset.series);
    const video = card.querySelector('video');
    const toggle = card.querySelector('.motion-toggle');
    const picks = [...card.querySelectorAll('[data-effect]')];
    const preview = {study, video, toggle, picks, index: 0, revision: 0, visible: false};
    previews.set(video, preview);
    video.muted = true;
    video.defaultPlaybackRate = video.playbackRate = study.id === 'tidal' ? 1.5 : 1;
    showPlayback(preview, !preference.matches);
    video.addEventListener('ended', () => select(preview, (preview.index + 1) % picks.length), options);
    picks.forEach((pick, index) => pick.addEventListener('click', () => {
      if (index !== preview.index) select(preview, index);
    }, options));
    toggle.addEventListener('click', () => {
      showPlayback(preview, !preview.enabled);
      sync(preview);
    }, options);
    observer.observe(video);
  }

  document.addEventListener('visibilitychange', () => previews.forEach(sync), options);
  preference.addEventListener('change', () => previews.forEach(preview => {
    showPlayback(preview, !preference.matches);
    sync(preview);
  }), options);
  unmountMotion = () => {
    listeners.abort();
    observer.disconnect();
    for (const video of previews.keys()) {
      video.pause();
      if (video.hasAttribute('src')) {
        video.removeAttribute('src');
        video.load();
      }
    }
    unmountMotion = () => {};
  };
}

function motionShowcase(id, caseHref = '#work/press/a') {
  const studies = workAssets.motionStudies;
  const position = studies.findIndex(item => item.id === id);
  if (position < 0) return motionOverview();
  const study = studies[position];
  const next = studies[(position + 1) % studies.length];
  const tiles = study.effects.map(effect => {
    const {id, name:[,name], description:[,description]} = effect;
    return `<figure class="motion-print">
      <video data-film="${id}" poster="${workAssets.motion[id].poster}" muted playsinline loop preload="none"
        width="1280" height="720" aria-labelledby="title-${id}" aria-describedby="desc-${id}"></video>
      <figcaption>
        <div><h3 id="title-${id}">${name}</h3><p id="desc-${id}">${description}</p></div>
        <button type="button" data-brief="${id}" aria-label="复制${name}的制作需求">复制需求</button>
      </figcaption>
    </figure>`;
  }).join('');
  return `<section class="motion-edition" aria-labelledby="motion-title" data-study="${study.id}"><div class="container">
    <nav class="motion-browse" aria-label="按作品浏览动效"><a href="#motion">← 全部动效</a>
      <a href="#motion/${next.id}"><span>下一组</span> · <b>${next.name[1]}</b> →</a></nav>
    <div class="motion-head">
      <div><p class="motion-card-medium">${study.medium[1]}</p><h1 class="motion-work-title" id="motion-title" tabindex="-1">${study.name[1]}</h1><p class="motion-credit">${study.description[1]}</p></div>
      ${study.id==='tidal' ? `<aside class="motion-cost">
        <p class="motion-cost-label">6 秒商品动效 · 模型费估算</p>
        <p class="motion-cost-figure"><strong>¥0.063</strong> <span>约为 MiniMax H3 生成同长度视频的 2.1%</span></p>
        <details><summary>这笔费用怎么算？</summary>
          <p>假设已有原画和揭纸模板，用 MiniMax M3 调整动作，共输入 10,000、输出 5,000 tokens。按每百万输入 ¥2.10、输出 ¥8.40 估算，模型费为 ¥0.063。成片在本地导出为 720P MP4。</p><p>用同一张原画调用 MiniMax H3，768P 输出每秒 ¥0.50，6 秒为 ¥3.00。两种做法的模型费之比为 0.063 ÷ 3.00 = 2.1%。</p><p>按 2026 年 12 月 1 日中国大陆 API 公开价测算，仅比较模型调用费。素材、人工和本地渲染用电另计。</p>
          <a href="https://platform.minimax.cn/docs/pricing/overview" target="_blank" rel="noopener noreferrer">MiniMax 官方定价 ↗</a>
        </details>
      </aside>` : ''}
    </div>
    <div class="motion-strip" role="region" aria-label="动效短片，可横向浏览" tabindex="0">${tiles}</div>
    <div class="motion-foot">
      ${study.id==='tidal' ? `<a href="${caseHref}">查看原作网站《套色》 <span aria-hidden="true">↗</span></a>` : ''}
      ${caseHref==='#press'&&study.id==='tidal'?'<a href="https://github.com/BCY-Git/uiyard/tree/main/motion">获取揭纸模板 ↗</a>':''}
      <span class="motion-swipe">左右滑动浏览</span>
    </div>
    <p class="motion-feedback" role="status"></p>
    <textarea class="motion-copy" aria-label="可手动复制的制作需求" rows="3" readonly hidden></textarea>
  </div></section>`;
}

let unmountMotion = () => {};
function mountMotion() {
  unmountMotion();
  const section = document.querySelector('.motion-edition');
  if (!section) return;
  if (section.classList.contains('motion-overview')) {
    mountMotionOverview(section);
    return;
  }
  const study = findMotionStudy(section.dataset.study);
  const videos = [...section.querySelectorAll('video')];
  const feedback = section.querySelector('.motion-feedback');
  const field = section.querySelector('.motion-copy');
  const preference = matchMedia('(prefers-reduced-motion: reduce)');
  const visible = new Set();
  let mounted = true;
  function sync() {
    for (const video of videos) {
      if (document.hidden || !visible.has(video)) {
        video.pause();
        continue;
      }
      if (!video.hasAttribute('src')) video.src = workAssets.motion[video.dataset.film].film;
      if (!video.controls && video.paused) video.play().catch(error => {
        if (!mounted || error.name === 'AbortError') return;
        video.controls = true;
        if (error.name !== 'NotAllowedError') {
          feedback.textContent = '视频暂时无法播放，可使用画面上的播放控件重试。';
        }
      });
    }
  }
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (entry.isIntersecting && entry.intersectionRatio >= 0.2) visible.add(entry.target);
      else visible.delete(entry.target);
    }
    sync();
  }, {threshold:[0,0.2]});
  for (const video of videos) {
    video.defaultPlaybackRate = study.id === 'tidal' ? 1.5 : 1;
    video.playbackRate = video.defaultPlaybackRate;
    video.muted = true;
    video.controls = preference.matches;
    observer.observe(video);
  }
  const onPreference = () => {
    for (const video of videos) {
      video.controls = preference.matches;
      if (preference.matches) video.pause();
    }
    sync();
  };
  preference.addEventListener('change', onPreference);
  document.addEventListener('visibilitychange', sync);

  for (const button of section.querySelectorAll('[data-brief]')) {
    button.onclick = async () => {
      const effect = study.effects.find(item => item.id === button.dataset.brief);
      const [enName, zhName] = effect.name;
      const brief = yardLocale.language === 'en'
        ? 'I would like a “'+enName+'” film inspired by CY Yard’s '+study.name[0]+'. '+effect.description[0]+' I will provide the artwork. Keep its design and colors and deliver a six-second landscape film for silent looping playback.'
        : '我想参考 CY Yard《'+study.name[1]+'》制作一支「'+zhName+'」短片。动作参考：'+effect.description[1]+' 我会提供原始素材，请保留图案和配色，交付可在网页静音循环播放的 6 秒横版视频。';
      try {
        await navigator.clipboard.writeText(brief);
        field.hidden = true;
        feedback.textContent = '已复制「'+zhName+'」的制作需求，可发给制作方。';
      } catch {
        feedback.textContent = '请复制下方「'+zhName+'」的制作需求。';
        field.value = brief;
        field.hidden = false;
        field.focus();
        field.select();
      }
    };
  }
  unmountMotion = () => {
    mounted = false;
    observer.disconnect();
    preference.removeEventListener('change', onPreference);
    document.removeEventListener('visibilitychange', sync);
    videos.forEach(video => video.pause());
    unmountMotion = () => {};
  };
}
function motionLanding() {
  const studies=workAssets.motionStudies;
  const first=studies.find(item=>item.id==='after-hours')||studies[0];
  const ordered=[first,...studies.filter(item=>item!==first)];
  const choices=ordered.map(study=>{
    const poster=workAssets.motion[study.effects[0].id].poster;
    return `<button type="button" class="reel-choice" data-reel="${study.id}" aria-pressed="${study===first}" aria-controls="reel-player">
      <img src="${poster}" width="84" height="48" alt=""><span><strong>${study.name[1]}</strong><small>${study.medium[1]}</small></span></button>`;
  });
  return `<section class="reel-cover" data-first="${first.id}" aria-labelledby="reel-title"><div class="reel-inside">
    <div class="reel-feature"><header class="reel-copy">
      <p class="reel-byline">原创动效案例</p>
      <h1 id="reel-title" lang="en">CY Motion</h1>
      <p class="reel-description">一张原画，三种动法。用文本模型编排动作，在本地导出短片，省下按秒生成视频的费用。</p>
      <a class="reel-enter" href="#motion"><span>浏览全部动效</span><span aria-hidden="true">→</span></a>
    </header>
    <figure class="reel-stage"><div class="reel-screen"><video id="reel-player" muted playsinline loop preload="none" width="1280" height="720" aria-labelledby="reel-caption" poster="${workAssets.motion[first.effects[0].id].poster}"></video></div>
      <figcaption><a id="reel-caption" href="#motion/${first.id}"><b>${first.name[1]}</b><span aria-hidden="true"> / </span><span data-effect-name>${first.effects[0].name[1]}</span> <span aria-hidden="true">↗</span></a>
      <button type="button" class="reel-play" aria-controls="reel-player"><i aria-hidden="true"></i><span>播放</span></button></figcaption>
    </figure></div>
    <div class="reel-program"><div class="reel-program-head"><h2>切换作品</h2><p>${motionCount(studies)}</p></div>
      <div class="reel-choices" role="group" aria-label="切换作品">${choices.slice(0,4).join('')}</div>
      ${choices.length>4?`<details class="reel-more"><summary><span>更多预览</span> <span>(${choices.length-4})</span></summary>
        <div class="reel-choices" role="group" aria-label="更多预览">${choices.slice(4).join('')}</div></details>`:''}</div>
    ${studioFilmShelf()}
  </div></section>
  <section class="reel-web"><div><h2><a href="#library">网站设计案例库</a></h2><p>体验网站前台、配套后台和业务组件。</p></div>
    <div class="reel-web-links"><a href="#library">浏览网站设计 <span aria-hidden="true">↗</span></a><a href="#dashboards">后台管理 <span aria-hidden="true">↗</span></a></div></section>`;
}

function mountReel() {
  unmountMotion();
  const cover=document.querySelector('.reel-cover');
  const listeners = new AbortController();
  mountStudioFilms(cover, listeners.signal);
  const video=cover.querySelector('video'), toggle=cover.querySelector('.reel-play');
  const caption=cover.querySelector('#reel-caption'), choices=[...cover.querySelectorAll('[data-reel]')];
  const preference=matchMedia('(prefers-reduced-motion: reduce)');
  let wantsPlay=!preference.matches, inView=false, disposed=false, revision=0, film;
  function reflect(){
    toggle.dataset.playing=String(!video.paused);
    toggle.querySelector('span').textContent=yardLocale.language==='en'?(video.paused?'Play':'Pause'):(video.paused?'播放':'暂停');
  }
  function sync(){
    const request=++revision;
    if(!wantsPlay||!inView||document.hidden){video.pause();reflect();return}
    if(!video.hasAttribute('src'))video.src=film.film;
    video.play().catch(error=>{
      if(!disposed&&request===revision&&error.name!=='AbortError'){wantsPlay=false;reflect()}
    });
  }
  function select(study){
    const effect=study.effects[0];
    ++revision;video.pause();video.removeAttribute('src');
    film=workAssets.motion[effect.id];video.poster=film.poster;video.load();
    video.defaultPlaybackRate=video.playbackRate=study.id==='tidal'?1.5:1;
    const lang=yardLocale.language==='en'?0:1;
    caption.href='#motion/'+study.id;caption.querySelector('b').textContent=study.name[lang];
    caption.querySelector('[data-effect-name]').textContent=effect.name[lang];
    for(const b of choices)b.setAttribute('aria-pressed',String(b.dataset.reel===study.id));
    sync();
  }
  choices.forEach(b=>{b.onclick=()=>{if(b.getAttribute('aria-pressed')!=='true')select(findMotionStudy(b.dataset.reel))}});
  toggle.onclick=()=>{wantsPlay=video.paused;sync()};
  function language(){
    const study=findMotionStudy(choices.find(b=>b.getAttribute('aria-pressed')==='true').dataset.reel);
    const lang=yardLocale.language==='en'?0:1;
    caption.querySelector('b').textContent=study.name[lang];caption.querySelector('[data-effect-name]').textContent=study.effects[0].name[lang];reflect();
  }
  function reduced(){wantsPlay=!preference.matches;sync()}
  video.addEventListener('play',reflect);video.addEventListener('pause',reflect);
  document.addEventListener('yardlanguagechange',language);
  document.addEventListener('visibilitychange',sync);preference.addEventListener('change',reduced);
  const observer=new IntersectionObserver(entries=>{inView=entries.at(-1).isIntersecting;sync()});
  select(findMotionStudy(cover.dataset.first));observer.observe(video);
  unmountMotion=()=>{
    listeners.abort();
    disposed=true;observer.disconnect();video.pause();video.removeAttribute('src');video.load();
    document.removeEventListener('yardlanguagechange',language);document.removeEventListener('visibilitychange',sync);
    preference.removeEventListener('change',reduced);unmountMotion=()=>{};
  };
}
