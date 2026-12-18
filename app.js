/* 찍기 전에 — 광명 재개발·재건축 길잡이. 모든 기록은 이 기기에만 저장됩니다. */
(() => {
'use strict';
const Z = window.ZONES, G = window.GUIDE, M = window.MANUAL, S = Z.src;
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

/* ---------- 저장 ---------- */
const KEY = 'jjikgi-v1';
const blank = () => ({zone:'', role:'o', big:false, docs:{}, calc:{}, picks:{}, mine:[], dates:[], book:{}, chk:{}, cards:[], gate:{}, fix:{}});
const CB = {id:'', r:'', t:'', s:1, made:'', qs:[], ask:'', sent:'', due:'', ans:'', ok:{}, note:'', end:'', a:'', b:'', n:'', round:1, log:[]}; // 문제 카드
let st = blank(), canSave = true;
function load(o) {
  const b = blank();
  if (!o || typeof o !== 'object' || Array.isArray(o)) return b;
  const obj = v => (v && typeof v === 'object' && !Array.isArray(v)) ? v : {};
  if (Z.list.some(z => z.id === o.zone)) b.zone = o.zone;
  if (['o','t','s'].includes(o.role)) b.role = o.role;
  b.big = !!o.big; b.docs = obj(o.docs); b.calc = obj(o.calc); b.picks = obj(o.picks); b.book = obj(o.book); b.chk = obj(o.chk);
  b.gate = obj(o.gate);
  for (const [k, v] of Object.entries(obj(o.fix))) if (Z.list.some(z => z.id === k) && v && typeof v === 'object') {
    const f = {}; if (Number.isInteger(v.cur) && v.cur >= 0 && v.cur <= 10) f.cur = v.cur; if (['재건축','재개발','소규모'].includes(v.k)) f.k = v.k; if (['조합','신탁','공공'].includes(v.way)) f.way = v.way;
    if (Object.keys(f).length) b.fix[k] = f; }
  b.cards = (Array.isArray(o.cards) ? o.cards : []).filter(c => c && typeof c === 'object' && /^[a-z0-9]+$/.test(c.id) && typeof c.t === 'string').slice(0, 100).map(c => {
    const n = {...CB}; for (const k in CB) if (typeof c[k] === typeof CB[k]) n[k] = c[k];
    n.s = Math.min(5, Math.max(1, Math.round(n.s) || 1)); n.ok = obj(c.ok); n.qs = (Array.isArray(c.qs) ? c.qs : []).filter(x => typeof x === 'string').slice(0, 10);
    n.log = (Array.isArray(c.log) ? c.log : []).filter(l => l && isDay(l.d) && typeof l.t === 'string').slice(-60); return n; });
  b.mine = Array.isArray(o.mine) ? o.mine.filter(x => typeof x === 'string').slice(0, 100) : [];
  b.dates = Array.isArray(o.dates) ? o.dates.filter(d => d && isDay(d.due) && typeof d.title === 'string').map(d => ({id:String(d.id), type:String(d.type || 'etc'), title:d.title, due:d.due, note:String(d.note || '')})) : [];
  return b;
}
function save() { try { localStorage.setItem(KEY, JSON.stringify(st)); } catch { if (canSave) toast('이 브라우저에는 저장되지 않아요. 창을 닫으면 기록이 사라집니다.'); canSave = false; } }

/* ---------- 날짜 (현지 시간 기준) ---------- */
const DAY = /^\d{4}-\d{2}-\d{2}$/;
function isDay(s) { if (!DAY.test(s || '')) return false; const [y, m, d] = s.split('-').map(Number), t = new Date(y, m - 1, d); return t.getMonth() === m - 1 && t.getDate() === d; }
const toD = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
const toS = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const addDays = (s, n) => { const d = toD(s); d.setDate(d.getDate() + n); return toS(d); };
const addMonths = (s, n) => { const d = toD(s), day = d.getDate(); d.setDate(1); d.setMonth(d.getMonth() + n); d.setDate(Math.min(day, new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate())); return toS(d); };
const today = () => toS(new Date());
const left = s => Math.round((toD(s) - toD(today())) / 864e5);
const kday = s => { const d = toD(s); return `${d.getFullYear()}년 ${d.getMonth() + 1}월 ${d.getDate()}일 (${'일월화수목금토'[d.getDay()]})`; };
const dday = n => n === 0 ? '오늘' : n > 0 ? `${n}일 남음` : `${-n}일 지남`;

/* ---------- 공통 조각 ---------- */
const zone = () => { const z = Z.list.find(x => x.id === st.zone), f = z && st.fix[z.id]; return f ? {...z, ...f, fixed: true} : z; }; // 사용자가 고친 단계·방식을 얹는다
const ROLE = {o:'집·땅 소유주', t:'세입자', s:'상가'};
const tag = lv => `<span class="tag t-${({확정:'a',보도:'b',추정:'c',주장:'d'})[lv]}">${lv}</span>`;
const srcLink = k => S[k] ? `<a href="${S[k][2]}" target="_blank" rel="noopener">${esc(S[k][0])}${S[k][1] ? ', ' + esc(S[k][1]) : ''}</a>` : '';
const lead = z => z.to ? z.to : z.cur === null || z.id === 'none' ? '(동의서나 안내문을 보낸 단체 이름)' : z.way === '신탁' || z.way === '공공' ? `${z.agent} (사업시행자)` : z.cur !== null && z.cur < 3 ? '추진위원회(준비 모임)' : '조합';
const ul = (a, c = '') => a.length ? `<ul class="${c}">${a.map(x => `<li>${esc(x)}</li>`).join('')}</ul>` : '';
const back = (h, t) => `<a class="back" href="#/${h}">‹ ${t}</a>`;
function toast(m) { const t = $('#toast'); t.textContent = m; t.hidden = false; clearTimeout(toast.t); toast.t = setTimeout(() => { t.hidden = true; }, 3200); }

function strip(cur) { // 처음 화면의 가로 노선
  return `<ol class="strip" aria-label="전체 11단계 중 ${cur + 1}번째">${G.stages.map((s, i) => `<li class="${i < cur ? 'done' : i === cur ? 'now' : ''}"><span aria-hidden="true">${i === cur ? i + 1 : ''}</span><span class="sr">${s.n}${i === cur ? ' (지금)' : ''}</span></li>`).join('')}</ol>`;
}
function flow(z) { // 기본 과정 11단계
  const cur = z ? z.cur : null, has = cur !== null;
  return `<ol class="flow">${G.stages.map((s, i) => {
    const k = !has ? 'next' : i < cur ? 'done' : i === cur ? 'now' : 'next', ph = G.phases.find(p => p[1] === i);
    const here = Z.list.filter(x => x.cur === i && x.id !== 'none'), care = st.role === 'o' ? G.care[i] : s.do[st.role][0];
    const mark = k === 'now' ? '<em>지금 여기</em>' : k === 'done' ? '<em>지나옴</em>' : has && i === cur + 1 ? '<em>다음</em>' : '';
    return `<li class="${k}">${ph ? `<h3>${ph[0]}</h3>` : ''}<details ${k === 'now' ? 'open' : ''}><summary><i aria-hidden="true">${i + 1}</i><span class="fn"><b>${s.n}</b>${mark}<small>${s.t}</small></span>${k === 'done' ? '' : `<span class="care"><b>주의</b> ${esc(care)}</span>`}</summary>
     <div class="fb"><p>${esc(s.what)}</p><h4>${ROLE[st.role]}가 관심 가질 것</h4>${ul(s.do[st.role], 'todo')}
      <p class="un"><b>되돌릴 수 있나요? ${s.back[0]}.</b> ${esc(s.back[1])}</p>
      ${here.length ? `<p class="hint">광명시에서 지금 이 단계: ${here.map(x => esc(x.name)).join(', ')}</p>` : ''}
      ${k === 'done' ? '' : prep(i)}
      <p><a href="#/steps/${i}">피해 사례와 물어볼 것 보기</a></p></div></details></li>`; }).join('')}</ol>`;
}
const F = window.FLOW, V = {};
/* 총회 책자 점검 */
const B = window.BOOK, P = window.PREP;
const bn = v => { const n = parseFloat(String(v ?? '').replace(/[^\d.-]/g, '')); return Number.isFinite(n) ? n : null; };
const bag = () => Array.isArray(st.book.ag) ? st.book.ag.filter(x => B.ag.some(a => a[0] === x)) : [];
const pct = v => `${(Math.round(v * 10) / 10).toLocaleString()}%`;
function bookChecks() {
  const b = st.book, ag = bag(), out = []; // [수준, 제목, 설명, 물어볼 것]
  const n = k => [bn(b[k + '0']), bn(b[k + '1'])];
  if (isDay(b.got) && isDay(b.meet)) { const g = Math.round((toD(b.meet) - toD(b.got)) / 864e5);
    out.push(g < 7 ? ['warn', `총회 ${g}일 전에 받았습니다`, '총회는 7일 전까지 안건과 날짜를 알려야 합니다. 통지가 언제, 어떻게 보내졌는지 확인하세요.', '총회 소집 통지를 보낸 날짜와 방법을 알려 주십시오.']
      : ['ok', `총회 ${g}일 전에 받았습니다`, '7일 전 통지 기준은 지켜졌습니다. 그래도 받은 날을 기록해 두세요.']); }
  const [c0, c1] = n('build');
  if (c0 > 0 && c1 > 0) { const up = (c1 / c0 - 1) * 100, net = up - (bn(b.cpi) || 0), th = B.th[b.when];
    if (up <= 0) out.push(['ok', '3.3㎡당 공사비가 늘지 않았습니다', `${c0.toLocaleString()}만원 → ${c1.toLocaleString()}만원`]);
    else if (th ? net >= th : net >= 3) out.push(['warn', `공사비가 ${pct(up)} 늘었습니다`, `${th ? `물가 상승분을 뺀 증가율(${pct(net)})이 검증 기준 ${th}%를 넘습니다.` : `시공사를 정한 시기에 따라 ${pct(net)}이면 검증 기준(10%, 5%, 검증 뒤 3%)에 들 수 있습니다. 시기를 고르면 정확히 볼 수 있습니다.`} 이 경우 시행자는 정비사업 지원기구에 공사비 검증을 요청해야 합니다. 조합원 5분의 1 이상이 요청해도 검증을 받습니다.`, '공사비 증액에 대해 정비사업 지원기구의 검증을 요청했습니까? 검증 결과를 공개해 주십시오.']);
    else out.push(['check', `공사비가 ${pct(up)} 늘었습니다`, '검증 기준보다는 낮지만, 늘어난 이유를 항목별로 물어보세요.', '공사비가 늘어난 항목과 이유를 항목별로 알려 주십시오.']); }
  const [s0, s1] = n('cost');
  if (s0 > 0 && s1 > 0) { const up = (s1 / s0 - 1) * 100, plan = ag.includes('kwan') || ag.includes('saup');
    if (up >= 10) out.push(['warn', `정비사업비가 ${pct(up)} 늘었습니다`, plan ? '관리처분계획을 정하거나 바꿀 때 정비사업비가 10% 이상 늘면(물가 상승분과 손실보상금 제외) 조합원 3분의 2 이상이 찬성해야 합니다.' : '10% 이상 늘었습니다. 계획을 바꾸는 안건이라면 더 많은 찬성이 필요할 수 있습니다.', '정비사업비가 처음보다 몇 % 늘었으며, 이번 안건에 필요한 찬성 비율은 얼마입니까?']);
    else if (up > 0) out.push(['check', `정비사업비가 ${pct(up)} 늘었습니다`, '늘어난 항목을 확인하세요.', '직전 총회와 비교해 늘어난 금액과 이유를 알려 주십시오.']);
    else out.push(['ok', '정비사업비가 늘지 않았습니다', `${s0.toLocaleString()}억원 → ${s1.toLocaleString()}억원`]); }
  const [r0, r1] = n('ratio');
  if (r0 > 0 && r1 > 0) { const d = r0 - r1;
    if (d >= 5) out.push(['warn', `비례율이 ${pct(d).replace('%', '%p')} 낮아졌습니다`, `${pct(r0)} → ${pct(r1)}. 비례율이 낮아지면 내 몫이 줄고 분담금이 늘어납니다.`, '추정 비례율이 지난번보다 낮아진 이유를 알려 주십시오.']);
    else if (d > 0) out.push(['check', `비례율이 ${pct(r0)}에서 ${pct(r1)}로 낮아졌습니다`, '작은 변화도 사업비가 늘었다는 신호일 수 있습니다.', '추정 비례율이 달라진 이유를 알려 주십시오.']);
    else out.push(['ok', `비례율이 ${pct(r0)}에서 ${pct(r1)}입니다`, '낮아지지 않았습니다. 계산의 전제(분양가, 사업비)도 함께 보세요.']); }
  const [m0, m1] = n('mine');
  if (m0 !== null && m1 !== null && (m0 || m1)) { const d = m1 - m0;
    out.push(d > 0 ? ['warn', `내 분담금이 ${won(d)} 늘었습니다`, `${won(m0)} → ${won(m1)}. 마련할 방법을 함께 생각해 보세요.`, '이번 안건으로 제 예상 분담금이 늘어난 이유를 알려 주십시오.'] : ['ok', '내 분담금이 늘지 않았습니다', `${won(m0)} → ${won(m1)}`]); }
  const [t0, t1] = n('month');
  if (t0 > 0 && t1 > t0) out.push(['check', `공사 기간이 ${t1 - t0}개월 늘었습니다`, '늦어지는 만큼 이주비 이자와 사업비가 늘어납니다.', '공사 기간이 늘어난 이유와 늘어나는 이자 부담을 알려 주십시오.']);
  if (b.bundle) out.push(['warn', '여러 안건이 하나로 묶여 있습니다', '묶이면 한 안건에만 반대하기 어렵습니다.', '묶인 안건을 나누어 투표할 수 있습니까?']);
  if (b.nocmp) out.push(['warn', '지난번과 비교한 표가 없습니다', '늘어난 금액을 알기 어렵습니다.', '직전 총회와 항목별로 비교한 표를 주십시오.']);
  return out;
}
const LV = {warn:['주의','w'], check:['확인','c'], ok:['괜찮음','o']};
function bookOut() {
  const c = bookChecks(), ag = bag(), w = c.filter(x => x[0] === 'warn').length;
  const att = ag.length ? (ag.some(a => B.ag.find(x => x[0] === a)[4] === 'half') ? 'half' : ag.some(a => B.ag.find(x => x[0] === a)[4] === 'twenty') ? 'twenty' : 'ten') : '';
  const qn = c.filter(x => x[3]).length + ag.reduce((s, a) => s + B.ag.find(x => x[0] === a)[3].length, 0);
  if (!c.length && !ag.length) return '<div class="sum"><b>위에 날짜, 안건, 숫자를 넣으면 여기에서 바로 점검합니다.</b><p>모르는 칸은 비워 두셔도 됩니다.</p></div>';
  return `<h2>점검 결과</h2>
   <div class="sum"><b>${w ? `주의할 점이 ${w}가지 있습니다.` : c.length ? '크게 주의할 점은 보이지 않습니다.' : '안건을 골랐습니다. 숫자도 넣어 보세요.'}</b><p>${w ? '총회 전에 글로 묻고 답을 받아 두세요.' : '그래도 안건마다 볼 곳을 확인해 주세요.'}</p></div>
   ${c.length ? `<ul class="bk">${c.map(x => `<li class="${LV[x[0]][1]}"><span class="bdg">${LV[x[0]][0]}</span><div><b>${esc(x[1])}</b><p>${esc(x[2])}</p></div></li>`).join('')}</ul>` : ''}
   ${att ? `<p class="note"><b>직접 출석 기준:</b> 고른 안건으로 보면 ${B.att[att]}. 서면결의서만으로는 이 수를 채울 수 없습니다.</p>` : ''}
   <h2>이렇게 대비하세요</h2>
   <ol class="path">
    <li><b>물어볼 것 ${qn}가지를 질문지로</b><p>점검 결과와 고른 안건의 질문을 질문지에 넣습니다.</p><button type="button" class="btn" id="b2q" ${qn ? '' : 'disabled'}>질문지에 넣고 열기</button></li>
    <li><b>날짜를 기한에</b><p>총회 날짜와 서면결의서 마감을 기한에 넣고 달력에도 넣으세요.</p><button type="button" class="btn line" id="b2d" ${isDay(st.book.meet) || isDay(st.book.vote) ? '' : 'disabled'}>기한에 넣기</button></li>
    <li><b>바뀐 비례율로 분담금 다시 계산</b><p>지난번 비례율을 ‘좋을 때’, 이번 비례율을 ‘보통’, 그보다 10%p 낮게 ‘나쁠 때’로 넣습니다.</p><button type="button" class="btn line" id="b2c" ${bn(st.book.ratio1) > 0 ? '' : 'disabled'}>계산에 넣기</button></li>
    <li><b>총회 뒤에는 자료 요청</b><p>의사록과 서면결의서 집계를 열람·복사 요청하세요.</p><a class="btn line" href="#/ask/info">열람·복사 요청서</a></li>
   </ol>`;
}
V.book = () => {
  const b = st.book, ag = bag(), f = (k, l, t = 'date') => `<div class="f"><label for="b-${k}">${l}</label><input type="${t}" id="b-${k}" data-b="${k}" value="${esc(b[k] || '')}"></div>`;
  return page('총회 책자 점검', 'docs/book', '총회 책자 안내', `
   <p class="big">책자를 붙이고 날짜, 안건, 숫자를 옮겨 적으면 주의할 점을 찾아 드립니다.</p>
   <p class="hint">이 기기에만 저장됩니다. 지난번 총회 책자가 있으면 옆에 펴 놓고 비교하세요.</p>
   <h2>책자 붙이기</h2><p class="hint">PDF나 사진을 붙이면 화면 위쪽에 띄워 놓고 보면서 아래 칸을 채울 수 있습니다. 파일은 이 기기에만 저장되고 어디에도 보내지 않습니다.</p>
   <p><label class="btn" for="bf">PDF·사진 붙이기</label><input type="file" id="bf" accept="application/pdf,.pdf,image/*" multiple class="sr"></p>
   <ul class="fl" id="bfl"></ul>
   <h2>Claude로 문제 정리 <span class="tag">시험 기능</span></h2><p class="hint">붙인 책자를 Claude가 읽고 주의할 점, 책자 위치, 물어볼 질문을 정리합니다. 찾은 날짜와 숫자는 아래 칸에 넣을 수 있습니다.</p>
   <div id="aibox" data-m="book">${aiBox('book')}</div><section id="aiout" aria-live="polite">${aiOut('book')}</section>
   <h2>1. 날짜</h2><div class="f2">${f('got', '책자를 받은 날')}${f('meet', '총회 날짜')}${f('vote', '서면결의서 마감 (있으면)')}</div>
   <h2>2. 안건 고르기</h2><p class="hint">책자 목차에 있는 안건을 모두 고르세요.</p>
   <div class="pick">${B.ag.map(a => `<label><input type="checkbox" data-bag="${a[0]}" ${ag.includes(a[0]) ? 'checked' : ''}><span>${a[1]}</span></label>`).join('')}</div>
   ${ag.map(id => { const a = B.ag.find(x => x[0] === id); return `<div class="agw"><h3>${a[1]}에서 볼 곳</h3>${ul(a[2], 'todo')}</div>`; }).join('')}
   <label class="sw"><input type="checkbox" data-bx="bundle" ${b.bundle ? 'checked' : ''}> 여러 안건을 한 번에 찬반하게 되어 있다</label>
   <label class="sw"><input type="checkbox" data-bx="nocmp" ${b.nocmp ? 'checked' : ''}> 지난번과 비교한 표가 없다</label>
   <h2>3. 숫자 비교</h2><p class="hint">지난 책자(또는 처음 설명)와 이번 책자의 숫자를 넣으세요. 모르면 비워 두세요.</p>
   <div class="cmp"><span></span><b>지난번</b><b>이번</b>${B.nums.map(x => `<span>${x[1]} <small>${x[2]}</small></span>${[0, 1].map(j => `<input inputmode="decimal" data-b="${x[0]}${j}" aria-label="${x[1]} ${j ? '이번' : '지난번'} (${x[2]})" value="${esc(b[x[0] + j] || '')}">`).join('')}`).join('')}</div>
   <div class="f2"><div class="f"><label for="b-when">시공사를 정한 시기</label><select id="b-when" data-b="when">${B.when.map(w => `<option value="${w[0]}" ${b.when === w[0] ? 'selected' : ''}>${w[1]}</option>`).join('')}</select><small>공사비 검증 기준이 달라집니다.</small></div>
    <div class="f"><label for="b-cpi">그사이 물가 상승률 (모르면 비워 두기)</label><div class="iu"><input id="b-cpi" inputmode="decimal" data-b="cpi" value="${esc(b.cpi || '')}"><span>%</span></div><small>책자나 검증 자료의 생산자물가상승률을 넣으세요.</small></div></div>
   <section id="bres" aria-live="polite">${bookOut()}</section>
   <h2>총회 앞뒤로 할 일</h2>
   <div class="two"><section><h3>총회 전</h3>${ul(B.before, 'todo')}<h3>총회 날</h3>${ul(B.day, 'todo')}</section><section><h3>총회 뒤</h3>${ul(B.after, 'todo')}<p><a href="#/docs/vote">서면결의서·위임장 점검</a></p><p><a href="#/docs/book">책자 기본 항목 7가지 점검</a></p></section></div>
   <p class="hint">${tag('확정')} 근거: 도시정비법 제29조, 제29조의2, 제40조, 제44조, 제45조, 제124조 (${G.law}). 점검 결과는 숫자로 기준을 비교한 것이며 위법 여부의 판단이 아닙니다.</p>
   <p><button type="button" class="link" id="breset">점검 내용 지우기</button></p>`);
};
/* ---------- 책자 첨부: PDF·사진을 이 기기(IndexedDB)에만 저장하고 화면 위쪽에 띄워 본다 ---------- */
const FS = { mem: null,
  db() { return this.p ||= new Promise((ok, no) => { try { const r = indexedDB.open('jjikgi-files', 1); r.onupgradeneeded = () => r.result.createObjectStore('f', {keyPath: 'id'}); r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); } catch (e) { no(e); } }); },
  async tx(m, f) { const db = await this.db(); return new Promise((ok, no) => { const t = db.transaction('f', m), r = f(t.objectStore('f')); t.oncomplete = () => ok(r.result); t.onerror = t.onabort = () => no(t.error); }); },
  async all() { if (this.mem) return this.mem; try { return (await this.tx('readonly', s => s.getAll())).sort((a, b) => a.at - b.at); } catch { this.mem = []; return this.mem; } },
  async add(x) { if (!this.mem) { try { await this.tx('readwrite', s => s.put(x)); return true; } catch (e) { if (e?.name === 'QuotaExceededError') { toast('기기 저장 공간이 부족해 붙이지 못했습니다.'); return false; } this.mem = []; toast('이 브라우저에는 저장되지 않아 창을 닫으면 첨부가 사라집니다.'); } } this.mem.push(x); return true; },
  async del(id) { if (this.mem) this.mem = this.mem.filter(x => x.id !== id); else await this.tx('readwrite', s => s.delete(id)); },
  async clear() { if (this.mem) this.mem = []; try { await this.tx('readwrite', s => s.clear()); } catch { /* 저장소 없음 */ } } };
const isPdf = f => f.type === 'application/pdf' || /\.pdf$/i.test(f.name);
const kb = n => n >= 1e6 ? (n / 1e6).toFixed(1) + 'MB' : Math.max(1, Math.round(n / 1e3)) + 'KB';
async function fileList() {
  const fs = await FS.all(), el = $('#bfl'); if (!el) return;
  el.innerHTML = fs.length ? fs.map(f => `<li><span class="fi">${isPdf(f) ? 'PDF' : '사진'}</span><span class="fn"><b>${esc(f.name)}</b><small>${kb(f.size)} · ${new Date(f.at).toLocaleDateString('ko-KR')} 붙임</small></span><button type="button" class="btn sm" data-fv="${f.id}">보면서 적기</button><button type="button" class="link" data-fd="${f.id}" aria-label="${esc(f.name)} 지우기">지우기</button></li>`).join('') : '<li class="none">아직 붙인 파일이 없습니다.</li>';
}
async function addFiles(list) {
  let k = 0;
  for (const f of list) {
    if (!isPdf(f) && !f.type.startsWith('image/')) { toast('PDF나 사진만 붙일 수 있습니다.'); continue; }
    if (f.size > 60e6) { toast(`${f.name}은(는) 너무 큽니다. 60MB까지 붙일 수 있습니다.`); continue; }
    if (await FS.add({id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6), name: f.name, type: isPdf(f) ? 'application/pdf' : f.type, size: f.size, at: Date.now(), blob: f})) k++;
  }
  if (k) { toast(`${k}개를 붙였습니다. 「보면서 적기」를 누르세요.`); fileList(); aiPre(); }
}
let pdfP;
class KCMap { async fetch({name}) { const s = window.CMAPS?.[name]; if (!s) throw Error('글자표 없음: ' + name); return {cMapData: Uint8Array.from(atob(s), c => c.charCodeAt(0)), compressionType: 1}; } }
const pdfOpen = async (lib, b) => lib.getDocument({data: new Uint8Array(await b.arrayBuffer()), CMapReaderFactory: KCMap, cMapUrl: 'x/', cMapPacked: true, useWorkerFetch: false}).promise;
const PDFJS = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/';
const pdfLib = () => pdfP ||= new Promise((ok, no) => { const s = document.createElement('script'); s.src = PDFJS + 'pdf.min.js'; s.onload = () => { const l = window.pdfjsLib; l.GlobalWorkerOptions.workerSrc = PDFJS + 'pdf.worker.min.js'; ok(l); }; s.onerror = () => { pdfP = null; s.remove(); no(); }; document.head.append(s); });
const VW = {i: 0, p: 1, z: 1, h: 0, files: [], doc: null, url: null, n: 0};
const VH = [46, 64, 32];
function vwShell() {
  if ($('#vw')) return;
  const v = document.createElement('section'); v.id = 'vw'; v.setAttribute('aria-label', '붙인 책자 보기');
  v.innerHTML = `<div class="vt"><b id="vwn"></b><span class="vb"><button type="button" data-vw="-1" aria-label="앞 쪽">‹</button><span id="vwp" aria-live="polite"></span><button type="button" data-vw="1" aria-label="다음 쪽">›</button><button type="button" data-vw="out" aria-label="작게 보기">−</button><button type="button" data-vw="in" aria-label="크게 보기">+</button><button type="button" data-vw="h" aria-label="보는 창 높이 바꾸기">↕</button><button type="button" data-vw="x" class="x">닫기</button></span></div><div class="vc" id="vwc" tabindex="0" aria-label="책자 내용, 화살표로 쪽 넘기기"></div>`;
  document.body.append(v);
}
async function vwOpen(id) {
  VW.files = await FS.all(); VW.i = Math.max(0, VW.files.findIndex(f => f.id === id)); VW.p = 1; VW.z = 1;
  vwShell(); document.documentElement.classList.add('viewing'); document.documentElement.style.setProperty('--vh', VH[VW.h] + 'vh');
  await vwShow(); $('#vwc')?.focus({preventScroll: true});
}
function vwClose() { $('#vw')?.remove(); document.documentElement.classList.remove('viewing'); if (VW.url) URL.revokeObjectURL(VW.url); VW.url = null; VW.doc = null; }
async function vwShow() {
  const f = VW.files[VW.i], c = $('#vwc'); if (!f || !c) return vwClose();
  const n = ++VW.n; $('#vwn').textContent = f.name;
  if (!isPdf(f)) {
    if (VW.url) URL.revokeObjectURL(VW.url); VW.url = URL.createObjectURL(f.blob);
    const im = new Image(); im.alt = f.name; im.src = VW.url; im.style.width = VW.z * 100 + '%'; c.replaceChildren(im);
    $('#vwp').textContent = `${VW.i + 1} / ${VW.files.length}`; return;
  }
  let lib; try { lib = await pdfLib(); } catch { c.innerHTML = '<p class="vm">PDF를 보여 주는 도구를 불러오지 못했습니다. 인터넷에 연결한 뒤 다시 눌러 주세요. 사진으로 찍어 붙이면 인터넷 없이도 볼 수 있습니다.</p>'; $('#vwp').textContent = ''; return; }
  if (VW.doc?.id !== f.id) {
    c.innerHTML = '<p class="vm">PDF를 여는 중입니다…</p>';
    try { VW.doc = {id: f.id, d: await pdfOpen(lib, f.blob)}; }
    catch { if (n === VW.n) c.innerHTML = '<p class="vm">이 PDF를 열 수 없습니다. 암호가 걸렸거나 손상된 파일일 수 있습니다.</p>'; return; }
  }
  const d = VW.doc.d; VW.p = Math.min(Math.max(1, VW.p), d.numPages);
  $('#vwp').textContent = `${VW.p} / ${d.numPages}쪽`;
  const pg = await d.getPage(VW.p), w = Math.max(200, c.clientWidth - 16), s = w / pg.getViewport({scale: 1}).width * VW.z, r = Math.min(devicePixelRatio || 1, 2), vp = pg.getViewport({scale: s * r});
  const cv = document.createElement('canvas'); cv.width = Math.floor(vp.width); cv.height = Math.floor(vp.height); cv.style.width = vp.width / r + 'px'; cv.setAttribute('aria-label', `${f.name} ${VW.p}쪽`);
  await pg.render({canvasContext: cv.getContext('2d'), viewport: vp}).promise;
  if (n === VW.n) { c.replaceChildren(cv); c.scrollTo(0, 0); }
}
function vwGo(k) {
  const f = VW.files[VW.i], last = VW.doc?.id === f?.id ? VW.doc.d.numPages : 1;
  if (VW.p + k >= 1 && VW.p + k <= last) VW.p += k;
  else { const j = VW.i + k; if (j < 0 || j >= VW.files.length) return toast(k > 0 ? '마지막 쪽입니다.' : '첫 쪽입니다.'); VW.i = j; VW.p = k > 0 ? 1 : 1e9; VW.z = 1; }
  vwShow();
}
function vwAct(a) {
  if (a === 'x') return vwClose();
  if (a === 'h') { VW.h = (VW.h + 1) % VH.length; document.documentElement.style.setProperty('--vh', VH[VW.h] + 'vh'); return vwShow(); }
  if (a === 'in' || a === 'out') { VW.z = Math.min(4, Math.max(0.5, VW.z * (a === 'in' ? 1.25 : 0.8))); return vwShow(); }
  vwGo(+a);
}
/* ---------- Claude로 책자 정리: 아티팩트에서만 (window.claude 'sample') ---------- */
let AI; // undefined: 확인 중, null: 쓸 수 없음
// Claude 화면은 window.claude를 조금 늦게 넣을 수 있어 몇 초 기다린다. 일반 웹·설치 앱에는 없다.
const whenClaude = new Promise(ok => { if (!/^https?:$/.test(location.protocol) || window.claude?.use) return ok(window.claude || null); let n = 0; const t = setInterval(() => { if (window.claude?.use || ++n > 16) { clearInterval(t); ok(window.claude?.use ? window.claude : null); } }, 250); });
let aiWhy = '';
whenClaude.then(c => { if (!c) aiWhy = '진단: Claude 연결 없음'; return c ? c.use('sample') : null; }).then(s => { if (!s && !aiWhy) aiWhy = '진단: 이 화면에서는 Claude 묻기가 꺼져 있음'; AI = s || null; aiPaint(); aiPre(); wPaint(); }, e => { aiWhy = '진단: 연결 오류 ' + String(e?.message || e).slice(0, 60); AI = null; aiPaint(); wPaint(); });
// 실패 이유를 쉬운 말로. 코드는 진단할 때 쓰도록 함께 보여 준다
const AIE = {
  not_granted: 'Claude 사용이 허락되지 않았습니다. 화면을 새로고침한 뒤 다시 누르고, 허락 창에서 허락해 주세요.',
  rate_limited: 'Claude 사용량 한도에 걸렸습니다. 시간이 지난 뒤 다시 해 보세요.',
  session_expired: 'Claude 로그인이 풀렸습니다. 다시 로그인한 뒤 열어 주세요.',
  sampling_disabled: '이 계정이나 소속 기관에서는 화면 안의 Claude를 쓸 수 없습니다.',
  not_declared: '이 화면에 Claude 사용 설정이 빠져 있습니다.',
  capability_disabled: '지금 여는 방법에서는 화면 안의 Claude를 쓸 수 없습니다. 컴퓨터 브라우저의 claude.ai에서 열어 보세요.',
  capability_removed: '쓰는 Claude 앱이 오래된 것 같습니다. 앱을 새로 고치거나 컴퓨터 브라우저에서 열어 보세요.',
  images_unavailable: '이 화면에서는 사진을 보낼 수 없습니다. 글자가 있는 PDF를 붙여 보세요.',
  image_rejected: '붙인 사진을 읽지 못했습니다. 다른 사진을 붙여 보세요.',
  prompt_too_large: '내용이 너무 깁니다. 필요한 쪽만 붙여 보세요.',
  refused: 'Claude가 이 내용에는 답하지 않았습니다. 다르게 적어 보세요.',
  empty_completion: 'Claude의 답이 비어 있었습니다. 짧게 나누어 다시 물어보세요.',
  invalid_json: 'Claude의 답을 화면에 맞게 바꾸지 못했습니다. 다시 눌러 주세요.',
  upstream_error: '연결이 잠깐 끊겼습니다. 조금 뒤 다시 눌러 주세요.'
};
const aiMsg = e => e?.code ? `${AIE[e.code] || '알 수 없는 문제가 생겼습니다.'} (진단: ${String(e.code).slice(0, 40)})` : String(e?.message || '알 수 없는 문제가 생겼습니다.').slice(0, 200);
const isStop = e => e?.code === 'cancelled' || e?.name === 'AbortError';
async function copyText(t, ok) { try { await navigator.clipboard.writeText(t); toast(ok); } catch { const x = document.createElement('textarea'); x.value = t; document.body.append(x); x.select(); const y = document.execCommand('copy'); x.remove(); toast(y ? ok : '복사하지 못했습니다. 다른 브라우저에서 열어 보세요.'); } }
let aiRun = null, aiErr = '', aiCache = null;
const aiMode = () => $('#aibox')?.dataset.m || 'book';
const aiStore = m => m === 'all' ? st.chk : st.book;
const aiPaint = () => { const el = $('#aibox'); if (el) el.innerHTML = aiBox(aiMode()); };
function aiBox(m = 'book') {
  const W = m === 'all' ? '서류' : '책자';
  if (AI === null) return `<div class="note"><b>이 화면에서는 Claude가 바로 연결되지 않습니다.</b><p>아래 방법으로 Claude 대화창에서 정리한 뒤 결과를 여기에 넣을 수 있습니다.</p><p class="hint">${esc(aiWhy)}</p></div>${aiHand(m, true)}`;
  if (aiRun) return `<div class="note"><b id="aimsg">${W}를 읽는 중입니다…</b><p>${W}가 길면 1~3분 걸립니다.</p></div><p><button type="button" class="btn line" id="aistop">그만두기</button></p>`;
  return `${aiErr ? `<div class="note err"><b>정리하지 못했습니다</b><p>${esc(aiErr)}</p></div>` : ''}<p><button type="button" class="btn" id="aigo" data-m="${m}" ${AI === undefined ? 'aria-disabled="true"' : ''}>${AI === undefined ? 'Claude 연결 확인 중…' : m === 'all' ? '붙인 서류 전체를 Claude로 점검하기' : '붙인 책자로 문제 정리하기'}</button></p>
   <p class="hint">누르면 붙인 PDF·사진의 내용이 Claude에게 보내져 읽힙니다. 이름, 주소, 서명이 있는 쪽(서면결의서 등)은 빼고 붙여 주세요. 정리 결과는 이 기기에만 저장됩니다.</p>${aiHand(m, !!aiErr)}`;
}
// 연결이 안 될 때: 질문을 복사해 Claude 대화창에 붙이고, 답을 다시 가져온다
function aiHand(m, open) {
  return `<details ${open ? 'open' : ''}><summary>Claude 대화창에서 정리해 가져오기</summary><ol><li>「질문 복사하기」를 누릅니다.</li><li><a href="https://claude.ai/new" target="_blank" rel="noopener">Claude 대화창</a>을 열어 붙여 넣고, ${m === 'all' ? '서류' : '책자'} 파일을 첨부해 보냅니다. 이름, 주소, 서명이 있는 쪽은 빼 주세요.</li><li>받은 답을 모두 복사해 아래 칸에 붙이고 「답 넣기」를 누릅니다.</li></ol>
   <p><button type="button" class="btn line sm" id="aihc" data-m="${m}">질문 복사하기</button></p><div class="f"><label for="aiht">Claude의 답</label><textarea id="aiht" rows="4" placeholder="{ 로 시작하는 답을 그대로 붙여 주세요"></textarea></div><p><button type="button" class="btn sm" id="aihp" data-m="${m}">답 넣기</button></p></details>`;
}
function aiPut(m) {
  const o = aiParse($('#aiht')?.value);
  if (!o || typeof o !== 'object' || !(Array.isArray(o.issues) || o.summary)) return toast('답의 모양이 맞지 않습니다. { 부터 } 까지 빠짐없이 붙여 주세요.');
  aiStore(m).ai = aiClean(o, [{name: 'Claude 대화창에서 가져옴'}]); aiErr = ''; save(); draw(true); $('#aiout')?.scrollIntoView(); toast('답을 넣었습니다. 적힌 쪽을 서류에서 꼭 확인하세요.');
}
const pageJpeg = async (d, p) => { const pg = await d.getPage(p), v = pg.getViewport({scale: 1}), vp = pg.getViewport({scale: Math.min(2, 1400 / v.width)}), cv = document.createElement('canvas'); cv.width = vp.width; cv.height = vp.height; await pg.render({canvasContext: cv.getContext('2d'), viewport: vp}).promise; return new Promise(ok => cv.toBlob(ok, 'image/jpeg', 0.82)); };
const shrink = async b => { const im = await createImageBitmap(b), s = Math.min(1, 1600 / Math.max(im.width, im.height)), cv = document.createElement('canvas'); cv.width = Math.round(im.width * s); cv.height = Math.round(im.height * s); cv.getContext('2d').drawImage(im, 0, 0, cv.width, cv.height); return new Promise(ok => cv.toBlob(ok, 'image/jpeg', 0.82)); };
async function aiGather(fs, msg) {
  let lim = {}; try { lim = await AI.limits?.() || {}; } catch { /* 모름 */ }
  const MAXI = 12, MAXT = 64000; let text = '', imgs = [], skip = 0;
  const bad = [];
  for (const f of fs) { try {
    if (isPdf(f)) {
      const lib = await pdfLib(), d = await pdfOpen(lib, f.blob); let t = '', real = 0;
      for (let p = 1; p <= d.numPages; p++) {
        if (text.length + t.length > MAXT) { skip += d.numPages - p + 1; break; }
        msg(`${f.name} ${p}/${d.numPages}쪽 글자 읽는 중`);
        const s = (await (await d.getPage(p)).getTextContent()).items.map(i => i.str + (i.hasEOL ? '\n' : ' ')).join('').replace(/[ \t]+/g, ' ');
        real += s.replace(/\s/g, '').length; t += `\n[${f.name} ${p}쪽]\n${s}`;
      }
      if (real < d.numPages * 30 && lim.images) { // 글자가 없는 스캔본은 쪽을 그림으로
        for (let p = 1; p <= d.numPages; p++) { if (imgs.length >= MAXI) { skip += d.numPages - p + 1; break; } msg(`${f.name} ${p}/${d.numPages}쪽 그림으로 바꾸는 중`); imgs.push([await pageJpeg(d, p), `${f.name} ${p}쪽`]); }
      } else text += t;
    } else if (lim.images) { if (imgs.length < MAXI) { msg(`${f.name} 줄이는 중`); imgs.push([await shrink(f.blob), f.name]); } else skip++; }
    else skip++;
  } catch (e) { if (!pdfP) throw {message: 'PDF를 읽는 도구를 불러오지 못했습니다. 인터넷 연결을 확인하세요.'}; bad.push(f.name); } }
  return {text, imgs, skip, bad};
}
const aiPrompt = (g, m, part) => `너는 광명시 재개발·재건축 조합원(주민)을 돕는 도우미다. ${m === 'all' ? '아래는 주민이 받은 정비사업 서류들(동의서, 안내문, 총회 책자, 계획서, 통지문 등)이다. 서류만 근거로 이미 생긴 문제, 앞으로 올 단계에서 생길 수 있는 문제, 주민이 지금 할 일과 미리 대비할 일을 정리하라.' : '아래는 주민이 받은 총회 책자다. 책자만 근거로, 주민이 총회 전에 확인해야 할 문제와 물어볼 질문을 정리하라.'} 오늘은 ${today()}이다.
주민의 구역: ${(z => z ? `${z.name} (${z.k}, ${z.cur !== null ? '지금 ' + sname(z.cur) : '단계 모름'})` : '고르지 않음')(zone())}
기본 과정 11단계: ${G.stages.map((s, i) => `${i}=${s.n}`).join(', ')}
원칙:
- 사업에 찬성이나 반대를 권하지 마라. 시공사나 조합을 비난하지 마라.
- 위법이라고 단정하지 말고 "확인이 필요하다"고 써라.
- 책자에 없는 내용은 추측하지 말고 missing에 적어라.
- 숫자는 책자에 적힌 그대로 쓰고, 어디서 봤는지 쪽(예: "총회책자.pdf 12쪽")을 where에 적어라.
- 쉬운 우리말, 짧은 문장. 어려운 낱말은 풀어 써라.
참고 기준(도시정비법, ${G.law}):
- 총회는 7일 전까지 목적·안건·일시·장소를 알려야 한다(제44조).
- 시공자를 정한 뒤 공사비가 늘 때, 사업시행인가 전에 정했으면 10% 이상, 인가 뒤에 정했으면 5% 이상, 검증을 받은 뒤 다시 늘면 3% 이상(생산자물가 상승분 제외)이면 시행자는 정비사업 지원기구(한국부동산원 등)에 공사비 검증을 요청해야 한다. 조합원 5분의 1 이상이 요청해도 된다(제29조의2).
- 관리처분계획에서 정비사업비가 10% 이상(물가 상승분, 손실보상금 제외) 늘면 조합원 3분의 2 이상 찬성이 필요하다(제45조).
- 직접 출석: 보통 10%, 사업시행계획·관리처분계획·정비사업비 안건은 20%, 시공자 선정은 과반수.
- 조합원은 의사록 등 자료를 열람·복사 요청할 수 있고 15일 안에 응해야 한다(제124조).
안건 id 목록(책자에 있는 안건만 고르기): ${B.ag.map(a => `${a[0]}=${a[1]}`).join(', ')}
반드시 아래 모양의 JSON 하나로만 답하라. 다른 말은 쓰지 마라.
{"summary":"책자 전체를 두세 문장으로","meet":"총회 날짜 YYYY-MM-DD 또는 빈 문자열","vote":"서면결의서 제출 마감 YYYY-MM-DD 또는 빈 문자열","agendas":["id"],"nums":{"build0":null,"build1":null,"cost0":null,"cost1":null,"ratio0":null,"ratio1":null,"month0":null,"month1":null},"issues":[{"level":"주의 또는 확인","title":"한 줄","detail":"왜 문제인지 두세 문장","where":"쪽","question":"조합에 글로 물어볼 질문 한 문장","now":"주민이 지금 할 일 한 문장","next":"다음 단계에서 미리 대비할 일 한 문장","stage":"관련 단계 번호 0~10","cases":["비슷한 선례 id"]}],"docs":[{"name":"파일 이름","kind":"서류 종류","stage":"단계 번호"}],"missing":["책자에서 찾지 못한 중요한 정보"]}
nums 단위: build는 3.3㎡당 공사비(만원), cost는 정비사업비 총액(억원), ratio는 추정 비례율(%), month는 공사 기간(개월). 0은 직전 총회나 처음 계획, 1은 이번 책자. 없으면 null.
${part ? `이것은 전체를 ${part[1]}묶음으로 나눈 것 가운데 ${part[0]}번째다. 이 묶음에 있는 내용만 정리하고 missing은 빈 배열로 두어라. ` : ''}issues는 중요한 것부터 최대 ${part ? 4 : 6}개. 칸마다 한두 문장으로 짧게 쓰고 빈 줄과 들여쓰기는 넣지 마라. 지나간 단계의 문제도 "now"에 지금 할 수 있는 일(자료 열람 요청, 기한 확인, 상담 등)을 적어라.
선례 목록(id: 내용, 비슷한 것만 cases에): ${CS.map(c => `${c.id}: ${c.where} ${c.t}`).join(' / ')} "주의"는 기준을 넘거나 주민 부담이 크게 늘어나는 것, "확인"은 설명이 부족하거나 근거가 없는 것.
${g.imgs.length ? `붙인 그림 순서: ${g.imgs.map((x, i) => `${i + 1}) ${x[1]}`).join(', ')}\n` : ''}${g.text ? `책자 글자:\n${g.text}` : ''}`;
const cutText = (t, n = 16000) => { // 쪽 경계에서 나눈다
  const out = []; let b = '';
  for (const s of t.split(/(?=\n\[[^\]\n]+ \d+쪽\]\n)/)) for (let i = 0; i < s.length; i += n) { const x = s.slice(i, i + n); if (b && b.length + x.length > n) { out.push(b); b = ''; } b += x; }
  if (b.trim()) out.push(b); return out; };
