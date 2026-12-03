// Shared by the offline community and studio builds.
export function navigation({work,studio=false}) {
  const pro=studio?'#pro/garden/a':'#pro';
  return `<header class="yard-header"><nav class="container yard-nav" aria-label="主导航">
    <a class="yard-brand" href="#home" aria-label="CY Yard"><i aria-hidden="true"></i>CY Yard</a>
    <div class="yard-sections">
      <a class="yard-link" data-nav="motion" href="#motion"><span class="yard-wide" lang="en">CY Motion</span><span class="yard-short">动效</span></a>
      <a class="yard-link" data-nav="cases" href="${work}"><span class="yard-wide">网站设计</span><span class="yard-short">网页</span></a>
    </div>
    <div class="yard-tools">
      <a class="yard-git" href="https://github.com/BCY-Git/uiyard" target="_blank" rel="noopener noreferrer" aria-label="CY Yard on GitHub">
        <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true" fill="currentColor"><path d="M12 .9a11.1 11.1 0 0 0-3.51 21.63c.55.1.76-.24.76-.54v-2.08c-3.09.67-3.74-1.31-3.74-1.31-.5-1.28-1.23-1.62-1.23-1.62-1.01-.69.08-.68.08-.68 1.12.08 1.7 1.14 1.7 1.14.99 1.7 2.59 1.21 3.22.93.1-.72.38-1.21.7-1.49-2.47-.28-5.07-1.24-5.07-5.49 0-1.21.43-2.2 1.14-2.97-.12-.28-.5-1.41.11-2.94 0 0 .93-.3 3.05 1.14a10.7 10.7 0 0 1 5.56 0c2.12-1.44 3.05-1.14 3.05-1.14.61 1.53.23 2.66.11 2.94.71.77 1.14 1.76 1.14 2.97 0 4.26-2.61 5.2-5.09 5.48.4.35.76 1.02.76 2.06v3.06c0 .3.2.65.77.54A11.1 11.1 0 0 0 12 .9Z"/></svg>
        <span>GitHub</span></a>
      <label class="yard-language" translate="no"><span aria-hidden="true" id="language-code">EN</span>
        <select id="yard-language" aria-label="Language / 语言"><option value="en" lang="en">English</option><option value="zh-CN" lang="zh-CN">简体中文</option></select>
      </label>
    </div>
    <a class="yard-pro" data-nav="pro" ${studio?'id="header-pro"':''} href="${pro}"><span class="yard-wide">${studio?'Pro 工作台':'了解 Pro'}</span><span class="yard-short">Pro</span><i aria-hidden="true">↗</i></a>
  </nav></header>`;
}
