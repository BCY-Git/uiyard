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
      <a class="motion-learn-link" href="#motion/${study.id}/${study.effects[0].id}"><span>看制作拆解</span> <span aria-hidden="true">→</span></a>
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
    const card = video.closest('.motion-card');
    const href = '#motion/'+study.id+'/'+study.effects[index].id;
    card.querySelector('.motion-learn-link').href = href;
    card.querySelector('h3 a').href = href;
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
  const choices = study.effects.map(effect =>
    `<button type="button" data-lesson="${effect.id}" aria-controls="lesson-workbench">${effect.name[1]}</button>`
  ).join('');
  return `<section class="motion-edition" aria-labelledby="motion-title" data-study="${study.id}" data-edition="${caseHref==='#press'?'community':'pro'}"><div class="container">
    <nav class="motion-browse" aria-label="按作品浏览动效"><a href="#motion">← 全部动效</a>
      <a href="#motion/${next.id}"><span>下一组</span> · <b>${next.name[1]}</b> →</a></nav>
    <div class="motion-head">
      <div><p class="motion-card-medium">${study.medium[1]}</p><h1 class="motion-work-title" id="motion-title" tabindex="-1">${study.name[1]}</h1><p class="motion-credit">${study.description[1]}</p></div>
      ${study.id==='tidal' ? `<aside class="motion-cost">
        <p class="motion-cost-label">费用示例 · 按 6 秒估算</p>
        <p class="motion-cost-figure"><strong>¥0.063</strong> <span>约为 MiniMax H3 生成同长度视频的 2.1%</span></p>
        <details><summary>这笔费用怎么算？</summary>
          <p>假设已有原画和揭纸模板，用 MiniMax M3 调整动作，共输入 10,000、输出 5,000 tokens。按每百万输入 ¥2.10、输出 ¥8.40 估算，模型费为 ¥0.063。成片在本地导出为 720P MP4。</p><p>用同一张原画调用 MiniMax H3，768P 输出每秒 ¥0.50，6 秒为 ¥3.00。两种做法的模型费之比为 0.063 ÷ 3.00 = 2.1%。</p><p>按 2026 年 12 月 1 日中国大陆 API 公开价测算，仅比较模型调用费。素材、人工和本地渲染用电另计。</p>
          <a href="https://platform.minimax.cn/docs/pricing/overview" target="_blank" rel="noopener noreferrer">MiniMax 官方定价 ↗</a>
        </details>
      </aside>` : ''}
    </div>
    <div class="lesson-picks" role="group" aria-label="选择动效">${choices}</div>
    <div class="lesson-workbench" id="lesson-workbench"></div>
    ${study.id==='tidal' ? `<div class="motion-foot"><a href="${caseHref}">查看原作网站《套色》 <span aria-hidden="true">↗</span></a>
      ${caseHref==='#press'?'<a href="https://github.com/BCY-Git/uiyard/tree/main/motion">获取揭纸模板 ↗</a>':''}</div>` : ''}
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
  unmountMotion = mountLesson(section, findMotionStudy(section.dataset.study));
}
const lessonChapters = [
  {start:0, title:'准备图层'},
  {start:3, title:'编排动作'},
  {start:6, title:'衔接循环'}
];

function lessonSource(study, effect, edition) {
  const plates = {
    umbra:'optics',aperture:'optics',prism:'optics',
    airmail:'printed',loom:'printed','night-line':'printed',
    tea:'still-life',citrus:'still-life',beacon:'rhythm',tempo:'rhythm'
  };
  let file, command;
  if (Object.hasOwn(plates, study.id)) {
    const motionDir = edition === 'pro' ? 'community/motion' : 'motion';
    file = motionDir+'/catalog/'+plates[study.id]+'.mjs';
    command = 'npm ci --prefix '+motionDir+'\nnode '+motionDir+'/catalog/render.mjs '+study.id;
  } else if (edition === 'pro') {
    const files = {'after-hours':'studies/record','alder-ridge':'studies/survey','form-matter':'studies/form',tidal:'studio'};
    file = effect.id === 'paper-peel' ? 'community/motion/assets/paper-peel.mjs' :
      'motion-skill/assets/scenes/'+files[study.id]+'.mjs';
    command = 'npm ci --prefix community/motion\nnode scripts/render-studies.mjs '+study.id;
  } else if (effect.id === 'paper-peel') {
    file = 'motion/assets/paper-peel.mjs';
    command = 'npm ci --prefix motion\npython3 motion/peel.py --art my-art.png --frames 540 --fps 60 --out my-print.mp4';
  } else {
    return '';
  }
  return `<details class="lesson-source"><summary>从源码练习</summary>
    <p>在对应版本的工程根目录运行。渲染需要 Chrome 和 FFmpeg。</p>
    ${edition === 'community' && effect.id === 'paper-peel' ? '<p>将自己的原画放在根目录，命名为 my-art.png。</p>' : ''}
    <p><span>场景文件</span> <code>${file}</code></p>
    <pre><code>${command}</code></pre></details>`;
}

function lessonPlayer(study, effect, edition) {
  const media = workAssets.motion[effect.id];
  const directions = [study.setup, ...effect.steps];
  const steps = lessonChapters.map(({start,title}, index) =>
    `<button type="button" class="lesson-step" data-chapter="${start}" aria-controls="lesson-film">
      <span class="lesson-still" style="background-image:url('${media.steps}');background-position:${index*50}% 50%" aria-hidden="true"></span>
      <span><span class="lesson-step-title"><time>${filmTime(start)}</time> <strong>${title}</strong></span>
      <span class="lesson-direction">${directions[index][1]}</span></span>
    </button>`
  ).join('');
  return `<div class="lesson-stage">
      <video id="lesson-film" data-film="${effect.id}" width="1280" height="720" poster="${media.poster}"
        controls muted playsinline loop preload="none" aria-labelledby="lesson-title"></video>
      <div class="lesson-caption"><div><h2 id="lesson-title">${effect.name[1]}</h2><p>${effect.description[1]}</p></div>
        <button type="button" class="lesson-speed" aria-pressed="false" aria-controls="lesson-film">半速慢放</button></div>
    </div>
    <section class="lesson-guide" aria-labelledby="lesson-guide-title">
      <h2 id="lesson-guide-title" lang="en">How to use</h2>
      <p class="lesson-hint">点击镜头，从这一段开始看。</p>
      <div class="lesson-chapters">${steps}</div>
      <p class="lesson-use">把提示词和自己的参考图一起交给编程助手，按这三个镜头重做。</p>
      <button class="lesson-brief" type="button" data-brief="${effect.id}">复制制作提示词</button>
      <p class="motion-feedback" role="status"></p>
      <textarea class="motion-copy" aria-label="可手动复制的制作需求" rows="5" readonly hidden></textarea>
      ${lessonSource(study,effect,edition)}
    </section>`;
}

function mountLesson(section, study) {
  const picks = [...section.querySelectorAll('[data-lesson]')];
  const workbench = section.querySelector('.lesson-workbench');
  const preference = matchMedia('(prefers-reduced-motion: reduce)');
  let leaveEffect = () => {};
  function select(effect) {
    leaveEffect();
    picks.forEach(pick => pick.setAttribute('aria-pressed',String(pick.dataset.lesson === effect.id)));
    workbench.innerHTML = lessonPlayer(study, effect, section.dataset.edition);
    const video = workbench.querySelector('video');
    const buttons = [...workbench.querySelectorAll('[data-chapter]')];
    const speed = workbench.querySelector('.lesson-speed');
    const feedback = workbench.querySelector('.motion-feedback');
    const field = workbench.querySelector('.motion-copy');
    const listeners = new AbortController();
    const opts = {signal:listeners.signal};
    let inView = false;
    let wantsPlay = !preference.matches;
    let pendingSeek = null;
    let localVideo = null;
    let buffering = false;
    function load() {
      if (!video.hasAttribute('src')) {
        video.preload = 'metadata';
        video.src = workAssets.motion[effect.id].film;
      }
    }
    function play() {
      load();
      video.play().catch(() => {}); // The native play button is available if autoplay is blocked.
    }
    function sync() {
      if (!inView || document.hidden) video.pause();
      else {
        load();
        if (wantsPlay && video.paused) play();
      }
    }
    function markChapter() {
      const current = buttons.filter(button => Number(button.dataset.chapter) <= video.currentTime).length - 1;
      buttons.forEach((btn,i) => {
        if (i === current) btn.setAttribute('aria-current','step');
        else btn.removeAttribute('aria-current');
      });
    }
    video.addEventListener('timeupdate',markChapter,opts);
    video.addEventListener('seeked',markChapter,opts);
    // Some static servers stream MP4s without byte ranges. Only buffer the selected film
    // when a requested chapter falls outside the native seekable ranges.
    async function bufferForSeek() {
      if (buffering) return;
      buffering = true;
      try {
        const response = await fetch(video.currentSrc, {signal:listeners.signal});
        if (!response.ok) throw Error('Video unavailable');
        const file = await response.blob();
        if (listeners.signal.aborted || pendingSeek === null) return;
        localVideo = URL.createObjectURL(file);
        video.src = localVideo;
        video.load();
      } catch {
        if (!listeners.signal.aborted) {
          pendingSeek = null;
          feedback.textContent = '镜头尚未载入，请再点一次。';
        }
      } finally {
        buffering = false;
      }
    }
    function seekChapter() {
      if (pendingSeek === null || video.readyState < 1) return;
      const at = pendingSeek;
      const ranges = video.seekable;
      const reachable = Array.from({length:ranges.length}, (_,i) =>
        ranges.start(i) <= at && ranges.end(i) >= at).some(Boolean);
      if (at > 0 && !localVideo && video.currentSrc.startsWith('http') && !reachable) {
        bufferForSeek();
        return;
      }
      pendingSeek = null;
      video.currentTime = at;
      if (!preference.matches && !document.hidden) play();
    }
    video.addEventListener('loadedmetadata', seekChapter, opts);
    video.addEventListener('play',() => {wantsPlay = true},opts);
    video.addEventListener('pause',() => {
      if (inView && !document.hidden) wantsPlay = false;
    },opts);
    buttons.forEach(button => button.onclick = () => {
      const bounds = video.getBoundingClientRect();
      if (bounds.top < 0 || bounds.bottom > innerHeight) video.scrollIntoView({block:'center',behavior:'instant'});
      if (preference.matches) video.pause();
      pendingSeek = Number(button.dataset.chapter);
      load();
      seekChapter();
    });
    speed.onclick = () => {
      video.defaultPlaybackRate = video.playbackRate = video.playbackRate === .5 ? 1 : .5;
    };
    video.addEventListener('ratechange',()=>speed.setAttribute('aria-pressed',String(video.playbackRate === .5)),opts);
    workbench.querySelector('[data-brief]').onclick = async () => {
      const en = yardLocale.language === 'en';
      const lang = en ? 0 : 1;
      const intro = en ? 'Create a silent 9-second 1280 × 720 film at 60 fps with my artwork. Use CY Motion’s '+effect.name[0]+' as a reference. Keep the artwork and palette.' :
        '请用我提供的素材参考 CY Motion「'+effect.name[1]+'」制作 9 秒静音动效，1280 × 720、60 fps，保留原图的图案和配色。';
      const notes = [study.setup,...effect.steps].map((step,i)=>filmTime(lessonChapters[i].start)+'  '+step[lang]);
      const brief = [intro,...notes,en ? 'Deliver a looping MP4 and the editable source.' : '交付可循环播放的 MP4 和可编辑的工程。'].join('\n');
      try {
        await navigator.clipboard.writeText(brief);
        field.hidden = true;
        feedback.textContent = '已复制制作提示词。';
      } catch {
        feedback.textContent = '请复制下方的制作提示词。';
        field.value = brief;field.hidden = false;field.focus();field.select();
      }
    };
    const observer = new IntersectionObserver(entries => {
      const entry = entries[entries.length-1];
      inView = entry.isIntersecting && entry.intersectionRatio >= .15;
      sync();
    },{threshold:[0,.15]});
    observer.observe(video);
    preference.addEventListener('change',() => {
      wantsPlay = !preference.matches;
      if (!wantsPlay) video.pause();
      sync();
    },opts);
    document.addEventListener('visibilitychange',sync,opts);
    markChapter();
    leaveEffect = () => {
      listeners.abort();observer.disconnect();video.pause();video.removeAttribute('src');video.load();
      if (localVideo) URL.revokeObjectURL(localVideo);
    };
  }
  picks.forEach(pick => pick.onclick = () => {
    const effect = study.effects.find(item => item.id === pick.dataset.lesson);
    if (pick.getAttribute('aria-pressed') === 'true') return;
    history.replaceState(null,'','#motion/'+study.id+'/'+effect.id);
    select(effect);
  });
  const requested = location.hash.split('/')[2];
  select(study.effects.find(item => item.id === requested) || study.effects[0]);
  return () => {leaveEffect();unmountMotion = () => {};};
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