const aiParts = g => { const out = cutText(g.text).map(text => ({text, imgs: []})); for (let i = 0; i < g.imgs.length; i += 4) out.push({text: '', imgs: g.imgs.slice(i, i + 4)}); return out; };
function aiParse(s) { // 답이 중간에 끊겨도 끝까지 적힌 항목은 살린다
  s = String(s || ''); const i = s.indexOf('{'); if (i < 0) return null; s = s.slice(i);
  const j = s.lastIndexOf('}'); try { return JSON.parse(s.slice(0, j + 1)); } catch { /* 아래에서 다시 */ }
  const st = [], cuts = []; let q = false;
  for (let k = 0; k < s.length; k++) { const c = s[k];
    if (q) { if (c === '\\') k++; else if (c === '"') q = false; continue; }
    if (c === '"') q = true; else if (c === '{' || c === '[') st.push(c === '{' ? '}' : ']');
    else if (c === '}' || c === ']') { st.pop(); cuts.push([k + 1, [...st].reverse().join('')]); if (!st.length) break; }
    else if (c === ',' && st.length === 1) cuts.push([k, '}']); }
  for (const [k, e] of cuts.reverse().slice(0, 40)) { try { const o = JSON.parse(s.slice(0, k) + e); if (o && typeof o === 'object') return o; } catch { /* 더 앞에서 */ } }
  return null;
}
function aiMerge(l) {
  if (l.length === 1) return l[0];
  const arr = k => l.flatMap(o => Array.isArray(o[k]) ? o[k] : []), one = k => l.map(o => o[k]).find(v => v) || '', nums = {}, seen = new Set();
  l.forEach(o => Object.entries(o.nums || {}).forEach(([k, v]) => { if (v !== null && v !== '' && nums[k] === undefined) nums[k] = v; }));
  const issues = arr('issues').filter(i => { const k = String(i?.title || '').replace(/\s/g, ''); return k && !seen.has(k) && seen.add(k); }).sort((x, y) => (x.level === '주의' ? 0 : 1) - (y.level === '주의' ? 0 : 1));
  return {summary: l.map(o => o.summary).filter(Boolean).join(' '), meet: one('meet'), vote: one('vote'), agendas: [...new Set(arr('agendas'))], nums, issues, docs: arr('docs'), missing: []};
}
const aiStr = (v, n = 400) => String(v ?? '').slice(0, n);
function aiClean(o, fs) {
  const day = v => (/^\d{4}-\d{2}-\d{2}$/.test(v) ? v : ''), num = v => (Number.isFinite(+v) && v !== null && v !== '' ? +v : null);
  return {at: today(), src: fs.map(f => f.name).join(', '), summary: aiStr(o.summary, 1200), meet: day(o.meet), vote: day(o.vote),
    agendas: (Array.isArray(o.agendas) ? o.agendas : []).filter(a => B.ag.some(x => x[0] === a)),
    nums: Object.fromEntries(B.nums.flatMap(x => [0, 1].map(j => [x[0] + j, num(o.nums?.[x[0] + j])]))),
    issues: (Array.isArray(o.issues) ? o.issues : []).slice(0, 16).map(i => ({level: i?.level === '주의' ? '주의' : '확인', title: aiStr(i?.title, 120), detail: aiStr(i?.detail), where: aiStr(i?.where, 120), question: aiStr(i?.question, 300), now: aiStr(i?.now, 300), next: aiStr(i?.next, 300), stage: Number.isInteger(+i?.stage) && +i.stage >= 0 && +i.stage <= 10 ? +i.stage : null, cases: (Array.isArray(i?.cases) ? i.cases : []).filter(x => CS.some(c => c.id === x)).slice(0, 3)})).filter(i => i.title),
    docs: (Array.isArray(o.docs) ? o.docs : []).slice(0, 20).map(d => ({name: aiStr(d?.name, 120), kind: aiStr(d?.kind, 60)})).filter(d => d.name),
    missing: (Array.isArray(o.missing) ? o.missing : []).slice(0, 10).map(m => aiStr(m, 200))};
}
// 붙인 파일을 미리 읽어 둔다: 누르자마자 Claude를 불러야 사용 허락 창이 제대로 뜬다
const aiKey = fs => fs.map(f => f.id).join();
async function aiPre() {
  if (!AI || aiRun) return; const fs = await FS.all(); if (!fs.length || aiCache?.key === aiKey(fs)) return;
  const key = aiKey(fs), p = aiGather(fs, () => {}).catch(e => ({err: e})); aiCache = {key, p};
}
async function aiStart(m = 'book') {
  if (AI === undefined) return toast('Claude 연결을 확인하는 중입니다. 잠시 뒤 다시 눌러 주세요.');
  const fs = await FS.all(); if (!fs.length) return toast('먼저 책자 PDF나 사진을 붙여 주세요.');
  aiErr = ''; aiRun = new AbortController(); aiPaint(); const msg = m => { const e = $('#aimsg'); if (e) e.textContent = m; };
  try {
    let g = aiCache?.key === aiKey(fs) ? await aiCache.p : null; if (!g || g.err) { aiCache = null; g = await aiGather(fs, msg); }
    if (aiRun.signal.aborted) throw {code: 'cancelled'};
    if (!g.text.trim() && !g.imgs.length) throw {message: g.bad?.length ? `열 수 없는 파일입니다: ${g.bad.join(', ')}. 암호가 걸렸거나 손상됐을 수 있습니다.` : '읽을 수 있는 글자나 그림이 없습니다. 책자 쪽을 사진으로 찍어 붙여 보세요.'};
    const ps = aiParts(g), N = ps.length, ctl = aiRun, good = [], fail = [], len = ps.map(() => 0); let done = 0, next = 0, halt = false;
    const say = () => msg(`Claude가 ${m === 'all' ? '서류' : '책자'}를 정리하는 중입니다… (${N > 1 ? `${N}묶음 중 ${done}묶음 끝남, ` : ''}${len.reduce((x, y) => x + y, 0).toLocaleString()}자)`); say();
    const ask = async k => { let r, o = null;
      try { r = await AI(aiPrompt(ps[k], m, N > 1 ? [k + 1, N] : null), {modelTier: 'default', signal: ctl.signal, ...(ps[k].imgs.length ? {images: ps[k].imgs.map(x => x[0])} : {}), onText: ({text}) => { len[k] = text.length; say(); }}); o = aiParse(r?.text); if (!o) throw {code: 'invalid_json'}; }
      catch (e) { if (isStop(e)) { halt = true; fail.push(e); return; } o = aiParse(e?.text); if (!(o && (o.summary || o.issues?.length))) { fail.push(e); if (['not_granted', 'rate_limited', 'sampling_disabled', 'session_expired', 'not_declared', 'capability_disabled'].includes(e?.code)) halt = true; return; } }
      good[k] = o; done++; say(); };
    const run = async () => { while (next < N && !halt) await ask(next++); };
    await Promise.all([run(), run()]);
    if (ctl.signal.aborted) throw {code: 'cancelled'};
    const ok = good.filter(Boolean); if (!ok.length) throw fail[0] || {code: 'upstream_error'};
    const store = aiStore(m); store.ai = aiClean(aiMerge(ok), fs); if (g.skip) store.ai.skip = g.skip; if (g.bad?.length) store.ai.bad = g.bad.join(', '); if (ok.length < N) store.ai.part = `${N}묶음 가운데 ${N - ok.length}묶음은 정리하지 못했습니다. 이유: ${aiMsg(fail[0])}`; save();
    toast('정리했습니다. 적힌 쪽을 서류에서 꼭 확인하세요.');
  } catch (e) {
    const stop = isStop(e);
    aiErr = stop ? '' : aiMsg(e);
    toast(stop ? '그만두었습니다.' : '정리하지 못했습니다. ' + aiErr.slice(0, 90));
  }
  aiRun = null; if ($('#aibox')) { aiPaint(); $('#aiout').innerHTML = aiOut(m); if ($('#rep')) $('#rep').innerHTML = repOut(); $(aiErr ? '#aibox' : '#aiout').scrollIntoView({block: 'start'}); }
}
function aiOut(m = 'book') {
  const r = aiStore(m).ai; if (!r) return ''; const W = m === 'all' ? '서류' : '책자';
  const w = r.issues.filter(i => i.level === '주의').length, nq = r.issues.filter(i => i.question).length;
  return `<h3>Claude가 정리한 문제</h3>
   <div class="note"><b>${esc(r.at)}에 정리 · ${esc(r.src)}</b><p>Claude가 읽고 정리한 것이라 잘못 읽었을 수 있습니다. 적힌 쪽을 ${W}에서 꼭 확인하세요. 법률 판단이 아니며 찬성이나 반대를 권하지 않습니다.${r.skip ? ` 너무 길어 ${r.skip}쪽(장)은 읽지 못했습니다.` : ''}${r.bad ? ` 열 수 없어 뺀 파일: ${esc(r.bad)}.` : ''}</p>${r.part ? `<p><b>${esc(r.part)}</b> 다시 누르면 남은 묶음을 이어서 정리해 볼 수 있습니다.</p>` : ''}</div>
   ${r.summary ? `<div class="sum"><b>${w ? `주의할 점 ${w}가지, 확인할 점 ${r.issues.length - w}가지` : `확인할 점 ${r.issues.length}가지`}</b><p>${esc(r.summary)}</p></div>` : ''}
   ${r.issues.length ? `<ul class="bk">${r.issues.map(i => `<li class="${i.level === '주의' ? 'w' : 'c'}"><span class="bdg">${i.level}</span><div><b>${esc(i.title)}</b><p>${esc(i.detail)}</p>${i.now ? `<p><b>지금 할 일</b> ${esc(i.now)}</p>` : ''}${i.next ? `<p><b>다음 대비</b> ${esc(i.next)}</p>` : ''}${caseLinks(i.cases)}${i.where ? `<p class="wh">${W} 위치: ${esc(i.where)}</p>` : ''}${i.question ? `<p class="aq">물어볼 것: ${esc(i.question)}</p>` : ''}</div></li>`).join('')}</ul>` : ''}
   ${r.docs?.length ? `<p class="hint">읽은 서류: ${r.docs.map(d => esc(d.name + (d.kind ? ` (${d.kind})` : ''))).join(', ')}</p>` : ''}
   ${r.missing.length ? `<h3>${W}에서 찾지 못한 것</h3>${ul(r.missing)}` : ''}
   <p class="go">${m === 'book' ? '<button type="button" class="btn" id="ai2f">찾은 날짜·안건·숫자를 칸에 넣기</button>' : ''}${nq ? `<button type="button" class="btn line" id="ai2q">질문 ${nq}개를 질문지에 넣기</button>` : ''}<button type="button" class="link" id="aiclr">정리 결과 지우기</button></p>`;
}
function aiFill() {
  const r = st.book.ai, b = st.book; let k = 0;
  [['meet', r.meet], ['vote', r.vote], ...Object.entries(r.nums)].forEach(([f, v]) => { if (v !== null && v !== '' && (b[f] ?? '') === '') { b[f] = String(v); k++; } });
  const s = new Set(bag()); r.agendas.forEach(a => { if (!s.has(a)) { s.add(a); k++; } }); b.ag = B.ag.map(a => a[0]).filter(x => s.has(x));
  save(); draw(true); toast(k ? `빈 칸 ${k}개를 채웠습니다. 이미 적은 칸은 그대로 두었습니다.` : '새로 채울 빈 칸이 없습니다.');
}
/* ---------- 우리 구역 점검: 지나온 단계의 문제 감지, 앞 단계 대비, 선례, 걱정 말하기, 종합 진단 ---------- */
const RK = window.RISK, CS = window.CASES, WY = window.WORRY;
const chk = () => st.chk;
const caseLinks = ids => ids?.length ? `<p class="cl"><b>다른 곳에서는</b> ${ids.map(id => CS.find(c => c.id === id)).filter(Boolean).map(c => `<a href="#/cases/${c.id}">${esc(c.where)}: ${esc(c.t)}</a>`).join('')}</p>` : '';
const goLinks = g => `<p class="go">${g.map((x, j) => `<a class="btn ${j ? 'line' : ''} sm" href="#/${x[1]}">${x[0]}</a>`).join('')}</p>`;
const sname = s => s < 0 ? '언제든' : `${s + 1}단계 ${G.stages[s].n}`;
function rkCard(r, past) {
  const v = chk()[r.id] || '';
  const o = openCard(r.id), mk = `<p class="go"><button type="button" class="btn sm" data-mk="${r.id}">${o ? '진행 중인 문제 열기' : '내 문제로 해결하기'}</button></p>`;
  const body = past ? (v === 'y' || v === 'u' ? `<div class="ra"><p><b>왜 문제인가요</b> ${esc(r.why)}</p><p><b>${v === 'y' ? '지금 할 일' : '확인하는 법'}</b> ${esc(r.now)}</p><p><b>다음 단계 대비</b> ${esc(r.next)}</p>${goLinks(r.go)}${caseLinks(r.c)}<small>근거: ${esc(r.law)}</small></div>` : '')
    : `<details class="ra"><summary>미리 대비하는 법</summary><p><b>왜 문제인가요</b> ${esc(r.why)}</p><p><b>미리 할 일</b> ${esc(r.next)}</p><p><b>생기면</b> ${esc(r.now)}</p>${goLinks(r.go)}${caseLinks(r.c)}<small>근거: ${esc(r.law)}</small></details>`;
  return `<li class="rk ${v}" id="rk-${r.id}"><p class="rq"><span class="sn">${sname(r.s)}</span>${esc(r.q)}</p>
   ${past ? `<div class="seg sm" role="group" aria-label="이런 일이 있었나요?">${[['y', '있었다'], ['n', '없었다'], ['u', '모름']].map(([k, l]) => `<button type="button" data-rk="${r.id}" data-v="${k}" aria-pressed="${v === k}">${l}</button>`).join('')}</div>` : ''}${body}${mk}</li>`;
}
function worryHits(t) {
  const s = String(t || '').replace(/\s/g, ''); if (s.length < 2) return [];
  return RK.map(r => [r, r.kw.filter(k => s.includes(k.replace(/\s/g, ''))).length]).filter(x => x[1]).sort((a, b) => b[1] - a[1]).slice(0, 4).map(x => x[0]);
}
function worryOut() {
  const c = chk(), hits = worryHits(c.w), a = c.wa;
  if (!c.w) return '';
  return `${a && a.q === c.w ? `<div class="sum"><b>Claude의 답 (${esc(a.at)})</b><p class="pre">${esc(a.answer)}</p>${a.todo.length ? ul(a.todo, 'todo') : ''}<p class="hint">Claude가 정리한 것이라 틀릴 수 있습니다. 법률 판단이 아닙니다.</p></div>${caseLinks(a.cases)}` : ''}
   ${hits.length ? `<h3>관련된 점검 항목</h3><ul class="rks">${hits.map(r => rkCard(r, true)).join('')}</ul>` : `<p class="hint">딱 맞는 항목을 찾지 못했습니다. 아래 단계별 점검을 훑어보시거나 ${AI ? '「Claude에게 물어보기」를 눌러 보세요' : '「상담할 곳」에 물어보세요'}.</p>`}`;
}
function report() {
  const out = [], c = chk();
  RK.forEach(r => { const v = c[r.id]; if (v === 'y' || v === 'u') out.push({lv: v === 'y' ? '주의' : '확인', t: r.q, now: r.now, next: r.next, from: '점검', q: v === 'y' ? `「${r.q}」 일에 대해 사실관계와 근거 자료를 글로 알려 주십시오.` : `「${r.q}」에 해당하는 일이 있었는지 알려 주십시오.`}); });
  bookChecks().forEach(x => { if (x[0] !== 'ok') out.push({lv: x[0] === 'warn' ? '주의' : '확인', t: x[1], now: x[2], next: '', from: '총회 책자', q: x[3]}); });
  [['총회 책자 (Claude)', st.book.ai], ['서류함 (Claude)', c.ai]].forEach(([f, a]) => a?.issues.forEach(i => out.push({lv: i.level, t: i.title, now: i.now || i.detail, next: i.next || '', from: f, q: i.question, w: i.where})));
  return out.sort((a, b) => (a.lv === '주의' ? 0 : 1) - (b.lv === '주의' ? 0 : 1));
}
function repText(items) {
  const z = zone();
  return [`[우리 구역 점검 결과] ${today()}`, z ? `${z.name} (${z.cur !== null ? sname(z.cur) : '단계 모름'})` : '', '',
    ...items.map((x, i) => `${i + 1}. [${x.lv}] ${x.t}${x.w ? ` (${x.w})` : ''}\n   - 지금 할 일: ${x.now}${x.next ? `\n   - 다음 대비: ${x.next}` : ''}${x.q ? `\n   - 물어볼 것: ${x.q}` : ''}`), '',
    '※ 「찍기 전에」 앱으로 정리한 내용입니다. 법률 판단이 아니며 사업에 찬성이나 반대를 권하지 않습니다.'].filter((x, i) => x || i > 1).join('\n');
}
function repOut() {
  const it = report();
  if (!it.length) return '<div class="sum"><b>아직 모인 문제가 없습니다.</b><p>위에서 「있었다」나 「모름」을 고르거나, 총회 책자·서류를 점검하면 여기에 모입니다.</p></div>';
  const w = it.filter(x => x.lv === '주의').length;
  return `<div class="sum"><b>주의 ${w}가지, 확인 ${it.length - w}가지</b><p>지금 할 일부터 하나씩 해 보세요. 아래 글을 복사해 이웃이나 상담처에 보내거나 조합에 질문할 때 쓸 수 있습니다.</p></div>
   <ul class="bk">${it.map(x => `<li class="${x.lv === '주의' ? 'w' : 'c'}"><span class="bdg">${x.lv}</span><div><b>${esc(x.t)}</b><p>${esc(x.now)}</p>${x.next ? `<p class="wh">다음 대비: ${esc(x.next)}</p>` : ''}<p class="wh">${esc(x.from)}${x.w ? ' · ' + esc(x.w) : ''}</p></div></li>`).join('')}</ul>
   <h3><label for="rept">글로 만든 점검 결과</label></h3><textarea id="rept" rows="10" readonly>${esc(repText(it))}</textarea>
   <p class="go"><button type="button" class="btn" id="repc">복사하기</button>${navigator.share ? '<button type="button" class="btn line" id="reps">보내기</button>' : ''}<button type="button" class="btn line" id="repq">물어볼 것 ${it.filter(x => x.q).length}개를 질문지에 넣기</button></p>`;
}
V.check = () => {
  const z = zone(), cur = z && z.id !== 'none' ? z.cur : null, past = RK.filter(r => cur === null ? r.s <= 2 || r.s < 0 : r.s <= cur), next = RK.filter(r => cur === null ? r.s > 2 : r.s > cur);
  return page('단계별로 모두 점검', 'prob', '문제', `
   <p class="big">지나온 단계에서 생긴 문제를 찾고, 앞으로 올 단계를 미리 대비합니다.</p>
   <p class="hint">${z ? `${esc(z.name)} · ${cur !== null ? '지금 ' + sname(cur) : '단계를 모르는 곳'}` : '<a href="#/">처음 화면</a>에서 우리 구역을 고르면 단계에 맞춰 보여 드립니다.'} · 답한 내용은 이 기기에만 저장됩니다.</p>
   <h2>1. 지나온 단계 점검</h2><p class="hint">이런 일이 있었나요? 「있었다」나 「모름」을 고르면 지금 할 일과 다음 단계 대비를 보여 드립니다. 지나간 일도 지금 할 수 있는 일이 있습니다.</p>
   <ul class="rks">${past.map(r => rkCard(r, true)).join('')}</ul>
   <h2>2. 앞으로 올 단계 대비</h2><p class="hint">아직 오지 않은 단계에서 다른 곳에 실제로 생긴 문제입니다. 미리 준비하면 피해를 줄일 수 있습니다.</p>
   <ul class="rks">${next.map(r => rkCard(r, false)).join('')}</ul>
   <h2>3. 받은 서류 전체 점검</h2><p class="hint">총회 책자뿐 아니라 동의서, 안내문, 관리처분계획, 감정평가 통지 같은 서류를 붙여 두세요. 이 기기에만 저장됩니다.</p>
   <p><label class="btn line" for="bf">PDF·사진 붙이기</label><input type="file" id="bf" accept="application/pdf,.pdf,image/*" multiple class="sr"></p>
   <ul class="fl" id="bfl"></ul>
   <div id="aibox" data-m="all">${aiBox('all')}</div><section id="aiout" aria-live="polite">${aiOut('all')}</section>
   <h2>4. 종합 점검 결과</h2><section id="rep" aria-live="polite">${repOut()}</section>
   <p class="more"><a href="#/cases">다른 지역 선례 모두 보기</a> <a href="#/book">총회 책자 점검</a> <a href="#/help">상담할 곳</a></p>
   <p class="hint">${tag('확정')} 판결과 법 조항, ${tag('보도')} 언론 기사를 바탕으로 만들었습니다. 법률 판단이 아니며 사업에 찬성이나 반대를 권하지 않습니다. 중요한 결정 전에는 상담을 받으세요.</p>`);
};
/* ---------- 문제 카드: 발견 → 확인 → 요청 → 답변 대기 → 판단 → 마침 ---------- */
const openCard = r => st.cards.find(c => c.r === r && c.s < 5);
const theCard = () => st.cards.find(c => c.id === location.hash.split(/[-/]/).pop());
const riskOf = c => RK.find(r => r.id === c.r);
const clog = (c, t) => { c.log.push({d: today(), t}); };
const dot = d => d.replace(/-/g, '. ');
function cardDate(c, del) { const id = 'card' + c.id; st.dates = st.dates.filter(d => d.id !== id); if (!del && c.s === 3 && isDay(c.due)) st.dates.push({id, type:'card', title:`답 확인: ${c.t}`.slice(0, 80), due:c.due, note:'답이 왔는지 확인하고 「문제」에 적으세요.'}); }
function askText(c, qs, again) {
  const z = zone(), to = F.to[c.r] || (z ? `${z.name} ${lead(z)}` : '(받는 곳)');
  return `${again ? '추가 질문' : '질문과 자료 요청'}\n\n받는 곳: ${to}${F.to[c.r] && z ? `\n구역: ${z.name}` : ''}\n\n${c.r ? '아래 내용에 대해' : `「${c.t}」에 대해`} 글로 답해 주시기 바랍니다.${again ? '\n지난 답변에서 확인하지 못한 내용입니다.' : ''}\n\n${qs.map((q, i) => `${i + 1}. ${q}`).join('\n')}\n\n근거 자료가 있으면 함께 보내 주십시오.\n\n날짜: ${kday(today()).replace(/ \(.\)/, '')}\n이름:\n연락처:`;
}
function newCard(r, t) {
  if (st.cards.length >= 100) return toast('문제는 100개까지 담을 수 있습니다. 마친 문제를 지워 주세요.');
  const c = {...CB, id: Date.now().toString(36), r, t: t || RK.find(x => x.id === r).q, made: today(), qs: [...(F.ask[r] || F.etcAsk)], ok: {}, log: []};
  if (r && st.chk[r] !== 'u') st.chk[r] = 'y';
  clog(c, '문제를 찾았습니다.'); st.cards.unshift(c); save(); location.hash = '#/card/' + c.id;
}
function cardGo(k) {
  const c = theCard(); if (!c) return;
  if (k === 'ask') { c.s = 2; if (!c.ask) c.ask = askText(c, c.qs); clog(c, '내용을 확인했습니다.'); }
  else if (k === 'sent') {
    if (!isDay(c.sent)) c.sent = today();
    if (c.sent > today()) return toast('보낸 날은 오늘이나 그 전이어야 합니다.');
    if (!isDay(c.due) || c.due <= c.sent) c.due = addDays(c.sent, 15);
    c.s = 3; clog(c, `${c.round}번째 질문을 보냈습니다 (${kday(c.sent)}).`); }
  else if (k === 'got') { c.s = 4; clog(c, '답을 받았습니다.'); }
  else if (k === 'none') { c.s = 4; c.qs.forEach((q, i) => { c.ok[i] = 'n'; }); clog(c, '답이 없었습니다.'); }
  else if (k === 'again') {
    const m = c.qs.filter((q, i) => c.ok[i] !== 'y'); if (!m.length) return toast('빠진 답이 없습니다.');
    clog(c, `답이 빠진 질문 ${m.length}개를 다시 묻습니다.${c.ans ? ` 받은 답: ${c.ans.slice(0, 300)}` : ''}`);
    c.qs = m; c.ok = {}; c.ans = ''; c.round++; c.ask = askText(c, m, true); c.sent = ''; c.due = ''; c.s = 2; }
  else if (k === 'fin') { c.s = 5; c.end ||= c.qs.every((q, i) => c.ok[i] === 'y') ? '해결됨' : '지켜보기'; clog(c, '문제를 마쳤습니다.'); }
  else if (k === 'back') { c.s = Math.max(1, c.s - 1); clog(c, `「${F.steps[c.s]}」 순서로 돌아갔습니다.`); }
  cardDate(c); save(); draw();
}
const cstrip = s => `<ol class="cst" aria-label="진행 상태">${F.steps.map((n, i) => `<li class="${i < s || s === 5 ? 'd' : i === s ? 'n' : ''}" ${i === s ? 'aria-current="step"' : ''}>${n}</li>`).join('')}</ol>`;
function cmpOut(c) {
  const a = bn(c.a), b = bn(c.b); if (!(a > 0) || !(b > 0)) return '<p class="hint">두 금액을 같은 단위로 넣으면 늘어난 비율을 계산합니다.</p>';
  const up = (b / a - 1) * 100; if (up <= 0) return '<b>늘지 않았습니다.</b><p>빠진 공사나 낮아진 마감재가 없는지 확인하세요.</p>';
  return `<b>${pct(up)} 늘었습니다.</b>${c.r === 'r-twothird' ? `<p>${up >= 10 ? '물가 상승분과 손실보상금을 빼고도 10% 이상이면 조합원 3분의 2 이상 찬성이 필요할 수 있습니다.' : '10%보다 낮습니다. 처음 금액과 비교한 것이 맞는지 확인하세요.'}</p>`
    : '<p>공사비 검증 기준은 시공사를 사업시행인가 전에 정했으면 10%, 뒤에 정했으면 5%, 이미 검증을 받은 뒤라면 추가 3%입니다. 물가 상승분은 빼고 봅니다.</p><p><a href="#/book">물가까지 넣어 자세히 비교하기</a></p>'}`;
}
function pplOut(c) { const p = F.people[c.r], n = bn(c.n); return n > 0 ? `<p class="big"><b>${Math.ceil(Math.round(n) / p[0]).toLocaleString()}명 이상</b>이 함께하면 ${p[1]}할 수 있습니다.</p>` : `<p class="hint">조합원 수를 넣으면 ${p[1]}하는 데 필요한 사람 수를 알려 드립니다.</p>`; }
V.card = id => {
  const c = st.cards.find(x => x.id === id); if (!c) return page('없는 문제입니다', 'prob', '문제', '<p>지웠거나 다른 기기에서 만든 문제입니다.</p>');
  const r = riskOf(c), z = zone(), miss = c.qs.filter((q, i) => c.ok[i] !== 'y').length, urg = F.urgent.includes(c.r) && c.s < 5;
  const late = c.s === 3 && isDay(c.due) && left(c.due) < 0;
  const nx = (k, t, l) => `<button type="button" class="btn${l ? ' line' : ''}" data-cs="${k}">${t}</button>`;
  const body = {
   1: () => `<h2>먼저 확인하세요</h2>${r ? `<div class="card"><p><b>왜 문제인가요</b> ${esc(r.why)}</p><p><b>지금 할 일</b> ${esc(r.now)}</p>${goLinks(r.go)}${caseLinks(r.c)}<p class="hint">근거: ${esc(r.law)} (${G.law}). 전문가 검수 전입니다.</p></div>` : '<p>언제, 누가, 무엇을 했는지부터 적어 두세요. 사실과 들은 말을 나누면 나중에 쓰기 좋습니다.</p>'}
     ${F.compare.includes(c.r) ? `<h3>지난번과 이번 금액</h3><div class="f2"><div class="f"><label for="ca">지난번</label><input id="ca" inputmode="decimal" data-cf="a" value="${esc(c.a)}"></div><div class="f"><label for="cb">이번</label><input id="cb" inputmode="decimal" data-cf="b" value="${esc(c.b)}"></div></div><div id="ccmp" class="sum" aria-live="polite">${cmpOut(c)}</div>` : ''}
     <div class="f"><label for="cnote">확인한 사실</label><textarea id="cnote" rows="4" data-cf="note" placeholder="예: 12월 3일 설명회에서 공사비가 올랐다고 들음">${esc(c.note)}</textarea></div>
     <p class="row">${nx('ask', '글로 물어보기')}${nx('fin', '물을 필요가 없어요', 1)}</p>`,
   2: () => `<h2>${c.round > 1 ? '빠진 답을 다시 물어보세요' : '글로 물어보세요'}</h2><p>받는 곳과 내용을 확인하고 고쳐 쓰세요. 문자, 우편, 방문 접수처럼 보낸 기록이 남는 방법이 좋습니다. 이름과 연락처는 보낼 때 적으세요.</p>
     <label class="sr" for="cask">보낼 글</label><textarea id="cask" rows="14" data-cf="ask">${esc(c.ask)}</textarea><p class="row"><button type="button" class="btn" id="ccopy">복사하기</button>${['r-info', 'r-rule', 'r-vote'].includes(c.r) ? '<a class="btn line" href="#/ask/info">법에 따른 자료 요청서</a>' : ''}${F.to[c.r] ? '<a class="btn line" href="#/ask/city">시청 민원 글</a>' : ''}</p>
     <div class="f"><label for="csent">보낸 날</label><input type="date" id="csent" data-cf="sent" max="${today()}" value="${esc(c.sent || today())}"></div><p class="row">${nx('sent', '보냈어요')}</p>`,
   3: () => `<h2>${late ? '답을 확인할 날이 지났습니다' : '답을 기다리는 중입니다'}</h2><div class="dw" id="cdd">${dateRow({due: isDay(c.due) ? c.due : today(), title: '답을 확인할 날'})}</div>
     <p class="row">${nx('got', '답을 받았어요')}${nx('none', '답이 없어요', 1)}<button type="button" class="btn line" data-ics="card${c.id}">휴대폰 달력에 넣기</button></p>
     <div class="f"><label for="cdue">답을 확인할 날 바꾸기</label><input type="date" id="cdue" data-cf="due" value="${esc(c.due)}"><small>보낸 날부터 15일 뒤로 넣었습니다. 법으로 정한 15일은 자료 열람·복사 요청에 해당합니다. 일반 질문에는 정해진 답변 기한이 없습니다.</small></div>`,
   4: () => `<h2>답이 충분한가요?</h2><div class="f"><label for="cans">받은 답 (없으면 비워 두세요)</label><textarea id="cans" rows="4" data-cf="ans" placeholder="누가, 언제, 뭐라고 답했는지">${esc(c.ans)}</textarea></div>
     <ol class="chk">${c.qs.map((q, i) => `<li><fieldset><legend>${esc(q)}</legend><div class="yn"><button type="button" data-ok="${i}" data-v="y" aria-pressed="${c.ok[i] === 'y'}">답했어요</button><button type="button" data-ok="${i}" data-v="n" aria-pressed="${c.ok[i] === 'n'}">빠졌어요</button></div></fieldset></li>`).join('')}</ol>
     <div class="sum" role="status"><b>${miss ? `확인하지 못한 질문이 ${miss}개 있습니다.` : '모든 질문에 답을 받았습니다.'}</b><p>${miss ? '빠진 것만 다시 묻거나, 시청과 상담처의 도움을 받으세요.' : '답이 맞는지는 근거 자료와 함께 보세요.'}</p></div>
     <p class="row">${miss ? nx('again', '빠진 것만 다시 묻기') + '<a class="btn line" href="#/ask/city">시청에 알리기</a><a class="btn line" href="#/help">상담하기</a>' : ''}${nx('fin', '이 문제 마치기', miss)}</p>`,
   5: () => `<h2>어떻게 끝났나요?</h2><div class="seg" role="group" aria-label="결과">${['해결됨', '일부 해결', '지켜보기'].map(x => `<button type="button" data-end="${x}" aria-pressed="${c.end === x}">${x}</button>`).join('')}</div>
     <div class="f"><label for="cnote">남겨 둘 내용</label><textarea id="cnote" rows="4" data-cf="note">${esc(c.note)}</textarea></div>${r ? `<div class="note"><b>다음 단계 대비</b><p>${esc(r.next)}</p></div>` : ''}<p class="row"><a class="btn" href="#/prob">다른 문제 보기</a></p>`
  }[c.s]();
  return page(c.t, 'prob', '문제', `${cstrip(c.s)}
   ${urg ? '<div class="undo"><b>상담을 먼저 받으세요.</b><p>이 문제는 다툴 수 있는 기간이 짧을 수 있습니다. 받은 서류와 받은 날짜를 들고 상담하세요.</p><p><a class="btn" href="#/help">상담할 곳</a></p></div>' : ''}
   ${body}
   ${F.people[c.r] && c.s < 5 ? `<h2>이웃과 함께하면</h2><div class="card"><div class="f"><label for="cn">우리 조합원 수</label><div class="iu"><input id="cn" inputmode="numeric" data-cf="n" value="${esc(c.n)}"><span>명</span></div>${z?.mem ? `<small>알려진 수: ${esc(z.mem)}</small>` : ''}</div><div id="cppl" aria-live="polite">${pplOut(c)}</div><p class="hint">도시정비법의 조합 방식 기준입니다. 신탁·공공 방식, 소규모 사업, 정관에 따라 다를 수 있습니다.</p></div>` : ''}
   <details><summary>지나온 기록 ${c.log.length}개</summary><ul class="hist">${[...c.log].reverse().map(l => `<li><time>${dot(l.d)}</time><span>${esc(l.t)}</span></li>`).join('')}</ul></details>
   <p class="row">${c.s > 1 ? '<button type="button" class="link" data-cs="back">앞 순서로 돌아가기</button>' : ''}<button type="button" class="link" id="cdel">이 문제 지우기</button></p>`);
};
const cardRow = c => { const late = c.s === 3 && isDay(c.due) && left(c.due) <= 0; return `<li><a href="#/card/${c.id}"><b>${esc(c.t)}</b><span class="${late ? 'hot' : ''}">${c.s === 5 ? esc(c.end || '마침') : c.s === 3 ? `답변 대기${isDay(c.due) ? ', ' + dday(left(c.due)) : ''}` : `${F.steps[c.s]}할 차례`}</span></a></li>`; };
V.prob = g => {
  const one = F.groups.find(x => x[0] === g);
  if (g && !one) return V.none();
  if (one) { const z = zone(); return page(one[1], 'prob', '문제', `<p class="big">${esc(one[2])}</p><p class="hint">우리 구역에 맞는 것을 골라 「내 문제로 해결하기」를 누르세요.</p><ul class="rks">${one[3].map(i => RK.find(r => r.id === i)).map(r => rkCard(r, !z || z.cur === null || r.s <= z.cur)).join('')}</ul>`); }
  const on = st.cards.filter(c => c.s < 5), off = st.cards.filter(c => c.s === 5);
  return page('문제', '', '오늘', `
   <p class="big">걱정 하나를 골라 확인하고, 묻고, 답을 받을 때까지 따라갑니다.</p>
   <p class="note"><b>소송, 명도, 수용, 현금청산 서류를 받았나요?</b> 기한이 짧을 수 있습니다. <a href="#/help">상담부터 받으세요</a>.</p>
   ${st.role !== 'o' ? `<div class="note"><b>${ROLE[st.role]}용 문제는 아직 준비 중입니다</b><p>아래는 대부분 소유주 기준입니다. <a href="#/prob/move">이주·공사 피해</a>와 <a href="#/help">상담할 곳</a>을 먼저 보세요.</p></div>` : ''}
   ${on.length ? `<h2>해결 중인 문제 ${on.length}개</h2><ul class="cl2">${on.map(cardRow).join('')}</ul>` : ''}
   <section class="worry"><h2><label for="wtx">무엇이 걱정되세요?</label></h2><p class="hint">편하게 적거나 아래에서 골라 주세요. 관련된 점검 항목과 다른 지역 선례를 찾아 드립니다.</p>
    <textarea id="wtx" rows="3" placeholder="예: 시공사가 공사비를 또 올려 달라고 한대요">${esc(chk().w || '')}</textarea>
    <div class="chips">${WY.map(w => `<button type="button" class="chip" data-wy="${esc(w)}">${esc(w)}</button>`).join('')}</div>
    <div id="wst" role="status">${wst()}</div>
    <div id="wres" aria-live="polite">${worryOut()}</div>
    <p><button type="button" class="btn line sm" id="mketc">적은 걱정을 그대로 내 문제로 만들기</button></p></section>
   <h2>문제 종류로 찾기</h2><div class="acts wide2">${F.groups.map(x => `<a class="act" href="#/prob/${x[0]}"><b>${x[1]}</b><span>${x[2]}</span></a>`).join('')}</div>
   ${off.length ? `<details><summary>마친 문제 ${off.length}개</summary><ul class="cl2">${off.map(cardRow).join('')}</ul></details>` : ''}
   <p class="more"><a href="#/check">단계별로 모두 점검하기</a> <a href="#/cases">다른 지역 선례</a> <a href="#/help">상담할 곳</a></p>`);
};
/* 서류함 위아래 */
const boxTop = () => { const n = st.dates.filter(d => left(d.due) >= 0).sort((a, b) => a.due.localeCompare(b.due)); return `<div class="acts wide2"><a class="act" href="#/ask"><b>질문지와 요청서</b><span>질문지, 자료 요청서, 민원, 의견서, 철회서</span></a><a class="act" href="#/dates"><b>기한</b><span>${n.length ? `가장 가까운 날: ${esc(n[0].title)}, ${dday(left(n[0].due))}` : '마감일을 넣으면 남은 날을 셉니다'}</span></a></div>`; };
const boxLog = () => { const l = st.cards.flatMap(c => [...c.log].reverse().map(x => ({...x, c}))).sort((a, b) => b.d.localeCompare(a.d)).slice(0, 8); return l.length ? `<h2>묻고 답받은 기록</h2><ul class="hist">${l.map(x => `<li><time>${dot(x.d)}</time><span><a href="#/card/${x.c.id}">${esc(x.c.t)}</a><br>${esc(x.t)}</span></li>`).join('')}</ul>` : ''; };
/* 넘어가기 전 질문 */
const gk = i => `${st.zone || 'x'}_${i}`;
const gateBox = i => { if (st.role !== 'o') return ''; const g = F.gate[i], v = st.gate[gk(i)]; return `<div class="gate"><span>다음 단계로 가기 전에</span><h2>${esc(g[0])}</h2><div class="yn"><button type="button" data-gate="${gk(i)}" data-v="y" aria-pressed="${v === 'y'}">네</button><button type="button" data-gate="${gk(i)}" data-v="n" aria-pressed="${v === 'n'}">아니요, 모르겠어요</button></div>${v === 'n' ? `<p>${esc(g[1])}</p>${g[3] === 'steps/' + i ? '<p>바로 아래 준비할 것을 보세요.</p>' : `<p><a class="btn" href="#/${g[3]}">${g[2]}</a></p>`}` : v === 'y' ? '<p>좋습니다. 근거가 되는 자료도 함께 보관하세요.</p>' : ''}</div>`; };
/* 절차 첫 화면 */
function stepsHome() {
  const z = zone(), raw = Z.list.find(x => x.id === st.zone), f = st.fix[st.zone] || {}, kd = z && F.kind[z.k];
  const sel = (k, l, o) => `<div class="f"><label for="fx-${k}">${l}</label><select id="fx-${k}" data-fix="${k}"><option value="">앱 자료대로</option>${o.map(x => `<option value="${x[0]}" ${String(f[k] ?? '') === String(x[0]) ? 'selected' : ''}>${x[1]}</option>`).join('')}</select></div>`;
  return page('절차', '', '오늘', `
   <p class="big">${z && z.id !== 'none' ? `<b>${esc(z.name)}</b><br>${z.cur !== null ? `지금 ${z.cur + 1}단계, ${G.stages[z.cur].n}` : '단계를 확인하지 못했습니다'}` : '재개발·재건축은 보통 11단계를 거칩니다.'}</p>
   ${z?.fixed ? '<p class="hint">직접 고친 정보로 보고 있습니다. <button type="button" class="link" id="unfix">앱 자료로 되돌리기</button></p>' : ''}
   ${kd && z.id !== 'none' ? `<div class="note"><b>${kd[0]}</b><p>${kd[1]}</p></div>` : ''}
   ${flow(z)}
   ${raw && raw.id !== 'none' ? `<details ${z.fixed ? 'open' : ''}><summary>우리 구역 정보가 실제와 다르면</summary><p class="hint">앱 자료는 ${Z.checked}에 확인한 것이고 자동으로 바뀌지 않습니다. 시청이나 조합에서 확인한 내용으로 고쳐 쓰세요.</p>${sel('cur', '지금 단계', G.stages.map((s, i) => [i, `${i + 1}단계 ${s.n}`]))}${sel('k', '사업 종류', ['재개발', '재건축', '소규모'].map(x => [x, x]))}${sel('way', '이끄는 곳', ['조합', '신탁', '공공'].map(x => [x, x]))}</details>` : ''}
   <p class="hint">순서는 구역마다 조금 다를 수 있습니다. 신탁·공공 방식은 구역 지정과 시행자 지정이 함께 되기도 합니다.</p>
   <p class="more"><a href="#/words">쉬운 용어와 실제 사례</a> <a href="#/cases">다른 지역 선례</a> <a href="#/about">자료 기준과 한계</a></p>`);
}
/* 오늘 할 일: 권리를 잃는 기한 → 서명·투표 전 확인 → 늦어진 답 → 다음 단계 준비 */
function todos() {
  const z = zone(), o = [], add = (p, t, s, h, hot) => o.push({p, t, s, h, hot});
  st.dates.forEach(d => { const n = left(d.due), key = ['union', 'apply', 'appeal', 'chok', 'view'].includes(d.type);
    if (key && n < 0 && n >= -14) add(0, `지난 기한: ${d.title}`, '놓쳤다면 바로 상담하세요. 이미 했다면 기한에서 지우세요.', 'help', true);
    else if (key && n >= 0 && n <= 30) add(1 + n / 100, d.title, `${dday(n)}, ${kday(d.due)}`, 'dates/' + d.type, n <= 7);
    else if (d.type === 'meet' && n >= 0 && n <= 21) add(2 + n / 100, '총회 책자를 점검하세요', `총회 ${dday(n)}`, 'book', n <= 7);
    else if (d.type === 'etc' && n >= 0 && n <= 7) add(2 + n / 100, d.title, dday(n), 'dates', n <= 2); });
  st.cards.filter(c => c.s < 5).forEach(c => { const u = F.urgent.includes(c.r) && c.s < 3;
    if (c.s === 3 && isDay(c.due) && left(c.due) > 0) return;
    add(u ? 1.5 : c.s === 3 ? 3 : 3.5, {1:'문제를 확인하세요', 2:'질문을 보내세요', 3:'답이 왔는지 확인하세요', 4:'받은 답을 확인하세요'}[c.s], c.t, 'card/' + c.id, u || c.s === 3); });
  if (z && z.id !== 'none') { const i = z.cur, v = st.gate[gk(i)];
    if (i === null) add(4, '우리 구역의 단계를 확인하세요', '시청이나 조합에 물어 「절차」에서 고쳐 주세요.', 'steps');
    else if (st.role === 'o' && v !== 'y') add(4, F.gate[i][0], v === 'n' ? F.gate[i][1] : '이 단계에서 꼭 알아야 할 것입니다.', v === 'n' ? F.gate[i][3] : 'steps/' + i); }
  const un = G.docs.find(d => Object.values(st.docs[d.id] || {}).includes('n'));
  if (un) add(2.5, '모르는 것을 글로 물어보세요', `${un.n}: 내기 전에 질문지를 보내세요.`, 'ask/q');
  if (z && st.role === 'o' && !['save', 'loan', 'cash'].some(k => Number.isFinite(st.calc[k]))) add(5, '우리 집이 감당할 금액을 정하세요', '저축과 빌릴 수 있는 돈을 넣으면 분담금과 비교합니다.', 'calc');
  if (z && !st.dates.length) add(6, '받은 서류의 마감일을 넣으세요', '받은 서류가 없으면 넘어가도 됩니다.', 'dates');
  return o.sort((a, b) => a.p - b.p);
}
const todoRow = (t, i, l, n = 0) => `<li class="${t.hot ? 'hot' : ''}"><a href="#/${t.h}"><i aria-hidden="true">${i + 1 + n}</i><b>${esc(t.t)}</b><span>${esc(t.s)}</span></a></li>`;

