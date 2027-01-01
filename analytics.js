// Consent is local to this site. The Google tag isn't requested until opt-in.
(() => {
  const {measurement: id, host: site} = document.currentScript.dataset;
  if (!/^G-[A-Z0-9]+$/.test(id) || ![site, 'www.' + site].includes(location.hostname)) return;

  const key = 'analytics-consent-v1';
  const allowed = () => {
    try { return localStorage.getItem(key); } catch { return null; }
  };
  const onGame = !!document.querySelector('#split');
  const onProfile = site === 'yangjingtian.com';
  const disableKey = 'ga-disable-' + id;
  const english = () => document.documentElement.lang === 'en';
  let enabled = false, loaded = false, active = null, startedAt = null;
  let videoSession = false, completed = false;
  const data = window.dataLayer = window.dataLayer || [];
  function tag(){ data.push(arguments); }

  // Apply the same URL limits to global settings, the property and each event.
  const page = {page_location: location.origin + location.pathname, page_referrer: ''};
  try { page.page_referrer = new URL(document.referrer).origin; } catch {}
  function send(name, details = {}) {
    if (enabled) tag('event', name, {send_to: id, ...page, ...details});
  }
  function enable() {
    enabled = true;
    window[disableKey] = false;
    if (loaded) return;
    window.gtag = tag;
    loaded = true;
    const adsOff = {ad_storage:'denied', ad_user_data:'denied', ad_personalization:'denied'};
    tag('consent', 'default', {...adsOff, analytics_storage:'granted'});
    tag('set', {...page});
    tag('js', new Date());
    tag('config', id, {
      allow_google_signals: false,
      allow_ad_personalization_signals: false,
      ...page
    });
    const script = document.createElement('script');
    script.async = true;
    script.src = 'https://www.googletagmanager.com/gtag/js?id=' + id;
    script.referrerPolicy = 'origin';
    document.head.append(script);
  }
  function disable() {
    enabled = false;
    active = startedAt = null;
    videoSession = completed = false;
    window[disableKey] = true;
    // Remove only the Analytics cookies for this property and domain.
    for (const name of ['_ga', '_ga_' + id.slice(2)]) {
      for (const suffix of ['', '; Domain=' + site]) {
        document.cookie = name + '=; Path=/; Max-Age=0' + suffix;
      }
    }
  }

  // Sum the value of time events, then divide by starts for average seconds per round.
  function flush() {
    if (!active || startedAt === null) return;
    const elapsed = Math.max(0, Math.round((performance.now() - startedAt) / 100) / 10);
    startedAt = null;
    if (elapsed > 0) send(active.name + '_play_time', {value: elapsed});
  }
  function resume() {
    if (active && !active.paused && !document.hidden && startedAt === null) startedAt = performance.now();
  }
  window.gameMetrics = (name, state) => {
    if (!enabled || !['blob_arena','nightfall'].includes(name)) return;
    if (state === 'start') {
      flush();
      active = {name, paused: false};
      send(name + '_start');
      resume();
    } else if (active && active.name === name) {
      if (state === 'resume') {
        active.paused = false;
        resume();
      } else {
        flush();
        if (state === 'pause') active.paused = true;
        else {
          if (state === 'end') send(name + '_finish');
          active = null;
        }
      }
    }
  };
  document.addEventListener('visibilitychange', () => document.hidden ? flush() : resume());
  window.addEventListener('pagehide', flush);
  window.addEventListener('pageshow', resume);

  const player = document.querySelector('video');
  if (player) {
    player.addEventListener('playing', () => {
      if (!enabled || videoSession) return;
      videoSession = true;
      send('lesson_start');
    });
    player.addEventListener('ended', () => {
      if (!enabled || !videoSession || completed) return;
      // Reaching the last second by seeking alone isn't a completed lesson.
      let seconds = 0;
      for (let i=0; i<player.played.length; i++) seconds += player.played.end(i) - player.played.start(i);
      if (player.duration > 0 && seconds / player.duration >= 0.95) {
        completed = true;
        send('lesson_complete');
      }
    });
  }

  // Only fixed event names. Never send the caption search box, canvas or player input.
  document.addEventListener('click', e => {
    if (!enabled || !(e.target instanceof Element)) return;
    const link = e.target.closest('a,button');
    if (!link) return;
    if (onProfile) {
      if (link.matches('a.site-link')) send('studio_link_click');
      else if (link.matches('a[href="#work"]')) send('view_work_click');
      else if (link.matches('.project')) send('portfolio_project_open');
      else if (link.matches('a[href^="https://github.com/"]')) send('github_click');
      else if (link.matches('a[download],a[href$=".pdf"]')) send('resume_click');
    } else if (link.matches('a.portfolio')) send('portfolio_link_click');
    else if (link.matches('[data-work="pixel-lab"]')) send('pixel_lab_open');
    else if (link.matches('[data-work="orbit"]')) send('orbit_open');
  }, true);

  const host = document.createElement('div');
  host.id = 'analytics-choice';
  const root = host.attachShadow({mode:'open'});
  root.innerHTML = '<style>' +
    ':host{pointer-events:auto}*{box-sizing:border-box}button{font:600 13px/1.3 system-ui,sans-serif;color:inherit;background:none;border:0;cursor:pointer;padding:9px 6px}button:focus-visible,a:focus-visible{outline:3px solid #4285f4;outline-offset:3px}' +
    '#settings{font-size:13px;font-weight:500;text-decoration:underline;text-underline-offset:3px}#settings:hover{opacity:.8}' +
    '.box{position:fixed;z-index:9999;bottom:18px;left:18px;width:min(345px,calc(100vw - 36px));max-height:90dvh;overflow:auto;border:1px solid #dfe4ee;border-radius:18px;background:#fff;color:#14213d;text-align:left;line-height:1.5;box-shadow:0 10px 44px #07133124;padding:16px;font:14px/1.5 system-ui,sans-serif;letter-spacing:normal;user-select:text}' +
    '.box a{color:#28488d;font-size:12px;white-space:nowrap}.buttons{display:flex;gap:8px;margin-top:12px}.buttons button{flex:1;border-radius:11px;background:#eef1f7;border:1px solid #dae2f0;color:#172c50}.buttons button:hover{background:#dae2f0}.buttons button[aria-pressed=true]{border-color:#28488d}' +
    '@media(max-width:700px){.box{bottom:10px;left:10px;width:calc(100vw - 20px);font-size:13px;padding:12px}.buttons{margin-top:8px}}' +
    (onGame ? '.box{bottom:auto;top:88px;left:12px;width:min(312px,calc(100vw - 24px))}#settings{font-size:12px;color:#57349c;background:white;border-radius:14px;padding:5px 8px}@media(max-width:650px){.box{top:57px}}@media(max-height:530px){.box{top:60px;max-height:58dvh;width:min(310px,50vw)}}' : '') +
    '</style><button id="settings" aria-expanded="false" aria-haspopup="dialog"></button>' +
    '<div class="box" id="box" role="dialog" hidden><span></span> <a href="https://policies.google.com/technologies/partner-sites" rel="noopener noreferrer" target="_blank"></a>' +
    '<div class="buttons"><button id="no"></button><button id="yes"></button></div></div>';
  const panel = root.querySelector('#box');
  const button = root.querySelector('#settings');
  const yes = root.querySelector('#yes'), no = root.querySelector('#no');
  const mount = onGame ? document.querySelector('section') :
    document.querySelector('.footlinks') || document.querySelector('footer');
  (mount || document.body).append(host);
  // Fixed overlays must sit outside the clipped footer and the game's transformed controls.
  const overlay=document.createElement('div');
  overlay.id='analytics-prompt';
  const overlayRoot=overlay.attachShadow({mode:'open'});
  overlayRoot.append(root.querySelector('style').cloneNode(true),panel);
  document.body.append(overlay);
  if (onGame) document.querySelector('#go').addEventListener('click',()=>display(false));
  panel.addEventListener('keydown', e=>{
    if(e.key==='Escape'){e.stopPropagation();display(false);if (manual) button.focus({preventScroll:true});}
  });
  function copy() {
    const en = english();
    button.textContent = en ? 'Analytics settings' : '访问统计设置';
    panel.setAttribute('aria-label',button.textContent);
    panel.querySelector('span').textContent = en ?
      'Allow Google Analytics cookies to measure visits and ' + (onProfile ? 'project clicks' : 'game and video activity') + '? You can change this later.' :
      '允许使用 Google Analytics 和统计 Cookie 了解访问量' + (onProfile ? '和作品点击情况' : '、游戏和视频使用情况') + '吗？可随时更改。';
    panel.querySelector('a').textContent = en ? 'How Google uses data' : '数据说明';
    no.textContent = en ? 'Decline' : '不允许';
    yes.textContent = en ? 'Allow' : '允许';
  }
  function display(open) {
    panel.hidden = !open;
    button.setAttribute('aria-expanded', String(open));
    yes.setAttribute('aria-pressed',String(enabled));
    no.setAttribute('aria-pressed',String(!enabled && allowed()==='no'));
  }
  function choose(value) {
    try { localStorage.setItem(key,value); } catch {}
    if (value === 'yes') enable(); else disable();
    display(false);
    if (manual) button.focus({preventScroll:true});
    manual = false;
  }
  let manual = false;
  no.onclick = () => choose('no');
  yes.onclick = () => choose('yes');
  button.onclick = () => {
    const opening=panel.hidden;
    manual = opening;
    display(opening);
    if(opening) no.focus({preventScroll:true});
  };
  new MutationObserver(copy).observe(document.documentElement,{attributes:true, attributeFilter:['lang']});
  window.addEventListener('storage',e=>{
    if (e.key!==key && e.key!==null) return;
    if (allowed()==='yes') enable(); else disable();
    display(false);
  });
  copy();
  const choice = allowed();
  if (choice==='yes') enable();
  display(!choice && navigator.globalPrivacyControl!==true);
})();
