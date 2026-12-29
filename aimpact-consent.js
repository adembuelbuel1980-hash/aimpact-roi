(() => {
  'use strict';
  const id = document.currentScript.dataset.ga;
  const key = 'aimpact.consent.v1';
  const lifetime = 180 * 86400000;
  const read = () => {
    try {
      const value = JSON.parse(localStorage.getItem(key));
      if (value?.until > Date.now() && typeof value.allow === 'boolean') return value.allow;
    } catch {}
    return null;
  };
  let choice = read();
  let loaded = false;
  const denied = {ad_storage:'denied', ad_user_data:'denied', ad_personalization:'denied', analytics_storage:'denied'};
  function clearCookies() {
    for (const pair of document.cookie.split(';')) {
      const name = pair.split('=')[0].trim();
      if (!/^_ga(?:_[A-Za-z0-9]+)?$/.test(name)) continue;
      for (const domain of ['', '; Domain=aimpact.ch']) {
        document.cookie = name + '=; Max-Age=0; Path=/' + domain;
      }
    }
  }
  function apply() {
    if (choice !== true) {
      if (loaded) {
        window['ga-disable-' + id] = true;
        window.gtag('consent','update', denied);
        window.gtag = undefined;
      }
      try { clearCookies(); } catch {}
      if (loaded) location.reload();
      return;
    }
    if (!id || loaded) return;
    loaded = true;
    window.dataLayer = window.dataLayer || [];
    const tag = window.gtag = function(){ window.dataLayer.push(arguments); };
    tag('consent','default',denied);
    tag('consent','update',{...denied, analytics_storage:'granted'});
    tag('js',new Date());
    tag('config',id,{allow_google_signals:false,allow_ad_personalization_signals:false});
    const script = document.createElement('script');
    script.async = true;
    script.src = 'https://www.googletagmanager.com/gtag/js?id=' + id;
    document.head.append(script);
  }

  const trigger = document.querySelector('[data-cookie-settings]');
  const host = document.createElement('div');
  const slot = document.getElementById('privacy-slot');
  (slot || document.body).append(host);
  const root = host.attachShadow({mode:'open'});
  root.innerHTML = `
    <style>
      :host{all:initial}
      section{box-sizing:border-box;position:fixed;z-index:2147483646;bottom:calc(14px + env(safe-area-inset-bottom));right:14px;width:min(440px,100vw - 28px);max-height:85vh;max-height:85dvh;overflow:auto;background:#131311;color:#f9f6ef;border:1px solid #75603b;border-radius:18px;padding:16px;box-shadow:0 12px 48px #0009;font:15px/1.48 system-ui,sans-serif;text-align:left}
      h2{margin:0;font-size:18px;letter-spacing:-.4px}
      p{margin:6px 0 12px;color:#dedbd4}
      a,.link{color:#efcf89;text-decoration:underline;text-underline-offset:3px}
      div{display:flex;gap:10px}
      button{cursor:pointer;font:inherit}
      div button{flex:1;border:0;background:#efd291;color:#15130e;font-weight:650;border-radius:9px;min-height:46px;padding:7px}
      div button:hover{background:#ffe4ab}
      .link{border:none;background:none;display:block;margin:6px auto -8px;min-height:42px}
      label{display:flex;align-items:center;gap:9px;min-height:44px;margin-bottom:12px}
      input{width:21px;height:21px;accent-color:#e4bd69}
      :focus-visible{outline:3px solid white;outline-offset:3px}
      @media(max-width:380px){section{padding:16px;font-size:14px}}
      section.inline{position:static;width:min(90%,1100px);max-height:none;margin:14px auto;box-shadow:none}
      @media(min-width:900px){
        .inline article{display:grid;grid-template-columns:1fr minmax(288px,32%) auto;gap:18px;align-items:center}
        .inline article p,.inline .link{margin:0}
        .inline h2{margin-bottom:4px}
      }
      [hidden]{display:none!important}
      @media(max-width:360px){section{padding:12px;font-size:13px}div{gap:6px}div button{padding:4px}}
      @media print{section{display:none}}
    </style>
    <section hidden role="dialog" aria-labelledby="title">
      <h2 id="title" tabindex="-1">Cookies bei Aimpact</h2>
      <article>
        <p>Nur mit deiner Zustimmung zählt Google Analytics Aufrufe und Anfragen. Daten können in die USA gelangen. <a href="/datenschutz.html#cookies">Datenschutz</a></p>
        <div><button id="no">Alle ablehnen</button><button id="yes">Alle akzeptieren</button></div>
        <button class="link" id="more">Einstellungen</button>
      </article>
      <aside hidden>
        <p>Wir speichern deine Auswahl für 180 Tage in diesem Browser. Du kannst sie unten auf der Website jederzeit ändern. <a href="/datenschutz.html#cookies">Datenschutz</a></p>
        <label><input type="checkbox">Statistik mit Google Analytics 4</label>
        <div><button id="save">Auswahl speichern</button></div>
        <button class="link" id="back">Zurück</button>
      </aside>
    </section>`;
  const get = selector => root.querySelector(selector);
  const panel = get('section');
  function show(details, focus = true) {
    panel.classList.toggle('inline', Boolean(slot && !focus));
    panel.hidden = false;
    get('article').hidden = details;
    get('aside').hidden = !details;
    get('input').checked = choice === true;
    get('h2').textContent = details ? 'Cookie-Einstellungen' : 'Cookies bei Aimpact';
    if (focus) get('h2').focus({preventScroll:true});
  }
  function close() {
    panel.hidden = true;
    if (document.activeElement === host) trigger.focus({preventScroll:true});
  }
  function save(allow) {
    choice = allow;
    try { localStorage.setItem(key, JSON.stringify({allow,until:Date.now()+lifetime})); } catch {}
    close();
    apply();
  }
  trigger.onclick = () => show(true);
  get('#more').onclick = () => show(true);
  get('#back').onclick = () => show(false);
  get('#no').onclick = () => save(false);
  get('#yes').onclick = () => save(true);
  get('#save').onclick = () => save(get('input').checked);
  panel.onkeydown = e => { if (e.key === 'Escape') close(); };
  function sync() {
    choice = read();
    if (choice === null && id) show(false,false);
    else close();
    apply();
  }
  window.addEventListener('storage', e => { if (!e.key || e.key === key) sync(); });
  window.addEventListener('pageshow', e => { if (e.persisted) sync(); });
  sync();
})();