V.cases = a => {
  const one = CS.find(c => c.id === a), s = one ? one.s : (a === undefined || a === '' ? null : +a);
  const list = one ? [one, ...CS.filter(c => c.s === one.s && c !== one)] : CS.filter(c => s === null || c.s === s);
  const stages = [...new Set(CS.map(c => c.s))].sort((x, y) => x - y);
  return page('다른 지역 선례', 'prob', '문제', `
   <p class="big">다른 곳에서 실제로 있었던 일과 거기서 배울 점입니다.</p>
   <div class="chips" role="group" aria-label="단계로 고르기"><a class="chip" href="#/cases" ${s === null && !one ? 'aria-current="true"' : ''}>전체</a>${stages.map(i => `<a class="chip" href="#/cases/${i}" ${s === i && !one ? 'aria-current="true"' : ''}>${sname(i)}</a>`).join('')}</div>
   ${list.map(c => `<article class="case${c === one ? ' on' : ''}" id="c-${c.id}"><p class="sn">${sname(c.s)} · ${esc(c.where)} · ${esc(c.when)}</p><h2>${esc(c.t)}</h2>
     <p><b>무슨 일이</b> ${esc(c.what)}</p><p><b>어떻게 됐나</b> ${esc(c.end)}</p><p class="lrn"><b>우리가 배울 점</b> ${esc(c.learn)}</p>
     <p class="hint">${tag(c.lv)} 출처: ${/^https:/.test(c.src[1]) ? `<a href="${esc(c.src[1])}" target="_blank" rel="noopener">${esc(c.src[0])}</a>` : `<a href="${esc(c.src[1])}">${esc(c.src[0])}</a>`}</p></article>`).join('')}
   <p class="hint">숫자와 날짜는 출처 기사·판결 기준이며 이후 바뀌었을 수 있습니다. 판결은 그 사건의 사정에 따른 것이라 다른 구역에 그대로 들어맞지 않을 수 있습니다.</p>`);
};
let wRun = null, wErr = '', wOk = '';
const wPaint = () => { const el = $('#wst'); if (el) el.innerHTML = wst(); };
function wst() { // 걱정 상자의 Claude 상태: 실패 이유를 지우지 않고 남긴다
  if (wRun) return '<p><b>Claude가 답을 준비하고 있습니다.</b> 보통 5초에서 1분 걸립니다. 허락을 묻는 창이 뜨면 허락해 주세요.</p><p><button type="button" class="btn line sm" id="wstop">그만두기</button></p>';
  const why = wErr || (AI === null ? `이 화면에서는 Claude가 바로 연결되지 않습니다. ${aiWhy}` : '');
  return `${AI === null ? '' : `<p><button type="button" class="btn line sm" id="wai">${AI === undefined ? 'Claude 연결 확인 중…' : 'Claude에게 물어보기'}</button>${AI ? ' <button type="button" class="btn line sm" id="wtest">연결 시험</button>' : ''}</p>`}
   ${wOk ? `<p><b>${esc(wOk)}</b></p>` : ''}${why ? `<div class="note err"><b>Claude의 답을 받지 못했습니다</b><p>${esc(why)}</p></div>` : ''}
   <details ${why ? 'open' : ''}><summary>Claude 대화창에서 답 가져오기</summary><ol><li>걱정을 위에 적고 「질문 복사하기」를 누릅니다.</li><li><a href="https://claude.ai/new" target="_blank" rel="noopener">Claude 대화창</a>에 붙여 넣고 보냅니다.</li><li>받은 답을 아래에 붙이고 「답 넣기」를 누릅니다.</li></ol>
    <p><button type="button" class="btn line sm" id="whc">질문 복사하기</button></p><label for="wht">Claude의 답</label><textarea id="wht" rows="3"></textarea><p><button type="button" class="btn line sm" id="whp">답 넣기</button></p></details>`;
}
const wHead = t => { const z = zone(); return `광명시 재개발·재건축 주민을 돕는 도우미로서, 주민의 걱정에 쉬운 우리말로 답해 주세요. 오늘은 ${today()}입니다.
원칙: 사업에 찬성·반대를 권하지 않습니다. 위법이라고 단정하지 않습니다. 모르면 모른다고 하고 상담을 권합니다.
주민의 구역: ${z ? `${z.name} (${z.k}, ${z.cur !== null ? sname(z.cur) : '단계 모름'})` : '고르지 않음'}
주민의 걱정: ${t}`; };
const wText = () => { const t = String($('#wtx')?.value || chk().w || '').trim(); if (!t) { toast('걱정되는 점을 먼저 적어 주세요.'); return ''; } chk().w = t; save(); return t; };
async function worryAI(test) {
  const t = test ? '' : wText(); if (!test && !t) return;
  if (!AI) return toast(AI === undefined ? 'Claude 연결을 확인하는 중입니다. 잠시 뒤 다시 눌러 주세요.' : '이 화면에서는 아래 「대화창에서 답 가져오기」를 써 주세요.');
  if (wRun) return;
  const c = chk(), ctl = wRun = new AbortController(); wErr = wOk = ''; wPaint(); let got = false;
  try {
    if (test) { await AI('「네」 한 글자로만 답하세요.', {modelTier: 'quick', cache: false, signal: ctl.signal}); wOk = '연결이 됩니다. 이제 걱정을 적고 물어보세요.'; }
    else {
      const r = await AI.json(`${wHead(t)}
답은 3~5문장으로 씁니다.
점검 항목(id: 내용): ${RK.map(r => `${r.id}: ${r.q}`).join(' / ')}
선례(id: 내용): ${CS.map(x => `${x.id}: ${x.where} ${x.t}`).join(' / ')}
JSON 하나로만 답하세요: {"answer":"답","todo":["지금 할 일 최대 4개"],"risks":["관련 점검 항목 id 최대 4개"],"cases":["관련 선례 id 최대 3개"]}`, {modelTier: 'default', signal: ctl.signal});
      if (!r?.answer) throw {code: 'empty_completion'};
      const ok = (l, set) => (Array.isArray(l) ? l : []).filter(x => set.some(y => y.id === x));
      c.wa = {q: t, at: today(), answer: aiStr(r.answer, 900), todo: (Array.isArray(r.todo) ? r.todo : []).slice(0, 4).map(x => aiStr(x, 200)), cases: ok(r.cases, CS).slice(0, 3)};
      ok(r.risks, RK).forEach(id => { if (!c[id]) c[id] = 'u'; }); c.w = t; save(); got = true; }
  } catch (e) { if (!isStop(e)) wErr = aiMsg(e); }
  wRun = null; if ($('#wst')) { if (got) { draw(true); $('#wres')?.scrollIntoView(); } else wPaint(); }
  if (got) toast('답을 받았습니다.');
}
function worryPut() {
  const v = String($('#wht')?.value || '').trim(), t = wText(); if (!t) return; if (v.length < 5) return toast('Claude의 답을 먼저 붙여 주세요.');
  chk().wa = {q: t, at: today(), answer: v.slice(0, 6000), todo: [], cases: []}; wErr = ''; save(); draw(true); $('#wres')?.scrollIntoView(); toast('답을 넣었습니다.');
}
const prep = i => { const p = P[i]; return `<div class="prep"><h4>미리 준비할 것</h4>${ul(p.ready, 'todo')}<h4>이런 일이 생기면</h4><dl class="sg">${p.sign.map(s => `<div><dt>${esc(s[0])}</dt><dd>${esc(s[1])}</dd></div>`).join('')}</dl><p class="go">${p.go.map((g, j) => `<a class="btn ${j ? 'line' : ''} sm" href="#/${g[1]}">${g[0]}</a>`).join('')}</p>${(n => n ? `<p class="cl"><a href="#/cases/${i}">다른 지역 선례 ${n}건</a> <a href="#/check">단계별 점검</a></p>` : '')(CS.filter(c => c.s === i).length)}</div>`; };


