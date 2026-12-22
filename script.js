'use strict';
/* متجر الأسر المنتجة — script.js : عرض المحتوى الموجود في data.js */

const $  = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];

function el(tag, props = {}, ...kids) {
  const node = document.createElement(tag);
  for (const [k, v] of Object.entries(props)) {
    if (k === 'class') node.className = v;
    else if (k === 'text') node.textContent = v;
    else if (k === 'click') node.addEventListener('click', v);
    else node.setAttribute(k, v);
  }
  node.append(...kids);
  return node;
}

function shuffle(arr) {               // خلط فيشر-ييتس
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function makeChips(box, items, current, onPick) {
  box.replaceChildren(...items.map(name =>
    el('button', { class: 'chip' + (name === current ? ' on' : ''), type: 'button', 'aria-pressed': name === current, text: name, click: () => onPick(name) })
  ));
}

const line = (label, text) => el('p', {}, el('span', { class: 'k', text: label }), text);
const fileLine = (label, file) => el('p', { class: 'file' }, el('span', { class: 'k', text: label }), el('code', { text: file }));
const cardHead = (name, tag) => el('div', { class: 'head' }, el('span', { class: 'name', text: name }), el('span', { class: 'tag', text: tag }));

/* ---------- الإحصائيات والجداول ---------- */
function renderStatic() {
  $('#year').textContent = new Date().getFullYear();
  $('#stats').replaceChildren(...[[4, 'شاشات'], [FUNCS.length, 'دالة مشروحة'], [ERRORS.length, 'أخطاء مشروحة'], [QUESTIONS.length, 'سؤال']]
    .map(([n, t]) => el('div', { class: 'stat' }, el('b', { text: n }), t)));
  const rows = list => list.map(r => el('tr', {}, ...r.map(c => el('td', { text: c }))));
  $('#storeRows').replaceChildren(...rows(STORAGE));
  $('#errConcepts').replaceChildren(...rows(CONCEPTS));
  $('#errGrid').replaceChildren(...ERRORS.map(e =>
    el('article', { class: 'card fn' }, cardHead(e.name, e.kind), line('ليش يصير؟ ', e.cause), fileLine('مثال من: ', e.file),
      el('pre', { class: 'code', text: e.code }), line('كيف نتعامل معه؟ ', e.fix))
  ));
}

/* ---------- الجوال التجريبي (نفس منطق router.js مبسّطًا) ---------- */
const PRODUCTS = [
  { id: 1, icon: '🍯', title: 'عسل طبيعي', level: 9 },
  { id: 2, icon: '☕', title: 'قهوة عربية', level: 7 },
  { id: 3, icon: '🍪', title: 'معمول منزلي', level: 4 }
];
const TABS = [['list', '🏠', 'القائمة'], ['detail/1', '📦', 'التفاصيل'], ['add', '➕', 'إضافة'], ['about', 'ℹ️', 'حول']];
const phone = { current: 'list', history: [], msg: '' };

function phoneGo(route) {
  if (route !== phone.current) phone.history.push(phone.current);
  phone.current = route;
  phone.msg = '';
  renderPhone();
}
function phoneBack() {
  if (phone.current === 'list') phone.msg = 'هنا التطبيق يُغلق (exitApp).';
  else phone.current = phone.history.pop() || 'list';
  renderPhone();
}
function renderPhone() {
  const [screen, id] = phone.current.split('/');
  const tab = TABS.find(t => t[0].split('/')[0] === screen);
  const body = [];
  if (phone.msg) body.push(el('div', { class: 'pcard' }, el('b', { text: phone.msg })));
  if (screen === 'list') {
    PRODUCTS.forEach(p => body.push(el('div', { class: 'pcard' }, p.icon,
      el('span', {}, el('b', { text: p.title })), ...(p.level >= 7 ? [el('b', { class: 'urg', text: 'عاجل' })] : []),
      el('button', { class: 'pbtn', type: 'button', text: 'التفاصيل', click: () => phoneGo('detail/' + p.id) }))));
  } else if (screen === 'detail') {
    const p = PRODUCTS.find(x => x.id === Number(id));
    body.push(el('div', { class: 'big', text: p.icon }), el('b', { text: p.title }), el('p', { text: 'مستوى الأهمية: ' + p.level }),
      el('button', { class: 'pbtn full', type: 'button', text: 'العودة للقائمة', click: () => phoneGo('list') }));
  } else if (screen === 'add') {
    ['اسم المنتج', 'الأهمية (من 1 إلى 10)', 'وصف المنتج'].forEach(t => body.push(el('b', { text: t }), el('div', { class: 'pfield', text: '…' })));
    body.push(el('button', { class: 'pbtn full', type: 'button', text: 'إضافة المنتج', click: () => phoneGo('list') }));
  } else {
    body.push(el('div', { class: 'big', text: '🏠' }), el('b', { text: 'متجر الأسر المنتجة' }), el('p', { text: 'الإصدار 1.0' }));
  }
  $('#pTitle').textContent = tab[2];
  $('#pBody').replaceChildren(...body);
  $('#pNav').replaceChildren(...TABS.map(t =>
    el('button', { type: 'button', class: t === tab ? 'active' : '', click: () => phoneGo(t[0]) }, t[1], el('br'), t[2])));
  $('#pHash').textContent = '#/' + phone.current;
  $('#pHist').textContent = '[' + phone.history.join(', ') + ']';
}

/* ---------- الدوال ---------- */
let fnCat = 'الكل';
function renderFuncs() {
  const term = $('#fnSearch').value.trim().toLowerCase();
  const list = FUNCS.filter(f => (fnCat === 'الكل' || f.cat === fnCat) &&
    (!term || (f.n + f.what + f.why + f.file).toLowerCase().includes(term)));
  $('#fnGrid').replaceChildren(...list.map(f =>
    el('article', { class: 'card fn' }, cardHead(f.n, f.cat), line('ايش تسوي؟ ', f.what), line('فايدتها: ', f.why),
      fileLine('من ملف: ', f.file), el('pre', { class: 'code', text: f.ex }))
  ));
  $('#fnEmpty').hidden = list.length > 0;
  makeChips($('#fnChips'), ['الكل', ...new Set(FUNCS.map(f => f.cat))], fnCat, name => { fnCat = name; renderFuncs(); });
}

/* ---------- دورة الحياة والمحاكي ---------- */
let lcTab = Object.keys(LIFECYCLE)[0];
function renderLifecycle() {
  makeChips($('#lcTabs'), Object.keys(LIFECYCLE), lcTab, name => { lcTab = name; renderLifecycle(); });
  $('#lcSteps').replaceChildren(...LIFECYCLE[lcTab].map(([name, desc]) =>
    el('li', {}, el('div', {}, el('span', { class: 'nm', text: name }), el('p', { text: desc })))));
}
function renderSim() {
  $('#simBtns').replaceChildren(...SIM.map(([label, calls]) =>
    el('button', { class: 'btn sm', type: 'button', text: label, click: () => runSim(label, calls) })));
}
function runSim(label, calls) {
  $('#simEmpty').hidden = true;
  $('#simLog').append(el('li', { class: 'ev' }, el('b', { text: label })),
    ...calls.map((c, i) => el('li', { style: 'list-style:none' }, `${i + 1}. `, el('code', { text: c }))));
  $('#simLog').lastElementChild.scrollIntoView({ block: 'nearest' });
}
function clearSim() {
  $('#simLog').replaceChildren();
  $('#simEmpty').hidden = false;
}

/* ---------- الأسئلة ---------- */
const Q_GENERAL = 'أسئلة عامة', Q_CODE = 'من كود مشروعي';
let qCat = Q_GENERAL;
let qOrder = QUESTIONS.map((_, i) => i);
const optOrder = QUESTIONS.map(q => shuffle([q.ok, ...q.bad]));
let picks = new Map();                 // رقم السؤال → نص الإجابة المختارة

const inCat = q => {
  const general = GENERAL_CATS.includes(q.cat);
  return q.cat === qCat || (qCat === Q_GENERAL && general) || (qCat === Q_CODE && !general);
};
const visibleQuestions = () => qOrder.filter(i => inCat(QUESTIONS[i]));

function renderQuiz() {
  const showGeneral = qCat === Q_GENERAL || GENERAL_CATS.includes(qCat);
  makeChips($('#qChips'), [Q_GENERAL, Q_CODE, ...new Set(QUESTIONS.map(q => q.cat).filter(c => GENERAL_CATS.includes(c) === showGeneral))], qCat, name => { qCat = name; renderQuiz(); });
  $('#qList').replaceChildren(...visibleQuestions().map((idx, n) => {
    const q = QUESTIONS[idx];
    const card = el('article', { class: 'q' },
      el('div', { class: 'qh' }, el('span', {}, `سؤال ${n + 1}`, ...(q.file ? [' • ', el('code', { text: q.file })] : [])), el('span', { class: 'tag', text: q.cat })),
      el('h4', { text: q.q }), ...(q.code ? [el('pre', { class: 'code', text: q.code })] : []),
      el('div', { class: 'opts' }, ...optOrder[idx].map(t =>
        el('button', { class: 'opt', type: 'button', dir: /[\u0600-\u06FF]/.test(t) ? 'rtl' : 'ltr', text: t, click: () => { if (!picks.has(idx)) { picks.set(idx, t); reveal(card, idx); updateScore(); } } }))),
      el('div', { class: 'sol', hidden: '', role: 'status' }));
    if (picks.has(idx)) reveal(card, idx);
    return card;
  }));
  updateScore();
}

function reveal(card, idx) {
  const q = QUESTIONS[idx], pick = picks.get(idx), right = pick === q.ok;
  $$('.opt', card).forEach(b => {
    b.disabled = true;
    if (b.textContent === q.ok) b.classList.add('right');
    else if (b.textContent === pick) b.classList.add('wrong');
  });
  const sol = $('.sol', card);
  sol.hidden = false;
  sol.classList.toggle('no', !right);
  sol.replaceChildren(el('b', { text: right ? '✅ إجابة صحيحة! ' : `❌ إجابة خاطئة. الصحيح: ${q.ok}. ` }), q.why);
}

function updateScore() {
  const ids = visibleQuestions();
  const done = ids.filter(i => picks.has(i));
  const right = done.filter(i => picks.get(i) === QUESTIONS[i].ok).length;
  $('#qTotal').textContent = ids.length;
  $('#qDone').textContent = done.length;
  $('#qRight').textContent = right;
  $('#qWrong').textContent = done.length - right;
  $('#qBar').style.width = done.length / ids.length * 100 + '%';
  const fin = $('#qFinal');
  fin.hidden = done.length < ids.length;
  if (!fin.hidden) {
    const pct = Math.round(right / ids.length * 100);
    const msg = pct >= 80 ? 'ممتاز! 🎉' : pct >= 50 ? 'جيد، كرر المحاولة 💪' : 'راجع الدوال وأعد المحاولة 📚';
    fin.textContent = `نتيجتك: ${right} من ${ids.length} (${pct}%). ${msg}`;
  }
}

/* ---------- التجربة المصغّرة (فكرة store.js + persist.js + gestures.js) ---------- */
const DEMO_KEY = 'osar.demo.items';
const demo = { items: [], removed: null, timer: null };

function demoLoad() {
  try {
    const list = JSON.parse(localStorage.getItem(DEMO_KEY));
    return Array.isArray(list) ? list.filter(x => x && typeof x.title === 'string') : [];
  } catch { return []; }
}
function demoChanged() {
  try { localStorage.setItem(DEMO_KEY, JSON.stringify(demo.items)); } catch { /* التخزين غير متاح */ }
  renderDemo();
}
function renderDemo() {
  const byTitle = $('#dSort').value === 'title';
  const list = [...demo.items].sort((a, b) => byTitle ? a.title.localeCompare(b.title, 'ar') : b.level - a.level || a.id - b.id);
  $('#dEmpty').hidden = list.length > 0;
  $('#dList').replaceChildren(...list.map(p => el('li', {},
    el('div', { class: 'row' }, el('b', { text: p.title + (p.level >= 7 ? ' (عاجل)' : '') }),
      el('button', { class: 'del', type: 'button', text: 'حذف', 'aria-label': 'حذف ' + p.title, click: () => demoRemove(p.id) })),
    el('span', { class: 'muted', text: p.note || 'مستوى الأهمية: ' + p.level }))));
}
function demoAdd(e) {
  e.preventDefault();
  const title = $('#dTitle').value.trim(), level = Number($('#dLevel').value);
  const err = !title ? 'يرجى إدخال اسم المنتج.' : !(level >= 1 && level <= 10) ? 'الأهمية لازم تكون من 1 إلى 10.' : '';
  $('#dErr').hidden = !err;
  $('#dErr').textContent = err;
  if (err) { $(title ? '#dLevel' : '#dTitle').focus(); return; }
  demo.items.push({ id: Math.max(0, ...demo.items.map(p => p.id)) + 1, title, level, note: $('#dNote').value.trim() });
  e.target.reset();
  hideUndo();
  demoChanged();
}
function demoRemove(id) {
  const index = demo.items.findIndex(p => p.id === id);
  if (index < 0) return;
  demo.removed = { item: demo.items.splice(index, 1)[0], index };
  $('#dUndo').hidden = false;
  clearTimeout(demo.timer);
  demo.timer = setTimeout(hideUndo, 7000);
  demoChanged();
}
function hideUndo() {
  clearTimeout(demo.timer);
  demo.removed = null;
  $('#dUndo').hidden = true;
}
function demoUndo() {
  if (!demo.removed) return;
  demo.items.splice(demo.removed.index, 0, demo.removed.item);
  hideUndo();
  demoChanged();
}

/* ---------- التشغيل ---------- */
document.addEventListener('DOMContentLoaded', () => {
  renderStatic();
  renderPhone();
  renderFuncs();
  renderLifecycle();
  renderSim();
  renderQuiz();
  demo.items = demoLoad();
  renderDemo();

  $('#pBack').addEventListener('click', phoneBack);
  $('#fnSearch').addEventListener('input', renderFuncs);
  $('#simClear').addEventListener('click', clearSim);
  $('#qShuffle').addEventListener('click', () => { qOrder = shuffle(qOrder); renderQuiz(); });
  $('#qReset').addEventListener('click', () => { picks = new Map(); renderQuiz(); });
  $('#demoForm').addEventListener('submit', demoAdd);
  $('#dSort').addEventListener('change', renderDemo);
  $('#dUndoBtn').addEventListener('click', demoUndo);
});
