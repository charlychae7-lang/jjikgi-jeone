(() => {
// 홈 화면에 앱 추가: 아래쪽 안내 막대와 설치 방법 창.
// 브라우저가 설치 창을 지원하면(https 또는 이 PC의 localhost) 바로 띄우고, 아니면 기기별 방법을 알려 준다.
const KEY = 'app-install-hide';
const HIDE_DAYS = 7;
let deferred = null;

const standalone = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
const hidden = () => { try { return Date.now() < Number(localStorage.getItem(KEY) || 0); } catch { return false; } };
const hide = (days) => { try { localStorage.setItem(KEY, String(Date.now() + days * 864e5)); } catch { /* 저장 못 해도 닫기는 된다 */ } };

const bar = document.createElement('aside');
bar.className = 'install-bar';
bar.setAttribute('aria-label', '홈 화면에 앱 추가');
bar.hidden = true;
bar.innerHTML = `<img src="icon-192.png" alt="">
  <div class="txt"><b>홈 화면에 앱 추가 <span>앱처럼 접속</span></b><small>터치 한 번으로 접속</small></div>
  <button type="button" class="go" data-install>설치하기</button>
  <button type="button" class="x" aria-label="안내 닫기">×</button>`;
document.body.append(bar);
let closed = false;

function update() {
  // <body data-no-install> 인 화면(집중이 필요한 화면 등)에서는 숨긴다
  bar.hidden = closed || standalone() || hidden() || 'noInstall' in document.body.dataset;
  const nav = document.querySelector('[data-bottom-nav], #nav');
  bar.style.bottom = `${(nav?.offsetHeight || 0) + 10}px`;
  document.body.classList.toggle('has-install', !bar.hidden);
}

function help() {
  const ua = navigator.userAgent;
  const ios = /iphone|ipad|ipod/i.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1);
  const steps = /KAKAOTALK/i.test(ua)
    ? ['카카오톡 안에서는 설치할 수 없어요.', '화면의 메뉴(⋮ 또는 공유)에서 「다른 브라우저로 열기」를 눌러요.', '열린 브라우저에서 「설치하기」를 다시 눌러요.']
    : ios ? ['Safari로 이 화면을 열어요.', '공유 버튼(네모에서 위로 향한 화살표)을 눌러요.', '「홈 화면에 추가」를 누르고 「추가」를 눌러요.']
    : /android/i.test(ua) ? ['Chrome으로 이 화면을 열어요.', '오른쪽 위 ⋮ 메뉴를 눌러요.', '「앱 설치」 또는 「홈 화면에 추가」를 눌러요.']
    : ['Chrome이나 Edge로 이 화면을 열어요.', '주소창 오른쪽의 설치 아이콘을 눌러요.', '아이콘이 없으면 메뉴(⋮ 또는 …)에서 「앱 설치」를 찾아요.'];
  document.querySelector('.install-help')?.remove();
  const d = document.createElement('dialog');
  d.className = 'install-help';
  d.innerHTML = `<h3>홈 화면에 추가하는 방법</h3><ol>${steps.map(s => `<li>${s}</li>`).join('')}</ol>
    <button type="button" class="btn">알겠어요</button>`;
  d.querySelector('button').addEventListener('click', () => d.remove());
  d.addEventListener('close', () => d.remove());
  document.body.append(d);
  d.showModal();
}

async function install() {
  if (!deferred) return help();
  const e = deferred; deferred = null; // 설치 창은 한 번만 쓸 수 있다
  e.prompt();
  const { outcome } = await e.userChoice;
  if (outcome === 'accepted') { closed = true; update(); }
}

addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); deferred = e; update(); });
addEventListener('appinstalled', () => { closed = true; hide(365); update(); });
document.addEventListener('click', (e) => {
  if (e.target.closest('[data-install]')) { e.preventDefault(); install(); }
});
bar.querySelector('.x').addEventListener('click', () => { closed = true; hide(HIDE_DAYS); update(); });
new MutationObserver(update).observe(document.body, { attributes: true, attributeFilter: ['data-no-install'] });
addEventListener('hashchange', () => { document.querySelector('.install-help')?.remove(); setTimeout(update, 400); });
addEventListener('resize', update);
setTimeout(update, 600);

})();