/* ---------- 화면 ---------- */

const pickZone = () => `<div class="pz"><label for="zs">${zone() ? '우리 구역' : '우리 구역을 골라 주세요'}</label><select id="zs"><option value="">단지나 구역 고르기</option>${GROUPS.map(g => `<optgroup label="${g}">${Z.list.filter(z => z.g === g).map(z => `<option value="${z.id}" ${st.zone === z.id ? 'selected' : ''}>${esc(z.name)}</option>`).join('')}</optgroup>`).join('')}</select></div>`;
const GROUPS = ['하안동','철산동','광명동','소규모·기타'];
V.home = () => {
  const z = zone(), cur = z ? z.cur : null, has = cur !== null, unk = z && z.id === 'none';
  const td = todos(), on = st.cards.filter(c => c.s < 5);
  return `<header class="hero"><div class="in">
    ${pickZone()}
    ${!z ? '<h1>우리 동네는 지금<br>어느 단계일까요?</h1><p class="now">구역을 고르면 지금 단계와 오늘 할 일을 알려 드립니다. 아래 걱정 목록은 바로 써도 됩니다.</p>'
      : `<h1>${unk ? '아직 확인되지 않은<br>동네입니다' : has ? `지금 ${cur + 1}단계,<br>${G.stages[cur].n}` : '단계를 확인하지<br>못한 곳입니다'}</h1>${has ? strip(cur) : ''}<p class="now">${z.fixed ? '직접 고친 정보로 보고 있습니다.' : esc(z.now)}</p>
         <p class="asof">${z.src && !z.fixed ? tag(z.lv) + ' ' + srcLink(z.src) : ''} <a href="#/zone/${z.id}">구역 자세히</a> <a href="#/steps">전체 절차</a></p>`}
  </div></header>
  <div class="in">
   ${td.length ? `<section><h2>오늘 할 일</h2><ol class="td">${td.slice(0, 3).map((t, i, l) => todoRow(t, i, l)).join('')}</ol>${td.length > 3 ? `<details><summary>그다음 할 일 ${td.length - 3}개</summary><ol class="td">${td.slice(3).map((t, i, l) => todoRow(t, i, l, 3)).join('')}</ol></details>` : ''}</section>`
     : z ? '<section><h2>오늘 할 일</h2><p>지금 급한 일은 없습니다. 새 서류를 받으면 아래에서 시작하세요.</p></section>' : ''}
   <section class="worry"><h2>무엇이 걱정되세요?</h2><p class="hint">고르면 확인하고, 묻고, 답을 받을 때까지 도와드립니다.</p>
    <div class="chips">${WY.slice(0, 6).map(w => `<button type="button" class="chip" data-wy="${esc(w)}">${esc(w)}</button>`).join('')}<a class="chip" href="#/prob">직접 적기</a></div></section>
   ${on.length ? `<section><h2>해결 중인 문제</h2><ul class="cl2">${on.slice(0, 4).map(cardRow).join('')}</ul>${on.length > 4 ? '<p><a href="#/prob">모두 보기</a></p>' : ''}</section>` : ''}
   <section><h2>바로 하기</h2>
    <div class="acts wide2">
     <a class="act" href="#/docs"><b>서류를 받았어요</b><span>동의서, 서면결의서, 분양신청서</span></a>
     <a class="act" href="#/book"><b>총회 책자를 받았어요</b><span>숫자를 넣고 주의할 점 찾기</span></a>
     <a class="act" href="#/calc"><b>얼마까지 낼 수 있을까요</b><span>세 가지 상황과 우리 집 한도 비교</span></a>
     <a class="act" href="#/help"><b>상담받고 싶어요</b><span>현장지원센터, 시청, 법률 상담</span></a>
    </div>
    <p class="more"><a href="#/setup">내 정보 바꾸기 (${ROLE[st.role]})</a> <a href="#/manual">사용법과 예시</a> <a href="#/about">자료 기준과 한계</a></p></section>
  </div>`;
};

