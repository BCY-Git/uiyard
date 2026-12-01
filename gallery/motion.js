'use strict';

const tidalEffects = [
  {id:'paper-peel', name:'揭纸显影', description:'纸角卷起，露出底下的朱红与墨绿。'},
  {id:'light-sweep', name:'光影扫过', description:'一束斜光掠过墨面，照亮印纹。'},
  {id:'card-float', name:'卡片悬浮', description:'版画轻轻离开桌面，投影随高度散开。'}
];

function motionShowcase(standalone, caseHref = '#work/press/a') {
  const heading = standalone ? 'h1' : 'h2';
  const tiles = tidalEffects.map(({id,name,description}) => `
    <figure class="motion-print">
      <video data-film="${id}" poster="${workAssets.motion[id].poster}" muted playsinline loop preload="none"
        width="1280" height="720" aria-label="潮汐帖 · ${name}。 ${description}"></video>
      <figcaption>
        <div><h3>${name}</h3><p>${description}</p></div>
        <button type="button" data-brief="${id}" aria-label="复制${name}的制作需求">复制需求</button>
      </figcaption>
    </figure>`).join('');
  return `<section class="motion-edition" aria-labelledby="motion-title"><div class="container">
    <header class="motion-head">
      <p class="motion-kicker">动效案例库</p>
      <${heading} id="motion-title">潮汐帖</${heading}>
      <p class="motion-credit">同一张版画，三种动效。由我们的 <span lang="en">UIyard Product Motion Skill</span> 制作。</p>
    </header>
    <div class="motion-strip" role="region" aria-label="三种版画动效，可横向浏览" tabindex="0">${tiles}</div>
    <div class="motion-foot"><a href="${caseHref}">查看原作网站《套色》 <span aria-hidden="true">↗</span></a><span class="motion-swipe">左右滑动浏览</span></div>
    <p class="motion-feedback" role="status"></p>
    <textarea class="motion-copy" aria-label="可手动复制的制作需求" rows="3" readonly hidden></textarea>
  </div></section>`;
}

let unmountMotion = () => {};
function mountMotion() {
  unmountMotion();
  const section = document.querySelector('.motion-edition');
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
    video.defaultPlaybackRate = 1.5;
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
      const effect = tidalEffects.find(item => item.id === button.dataset.brief);
      const englishBrief = 'I would like a “'+yardLocale.english(effect.name)+'” film for my product, inspired by Tidal Index. '
        +yardLocale.english(effect.description)+' I will provide the artwork. Please keep its design and colors and deliver a six-second landscape film for silent looping playback.';
      const brief = yardLocale.language==='en' ? englishBrief : '我想给自己的产品做一支「'+effect.name+'」短片，参考 UIyard《潮汐帖》。'
        +'参考动作：'+effect.description+' 我会提供产品原图，希望保留原有图案和配色，交付可在网页静音循环播放的 6 秒横版视频。';
      try {
        await navigator.clipboard.writeText(brief);
        field.hidden = true;
        feedback.textContent = '已复制「'+effect.name+'」的制作需求，可发给制作方。';
      } catch {
        feedback.textContent = '请复制下方「'+effect.name+'」的制作需求。';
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