V.setup = () => `<header class="hero slim"><div class="in">${back('', '오늘')}<h1>내 정보 바꾸기</h1></div></header>
  <div class="in">
   <section><h2>나는</h2><div class="seg" role="group" aria-label="나의 입장">${Object.entries(ROLE).map(([k, v]) => `<button type="button" data-role="${k}" aria-pressed="${st.role === k}">${v}</button>`).join('')}</div></section>
   <section><h2><label for="zq">우리 동네 찾기</label></h2>
    <input id="zq" type="search" placeholder="예: 하안주공 5, 광명11, 철산" autocomplete="off">
    <p id="zn" class="hint" role="status"></p>
    ${GROUPS.map(g => `<div class="zg"><h3>${g}</h3><div class="zl">${Z.list.filter(z => z.g === g).map(z =>
      `<button type="button" data-zone="${z.id}" data-k="${esc((z.name + (z.place || '') + z.k + z.g + z.now).replace(/[\s·]/g, ''))}" ${st.zone === z.id ? 'aria-current="true"' : ''}><b>${esc(z.name)}</b><span>${z.k} ${z.cur === null ? esc(z.way) : `${z.cur + 1}단계 ${G.stages[z.cur].n}`}</span></button>`).join('')}</div></div>`).join('')}
   </section>
   <section><h2>화면</h2><label class="sw"><input type="checkbox" id="big" ${st.big ? 'checked' : ''}> 글씨를 더 크게</label></section>
   <section><h2>내 기록</h2><p class="hint">기록은 이 기기에만 있습니다. 휴대폰을 바꾸기 전에 파일로 저장해 두세요.</p>
    <div class="row"><button type="button" class="btn line" id="exp">파일로 저장</button><label class="btn line" for="imp">파일 불러오기</label><input type="file" id="imp" accept=".json,application/json" class="sr"><button type="button" class="btn line red" id="wipe">모두 지우기</button></div></section>
   <p class="more"><a href="#/manual">사용법</a> <a href="#/install">앱 설치</a> <a href="#/about">자료 기준과 한계</a></p>
  </div>`;

V.zone = id => {
  const z = Z.list.find(x => x.id === id); if (!z) return V.none();
  const rows = [['사업', z.k], ['방식', z.way + (z.agent ? ` (${z.agent})` : '')], ['위치', z.place], ['세대수', z.units], ['조합원', z.mem], ['시공사', z.builder], ['공사비', z.cost], ['사무실', z.office]].filter(r => r[1]);
  return page(z.name, '', '오늘', `
   <p class="big">${esc(z.now)}</p>
   <p class="asof">${z.src ? tag(z.lv) + ' ' + srcLink(z.src) : ''}</p>
   ${z.gap ? `<div class="note"><b>자료가 다르거나 모르는 점</b><p>${esc(z.gap)}</p></div>` : ''}
   ${z.id !== st.zone ? `<p><button type="button" class="btn" data-zone="${z.id}">우리 구역으로 정하기</button></p>` : ''}
   <div class="two nogap"><section><h2>알려진 내용</h2><dl class="facts">${rows.map(r => `<dt>${r[0]}</dt><dd>${esc(r[1])}</dd>`).join('')}${z.tel ? `<dt>전화</dt><dd><a href="tel:${z.tel}">${z.tel}</a></dd>` : ''}</dl>
    ${z.tel ? `<p class="hint">사무실과 전화는 시청 자료 기준이라 바뀌었을 수 있습니다.</p>` : ''}
    ${z.h.length ? `<h2>지나온 일</h2><ul class="hist">${z.h.map(h => `<li><time>${esc(h[0])}</time><b>${esc(h[1])}</b><small>${srcLink(h[2])}</small></li>`).join('')}</ul>` : ''}</section>
   <section>${z.cur === null ? '' : `<h2>전체 길에서 지금 위치</h2>${line(z.cur)}`}</section></div>`);
};
const line = cur => `<ol class="line">${G.stages.map((s, i) => `<li class="${i < cur ? 'done' : i === cur ? 'now' : ''}"><a href="#/steps/${i}"><b>${s.n}</b><span>${s.t}</span></a></li>`).join('')}</ol>
  <p class="hint">앞뒤 순서는 구역마다 조금 다를 수 있습니다. 신탁·공공 방식은 구역 지정과 시행자 지정이 함께 되기도 합니다.</p>`;

V.steps = n => {
  const i = +n; if (n === undefined || n === '') return stepsHome();
  const s = G.stages[i]; if (!s) return V.none();
  const z = zone();
  return page(`${i + 1}단계 ${s.n}`, 'steps', '절차', `
   ${z && z.cur === i ? `<p class="here">${esc(z.name)}의 지금 단계입니다.</p>` : ''}
   <p class="big">${esc(s.what)}</p>
   <div class="undo"><span>되돌릴 수 있나요?</span><b>${s.back[0]}</b><p>${esc(s.back[1])}</p></div>
   <h2>${ROLE[st.role]}가 할 일</h2>${ul(s.do[st.role], 'todo')}
   ${gateBox(i)}
   <h2>이 단계를 대비하는 법</h2>${prep(i)}
   <h2>이때 자주 생기는 피해</h2>${ul(s.harm, 'harm')}
   ${(l => l.length ? `<h2>점검해 볼 신호</h2><ul class="rks">${l.map(r => rkCard(r, z && z.cur !== null && i <= z.cur)).join('')}</ul>` : '')(RK.filter(r => r.s === i))}
   ${(l => l.length ? `<h2>다른 지역에서는</h2><ul class="cs">${l.map(c => `<li><a href="#/cases/${c.id}"><b>${esc(c.t)}</b><small>${esc(c.where)} · ${esc(c.when)}</small></a></li>`).join('')}</ul>` : '')(CS.filter(c => c.s === i))}
   <h2>물어볼 것</h2>${ul(G.asks[i].slice(0, 3))}
   <p><a class="btn" href="#/ask">질문지로 만들기</a></p>
   <p class="hint">${tag('확정')} 근거: ${s.law} (${G.law}). ‘자주 생기는 피해’는 보도와 상담 사례를 정리한 것입니다.</p>
   <nav class="pn">${i ? `<a href="#/steps/${i - 1}">‹ ${G.stages[i - 1].n}</a>` : '<i></i>'}${i < 10 ? `<a href="#/steps/${i + 1}">${G.stages[i + 1].n} ›</a>` : ''}</nav>`);
};

/* 서류 점검 */
V.docs = id => {
  if (!id) return page('서류함', '', '오늘', `${boxTop()}<h2>받은 서류 점검하기</h2><div class="acts wide2">${G.docs.map(d => {
    const a = Object.values(st.docs[d.id] || {}); return `<a class="act" href="#/docs/${d.id}"><b>${d.n}</b><span>${d.when}${a.length ? `, ${a.length}/${d.items.length} 확인함` : ''}</span></a>`; }).join('')}</div>
    <div class="note"><b>급하게 서명하라고 하면</b><p>“읽어 보고 내일 드릴게요”라고 하셔도 됩니다. 서류 사진을 먼저 찍어 두세요.</p></div>${boxLog()}`);
  const d = G.docs.find(x => x.id === id); if (!d) return V.none();
  const a = st.docs[id] || {};
  return page(d.n, 'docs', '서류함', `
   <p class="big">${esc(d.s)}</p>
   ${id === 'book' ? '<a class="act main" href="#/book"><b>책자 숫자를 넣고 점검하기</b><span>날짜, 안건, 공사비, 사업비, 비례율을 비교해 주의할 점을 찾아 드려요</span></a>' : ''}
   <h2>내면 이렇게 됩니다</h2>${ul(d.eff)}
   <div class="undo"><span>낸 뒤에 되돌릴 수 있나요?</span><p>${esc(d.back)}</p></div>
   <h2>하나씩 확인해 보세요</h2>
   <ol class="chk">${d.items.map((q, i) => `<li><fieldset><legend>${esc(q[0])}</legend><p>${esc(q[1])}</p><div class="yn">
     <button type="button" data-doc="${id}" data-i="${i}" data-v="y" aria-pressed="${a[i] === 'y'}">확인했어요</button>
     <button type="button" data-doc="${id}" data-i="${i}" data-v="n" aria-pressed="${a[i] === 'n'}">없거나 모르겠어요</button></div></fieldset></li>`).join('')}</ol>
   <div id="sum" class="sum" role="status">${docSum(d)}</div>
   ${d.dl ? `<h2>날짜도 적어 두세요</h2><p>${d.dl === 'union' ? '동의한 날을 넣으면 거둘 수 있는 마지막 날을 계산합니다.' : '마감일을 넣어 두면 앱을 열 때마다 남은 날을 알려 드립니다.'}</p><p><a class="btn line" href="#/dates/${d.dl}">기한에 넣기</a></p>` : ''}
   <p class="hint">${tag('확정')} 근거: ${d.law} (${G.law})</p>`);
};
function docSum(d) {
  const a = st.docs[d.id] || {}, n = Object.values(a).filter(v => v === 'n').length, y = Object.values(a).filter(v => v === 'y').length;
  if (!n && !y) return '위에서 하나씩 눌러 주세요. 모르는 것은 질문지로 모아 드립니다.';
  if (y === d.items.length) return `<b>${y}가지를 모두 확인했습니다.</b><p>서류에 문제가 없다는 뜻은 아닙니다. 낼지 말지는 부담할 금액까지 보고 정하세요.</p>`;
  return `<b>${n ? `아직 모르는 것이 ${n}가지 있습니다.` : `${y}가지를 확인했습니다. ${d.items.length - y}가지가 남았습니다.`}</b>${n ? `<p>서명하기 전에 글로 답을 받아 두면 좋습니다.</p><a class="btn" href="#/ask">질문지에서 보기</a>` : ''}`;
}

/* 분담금 */
const CD = {mode:'a', own:60000, price:90000, save:10000, loan:15000, extra:2000, rate:4.5, month:60, hi:110, mid:100, lo:85, rev:20000, cost:14000, build:11000, asset:6000, up:10};
const calc = () => { const c = {...CD}; for (const k in CD) if (k === 'mode' ? ['a','b'].includes(st.calc[k]) : Number.isFinite(st.calc[k])) c[k] = st.calc[k];
  if (Number.isFinite(st.calc.cash) && !Number.isFinite(st.calc.save)) { c.save = st.calc.cash; if (!Number.isFinite(st.calc.loan)) c.loan = 0; } // 예전 기록의 ‘마련할 수 있는 돈’
  c.cash = c.save + c.loan - c.extra; return c; };
const won = v => { const n = Math.round(Math.abs(v)), e = Math.floor(n / 10000), r = n % 10000; return (e ? `${e.toLocaleString()}억` : '') + (r || !e ? `${e ? ' ' : ''}${r.toLocaleString()}만` : '') + '원'; };
function ratioB(c, up, rv) { return c.asset > 0 ? (c.rev * (1 + rv / 100) - c.cost - c.build * up / 100) / c.asset * 100 : NaN; }
const num = (id, l, u, c, h = '') => `<div class="f"><label for="c-${id}">${l}</label><div class="iu"><input id="c-${id}" data-c="${id}" inputmode="decimal" value="${c[id].toLocaleString()}" ${h ? `aria-describedby="h-${id}"` : ''}><span>${u}</span></div>${h ? `<small id="h-${id}">${h}</small>` : ''}</div>`;
V.calc = () => {
  const c = calc(), ex = !Object.keys(st.calc).some(k => k !== 'mode');
  return page('내 돈 계산', '', '오늘', `
   <p class="big">분담금은 한 숫자로 정해지지 않습니다. 좋을 때부터 나쁠 때까지 함께 보세요.</p>
   <p id="ex" class="here" ${ex ? '' : 'hidden'}>지금 들어 있는 것은 예시 숫자입니다. 우리 집 숫자로 바꿔 주세요.</p>
   <div class="two nogap"><section>
    ${num('own', '우리 집 평가액', '만원', c, '시세가 아니라 감정평가액(종전자산 평가액)입니다.')}
    ${num('price', '새 집 조합원 분양가', '만원', c, '원하는 평형의 가격입니다.')}
    <div class="seg" role="group" aria-label="비례율 넣는 방법"><button type="button" data-mode="a" aria-pressed="${c.mode === 'a'}">비례율만 알아요</button><button type="button" data-mode="b" aria-pressed="${c.mode === 'b'}">사업비 자료가 있어요</button></div>
    ${c.mode === 'a' ? `<div class="f3">${num('hi', '좋을 때', '%', c)}${num('mid', '보통', '%', c)}${num('lo', '나쁠 때', '%', c)}</div><p class="hint">설명회에서 들은 비례율을 ‘좋을 때’에 넣고, 보통과 나쁠 때는 더 낮게 넣어 보세요.</p>`
     : `${num('rev', '총수입 (분양 수입 합계)', '억원', c)}${num('cost', '총사업비', '억원', c)}${num('build', '그중 공사비', '억원', c)}${num('asset', '종전자산 총액 (모두의 평가액 합계)', '억원', c)}
      <div class="f"><label for="c-up">공사비가 <b id="upv">${c.up}%</b> 오르면</label><input type="range" id="c-up" data-c="up" min="0" max="50" step="1" value="${c.up}"></div>`}
    <h2>우리 집 한도</h2><p class="hint">얼마까지 감당할지는 우리 집이 정합니다. 이 기기에만 저장됩니다.</p>
    ${num('save', '쓸 수 있는 저축', '만원', c, '생활비와 비상금은 빼고 넣으세요.')}
    ${num('loan', '빌릴 수 있는 돈', '만원', c, '은행에서 확인한 금액을 넣으세요. 모르면 0으로 두세요.')}
    ${num('extra', '따로 들어갈 돈', '만원', c, '이사비, 세금, 등기비처럼 분담금 말고 드는 돈입니다.')}
    <div class="f2">${num('month', '매달 낼 수 있는 이자', '만원', c)}${num('rate', '대출 이자율 (1년)', '%', c)}</div>
   </section><section id="out" aria-live="polite">${calcOut(c)}</section></div>
   <h2>이 계산에 없는 돈</h2>${ul(['이주비와 중도금 이자','취득세와 등기 비용','재건축부담금','발코니 확장 같은 선택 비용','대출 원금을 갚는 돈 (한도 판정은 이자만 봅니다)'])}<p class="hint">금액을 알면 「따로 들어갈 돈」에 더해 주세요.</p>
   <p class="hint">${tag('추정')} 분담금 = 조합원 분양가 − (평가액 × 비례율). 이해를 돕는 계산이며 실제 금액은 관리처분계획에서 정해집니다.</p>
   <p><button type="button" class="link" id="creset">예시 숫자로 되돌리기</button></p>`);
};
const JN = ['감당 가능', '빠듯함', '어려움'];
function judge(c, pay) { // 저축·대출 한도, 매달 이자 한도와 비교한다. 빠듯함: 한도의 90%(이자는 80%)를 넘음
  const need = Math.max(0, pay + c.extra), all = c.save + c.loan, debt = Math.max(0, need - c.save), it = debt * c.rate / 1200, m = `${(Math.round(it * 10) / 10).toLocaleString()}만원`;
  if (need > all) return {k: 2, w: `따로 들어갈 돈까지 ${won(need - all)}이 모자랍니다.`};
  if (it > c.month) return {k: 2, w: `${won(debt)}을 빌리면 이자가 매달 약 ${m}으로 한도를 넘습니다.`};
  if (!debt) return {k: 0, w: '빌리지 않아도 됩니다.'};
  return {k: need > all * 0.9 || it > c.month * 0.8 ? 1 : 0, w: `${won(debt)}을 빌리고, 이자는 매달 약 ${m}입니다.`};
}
function calcOut(c) {
  const sc = c.mode === 'a' ? [['좋을 때', c.hi, '내가 넣은 비례율'], ['보통', c.mid, '내가 넣은 비례율'], ['나쁠 때', c.lo, '내가 넣은 비례율']]
    : [['좋을 때', ratioB(c, 0, 0), '사업비가 그대로'], ['보통', ratioB(c, c.up, 0), `공사비 ${c.up}% 오름`], ['나쁠 때', ratioB(c, c.up * 2, -5), `공사비 ${c.up * 2}% 오르고 수입 5% 줄어듦`]];
  if (!(c.own > 0) || !(c.price > 0) || sc.some(s => !Number.isFinite(s[1]))) return `<div class="note"><b>숫자를 확인해 주세요</b><p>평가액, 분양가, 종전자산 총액은 0보다 커야 합니다.</p></div>`;
  const pay = sc.map(s => c.price - c.own * s[1] / 100), max = Math.max(1, ...pay.map(Math.abs), c.cash), jd = pay.map(p => judge(c, p));
  const gap = pay[2] - pay[0];
  return `<h2 class="res">${gap > 0 ? `상황에 따라 ${won(gap)}까지<br>차이가 납니다` : '세 경우의 차이가 없거나<br>순서가 뒤바뀌었습니다'}</h2>
   <div class="bars">${sc.map((s, i) => `<div class="bar b${i}"><div class="bl"><b>${s[0]}</b><span>비례율 ${(+s[1].toFixed(1)).toLocaleString()}%, ${s[2]}</span></div>
     <div class="bt"><i style="width:${Math.max(1, Math.abs(pay[i]) / max * 100)}%" class="${pay[i] < 0 ? 'plus' : ''}"></i>${c.cash > 0 ? `<em style="left:${Math.min(100, c.cash / max * 100)}%"></em>` : ''}</div>
     <strong>${pay[i] < 0 ? `${won(pay[i])} 돌려받음` : `${won(pay[i])} 더 냄`}</strong> <span class="jd j${jd[i].k}">${JN[jd[i].k]}</span><small class="jw">${esc(jd[i].w)}</small></div>`).join('')}
     <p class="hint">세로선은 분담금으로 쓸 수 있는 돈 ${won(Math.max(0, c.cash))}입니다 (저축 + 대출 − 따로 들어갈 돈).</p></div>
   <div class="undo">${jd[2].k === 2 ? `<b>나쁠 때는 감당하기 어렵습니다.</b><p>${esc(jd[2].w)} 동의하거나 신청하기 전에 마련할 방법과 다른 선택을 물어보세요.</p>` : jd[2].k === 1 ? `<b>나쁠 때는 빠듯합니다.</b><p>${esc(jd[2].w)} 조금만 더 올라도 모자랄 수 있습니다.</p>` : '<b>나쁠 때도 넣은 한도 안입니다.</b><p>더 나빠질 수도 있으니 ‘이 계산에 없는 돈’도 함께 생각해 주세요.</p>'}</div>
   <p class="hint">넣은 한도와 비교한 결과일 뿐 대출이나 투자를 권하는 것이 아닙니다.</p>
   ${c.mode === 'b' ? `<table><caption>공사비가 오르면</caption><thead><tr><th>오른 비율</th><th>비례율</th><th>내 분담금</th></tr></thead><tbody>${[0,5,10,20,30].map(u => { const r = ratioB(c, u, 0), p = c.price - c.own * r / 100; return `<tr><td>${u}%</td><td>${r.toFixed(1)}%</td><td>${p < 0 ? '환급 ' : ''}${won(p)}</td></tr>`; }).join('')}</tbody></table>` : ''}`;
}

/* 질문지·문서 */
const PAPERS = [['q','질문지','설명회나 총회에서 물어볼 것'],['info','열람·복사 요청서','조합·시행자에게 자료를 요청'],['city','시청 민원','시에 확인과 감독을 요청'],['opin','주민공람 의견서','정비계획에 의견을 냄'],['undo','동의 철회서','낸 동의를 거둠']];
const askList = () => {
  const out = [], z = zone();
  G.docs.forEach(d => d.items.forEach((q, i) => { if ((st.docs[d.id] || {})[i] === 'n') out.push([`d-${d.id}-${i}`, q[2], d.n]); }));
  if (z && z.cur !== null) G.asks[z.cur].forEach((q, i) => out.push([`s-${z.cur}-${i}`, q, `${G.stages[z.cur].n} 단계`]));
  st.mine.forEach((q, i) => out.push([`m-${i}`, q, '내가 쓴 질문']));
  return out;
};
const picked = k => st.picks[k] !== false;
let form = {}; // 이름·주소는 저장하지 않는다
V.ask = t => {
  if (!t) return page('질문지와 요청서', 'docs', '서류함', `<p class="big">말로 들은 약속은 남지 않습니다. 글로 묻고 글로 답을 받으세요.</p>
   <div class="acts">${PAPERS.map((p, i) => `<a class="act ${i ? '' : 'main'}" href="#/ask/${p[0]}"><b>${p[1]}</b><span>${p[2]}</span></a>`).join('')}</div>`);
  const p = PAPERS.find(x => x[0] === t); if (!p) return V.none();
  const z = zone(), list = askList();
  const tip = {info:'받은 날부터 15일 안에 응해야 합니다. 보낸 날을 「기한」에 넣어 두세요. 조합원·토지등소유자가 요청할 수 있고, 받은 자료는 적은 목적에만 써야 합니다.',
   city:'국민신문고나 시청 민원실에 낼 수 있습니다. 사실과 날짜를 중심으로 적으세요. 확인되지 않은 비난은 빼는 것이 안전합니다.',
   opin:'공고문에 적힌 공람 기간과 내는 곳을 확인하세요.',
   undo:'성명을 직접 쓰고 지장을 찍은 뒤 신분증 사본을 붙여, 동의를 받은 쪽과 광명시장에게 모두 내용증명으로 보내야 합니다. 상대에게 도착한 때(또는 시가 접수 사실을 상대에게 알린 때) 효력이 생기니 기한보다 일찍 보내세요. 거둘 수 있는지는 동의 종류와 날짜에 따라 다르니 보내기 전에 상담을 받으세요.'}[t];
  return page(p[1], 'ask', '다른 문서', `
   ${tip ? `<div class="note"><p>${tip}</p></div>` : ''}
   ${t === 'q' ? `<h2>물어볼 것 고르기</h2>${list.length ? `<div class="pick">${list.map(q => `<label><input type="checkbox" data-pick="${q[0]}" ${picked(q[0]) ? 'checked' : ''}><span>${esc(q[1])}<small>${esc(q[2])}</small></span></label>`).join('')}</div>` : '<p>아직 모인 질문이 없습니다. 「서류 점검」에서 모르는 것을 표시하거나 아래에 직접 써 주세요.</p>'}
     <div class="f"><label for="nq">직접 쓰기</label><div class="iu"><input id="nq" maxlength="200" placeholder="예: 주차는 세대당 몇 대입니까?"><button type="button" class="btn" id="addq">넣기</button></div></div>${st.mine.length ? '<p><button type="button" class="link" id="clrq">내가 쓴 질문 지우기</button></p>' : ''}`
    : `<div class="f2">${[['name','이름'],['addr','주소 (동·호수)'],['tel','연락처']].map(f => `<div class="f"><label for="p-${f[0]}">${f[1]}</label><input id="p-${f[0]}" data-p="${f[0]}" value="${esc(form[f[0]] || '')}" autocomplete="off"></div>`).join('')}
     ${t === 'undo' ? `<div class="f"><label for="p-day">동의한 날</label><input type="date" id="p-day" data-p="day" value="${esc(form.day || '')}"></div>` : ''}</div>
     ${t === 'undo' ? `<div class="f"><label for="p-kind">거두려는 동의</label><select id="p-kind" data-p="kind">${['조합설립','추진위원회 구성','정비계획 입안 제안','신탁업자 사업시행자 지정'].map(k => `<option ${form.kind === k ? 'selected' : ''}>${k}</option>`).join('')}</select></div>` : ''}
     ${t === 'city' || t === 'opin' ? `<div class="f"><label for="p-body">${t === 'city' ? '확인을 바라는 일' : '의견'}</label><textarea id="p-body" data-p="body" rows="4" placeholder="${t === 'city' ? '언제, 누가, 무엇을 했는지 적어 주세요' : '찬성·반대보다 이유와 바라는 점을 적어 주세요'}">${esc(form.body || '')}</textarea></div>` : ''}
     <p class="hint">이름과 주소는 저장하지 않습니다. 화면을 닫으면 사라집니다.</p>`}
   <h2><label for="paper">완성된 글</label></h2>
   <textarea id="paper" rows="16">${esc(paper(t, z))}</textarea>
   <div class="row"><button type="button" class="btn" id="copy">복사하기</button>${navigator.share ? '<button type="button" class="btn line" id="share">보내기</button>' : ''}<button type="button" class="btn line" id="print">인쇄하기</button></div>
   <p class="hint">법률 문서를 대신하지 않는 초안입니다. 중요한 문서는 내기 전에 상담을 받으세요.</p>`);
};
function paper(t, z) {
  const f = k => form[k] || '', n = z ? z.name : '(구역 이름)', d = kday(today()).replace(/ \(.\)/, ''), who = z ? lead(z) : '(받는 곳)';
  const sign = `${d}\n\n이름: ${f('name') || '                '}${t === 'undo' ? '  (지장)' : '  (서명)'}\n주소: ${f('addr')}\n연락처: ${f('tel')}`;
  if (t === 'q') { const q = askList().filter(x => picked(x[0])); return `[${n}] 질문지\n${d}\n\n아래 질문에 글로 답해 주시기 바랍니다.\n\n${q.length ? q.map((x, i) => `${i + 1}. ${x[1]}\n   답: `).join('\n\n') : '(질문을 골라 주세요)'}\n\n답한 사람:                    답한 날:`; }
  if (t === 'info') return `정비사업 자료 열람·복사 요청서\n\n받는 곳: ${n} ${who}\n\n「도시 및 주거환경정비법」 제124조 제4항에 따라 아래 자료의 열람·복사를 요청합니다. 요청을 받은 날부터 15일 이내에 응해 주시기 바랍니다.\n\n1. 요청 자료 (필요 없는 줄은 지우세요)\n - 용역업체 선정계약서와 세부 계약 변경 내역\n - 추진위원회·총회·이사회·대의원회 의사록 (신탁·공공 방식은 전체회의 등 해당 회의록)\n - 월별 자금의 입금·출금 세부내역\n - 연간 자금운용 계획, 회계감사보고서, 결산보고서\n - 정비사업비 변경에 관한 자료\n\n2. 사용 목적: 소유자로서 사업비와 부담액을 확인하기 위함\n\n3. 받는 방법: (직접 열람 / 종이 복사 / 파일)\n   복사 비용은 실비 범위에서 부담하겠습니다.\n\n${sign}`;
  if (t === 'city') return `민원 신청\n\n받는 곳: 광명시장 (재개발·재건축 담당 부서)\n대상: ${n}\n\n1. 확인을 바라는 일\n${f('body') || '(언제, 누가, 무엇을 했는지 적어 주세요)'}\n\n2. 요청 사항\n - 위 내용의 사실 여부와 시에 접수·승인된 내용을 확인해 주십시오.\n - 법령에 맞지 않는 점이 있다면 필요한 지도·감독을 해 주십시오.\n - 처리 결과와 근거 법령을 글로 알려 주십시오.\n\n3. 붙임: (사진, 안내문, 문자 등)\n\n${sign}`;
  if (t === 'opin') return `정비계획안 주민공람 의견서\n\n받는 곳: 광명시장\n대상: ${n}\n\n1. 의견\n${f('body') || '(의견과 이유를 적어 주세요)'}\n\n2. 요청 사항\n - 이 의견의 검토 결과와 이유를 글로 알려 주십시오.\n\n${sign}`;
  return `동의 철회서\n\n받는 곳: ${n} ${who}\n함께 보내는 곳: 광명시장\n\n본인은 ${isDay(f('day')) ? kday(f('day')).replace(/ \(.\)/, '') : '(동의한 날)'}에 한 「${f('kind') || '조합설립'}」에 대한 동의를 「도시 및 주거환경정비법 시행령」 제33조에 따라 철회합니다.\n\n1. 사업 구역: ${n}\n2. 소유한 부동산: ${f('addr') || '(주소, 동·호수)'}\n3. 붙임: 신분증 사본 1부\n\n${sign}`;
}

/* 기한 */
const DT = {
 union:['조합설립 동의를 거둘 수 있는 날','최초로 동의한 날','최초 동의일부터 30일까지이고, 창립총회 뒤에는 거둘 수 없습니다. 상대에게 도착해야 효력이 생기니 일주일 이상 먼저 보내세요.'],
 meet:['총회','총회 날짜','총회 전에 질문에 대한 답을 받아 두세요.'],
 apply:['분양신청 마감','통지서에 적힌 마감일','마감일을 넘기면 현금청산 대상이 됩니다.'],
 view:['공람 마감','공고문에 적힌 마감일','마감 전에 의견서를 내세요.'],
 info:['자료 요청에 답할 기한','요청서가 도착한 날','15일 안에 답이 없으면 시에 알리세요.'],
 chok:['재건축 촉구서에 답할 기한','촉구서를 받은 날','2개월 안에 답하지 않으면 동의하지 않은 것으로 봅니다.'],
 appeal:['행정심판 청구 기한','처분이 있음을 안 날','안 날부터 90일, 처분이 있은 날부터 180일 중 먼저 오는 날까지입니다. 상담을 먼저 받으세요.'],
 etc:['','날짜','']
};
const dname = {union:'조합설립 동의 철회',meet:'총회',apply:'분양신청',view:'주민공람·관리처분 공람',info:'자료 요청 답변',chok:'재건축 동의 촉구서',appeal:'행정심판',etc:'직접 쓰기'};
function due(t, a, b) {
  if (t === 'union') { const d = addDays(a, 30); return isDay(b) && addDays(b, -1) < d ? addDays(b, -1) : d; }
  if (t === 'info') return addDays(a, 15);
  if (t === 'chok') return addMonths(a, 2);
  if (t === 'appeal') return addDays(a, 90);
  return a;
}
const dateRow = d => { const n = left(d.due); return `<div class="dt ${n < 0 ? 'past' : n <= 7 ? 'hot' : ''}"><b class="dd">${dday(n)}</b><div><strong>${esc(d.title)}</strong><span>${kday(d.due)}</span></div></div>`; };
V.dates = t => {
  t = DT[t] ? t : 'union'; const c = DT[t], list = [...st.dates].sort((a, b) => a.due.localeCompare(b.due));
  return page('놓치면 안 되는 날', 'docs', '서류함', `
   ${list.length ? list.map(d => `<div class="dw">${dateRow(d)}${d.note ? `<p class="hint">${esc(d.note)}</p>` : ''}<div class="row"><button type="button" class="btn line sm" data-ics="${esc(d.id)}">휴대폰 달력에 넣기</button><button type="button" class="link" data-deld="${esc(d.id)}">지우기</button></div></div>`).join('') : '<p class="big">받은 서류의 날짜를 넣어 두면 남은 날을 계산해 드립니다.</p>'}
   <h2>날짜 넣기</h2>
   <form id="df"><div class="f"><label for="dt">무슨 날인가요?</label><select id="dt">${Object.entries(dname).map(([k, v]) => `<option value="${k}" ${k === t ? 'selected' : ''}>${v}</option>`).join('')}</select></div>
    ${t === 'etc' ? '<div class="f"><label for="dn">이름</label><input id="dn" maxlength="60" required placeholder="예: 시청 상담"></div>' : ''}
    <div class="f"><label for="da">${c[1]}</label><input type="date" id="da" required></div>
    ${t === 'union' ? '<div class="f"><label for="db">창립총회 날짜 (알고 있으면)</label><input type="date" id="db"></div>' : ''}
    <p id="dp" class="sum" role="status">${c[2] || '날짜를 골라 주세요.'}</p>
    <button class="btn">기한에 넣기</button></form>
   <div class="note"><b>알림은 달력으로 받으세요</b><p>이 앱은 닫혀 있을 때 알림을 보내지 못합니다. 「휴대폰 달력에 넣기」를 누르면 7일 전과 하루 전에 달력 앱이 알려 줍니다.</p></div>
   <p class="hint">${tag('추정')} 법에 정한 기간으로 계산한 날입니다. 첫날을 세는 방법, 공휴일, 도착 시점에 따라 하루 이틀 달라질 수 있으니 여유 있게 움직이세요.</p>`);
};
function ics(d) {
  const day = d.due.replace(/-/g, ''), nx = addDays(d.due, 1).replace(/-/g, ''), e = s => s.replace(/\\/g, '\\\\').replace(/[,;]/g, m => '\\' + m).replace(/\n/g, '\\n');
  const al = n => ['BEGIN:VALARM','ACTION:DISPLAY',`DESCRIPTION:${e(d.title)}`,`TRIGGER:-PT${n * 24 - 9}H`,'END:VALARM'];
  const z = zone();
  return ['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//jjikgi-jeone//KO','BEGIN:VEVENT',`UID:${d.id}@jjikgi`,`DTSTAMP:${new Date().toISOString().replace(/[-:]|\.\d+/g, '')}`,`DTSTART;VALUE=DATE:${day}`,`DTEND;VALUE=DATE:${nx}`,`SUMMARY:${e((z ? z.name + ' ' : '') + d.title)}`,`DESCRIPTION:${e(d.note)}`,...al(7),...al(1),'END:VEVENT','END:VCALENDAR'].join('\r\n');
}

V.words = () => page('쉬운 용어와 실제 사례', '', '오늘', `
   <div class="f"><label for="wq">찾는 말</label><input id="wq" type="search" placeholder="예: 비례율" autocomplete="off"></div><p id="wn" class="hint" role="status"></p>
   <dl class="wd">${G.words.map(w => `<div data-w="${esc((w[0] + w[1]).replace(/\s/g, ''))}"><dt>${w[0]}</dt><dd>${esc(w[1])}</dd></div>`).join('')}</dl>
   <h2>실제로 있었던 일</h2>${G.cases.map(c => `<article class="case"><h3>${c[0]}</h3><p>${esc(c[1])} ${tag(c[3])}</p><p><b>여기서 배울 점</b> ${esc(c[2])}</p></article>`).join('')}`);
V.help = () => page('상담할 곳', '', '오늘', `${G.help.map(h => `<div class="hp"><h2>${h[0]}</h2><p>${h[1]}</p><p>${h[2] ? `<a class="btn" href="tel:${h[2]}">${h[2]} 전화</a>` : ''} ${h[3] ? `<a class="btn line" href="${h[3]}" target="_blank" rel="noopener">누리집</a>` : ''}</p></div>`).join('')}
   <p class="hint">전화번호와 운영 시간은 바뀔 수 있습니다. 현장지원센터 예약은 시 콜센터에 문의하세요.</p>`);
V.about = () => page('자료 기준과 한계', '', '오늘', `
   <p class="big">마지막으로 확인한 날은 ${Z.checked}입니다.</p>
   <h2>표시의 뜻</h2><dl class="lv"><dt>${tag('확정')}</dt><dd>시청, 국토교통부, 법령, 대법원 자료</dd><dt>${tag('보도')}</dt><dd>언론 기사. 공식 고시로 다시 확인해야 합니다.</dd><dt>${tag('추정')}</dt><dd>계산이나 예상</dd><dt>${tag('주장')}</dt><dd>이해관계가 있는 한쪽의 이야기</dd></dl>
   <h2>꼭 알아 두세요</h2>${ul(['이 앱은 사업에 찬성하거나 반대하라고 권하지 않습니다.','변호사나 감정평가사의 검수를 아직 받지 않았습니다. 중요한 결정 전에는 상담을 받으세요.','구역 상황은 자동으로 바뀌지 않습니다. 기준일 뒤의 변화는 시청에서 확인하세요.','경기도 온누리시스템의 구역 목록은 자동으로 받을 수 없어 시청, 국토교통부, 언론 자료로 만들었습니다.','이름이 공개되지 않은 소규모 사업과 아직 접수되지 않은 동네는 빠져 있습니다.','토지거래허가와 투기과열지구 지정은 바뀔 수 있습니다. 집을 사고팔기 전에 꼭 시청에 확인하세요. 광명시 아파트의 토지거래허가구역은 2026년 12월 31일까지로 지정됐고, 연장 여부는 확인하지 못했습니다.'])}
   <h2>개인정보</h2><p>가입이 없고 어디에도 보내지 않습니다. 내 구역, 점검 결과, 계산, 기한은 이 기기에만 저장됩니다. 요청서에 쓴 이름과 주소는 저장하지 않습니다.</p>
   <h2>출처</h2><ul>${Object.keys(S).map(k => `<li>${srcLink(k)}</li>`).join('')}<li><a href="https://www.law.go.kr/법령/도시및주거환경정비법" target="_blank" rel="noopener">국가법령정보센터 도시 및 주거환경정비법, 시행령 (2026. 7. 1. 시행)</a></li><li><a href="https://www.easylaw.go.kr" target="_blank" rel="noopener">찾기쉬운 생활법령정보</a></li></ul>`);
V.manual = () => page('사용법', '', '오늘', `
   <p class="big">순서대로 따라 해 보세요. 필요한 것만 골라 쓰셔도 됩니다.</p>
   <p class="more"><button type="button" class="link" data-jump="m-st">사용자 이야기</button><button type="button" class="link" data-jump="m-qa">자주 묻는 것</button><button type="button" class="link" data-jump="m-no">알아 둘 점</button></p>
   <ol class="man">${M.steps.map(s => `<li><h2>${s[0]}</h2><p>${esc(s[1])}</p><p><a href="#/${s[2]}">${s[3]} 열기</a></p></li>`).join('')}</ol>
   <h2 id="m-st" tabindex="-1">이렇게 쓸 수 있어요</h2><p class="hint">지어낸 인물의 예시입니다. 구역 상황은 실제 자료를 따랐습니다.</p>
   ${M.stories.map(s => `<article class="story"><h3>${s.who}</h3><p>${esc(s.when)}</p>${ul(s.do)}<p><b>${esc(s.end)}</b></p><p><a class="btn line" href="#/${s.go}">${s.bt}</a></p></article>`).join('')}
   <h2 id="m-qa" tabindex="-1">자주 묻는 것</h2>${M.faq.map(q => `<details><summary>${q[0]}</summary><p>${esc(q[1])}</p></details>`).join('')}
   <h2 id="m-no" tabindex="-1">알아 둘 점</h2>${ul(['사업에 찬성하거나 반대하라고 권하지 않습니다.','계산 결과는 추정입니다. 실제 금액은 관리처분계획에서 정해집니다.','앱이 닫혀 있으면 알림을 보내지 못합니다. 기한은 휴대폰 달력에도 넣으세요.',`구역 자료의 마지막 확인일은 ${Z.checked}입니다.`])}
   <p><a href="#/about">자료 기준과 한계 자세히 보기</a></p>`);
V.install = () => {
  const on = matchMedia('(display-mode: standalone)').matches || navigator.standalone === true, I = M.install, ua = navigator.userAgent;
  const me = /KAKAOTALK/i.test(ua) ? 'k' : /iphone|ipad|ipod/i.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1) ? 'i' : /android/i.test(ua) ? 'a' : 'p';
  const ord = [me, ...Object.keys(I).filter(k => k !== me)];
  return page('앱 설치', '', '오늘', `
   <div class="ins"><img src="icon-192.png" alt="찍기 전에 앱 아이콘" width="96" height="96"><div><p class="big"><b>${on ? '이미 앱으로 열었습니다.' : '홈 화면에서 바로 여세요.'}</b></p><p>설치하면 주소를 찾지 않아도 되고, 한 번 연 뒤에는 인터넷이 끊겨도 볼 수 있습니다.</p></div></div>
   ${on ? '' : '<p><button type="button" class="btn wide" data-install>설치하기</button></p>'}
   ${window.isSecureContext && location.protocol !== 'file:' ? '' : '<div class="note"><b>지금 연 방법으로는 설치 창이 뜨지 않습니다</b><p>설치 창은 https로 시작하는 주소에서만 뜹니다. 이 앱을 나눠 준 분에게 https 주소를 물어보세요.</p></div>'}
   ${ord.map(k => `<section><h2>${I[k][0]}${k === me ? ' <span class="tag">지금 쓰는 기기</span>' : ''}</h2><ol>${I[k][1].map(x => `<li>${x}</li>`).join('')}</ol></section>`).join('')}
   <h2>지우고 싶을 때</h2><p>홈 화면의 아이콘을 길게 눌러 삭제하세요. 기록까지 지우려면 먼저 <a href="#/setup">내 정보 바꾸기</a>에서 「모두 지우기」를 누르세요.</p>`);
};
V.none = () => page('없는 화면입니다', '', '오늘', '<p>주소가 바뀌었을 수 있습니다. 처음 화면에서 다시 찾아 주세요.</p>');
const page = (h, to, bt, body) => `<header class="top"><div class="in">${back(to, bt)}<h1>${esc(h)}</h1></div></header><div class="in body">${body}</div>`;

/* ---------- 그리기 ---------- */
const NAV = {home:'', steps:'steps', zone:'steps', prob:'prob', card:'prob', check:'prob', cases:'prob', book:'docs', docs:'docs', calc:'calc', ask:'docs', dates:'docs', manual:'manual', install:'install'};
function draw(keep) {
  let parts; try { parts = decodeURIComponent(location.hash.replace(/^#\/?/, '')).split('/'); } catch { parts = ['none']; }
  const [v, a] = parts, y = scrollY;
  const name = v || 'home';
  $('main').innerHTML = (Object.hasOwn(V, name) && name !== 'none' ? V[name](a) : V.none());
  if (name === 'book' || name === 'check') { fileList(); aiPre(); } else if ($('#vw')) vwClose();
  document.documentElement.classList.toggle('big', st.big);
  $('#bigt').setAttribute('aria-pressed', st.big);
  document.body.toggleAttribute('data-no-install', name === 'install');
  $$('#nav a, #bar [data-n]').forEach(l => { if (l.dataset.n === (NAV[name] ?? 'x')) l.setAttribute('aria-current', 'page'); else l.removeAttribute('aria-current'); });
  const h = $('main h1'); document.title = (name === 'home' ? '' : h.textContent + ' | ') + '찍기 전에';
  if (keep) scrollTo(0, y); else { scrollTo(0, 0); h.tabIndex = -1; if (draw.ready) h.focus({preventScroll:true}); }
  draw.ready = true;
}
const refocus = sel => { draw(true); $(sel)?.focus({preventScroll:true}); };
const refreshPaper = () => { const p = $('#paper'); if (p) p.value = paper(location.hash.split('/')[2], zone()); };

document.addEventListener('click', async e => {
  const b = e.target.closest('button'); if (!b) return; const d = b.dataset;
  if (d.zone) { st.zone = d.zone; save(); location.hash === '#/' || location.hash === '' ? draw() : location.hash = '#/'; }
  else if (d.role) { st.role = d.role; save(); $$('[data-role]').forEach(x => x.setAttribute('aria-pressed', x === b)); }
  else if (d.doc) { const a = st.docs[d.doc] = {...st.docs[d.doc]}; if (a[d.i] === d.v) delete a[d.i]; else a[d.i] = d.v; save();
    $$(`[data-i="${d.i}"]`).forEach(x => x.setAttribute('aria-pressed', a[d.i] === x.dataset.v)); $('#sum').innerHTML = docSum(G.docs.find(x => x.id === d.doc)); }
  else if (d.mode) { st.calc.mode = d.mode; save(); refocus(`[data-mode="${d.mode}"]`); }
  else if (b.id === 'bigt') { st.big = !st.big; save(); draw(true); }
  else if (d.jump) { const h = $('#' + d.jump); h.scrollIntoView(); h.focus({preventScroll:true}); }
  else if (b.id === 'b2q') { let k = 0; const q = [...bookChecks().filter(x => x[3]).map(x => x[3]), ...bag().flatMap(a => B.ag.find(x => x[0] === a)[3])];
    q.forEach(x => { if (!st.mine.includes(x) && st.mine.length < 100) { st.mine.push(x); k++; } }); save(); toast(k ? `질문 ${k}개를 넣었습니다.` : '이미 들어 있는 질문입니다.'); location.hash = '#/ask/q'; }
  else if (b.id === 'b2d') { let k = 0; [['meet', '총회', '총회 전에 질문에 대한 답을 받아 두세요.'], ['vote', '서면결의서 제출 마감', '낸 날과 방법을 기록하고 사진을 남기세요.']].forEach(([f, t, note]) => {
      const due = st.book[f]; if (isDay(due) && !st.dates.some(d => d.title === t && d.due === due)) { st.dates.push({id: Date.now().toString(36) + f, type: f === 'meet' ? 'meet' : 'etc', title: t, due, note}); k++; } });
    save(); toast(k ? `기한 ${k}개를 넣었습니다.` : '이미 들어 있는 날짜입니다.'); location.hash = '#/dates'; }
  else if (b.id === 'b2c') { const r0 = bn(st.book.ratio0), r1 = bn(st.book.ratio1); st.calc.mode = 'a'; st.calc.mid = r1; st.calc.hi = Math.max(r0 > 0 ? r0 : r1, r1); st.calc.lo = Math.max(0, r1 - 10); save(); toast('비례율을 넣었습니다. 평가액과 분양가도 확인하세요.'); location.hash = '#/calc'; }
  else if (b.id === 'breset') { if (await sure('총회 책자 점검 내용을 지울까요?')) { st.book = {}; save(); draw(); } }
  else if (d.fv) vwOpen(d.fv);
  else if (d.vw) vwAct(d.vw);
  else if (d.fd) { const f = (await FS.all()).find(x => x.id === d.fd); if (f && await sure(`「${f.name}」을(를) 지울까요?`)) { await FS.del(f.id); if (VW.files[VW.i]?.id === f.id) vwClose(); fileList(); toast('지웠습니다.'); } }
  else if (d.rk) { const c = chk(); c[d.rk] = c[d.rk] === d.v ? '' : d.v; save(); const r = RK.find(x => x.id === d.rk), li = $('#rk-' + d.rk), past = !!$('.seg', li);
    $$('#rk-' + d.rk).forEach(el => { el.outerHTML = rkCard(r, past); }); $(`#rk-${d.rk} [data-v="${d.v}"]`)?.focus(); if ($('#rep')) $('#rep').innerHTML = repOut(); }
  else if (d.mk) { const o = openCard(d.mk); if (o) location.hash = '#/card/' + o.id; else newCard(d.mk); }
  else if (b.id === 'mketc') { const t = String($('#wtx')?.value || '').trim(); if (t.length < 2) return toast('걱정되는 점을 먼저 적어 주세요.'); newCard('', t.slice(0, 120)); }
  else if (d.cs) cardGo(d.cs);
  else if (d.ok) { const c = theCard(); if (!c) return; c.ok[d.ok] = c.ok[d.ok] === d.v ? '' : d.v; save(); refocus(`[data-ok="${d.ok}"][data-v="${d.v}"]`); }
  else if (d.end) { const c = theCard(); if (!c) return; c.end = d.end; save(); refocus(`[data-end="${d.end}"]`); }
  else if (d.gate) { st.gate[d.gate] = st.gate[d.gate] === d.v ? '' : d.v; save(); refocus(`[data-gate="${d.gate}"][data-v="${d.v}"]`); }
  else if (b.id === 'cdel') { const c = theCard(); if (c && await sure('이 문제와 기록을 지울까요?')) { st.cards = st.cards.filter(x => x !== c); cardDate(c, true); save(); location.hash = '#/prob'; } }
  else if (b.id === 'ccopy') { const p = $('#cask'); try { await navigator.clipboard.writeText(p.value); } catch { p.select(); document.execCommand('copy'); } toast('복사했습니다. 보낸 뒤 「보냈어요」를 눌러 주세요.'); }
  else if (b.id === 'unfix') { delete st.fix[st.zone]; save(); draw(true); }
  else if (d.wy !== undefined) { chk().w = d.wy; save(); if ($('#wtx')) { $('#wtx').value = d.wy; $('#wres').innerHTML = worryOut(); $('#wres').scrollIntoView(); } else { addEventListener('hashchange', () => setTimeout(() => $('#wres')?.scrollIntoView()), {once: true}); location.hash = '#/prob'; } }
  else if (b.id === 'wai') worryAI();
  else if (b.id === 'wtest') worryAI(true);
  else if (b.id === 'wstop') wRun?.abort();
  else if (b.id === 'whc') { const t = wText(); if (t) copyText(`${wHead(t)}\n답은 짧게, 지금 할 일을 번호로 정리해 주세요.`, '복사했습니다. Claude 대화창에 붙여 넣으세요.'); }
  else if (b.id === 'whp') worryPut();
  else if (b.id === 'aihc') copyText(aiPrompt({text: '', imgs: []}, d.m) + '\n첨부한 파일을 읽고 위 모양으로 답하라.', '복사했습니다. Claude 대화창에 붙이고 파일을 첨부하세요.');
  else if (b.id === 'aihp') aiPut(d.m);
  else if (b.id === 'repc') { const p = $('#rept'); try { await navigator.clipboard.writeText(p.value); } catch { p.select(); document.execCommand('copy'); } toast('복사했습니다.'); }
  else if (b.id === 'reps') { try { await navigator.share({text: $('#rept').value}); } catch { /* 취소 */ } }
  else if (b.id === 'repq') { let k = 0; report().forEach(x => { if (x.q && !st.mine.includes(x.q) && st.mine.length < 100) { st.mine.push(x.q); k++; } }); save(); toast(k ? `질문 ${k}개를 넣었습니다.` : '이미 들어 있는 질문입니다.'); location.hash = '#/ask/q'; }
  else if (b.id === 'aigo') aiStart(b.dataset.m || 'book');
  else if (b.id === 'aistop') aiRun?.abort();
  else if (b.id === 'ai2f') aiFill();
  else if (b.id === 'ai2q') { let k = 0; aiStore(aiMode()).ai.issues.forEach(i => { if (i.question && !st.mine.includes(i.question) && st.mine.length < 100) { st.mine.push(i.question); k++; } }); save(); toast(k ? `질문 ${k}개를 넣었습니다.` : '이미 들어 있는 질문입니다.'); location.hash = '#/ask/q'; }
  else if (b.id === 'aiclr') { if (await sure('Claude가 정리한 결과를 지울까요?')) { delete aiStore(aiMode()).ai; save(); $('#aiout').innerHTML = ''; if ($('#rep')) $('#rep').innerHTML = repOut(); } }
  else if (b.id === 'creset') { st.calc = {}; save(); draw(); }
  else if (b.id === 'addq') addQ();
  else if (b.id === 'clrq') { if (confirm('내가 쓴 질문을 모두 지울까요?')) { st.mine = []; for (const k in st.picks) if (k.startsWith('m-')) delete st.picks[k]; save(); draw(true); } }
  else if (b.id === 'copy') { const p = $('#paper'); try { await navigator.clipboard.writeText(p.value); } catch { p.select(); document.execCommand('copy'); } toast('복사했습니다. 문자나 카카오톡에 붙여 넣으세요.'); }
  else if (b.id === 'share') { try { await navigator.share({text: $('#paper').value}); } catch { /* 사용자가 취소함 */ } }
  else if (b.id === 'print') { $('#sheet').textContent = $('#paper').value; print(); }
  else if (d.deld) { const x = st.dates.find(q => q.id === d.deld); if (x && confirm(`「${x.title}」 기한을 지울까요?`)) { st.dates = st.dates.filter(q => q !== x); save(); draw(true); } }
  else if (d.ics) { const x = st.dates.find(q => q.id === d.ics); if (x) { down(`${x.title}.ics`, ics(x), 'text/calendar'); toast('받은 파일을 열면 달력에 들어갑니다.'); } }
  else if (b.id === 'exp') down(`찍기전에_내기록_${today()}.json`, JSON.stringify(st, null, 1), 'application/json');
  else if (b.id === 'wipe') { if (confirm('이 기기의 기록을 모두 지울까요? 되돌릴 수 없습니다.')) { FS.clear(); vwClose(); st = blank(); form = {}; save(); location.hash = '#/'; draw(); } }
});
const d0 = t => t.dataset || {};
const sure = m => Promise.resolve(confirm(m));
function addQ() { const i = $('#nq'), v = i.value.trim(); if (!v) return toast('질문을 먼저 써 주세요.'); st.mine.push(v); save(); refocus('#nq'); toast('질문을 넣었습니다.'); }
function down(n, t, m) { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([t], {type: m + ';charset=utf-8'})); a.download = n; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); }

document.addEventListener('input', e => {
  const t = e.target, d = t.dataset;
  if (t.id === 'zq') { const q = t.value.replace(/[\s·,]/g, ''); let n = 0; $$('[data-k]').forEach(b => { const ok = d && b.dataset.k.includes(q); b.hidden = !ok; n += ok; }); $$('.zg').forEach(g => { g.hidden = !$('[data-k]:not([hidden])', g); }); $('#zn').textContent = q ? (n ? `${n}곳을 찾았습니다.` : '찾는 곳이 없습니다. 단지 이름이나 동 이름으로 찾아보세요.') : ''; }
  else if (t.id === 'wq') { const q = t.value.replace(/\s/g, ''); let n = 0; $$('[data-w]').forEach(b => { const ok = b.dataset.w.includes(q); b.hidden = !ok; n += ok; }); $('#wn').textContent = q ? (n ? `${n}개를 찾았습니다.` : '찾는 말이 없습니다.') : ''; }
  else if (d.c) { const v = parseFloat(t.value.replace(/[^\d.]/g, '')); st.calc[d.c] = Number.isFinite(v) ? v : 0; save(); const c = calc(); $('#out').innerHTML = calcOut(c); $('#ex').hidden = true; if (d.c === 'up') $('#upv').textContent = c.up + '%'; }
  else if (d.cf) { const c = theCard(); if (!c || typeof CB[d.cf] !== 'string') return; c[d.cf] = t.value; if (d.cf === 'due') { cardDate(c); if (isDay(c.due)) $('#cdd').innerHTML = dateRow({due: c.due, title: '답을 확인할 날'}); } save(); if ($('#ccmp')) $('#ccmp').innerHTML = cmpOut(c); if ($('#cppl')) $('#cppl').innerHTML = pplOut(c); }
  else if (d.p) { form[d.p] = t.value; refreshPaper(); }
  else if (d.b) { st.book[d.b] = t.value; save(); $('#bres').innerHTML = bookOut(); }
  else if (t.id === 'wtx') { chk().w = t.value; save(); clearTimeout(worryOut.t); worryOut.t = setTimeout(() => { if ($('#wres')) $('#wres').innerHTML = worryOut(); }, 400); }
  else if (d.pick) { if (t.checked) delete st.picks[d.pick]; else st.picks[d.pick] = false; save(); refreshPaper(); }
  else if (t.id === 'da' || t.id === 'db') { const k = $('#dt').value, a = $('#da').value; if (isDay(a)) { const r = due(k, a, $('#db')?.value); $('#dp').innerHTML = `<b>${kday(r)}, ${dday(left(r))}</b><p>${DT[k][2]}</p>`; } }
});
document.addEventListener('change', e => {
  const t = e.target;
  if (d0(t).bag) { const s = new Set(bag()); t.checked ? s.add(t.dataset.bag) : s.delete(t.dataset.bag); st.book.ag = B.ag.map(a => a[0]).filter(x => s.has(x)); save(); refocus(`[data-bag="${t.dataset.bag}"]`); }
  else if (d0(t).bx) { st.book[t.dataset.bx] = t.checked; save(); $('#bres').innerHTML = bookOut(); }
  else if (t.id === 'bf' && t.files.length) { const l = [...t.files]; t.value = ''; addFiles(l); }
  else if (d0(t).fix) { const k = t.dataset.fix, f = {...st.fix[st.zone]}; if (t.value === '') delete f[k]; else f[k] = k === 'cur' ? +t.value : t.value; if (Object.keys(f).length) st.fix[st.zone] = f; else delete st.fix[st.zone]; save(); refocus('#fx-' + k); }
  else if (t.id === 'zs') { st.zone = t.value; save(); refocus('#zs'); }
  else if (t.id === 'big') { st.big = t.checked; save(); refocus('#big'); }
  else if (t.id === 'dt') { history.replaceState(null, '', `#/dates/${t.value}`); refocus('#dt'); }
  else if (t.dataset.c && t.type !== 'range') t.value = (st.calc[t.dataset.c] ?? 0).toLocaleString();
  else if (t.id === 'imp' && t.files[0]) { const r = new FileReader(); r.onload = () => { let o; try { o = JSON.parse(r.result); } catch { o = null; } if (!o || !('zone' in o) || !('dates' in o)) return toast('이 앱에서 저장한 파일이 아닙니다.'); if (confirm('지금 기록을 파일의 내용으로 바꿀까요?')) { st = load(o); save(); location.hash = '#/'; draw(); } }; r.readAsText(t.files[0]); }
});
document.addEventListener('submit', e => {
  if (e.target.id !== 'df') return; e.preventDefault();
  const k = $('#dt').value, a = $('#da').value, b = $('#db')?.value; if (!isDay(a)) return toast('날짜를 골라 주세요.');
  if (k === 'union' && isDay(b) && b <= a) return toast('창립총회가 동의한 날보다 빠르거나 같습니다. 날짜를 확인해 주세요.');
  st.dates.push({id: Date.now().toString(36), type: k, title: k === 'etc' ? $('#dn').value.trim() || '기한' : DT[k][0], due: due(k, a, b), note: DT[k][2]}); save(); draw(); toast('기한에 넣었습니다.');
});
document.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.id === 'nq') { e.preventDefault(); addQ(); } else if (e.target.id === 'vwc' && /^Arrow(Left|Right)$/.test(e.key)) { e.preventDefault(); vwGo(e.key === 'ArrowRight' ? 1 : -1); } else if (e.key === 'Escape' && $('#vw')) vwClose(); });
addEventListener('hashchange', () => draw());

try { st = load(JSON.parse(localStorage.getItem(KEY))); } catch { st = blank(); }
draw();
if ('serviceWorker' in navigator && location.protocol.startsWith('http')) navigator.serviceWorker.register('./sw.js').catch(() => {});
})();
