import {icon} from './icons.js';
import {modules, lessons, docs, docUrl, reference, glossary} from './content.js';
import {questions, fieldGuides} from './questions.js';
import {labs, labPath, writeSpec} from './labs.js';
import {runLab} from './runner.js';
import {courseTracks, courseCatalog, careerSignals, curriculumAudit} from './course-review.js';
import {expandLearning, LearningSync, request} from './account-api.js';
import {accountPage, adminPage, bindDashboard, escapeHTML as escape} from './account-pages.js';

const byId = id => document.getElementById(id);
const main = byId('main');
const searchModal = byId('search-modal');
const helpModal = byId('help-modal');
const menuModal = byId('menu-dialog');
const searchShortcut = /Mac|iPhone|iPad/.test(navigator.platform) ? '⌘ K' : 'Ctrl K';
const normalize = value => String(value).normalize('NFD').replace(/\p{Diacritic}/gu,'')
  .toLowerCase().replaceAll('đ','d').trim();
const matches = (value, term) => normalize(term).split(/\s+/).every(word => normalize(value).includes(word));
const lookup = (collection,id) => collection.find(item => item.id === id);
const group = id => lessons.filter(lesson => lesson.module === id);
const sourceLink = key => `<a class="source-link" target="_blank" rel="noopener" href="${docUrl(key)}">${escape(docs[key][0])} ${icon('external',14)}</a>`;
const iconbox = (glyph,tone='violet') => `<span class="iconbox tone-${tone}">${icon(glyph,21)}</span>`;
const badge = level => `<span class="badge">${escape(level)}</span>`;
const countText = n => String(n).padStart(2,'0');
const button = (label, href, glyph, kind='primary') =>
  `<a class="button ${kind}" href="${href}">${glyph ? icon(glyph,18) : ''}${escape(label)}</a>`;
const iconButton = (label, action, name, cls='') =>
  `<button type="button" class="icon-button ${cls}" data-action="${action}" aria-label="${escape(label)}" title="${escape(label)}">${icon(name,19)}</button>`;

const storageKey = 'playwright-academy-v1';
function guestState() {
  try { return JSON.parse(localStorage.getItem(storageKey)) ?? {}; } catch { return {}; }
}
function readState(saved = guestState()) {
  const valid = (key, collection) => Array.isArray(saved[key]) ? [...new Set(saved[key].filter(id => lookup(collection,id)))] : [];
  const drafts = Object.create(null);
  for (const lab of labs) {
    const code = saved.drafts?.[lab.id];
    if (typeof code === 'string') drafts[lab.id] = code.slice(0,14000);
  }
  return {
    lessons:valid('lessons',lessons), labs:valid('labs',labs), bookmarks:valid('bookmarks',lessons), drafts,
    last:lookup(lessons,saved.last)?.id,
    lastLab:lookup(labs,saved.lastLab)?.id,
    best:Math.max(0,Math.min(100,Number(saved.best) || 0)),
    attempts:Math.max(0,Number(saved.attempts) || 0),
    theme:['light','dark'].includes(saved.theme) ? saved.theme :
      matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark',
  };
}
let state = readState();
let session = { user:null, registrationOpen:true };
let available = false;
let sync;
let visitQueue = Promise.resolve();
let trackedRoute;
let toastTimer;
function toast(message) {
  byId('toast').textContent = message;
  byId('toast').classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => byId('toast').classList.remove('show'),2800);
}
function save() {
  if (sync) { sync.capture(state); return; }
  try { localStorage.setItem(storageKey,JSON.stringify(state)); }
  catch { toast('Trình duyệt đang chặn lưu tiến độ.'); }
}
function toggleIn(key,id) {
  if (state[key].includes(id)) state[key] = state[key].filter(value => value !== id);
  else state[key].push(id);
  save();
}
const progress = () => Math.round(state.lessons.length / lessons.length * 100);
const nextLesson = () => lookup(lessons,state.last && !state.lessons.includes(state.last) ? state.last : '') ??
  lessons.find(lesson => !state.lessons.includes(lesson.id)) ?? lessons[0];

const nav = [
  ['Học tập',[
    ['home','Tổng quan','home'],['learn','Lộ trình học','route'],['labs','Phòng thực hành','flask'],['quiz','Quiz kiểm tra','quiz'],
  ]],
  ['Tài nguyên', [
    ['cheats','Cheat Sheet','terminal'],['guides','Kinh nghiệm thực tế','layers'],['resources','Tài liệu & Thuật ngữ','book'],
    ['courses','Đối chiếu khóa học','target'],
  ]],
  ['Cá nhân', [['progress','Tiến độ của tôi','chart'],['account','Tài khoản','person']]],
];
const navItems = nav.flatMap(([,items]) => items);
const mobileLabels = {home:'Tổng quan',learn:'Lộ trình',labs:'Thực hành',quiz:'Quiz',progress:'Tiến độ'};
const navGroup = key => ({lesson:'learn',lab:'labs',module:'learn'})[key] ?? key;
let route = {key:'home',id:''};
let quiz;
let activeRun;
let sampleUndo;

function getRoute() {
  const [key,id=''] = location.hash.slice(1).split('/');
  return {key:navItems.some(row => row[0] === key) || ['module','lesson','lab','admin'].includes(key) ? key : 'home',id};
}
function navLinks(active) {
  return nav.map(([title,links]) => `<div class="nav-group"><div class="nav-label">${title}</div>
    ${(title === 'Cá nhân' && session.user?.role === 'admin' ? [...links,['admin','Quản trị','chart']] : links)
      .map(([key,text,glyph]) => `<a class="nav-link ${key === active ? 'selected' : ''}" href="#${key}" ${key === active ? 'aria-current="page"' : ''}>${icon(glyph,19)}<span>${text}</span></a>`).join('')}</div>`).join('');
}
function chrome() {
  const active = navGroup(route.key);
  const name = active === 'admin' ? 'Quản trị' : navItems.find(row => row[0] === active)?.[1] ?? 'Tổng quan';
  byId('sidebar').innerHTML = `<a href="#home" class="brand" aria-label="Playwright Academy · Tổng quan">
    <img src="assets/mark.svg" width="37" height="37" alt=""><span>Playwright <span>Academy</span></span></a>
    <nav aria-label="Danh mục học tập">${navLinks(active)}</nav>
    <div class="sidebar-footer"><a class="mini-progress" href="#progress"><div>${icon('chart',17)}<strong>Tiến độ học tập</strong><b>${progress()}%</b></div>
      <div class="progress-track" aria-hidden="true"><span style="width:${progress()}%"></span></div>
      <small>${state.lessons.length} / ${lessons.length} bài học hoàn thành</small></a></div>`;
  byId('topbar').innerHTML = `<div class="top-inner">
    <button type="button" class="icon-button mobile-menu" data-action="menu" aria-label="Mở menu" aria-haspopup="dialog" aria-controls="menu-dialog">${icon('menu',21)}</button>
    <div class="breadcrumb"><a href="#home" aria-label="Về trang tổng quan"><img src="assets/mark.svg" width="25" height="25" alt=""></a><span>Học viện</span>${icon('chevron',14)}<strong>${escape(name)}</strong></div>
    <button type="button" class="search-trigger" data-action="search" aria-haspopup="dialog" aria-keyshortcuts="Control+K Meta+K">${icon('search',19)}<span>Tìm bài học, khóa học…</span><kbd>${searchShortcut}</kbd></button>
    ${iconButton(state.theme === 'light' ? 'Bật giao diện tối' : 'Bật giao diện sáng','theme',state.theme === 'light' ? 'moon' : 'sun','theme-button')}
    <a href="#account" class="account-entry">${icon('person',18)}<span>${session.user ? 'Tài khoản' : 'Đăng nhập'}</span></a>
  </div>`;
  byId('mobile-nav').innerHTML = navItems.filter(([key]) => Object.hasOwn(mobileLabels,key)).map(([key,,glyph]) =>
    `<a href="#${key}" ${key === active ? 'aria-current="page"' : ''}>${icon(glyph,21)}<span>${mobileLabels[key]}</span></a>`).join('');
  document.querySelector('meta[name=theme-color]').content = state.theme === 'dark' ? '#171c19' : '#ffffff';
  document.documentElement.dataset.theme = state.theme;
}
function pageHead(glyph,tone,title,desc,label='') {
  return `<header class="page-head">${iconbox(glyph,tone)}<div>${label ? `<span class="eyebrow">${escape(label)}</span>` : ''}<h1>${escape(title)}</h1>${desc ? `<p>${escape(desc)}</p>` : ''} </div></header>`;
}
function section(title,desc='',href='',label='Xem tất cả') {
  return `<div class="section-head"><div><h2>${escape(title)}</h2>${desc ? `<p>${escape(desc)}</p>` : ''}</div>
    ${href ? button(label,href,'','subtle') : ''}</div>`;
}
function moduleCard(module) {
  const all = group(module.id);
  const done = all.filter(item => state.lessons.includes(item.id)).length;
  return `<a href="#module/${module.id}" class="catalog-item module-card">
    ${iconbox(done === all.length ? 'check' : module.icon,module.tone)}
    <div class="catalog-copy"><strong class="catalog-title">${escape(module.title)}</strong><p>${escape(module.desc)}</p></div>
    <div class="catalog-meta">${badge(module.level)}<span>${done ? done + '/' + all.length + ' bài đã học' : all.length + ' bài học'}</span></div></a>`;
}
function labCard(lab) {
  const done = state.labs.includes(lab.id);
  return `<a href="#lab/${lab.id}" class="catalog-item lab-card">
    ${iconbox(done ? 'check' : lab.icon,lab.tone)}
    <div class="catalog-copy"><strong class="catalog-title">${escape(lab.title)}</strong><p>${escape(lab.desc)}</p>
      ${done ? '<span class="completed-note">Đã hoàn thành</span>' : ''}</div>
    <div class="catalog-meta">${badge(lab.level)}<span>${lab.checks.length ? 'Chạy trên web' : 'Playwright Test'}</span></div></a>`;
}
function stat(glyph,tone,value,label,href) {
  return `<a class="stat" href="${href}">${iconbox(glyph,tone)}<div><strong>${value}</strong><span>${escape(label)}</span></div></a>`;
}
function home() {
  const lesson = nextLesson();
  const recentLab = lookup(labs,state.lastLab);
  const featured = [recentLab,...[labs[0],labs[2],labs[5]].filter(item => item !== recentLab)].filter(Boolean).slice(0,3);
  const started = Boolean(state.lessons.length || state.last);
  const completed = state.lessons.length === lessons.length;
  return `<section class="home-intro">
    <div class="intro-copy">
      <p class="intro-context">Playwright Test / TypeScript</p>
      <h1>Học kiểm thử <span class="intro-phrase">tự động</span> <span class="intro-name">với Playwright</span></h1>
      <p class="intro-description">Lộ trình tiếng Việt từ bài test đầu tiên đến CI/CD. Viết và chạy test trên các ứng dụng demo ngay trong trình duyệt.</p>
      <div class="intro-actions">${lessonAction(started,completed,lesson)}${button('Phòng thực hành','#labs','','secondary')}</div>
      ${started && !completed ? `<p class="intro-note">Bài tiếp theo <strong>${escape(lesson.title)}</strong></p>` : ''}
    </div>
    <figure class="sample-code code-block"><figcaption class="code-bar"><span>${icon('file',17)} login.spec.ts</span>
      <button class="text-button" data-action="copy">${icon('copy',16)} Sao chép</button></figcaption>
      <pre tabindex="0"><code><span class="code-keyword">import</span> { test, expect } <span class="code-keyword">from</span> <span class="code-string">'@playwright/test'</span>;

test(<span class="code-string">'Mở trang đăng nhập'</span>, <span class="code-keyword">async</span> ({ page }) => {
  <span class="code-keyword">await</span> page.goto(<span class="code-string">'/practice.html?scenario=login'</span>);
  <span class="code-keyword">await</span> expect(
    page.getByRole(<span class="code-string">'heading'</span>, { name: <span class="code-string">'Đăng nhập'</span> })
  ).toBeVisible();
});</code></pre>
      <a class="sample-link" href="#lab/login">${icon('flask',17)} Thử bài đăng nhập</a>
    </figure></section>
    <div class="home-columns">
      <section aria-labelledby="home-curriculum">
        <div class="section-head"><div><h2 id="home-curriculum">Lộ trình học</h2><p>${modules.length} học phần · ${lessons.length} bài học</p></div>
          <a class="section-link" href="#learn">Xem theo cấp độ</a></div>
        <div class="catalog-list">${modules.map(moduleCard).join('')}</div>
      </section>
      <aside class="home-aside" aria-label="Thực hành và tra cứu">
        <section aria-labelledby="home-labs">
          <div class="section-head"><div><h2 id="home-labs">Thực hành</h2><p>${labs.length} bài lab</p></div><a class="section-link" href="#labs">Xem tất cả</a></div>
          <div class="resource-list">${featured.map(item => `<a href="#lab/${item.id}">${icon(item.icon,19)}
            <span><strong>${escape(item.title)}</strong><small>${recentLab === item ? 'Mở gần đây' : item.checks.length ? 'Chạy trên web' : 'Playwright Test'}</small></span></a>`).join('')}</div>
        </section>
        <section aria-labelledby="home-reference">
          <div class="section-head"><h2 id="home-reference">Ôn tập và tra cứu</h2></div>
          <div class="resource-list">
            <a href="#quiz">${icon('quiz',19)}<span><strong>Quiz kiểm tra</strong><small>${questions.length} câu có giải thích</small></span></a>
            <a href="#cheats">${icon('terminal',19)}<span><strong>Cheat Sheet</strong><small>Cách tìm phần tử, kiểm tra kết quả và chạy lệnh</small></span></a>
            <a href="#courses">${icon('target',19)}<span><strong>Đối chiếu khóa học</strong><small>Các nội dung nên học để đi làm</small></span></a>
          </div>
        </section>
      </aside>
    </div>`;
}
function lessonAction(started,completed,lesson) {
  if (completed) return button('Ôn lại lộ trình','#learn','book');
  return button(started ? 'Tiếp tục học' : 'Bắt đầu học','#lesson/' + lesson.id,'play');
}
function filters(types,label) {
  return `<div class="filters" role="group" aria-label="${escape(label)}"><button class="filter selected" aria-pressed="true" data-filter="all">Tất cả</button>
    ${types.map(type => `<button class="filter" aria-pressed="false" data-filter="${escape(type)}">${escape(type)}</button>`).join('')}</div>`;
}
function library() {
  return pageHead('route','violet','Lộ trình học',modules.length + ' học phần đi từ tư duy kiểm thử tới thiết kế bộ test có thể vận hành trên CI.') +
    filters(['Cơ bản','Trung cấp','Nâng cao'],'Lọc học phần') +
    `<div class="catalog-list" id="filtered-list">${modules.map(moduleCard).join('')}</div>`;
}
function lessonRow(lesson,index) {
  const done = state.lessons.includes(lesson.id);
  return `<a href="#lesson/${lesson.id}" class="lesson-row">
    <span class="lesson-index ${done ? 'done' : ''}" aria-hidden="true">${done ? icon('check',17) : countText(index+1)}</span>
    <span class="lesson-name">${escape(lesson.title)}${done ? '<small>Đã hoàn thành</small>' : ''}</span><span class="lesson-time">${icon('clock',15)} ${lesson.time} phút</span></a>`;
}
function modulePage(module) {
  const list = group(module.id);
  const done = list.filter(lesson => state.lessons.includes(lesson.id)).length;
  const next = list.find(lesson => !state.lessons.includes(lesson.id));
  return `<div class="back-link">${button('Lộ trình học','#learn','route','subtle')}</div>` +
    pageHead(module.icon,module.tone,module.title,module.desc,module.level) +
    `<section class="module-summary"><div><h2>Tiến độ học phần</h2><p>Đã học <strong>${done}/${list.length}</strong> bài</p>
      <div class="progress-track" role="progressbar" aria-label="Tiến độ học phần" aria-valuenow="${done}" aria-valuemin="0" aria-valuemax="${list.length}"><span style="width:${done/list.length*100}%"></span></div></div>
      ${next ? button(done ? 'Tiếp tục học phần' : 'Bắt đầu học phần','#lesson/' + next.id,'play') : ''}</section>
    <div class="section-head"><div><h2>Bài học</h2><p>${list.length} bài · khoảng ${list.reduce((sum,item) => sum + item.time,0)} phút</p></div></div>
    <div class="row-list">${list.map(lessonRow).join('')}</div>`;
}
function codeBlock(code, lang='TypeScript') {
  return `<div class="code-block"><div class="code-bar"><span>${icon('code',17)} ${escape(lang)}</span>
    <button class="text-button copy-code" data-action="copy">${icon('copy',16)} Sao chép</button></div>
    <pre tabindex="0"><code>${escape(code)}</code></pre></div>`;
}
function lessonExample({ id, example }) {
  const specPath = 'tests/' + id + '.spec.ts';
  const hasSpec = example.blocks.some(part => part.spec);
  const setup = !example.project && hasSpec ? `<details class="example-run"><summary>Cách chạy trên máy</summary>
    <p>Giải nén <a class="source-link" href="assets/playwright-demo-kit.zip" download>bộ thực hành</a> và mở terminal ở thư mục chứa package.json.
    Chạy <code>npm ci</code> và <code>npx playwright install chromium</code> ở lần đầu.
    Lưu mã theo tên tệp ghi trên từng khối rồi chạy lệnh dưới đây.</p>
    ${codeBlock('npx playwright test ' + specPath + ' --project=chromium','Terminal')}</details>` : '';
  const demo = example.scenario ? `<a class="source-link example-demo" href="practice.html?scenario=${encodeURIComponent(example.scenario)}" target="_blank" rel="noopener">Mở màn hình demo (tab mới) ${icon('external',14)}</a>` : '';
  const kit = !hasSpec && !example.project ? '<a class="source-link example-demo" href="assets/playwright-demo-kit.zip" download>Tải bộ thực hành</a>' : '';
  return `<section class="lesson-example" aria-labelledby="example-heading">
    <h2 id="example-heading">Ví dụ thực tế</h2><h3>${escape(example.title)}</h3>
    <p>${escape(example.context)}</p>
    ${example.prep ? `<p class="example-prep"><strong>${example.project ? 'Điều kiện của dự án' : 'Chuẩn bị'}</strong> · ${escape(example.prep)}</p>` : ''}
    ${demo}${kit}${setup}
    ${example.blocks.map(part => codeBlock(part.code,part.spec ? specPath : part.label)).join('')}
    <h3>Kết quả mong đợi</h3><p>${escape(example.expected)}</p>
    </section>`;
}
function lessonPage(lesson) {
  const module = lookup(modules,lesson.module);
  const list = group(module.id);
  const done = state.lessons.includes(lesson.id);
  const saved = state.bookmarks.includes(lesson.id);
  const next = lessons[lessons.indexOf(lesson)+1];
  const lab = lookup(labs,lesson.lab);
  state.last = lesson.id;
  save();
  return `<div class="back-link">${button(module.title,'#module/' + module.id,module.icon,'subtle')}</div>` +
    pageHead(module.icon,module.tone,lesson.title,'',module.level) +
    `<div class="lesson-layout"><article class="lesson-content">
    <div class="lesson-meta"><span>${icon('clock',16)} ${lesson.time} phút <span class="meta-divider">·</span> Bài ${list.indexOf(lesson)+1}/${list.length}</span>
    <button class="text-button ${saved ? 'bookmarked' : ''}" data-action="bookmark" aria-pressed="${saved}">${icon('bookmark',17)} ${saved ? 'Đã lưu' : 'Lưu bài'}</button></div>
    <section><h2>Khái niệm</h2><p>${escape(lesson.explanation)}</p></section>
    <section><h2>Cách áp dụng</h2><p>${escape(lesson.workflow)}</p></section>
    ${lessonExample(lesson)}
    <aside class="tip">${icon('bulb',22)}<div><h3>Lỗi thường gặp</h3><p>${escape(lesson.pitfall)}</p></div></aside>
    <div class="lesson-source">${sourceLink(lesson.doc)}</div>
    <div class="lesson-actions"><button class="button ${done ? 'secondary' : 'primary'}" data-action="complete" aria-pressed="${done}">${icon('checkCircle',18)} ${done ? 'Đã hoàn thành' : 'Đánh dấu hoàn thành'}</button>
    ${lab ? button('Thực hành bài này','#lab/' + lab.id,'flask','secondary') : ''}
    ${next ? button('Bài tiếp theo','#lesson/' + next.id,'','subtle') : button('Về tiến độ','#progress','chart','subtle')}</div></article>
    <aside class="lesson-aside"><h2>Trong học phần</h2>${list.map(item =>
      `<a href="#lesson/${item.id}" ${item.id === lesson.id ? 'aria-current="page"' : ''}>${icon(state.lessons.includes(item.id) ? 'checkCircle' : 'file',17)}${escape(item.title)}</a>`).join('')}</aside></div>`;
}
function labLibrary() {
  return pageHead('flask','teal','Phòng thực hành','Thử các tình huống kiểm thử với ứng dụng demo. Mỗi bài có mục tiêu, gợi ý và mã mẫu.') +
    filters(['Cơ bản','Trung cấp','Nâng cao'],'Lọc bài thực hành') +
    `<div class="catalog-list" id="filtered-list">${labs.map(labCard).join('')}</div>`;
}
function labPage(lab) {
  const live = lab.checks.length > 0;
  const done = state.labs.includes(lab.id);
  const draft = state.drafts[lab.id] ?? (live ? '// Viết các lệnh Playwright tại đây.\n' : lab.code);
  if (state.lastLab !== lab.id) {
    state.lastLab = lab.id;
    save();
  }
  return `<div class="back-link">${button('Phòng thực hành','#labs','flask','subtle')}</div>` +
    pageHead(lab.icon,lab.tone,lab.title,lab.desc,live ? 'Chạy trên web' : 'Chạy bằng Playwright Test') +
    `<div class="lab-task"><div>${icon('target',22)}<div><h2>Nhiệm vụ</h2><p>${escape(lab.task)}</p>
    <details><summary>${icon('bulb',17)} Xem gợi ý</summary><p>${escape(lab.hint)}</p></details></div></div>
    <button class="button secondary lab-preview-shortcut" data-action="lab-preview">${icon('panel',18)} Xem ứng dụng</button></div>
    <div class="lab-grid">
      <section class="lab-pane lab-editor" aria-labelledby="editor-title"><div class="pane-head"><h2 id="editor-title">${icon('code',18)} Trình soạn test</h2>
        <button class="text-button" data-action="runner-help">${icon('help',16)} ${live ? 'Cú pháp hỗ trợ' : 'Cách chạy'}</button></div>
      <p class="runner-note" id="runner-note">${live ? 'Viết phần thân test hoặc nạp mã mẫu để thử.' : 'Tải tệp test về máy, chạy bằng Playwright Test rồi ghi nhận kết quả tại đây.'}</p>
      <div class="editor-input"><label class="visually-hidden" for="lab-source">Mã test</label><pre id="line-gutter" aria-hidden="true"></pre>
        <textarea id="lab-source" maxlength="14000" spellcheck="false" autocapitalize="off" autocomplete="off" wrap="off" aria-describedby="runner-note">${escape(draft)}</textarea></div>
      <div class="editor-actions">${live ? `<button class="button primary" data-action="run" aria-keyshortcuts="Control+Enter Meta+Enter">${icon('play',18)} <span>Chạy test</span></button>
        <button class="button subtle" data-action="stop-run" hidden>Dừng chạy</button>` : ''}
        <button class="button secondary" data-action="solution">${icon('code',17)} Nạp mã mẫu</button>
        <button class="button subtle" data-action="export-spec">${icon('download',17)} Tải spec</button>
        ${live ? '' : '<button class="button subtle" data-action="complete-cli" aria-pressed="' + done + '">' + icon('checkCircle',17) + (done ? ' Đã đánh dấu hoàn thành' : ' Tôi đã chạy thành công') + '</button>'}</div>
      <div class="draft-note"><span>${icon('check',14)} ${session.user ? 'Mã nháp lưu theo tài khoản' : 'Mã nháp lưu trên trình duyệt'}</span>
        <button class="text-button" data-action="undo-sample" hidden>Hoàn tác nạp mẫu</button></div></section>
      <section class="lab-pane console" aria-labelledby="result-title">
        <div class="pane-head"><h2 id="result-title">${icon('terminal',18)} Kết quả chạy</h2><span class="lab-status" id="lab-status" role="status">${done ? 'Đã hoàn thành' : 'Chưa chạy'}</span></div>
        <div id="lab-log" role="log" aria-live="polite"><p>${live ? 'Bấm “Chạy test” để xem kết quả từng bước.' : 'Mở báo cáo Playwright trên máy để xem các bước và kết quả của test.'}</p></div>
        <div class="result-actions" id="result-actions" hidden></div></section>
      <section class="lab-pane lab-preview" id="lab-preview" tabindex="-1" aria-labelledby="preview-title"><div class="pane-head"><h2 id="preview-title">${icon('panel',18)} Ứng dụng demo</h2><div class="pane-actions">
        <a class="icon-button" href="${labPath(lab)}" target="_blank" rel="noopener" title="Mở demo trong tab mới" aria-label="Mở demo trong tab mới">${icon('external',17)}</a>
        ${iconButton('Đặt lại ứng dụng demo','reset-demo','reset')}</div></div>
        <div class="preview-note"><p class="runner-note">Bạn có thể tự thao tác trên giao diện này.</p>
          <button class="text-button lab-back-editor" data-action="back-editor">${icon('code',16)} Về trình soạn</button></div>
        <iframe id="lab-frame" class="lab-frame" title="Ứng dụng demo · ${escape(lab.title)}" src="${labPath(lab)}&amp;embed=1"></iframe></section>
    </div>`;
}
function quizPage() {
  if (!quiz) {
    return pageHead('quiz','blue','Quiz kiểm tra','Ôn lại kiến thức Playwright và cách xử lý tình huống trong dự án thật.') +
      `<div class="quiz-setup content-card"><div>${iconbox('target','violet')}<h2>Chọn chủ đề</h2><p>Xem đáp án và giải thích sau mỗi câu. Điểm cao nhất được lưu ${session.user ? 'theo tài khoản' : 'trên trình duyệt'}.</p></div>
      <label>Chủ đề<select id="quiz-module"><option value="all">Toàn bộ chương trình · ${questions.length} câu</option>${modules.map(item =>
        `<option value="${item.id}">${escape(item.title)} · ${questions.filter(q => q.module === item.id).length} câu</option>`).join('')}</select></label>
      <button type="button" class="button primary" data-action="start-quiz">${icon('play',18)} Bắt đầu quiz</button></div>`;
  }
  if (quiz.index >= quiz.items.length) {
    const score = quiz.answers.filter(item => item.chosen === item.question.correct).length;
    const missed = quiz.answers.filter(item => item.chosen !== item.question.correct);
    return pageHead('trophy','orange','Kết quả quiz','Xem lại những câu cần ôn tập.') +
      `<div class="quiz-panel content-card"><span class="large-score">${score}/${quiz.items.length}</span><p>${Math.round(score/quiz.items.length*100)}% câu đúng</p>
      <div class="quiz-actions"><button class="button primary" data-action="restart-quiz">${icon('reset',17)} Chọn quiz khác</button>
      ${missed.length ? `<button class="button secondary" data-action="retry-quiz">${icon('quiz',17)} Ôn câu sai</button>` : ''}</div></div>` +
      (missed.length ? `<div class="review-list">${missed.map(({question,chosen}) => `<article class="content-card"><h3>${escape(question.prompt)}</h3><p>Đã chọn · ${escape(chosen)}</p><p class="positive">Đáp án · ${escape(question.correct)}</p><p>${escape(question.explanation)}</p></article>`).join('')}</div>` : '');
  }
  const item = quiz.items[quiz.index];
  const answer = quiz.answers[quiz.index];
  const order = [1,2,3,4].map(i => item.options[(i + item.id) % 4]);
  const correct = answer?.chosen === item.correct;
  return pageHead('quiz','blue','Quiz kiểm tra',lookup(modules,item.module).title) +
    `<section class="quiz-panel content-card"><div class="quiz-meta"><strong>Câu ${quiz.index + 1} / ${quiz.items.length}</strong>
    <button class="text-button" data-action="restart-quiz">Đổi chủ đề</button></div><div class="progress-track"><span style="width:${(quiz.index+(answer ? 1 : 0))/quiz.items.length*100}%"></span></div>
    <h2 id="quiz-question">${escape(item.prompt)}</h2>
    <div class="quiz-options" role="group" aria-labelledby="quiz-question">${order.map((option,index) => `
      <button class="quiz-option ${answer ? option === item.correct ? 'right' : option === answer.chosen ? 'wrong' : '' : ''}"
        data-action="answer" data-index="${index}" ${answer ? 'disabled' : ''}><span>${'ABCD'[index]}</span><span>${escape(option)}
        ${answer && (option === item.correct || option === answer.chosen) ? '<small>' + (option === item.correct ? 'Đáp án đúng' : 'Bạn đã chọn') + '</small>' : ''}</span></button>`).join('')}</div>
    ${answer ? `<div class="quiz-feedback ${correct ? 'right' : 'wrong'}" role="status"><strong>${correct ? 'Chính xác' : 'Cần xem lại'}</strong>
      <p>${escape(item.explanation)}</p></div>
      <button class="button primary" data-action="quiz-next">${quiz.index + 1 === quiz.items.length ? 'Xem kết quả' : 'Câu tiếp theo'}</button>` : ''}</section>`;
}
function cheatList(term='', type='all') {
  const list = reference.filter(row => (type === 'all' || row[0] === type) && matches(row.slice(0,3).join(' '),term));
  if (!list.length) return empty('Không tìm thấy cú pháp phù hợp.');
  return list.map(([type,title,code,doc]) => `<article class="content-card cheat-card"><span class="eyebrow">${escape(type)}</span><h3>${escape(title)}</h3>
    ${codeBlock(code,type === 'CLI' ? 'Terminal' : 'TypeScript')}${sourceLink(doc)}</article>`).join('');
}
function cheatPage() {
  return pageHead('terminal','violet','Cheat Sheet','Tra cứu đoạn mã mẫu, lệnh trong terminal và các hàm Playwright thường dùng khi viết test.') +
    `<div class="inline-search">${icon('search',19)}<label for="cheat-search" class="visually-hidden">Tìm cú pháp</label><input id="cheat-search" placeholder="Tìm theo cú pháp hoặc mô tả…"></div>` +
    filters([...new Set(reference.map(row => row[0]))],'Lọc cú pháp') + `<div class="cheats" id="filtered-list">${cheatList()}</div>`;
}
function guidesPage() {
  return pageHead('layers','orange','Kinh nghiệm thực tế','Luyện chọn tình huống kiểm thử, đọc mã của đồng đội, tìm nguyên nhân lỗi và trả lời câu hỏi phỏng vấn.') +
    `<div class="guide-grid">${fieldGuides.map(guide => `<article class="content-card guide-card">${iconbox(guide.icon,guide.tone)}
    <h2>${escape(guide.title)}</h2><p>${escape(guide.summary)}</p><ol>${guide.items.map(item => `<li>${escape(item)}</li>`).join('')}</ol></article>`).join('')}</div>`;
}
function resourcePage() {
  return pageHead('book','teal','Tài liệu & Thuật ngữ','Đọc tài liệu Playwright gốc và tra các khái niệm sẽ gặp trong công việc.') +
    `<section class="practice-banner"><div>${iconbox('download','violet')}<div><h2>Bộ demo và bài test cho máy của bạn</h2><p>Mở ứng dụng mẫu trên máy bằng Node.js, rồi chạy các tệp kiểm thử bằng Playwright Test.</p></div></div>
    <a class="button secondary" href="assets/playwright-demo-kit.zip" download>${icon('download',18)} Tải bộ thực hành</a></section>
    <section class="practice-banner"><div>${iconbox('target','teal')}<div><h2>Đề cương từ nhiều nền tảng</h2><p>Xem một chủ đề được dạy ở đâu và áp dụng vào công việc nào.</p></div></div>
    ${button('Xem đối chiếu','#courses','','secondary')}</section>
    <section class="dashboard-section">${section('Tài liệu chính thức')}<div class="doc-grid">${Object.keys(docs).map(sourceLink).join('')}</div></section>
    <section class="dashboard-section">${section('Thuật ngữ')}<dl class="glossary">${glossary.map(([name,desc]) => `<div><dt>${escape(name)}</dt><dd>${escape(desc)}</dd></div>`).join('')}</dl></section>`;
}
function courseCards(track='all') {
  return courseCatalog.filter(course => track === 'all' || course.track === track).map(course =>
    `<article class="content-card review-entry" id="course-${course.id}" tabindex="-1">
      <div class="review-meta"><span>${escape(course.platform)}</span>${badge(course.track)}</div>
      <h3>${escape(course.title)}</h3>
      <p><strong>Nội dung</strong> ${escape(course.topics)}</p>
      <p><strong>Ứng dụng</strong> ${escape(course.fit)}</p>
      <a class="source-link" href="${escape(course.url)}" target="_blank" rel="noopener" aria-label="${escape('Đọc đề cương gốc · ' + course.title)}">Đọc đề cương gốc</a>
    </article>`).join('');
}
function coursesPage() {
  const platformCount = new Set(courseCatalog.map(item => item.platform)).size;
  return pageHead('target','teal','Đối chiếu khóa học','Xem các khóa học dạy gì và kỹ năng nào dùng được trong công việc kiểm thử tự động.') +
    `<div class="review-note"><strong>${courseCatalog.length} khóa học và chuỗi bài giảng · ${platformCount} nền tảng</strong>
      <p>Nội dung được đối chiếu ngày 04/12/2026 dựa trên đề cương công khai và một số tin tuyển dụng. Một khóa nhập môn là đủ để viết test đầu tiên. Khi bắt đầu làm dự án, hãy ưu tiên thiết kế ca kiểm thử, làm việc với API và dữ liệu, dùng Git, chạy test trên CI và phân tích lỗi.</p></div>
    <section class="dashboard-section" aria-labelledby="review-audit">
      <div class="section-head"><h2 id="review-audit">Giáo trình đã có gì và bổ sung gì?</h2></div>
      <div class="review-list-wide">${curriculumAudit.map(([topic,before,added,lesson]) =>
        `<article class="content-card review-entry">
          <h3>${escape(topic)}</h3>
          <p><strong>Trước đây</strong> ${escape(before)}</p>
          <p><strong>Bổ sung</strong> ${escape(added)}</p>
          <a class="source-link" href="#lesson/${lesson}">${escape(lookup(lessons,lesson).title)}</a>
        </article>`).join('')}</div>
    </section>
    <section class="dashboard-section" aria-labelledby="review-courses">
      <div class="section-head"><h2 id="review-courses">Khóa học và bài giảng tham khảo</h2></div>
      ${filters(courseTracks,'Lọc khóa học')}
      <div class="review-list-wide" id="filtered-list">${courseCards()}</div>
    </section>
    <section class="dashboard-section" aria-labelledby="review-jobs">
      <div class="section-head"><div><h2 id="review-jobs">Yêu cầu từ công việc</h2><p>Ba tin tuyển dụng dưới đây cho thấy các nhóm phát triển cần kỹ năng kiểm thử nào.</p></div></div>
      <div class="review-list-wide">${careerSignals.map(job => `<article class="content-card review-entry">
        <div class="review-meta">${escape(job.company)}</div><h3>${escape(job.role)}</h3><p>${escape(job.focus)}</p>
        <a class="source-link" href="${escape(job.url)}" target="_blank" rel="noopener" aria-label="${escape('Xem mô tả vị trí tại ' + job.company)}">Xem mô tả vị trí</a></article>`).join('')}</div>
    </section>
    <section class="dashboard-section review-note" aria-labelledby="review-optional">
      <h2 id="review-optional">Chọn chủ đề theo công nghệ dự án đang dùng</h2>
      <p>Nếu nhóm viết và duy trì kịch bản Gherkin, hãy học thêm Cucumber. Chọn Python, Java hoặc .NET theo bộ chạy test của dự án. Học sâu hơn về GraphQL, SQL, thiết bị di động thật hoặc kiểm thử hiệu năng khi công việc cần đến. Để thử hệ thống dưới tải cao, dùng công cụ chuyên dụng như k6 hoặc JMeter.</p>
    </section>`;
}
function empty(message) {
  return `<div class="empty">${icon('search',25)}<p>${escape(message)}</p></div>`;
}
function progressPage() {
  const bookmarks = lessons.filter(lesson => state.bookmarks.includes(lesson.id));
  return pageHead('chart','violet','Tiến độ của tôi',session.user ? 'Tiến độ và bài đã lưu thuộc tài khoản ' + session.user.email + '.' : 'Bạn đang học với chế độ khách. Tiến độ được lưu trên trình duyệt này.') +
    `<div class="stats">${stat('book','violet',state.lessons.length + '/' + lessons.length,'Bài đã học','#learn')}
    ${stat('flask','teal',state.labs.length + '/' + labs.length,'Lab đã hoàn thành','#labs')}
    ${stat('trophy','orange',state.best + '%','Điểm quiz cao nhất','#quiz')}
    ${stat('quiz','blue',state.attempts,'Lượt làm quiz','#quiz')}</div>
    <section class="dashboard-section">${section('Tiến độ theo học phần','', '#lesson/' + nextLesson().id,'Tiếp tục học')}
    <div class="module-progress-grid">${modules.map(module => {
      const list = group(module.id);
      const done = list.filter(item => state.lessons.includes(item.id)).length;
      return `<a class="content-card module-progress" href="#module/${module.id}"><div>${iconbox(module.icon,module.tone)}<strong>${escape(module.title)}</strong><span>${done}/${list.length}</span></div>
        <div class="progress-track"><span style="width:${done/list.length*100}%"></span></div></a>`;
    }).join('')}</div></section>
    <section class="dashboard-section">${section('Bài học đã lưu')}${bookmarks.length ? `<div class="row-list">${bookmarks.map(lessonRow).join('')}</div>` : empty('Mở một bài học và chọn “Lưu bài” để tìm lại ở đây.')}</section>`;
}

function render({navigate=false, focus=''}={}) {
  activeRun?.abort();
  if (navigate) {
    route = getRoute();
    const nextVisit = route.key + '/' + route.id;
    if (available && trackedRoute !== nextVisit) {
      trackedRoute = nextVisit;
      visitQueue = visitQueue.then(() => request('visit',{ body:{}, keepalive:true })).catch(() => {});
    }
    sampleUndo = undefined;
    if (menuModal.open) menuModal.close();
  }
  chrome();
  const pages = {home, learn:library, labs:labLibrary, quiz:quizPage, cheats:cheatPage, guides:guidesPage, resources:resourcePage, courses:coursesPage, progress:progressPage};
  if (route.key === 'module') {
    const module = lookup(modules,route.id);
    main.innerHTML = module ? modulePage(module) : library();
  } else if (route.key === 'lesson') {
    const lesson = lookup(lessons,route.id);
    main.innerHTML = lesson ? lessonPage(lesson) : library();
  } else if (route.key === 'lab') {
    const lab = lookup(labs,route.id);
    main.innerHTML = lab ? labPage(lab) : labLibrary();
  } else if (route.key === 'account') {
    main.innerHTML = accountPage(session.user, route.id, session.registrationOpen, available);
  } else if (route.key === 'admin') {
    main.innerHTML = adminPage(session.user);
    if (byId('admin-panel')) bindDashboard(byId('admin-panel'));
  } else main.innerHTML = pages[route.key]();
  const editor = byId('lab-source');
  if (editor) {
    syncGutter(editor);
    editor.addEventListener('scroll',() => { byId('line-gutter').scrollTop = editor.scrollTop; });
  }
  document.title = (main.querySelector('h1')?.textContent || 'Học Automation Testing') + ' · Playwright Academy';
  if (navigate) {
    const course = route.key === 'courses' && lookup(courseCatalog,route.id);
    if (course) byId('course-' + course.id).focus();
    else {
      window.scrollTo(0,0);
      main.focus({preventScroll:true});
    }
  } else if (focus) main.querySelector(focus)?.focus({preventScroll:true});
}
function openMenu() {
  menuModal.innerHTML = `<div class="modal-head"><h2 id="menu-title">Điều hướng</h2>${iconButton('Đóng menu','close-dialog','x')}</div>
    <nav aria-label="Danh mục học tập">${navLinks(navGroup(route.key))}</nav>`;
  menuModal.showModal();
  menuModal.querySelector('[aria-current=page]')?.focus();
}
function filterPage(type) {
  document.querySelectorAll('[data-filter]').forEach(button => {
    const selected = button.dataset.filter === type;
    button.classList.toggle('selected',selected);
    button.setAttribute('aria-pressed',String(selected));
  });
  if (route.key === 'learn') byId('filtered-list').innerHTML = modules.filter(m => type === 'all' || m.level === type).map(moduleCard).join('');
  if (route.key === 'labs') byId('filtered-list').innerHTML = labs.filter(l => type === 'all' || l.level === type).map(labCard).join('');
  if (route.key === 'cheats') byId('filtered-list').innerHTML = cheatList(byId('cheat-search').value,type);
  if (route.key === 'courses') byId('filtered-list').innerHTML = courseCards(type);
}
const searchIndex = [
  ...lessons.map(item => ({title:item.title,tag:'Bài học',href:'#lesson/' + item.id,glyph:'book',
    text:[item.explanation,item.workflow,item.example.title,item.example.context,item.example.expected,
      ...item.example.blocks.map(part => part.code)].join(' ')})),
  ...modules.map(item => ({title:item.title,tag:'Học phần',href:'#module/' + item.id,glyph:item.icon,text:item.desc})),
  ...labs.map(item => ({title:item.title,tag:'Bài lab',href:'#lab/' + item.id,glyph:'flask',text:item.desc + ' ' + item.task})),
  ...courseCatalog.map(item => ({title:item.title,tag:'Khóa học',href:'#courses/' + item.id,glyph:'target',text:item.platform + ' ' + item.topics})),
  ...navItems.map(([id,title,glyph]) => ({title,tag:'Trang',href:'#' + id,glyph,text:''})),
];
function searchResults(term) {
  const recommended = ['#lesson/first-test','#lab/login','#courses'].map(href => searchIndex.find(item => item.href === href));
  const hasQuery = Boolean(normalize(term));
  const results = hasQuery ? searchIndex.filter(item => matches(item.title + ' ' + item.text,term))
    .sort((a,b) => Number(matches(b.title,term)) - Number(matches(a.title,term))) : recommended;
  byId('search-count').textContent = hasQuery
    ? results.length > 14 ? '14 trong ' + results.length + ' kết quả' : results.length + ' kết quả' : 'Gợi ý nhanh';
  byId('search-output').innerHTML = results.length ? results.slice(0,14).map(item => `<a href="${item.href}" class="search-result">${icon(item.glyph,18)}<span>${escape(item.title)}</span><small>${item.tag}</small></a>`).join('') :
    empty('Thử từ khóa ngắn hơn như “locator”, “API” hoặc “đăng nhập”.');
}
function openSearch() {
  if (searchModal.open) return byId('global-search').focus();
  searchModal.innerHTML = `<div class="modal-head"><h2 id="search-label">Tìm kiếm</h2>${iconButton('Đóng tìm kiếm','close-dialog','x')}</div>
    <div class="inline-search">${icon('search',20)}<label class="visually-hidden" for="global-search">Tìm bài học, bài lab hoặc khóa học</label>
      <input id="global-search" placeholder="Ví dụ locator, API, CI…" autocomplete="off" autofocus></div>
    <p id="search-count" role="status"></p><div id="search-output"></div>
    <div class="search-help"><span><kbd>↑</kbd> <kbd>↓</kbd> Chọn kết quả</span><span><kbd>Enter</kbd> Mở</span><span><kbd>Esc</kbd> Đóng</span></div>`;
  searchModal.showModal();
  searchResults('');
  byId('global-search').focus();
}
function openHelp(lab) {
  const syntax = lab.checks.length ? `<h3>Lab chạy trong trình duyệt</h3>
    <p>Viết phần thân của test. Biến <code>page</code> trỏ tới demo, và mỗi lần chạy sẽ đặt lại demo.</p>
    <ul><li>Tìm phần tử bằng <code>getByRole</code>, <code>getByLabel</code>, <code>getByText</code>, <code>getByTestId</code>, <code>locator</code>, <code>frameLocator</code>, <code>filter({ hasText })</code> và <code>nth</code>.</li>
    <li>Actions: <code>click</code>, <code>fill</code>, <code>press</code> với Tab hoặc Enter, <code>focus</code>, <code>check</code>, <code>uncheck</code>, <code>selectOption</code> và <code>setInputFiles</code> với tên tệp.</li>
    <li>Kiểm tra kết quả bằng <code>toBeVisible</code>, <code>toBeHidden</code>, <code>toBeEnabled</code>, <code>toBeDisabled</code>, <code>toBeChecked</code>, <code>toBeFocused</code>, <code>toHaveText</code>, <code>toContainText</code>, <code>toHaveCount</code>, <code>toHaveValue</code>, <code>toHaveAttribute</code> và <code>not</code>.</li></ul>` : '';
  helpModal.innerHTML = `<div class="modal-head"><h2 id="help-label">Hướng dẫn chạy test</h2>${iconButton('Đóng hướng dẫn','close-dialog','x')}</div><div class="help-content">
    ${syntax}<h3>Playwright Test trên máy</h3><p>Tải bộ demo trong <a href="#resources">Tài liệu & Thuật ngữ</a>, giải nén và làm theo README. Đặt spec bạn tải từ lab vào thư mục <code>tests</code>.</p>
    ${codeBlock('npm ci\nnpx playwright install chromium\nnpm test','Terminal')}</div>`;
  helpModal.showModal();
}
function syncGutter(editor) {
  const gutter = byId('line-gutter');
  gutter.textContent = editor.value.split('\n').map((_,index) => index+1).join('\n');
  gutter.scrollTop = editor.scrollTop;
}
function setLabDraft(editor,value) {
  if (editor.value !== value) editor.value = value;
  state.drafts[route.id] = value;
  syncGutter(editor);
  save();
}
function showLabStatus(label,kind) {
  const status = byId('lab-status');
  status.textContent = label;
  status.dataset.state = kind;
}
async function startRun(lab) {
  if (activeRun || !lab.checks.length) return;
  const frame = byId('lab-frame');
  const log = byId('lab-log');
  const resultActions = byId('result-actions');
  const trigger = main.querySelector('[data-action=run]');
  const stop = main.querySelector('[data-action=stop-run]');
  const editor = byId('lab-source');
  const source = editor.value;
  const controller = new AbortController();
  activeRun = controller;
  log.replaceChildren();
  resultActions.hidden = true;
  showLabStatus('Đang chạy','running');
  trigger.setAttribute('aria-disabled','true');
  trigger.querySelector('span').textContent = 'Đang chạy…';
  stop.hidden = false;
  const report = (kind,message) => {
    if (controller.signal.aborted) return;
    const line = document.createElement('p');
    line.className = 'log-' + kind;
    line.textContent = message;
    log.append(line);
  };
  try {
    const result = await runLab({source,frame,checks:lab.checks,report,signal:controller.signal});
    if (controller.signal.aborted) return;
    if (result.passed) {
      if (!state.labs.includes(lab.id)) { state.labs.push(lab.id); save(); }
      showLabStatus('Đã hoàn thành','pass');
      report('pass','Hoàn thành nhiệm vụ · ' + result.count + ' phép kiểm tra đạt.');
    } else {
      showLabStatus('Thiếu kiểm tra','warn');
      report('warn','Còn ' + result.remaining + ' kiểm tra trong nhiệm vụ. Đọc lại yêu cầu và thêm phép kiểm tra cho kết quả còn thiếu.');
    }
  } catch (error) {
    if (controller.signal.aborted) return;
    showLabStatus('Chưa đạt','fail');
    report('fail',error.message);
    const line = /^Dòng (\d+) ·/.exec(error.message)?.[1];
    if (line && editor.value === source) {
      resultActions.innerHTML = `<button class="button subtle" data-action="focus-error" data-line="${line}">Sửa ở dòng ${line}</button>`;
      resultActions.hidden = false;
    }
  } finally {
    if (activeRun === controller) activeRun = undefined;
    trigger.removeAttribute('aria-disabled');
    trigger.querySelector('span').textContent = 'Chạy test';
    if (document.activeElement === stop) trigger.focus();
    stop.hidden = true;
  }
}
function downloadSpec(lab) {
  const source = byId('lab-source').value;
  const script = source.replace(/\/\*[\s\S]*?\*\/|\/\/[^\n]*/g,'').trim() ? source : lab.code;
  const url = URL.createObjectURL(new Blob([writeSpec(lab,script)],{type:'text/plain;charset=utf-8'}));
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = lab.id + '.spec.ts';
  anchor.click();
  setTimeout(() => URL.revokeObjectURL(url),5000);
}
async function copyCode(node) {
  const text = node.closest('.code-block').querySelector('code').textContent;
  try { await navigator.clipboard.writeText(text); }
  catch {
    const selection = document.createRange();
    selection.selectNodeContents(node.closest('.code-block').querySelector('code'));
    const current = window.getSelection();
    current.removeAllRanges();
    current.addRange(selection);
    toast('Mã đã được chọn. Nhấn Ctrl+C để sao chép.');
    return;
  }
  toast('Đã sao chép mã.');
}
const rerender = (focus='') => render({focus});
document.addEventListener('click',event => {
  const link = event.target.closest('a');
  if (link?.hash && link.getAttribute('href')?.startsWith('#') && link.getAttribute('href') !== '#main') {
    if (searchModal.open) {
      searchModal.close();
      if (link.hash === location.hash) {
        event.preventDefault();
        render({navigate:true});
        return;
      }
    }
    if (helpModal.open) helpModal.close();
    if (menuModal.open) menuModal.close();
  }
  const filter = event.target.closest('[data-filter]');
  if (filter) filterPage(filter.dataset.filter);
  const node = event.target.closest('[data-action]');
  const action = node?.dataset.action;
  if (!action) return;
  const lab = route.key === 'lab' ? lookup(labs,route.id) : null;
  if (action === 'search') openSearch();
  if (action === 'menu') openMenu();
  if (action === 'close-dialog') node.closest('dialog')?.close();
  if (action === 'theme') {
    state.theme = state.theme === 'dark' ? 'light' : 'dark';
    if (sync) {
      try { localStorage.setItem(storageKey, JSON.stringify({ ...guestState(), theme:state.theme })); } catch {}
    }
    save();
    chrome();
    byId('topbar').querySelector('[data-action=theme]').focus();
  }
  if (action === 'copy') void copyCode(node);
  if (action === 'bookmark' && lookup(lessons,route.id)) {
    toggleIn('bookmarks',route.id);
    rerender('[data-action=bookmark]');
    toast(state.bookmarks.includes(route.id) ? 'Đã lưu bài học.' : 'Đã bỏ lưu bài học.');
  }
  if (action === 'complete' && lookup(lessons,route.id)) {
    toggleIn('lessons',route.id);
    rerender('[data-action=complete]');
    toast(state.lessons.includes(route.id) ? 'Đã ghi nhận hoàn thành.' : 'Đã cập nhật tiến độ.');
  }
  if (action === 'start-quiz') {
    const module = byId('quiz-module').value;
    quiz = {index:0,answers:[],items:questions.filter(item => module === 'all' || item.module === module)};
    rerender('.quiz-option');
  }
  if (action === 'restart-quiz') { quiz = undefined; rerender('#quiz-module'); }
  if (action === 'retry-quiz') {
    quiz = {index:0,answers:[],items:quiz.answers.filter(item => item.chosen !== item.question.correct).map(item => item.question)};
    rerender('.quiz-option');
  }
  if (action === 'answer' && quiz && !quiz.answers[quiz.index]) {
    const question = quiz.items[quiz.index];
    const chosen = question.options[(Number(node.dataset.index) + 1 + question.id) % 4];
    quiz.answers.push({question,chosen});
    rerender('[data-action=quiz-next]');
  }
  if (action === 'quiz-next' && quiz?.answers[quiz.index]) {
    quiz.index++;
    if (quiz.index === quiz.items.length) {
      const score = quiz.answers.filter(item => item.chosen === item.question.correct).length;
      state.best = Math.max(state.best,Math.round(score / quiz.items.length * 100));
      state.attempts++;
      save();
    }
    rerender(quiz.index === quiz.items.length ? '[data-action=restart-quiz]' : '.quiz-option');
  }
  if (lab) {
    if (action === 'run') void startRun(lab);
    if (action === 'stop-run') {
      activeRun?.abort();
      showLabStatus('Đã dừng','');
      byId('lab-log').insertAdjacentHTML('beforeend','<p>Lần chạy đã dừng. Bạn có thể chỉnh mã và chạy lại.</p>');
    }
    if (action === 'lab-preview') {
      const preview = byId('lab-preview');
      preview.scrollIntoView({block:'start'});
      preview.focus({preventScroll:true});
    }
    if (action === 'back-editor') byId('lab-source').focus();
    if (action === 'runner-help') openHelp(lab);
    if (action === 'export-spec') downloadSpec(lab);
    if (action === 'complete-cli' && !lab.checks.length) {
      toggleIn('labs',lab.id);
      rerender('[data-action=complete-cli]');
      toast('Đã cập nhật tiến độ lab.');
    }
    if (action === 'solution') {
      const editor = byId('lab-source');
      if (editor.value === lab.code) return;
      sampleUndo = {value:editor.value,start:editor.selectionStart,end:editor.selectionEnd};
      setLabDraft(editor,lab.code);
      byId('result-actions').hidden = true;
      main.querySelector('[data-action=undo-sample]').hidden = false;
      editor.focus({preventScroll:true});
      editor.setSelectionRange(0,0);
      editor.scrollLeft = 0;
      editor.scrollTop = 0;
      toast('Đã nạp mã mẫu.');
    }
    if (action === 'undo-sample' && sampleUndo !== undefined) {
      const editor = byId('lab-source');
      setLabDraft(editor,sampleUndo.value);
      editor.focus({preventScroll:true});
      editor.setSelectionRange(sampleUndo.start,sampleUndo.end);
      sampleUndo = undefined;
      node.hidden = true;
      toast('Đã khôi phục mã nháp.');
    }
    if (action === 'focus-error') {
      const editor = byId('lab-source');
      const lines = editor.value.split('\n');
      const index = Number(node.dataset.line) - 1;
      const start = lines.slice(0,index).join('\n').length + Number(index > 0);
      editor.focus();
      editor.setSelectionRange(start,start + (lines[index]?.length ?? 0));
      editor.scrollLeft = 0;
      editor.scrollTop = Math.max(0,index-2) * parseFloat(getComputedStyle(editor).lineHeight);
    }
    if (action === 'reset-demo') {
      activeRun?.abort();
      byId('lab-frame').contentWindow?.academyDemo?.reset();
      showLabStatus('Chưa chạy','');
      byId('result-actions').hidden = true;
      byId('lab-log').innerHTML = '<p>Ứng dụng demo đã được đặt lại.</p>';
    }
  }
});
document.addEventListener('input',event => {
  if (event.target.id === 'global-search') searchResults(event.target.value);
  if (event.target.id === 'cheat-search') byId('filtered-list').innerHTML =
    cheatList(event.target.value,main.querySelector('.filter.selected')?.dataset.filter ?? 'all');
  if (event.target.id === 'lab-source') {
    setLabDraft(event.target,event.target.value);
    sampleUndo = undefined;
    main.querySelector('[data-action=undo-sample]').hidden = true;
    byId('result-actions').hidden = true;
  }
});
document.addEventListener('keydown',event => {
  if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k' && !helpModal.open && !menuModal.open) {
    event.preventDefault();
    openSearch();
  }
  if (event.key === 'Enter' && (event.ctrlKey || event.metaKey) && event.target.id === 'lab-source') {
    const lab = lookup(labs,route.id);
    if (lab?.checks.length) {
      event.preventDefault();
      void startRun(lab);
    }
  }
  if (searchModal.open) {
    const input = byId('global-search');
    const results = [...byId('search-output').querySelectorAll('a')];
    const index = results.indexOf(event.target);
    if (event.key === 'Enter' && event.target === input) {
      event.preventDefault();
      results[0]?.click();
    }
    if (event.key === 'ArrowDown' && (event.target === input || index >= 0)) {
      event.preventDefault();
      results[index+1]?.focus();
    }
    if (event.key === 'ArrowUp' && index >= 0) {
      event.preventDefault();
      (results[index-1] ?? input).focus();
    }
  }
});
matchMedia('(min-width: 761px)').addEventListener('change',event => {
  if (event.matches && menuModal.open) menuModal.close();
});
document.querySelector('.skip').addEventListener('click',event => {
  event.preventDefault();
  main.focus();
  main.scrollIntoView();
});
for (const modal of [searchModal,helpModal,menuModal]) modal.addEventListener('click',event => {
  if (event.target === modal) {
    const box = modal.getBoundingClientRect();
    if (event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom) modal.close();
  }
});
window.addEventListener('hashchange',() => {
  if (location.hash !== '#main') render({navigate:true});
});

function changeSession() {
  try { localStorage.setItem('academy-session-change', crypto.randomUUID()); } catch {}
  history.replaceState(null, '', '#account');
  location.reload();
}
window.addEventListener('storage', event => {
  if (event.key === 'academy-session-change') location.reload();
});
document.addEventListener('submit', async event => {
  const form = event.target;
  if (form.id !== 'account-form') return;
  event.preventDefault();
  const submit = form.querySelector('button');
  if (submit.disabled) return;
  submit.disabled = true;
  const message = form.querySelector('[data-account-message]');
  message.textContent = 'Đang xử lý…';
  try {
    await request(form.dataset.mode, { body:Object.fromEntries(new FormData(form)) });
    changeSession();
  } catch (error) { message.textContent = error.message; submit.disabled = false; }
});
document.addEventListener('click', async event => {
  if (event.target.closest('[data-action=account-retry]')) location.reload();
  const logout = event.target.closest('[data-action=account-logout]');
  if (!logout) return;
  logout.disabled = true;
  try {
    try { await sync?.flush(); }
    catch (error) { if (![401,409].includes(error.status)) throw error; }
    await request('logout',{ body:{} });
    changeSession();
  } catch (error) { main.querySelector('[data-account-message]').textContent = error.message; logout.disabled = false; }
});
function flushLearning() {
  if (sync?.queue.length) sync.flush().catch(error => toast(error.message));
}
window.addEventListener('online', flushLearning);
document.addEventListener('visibilitychange', () => { if (document.hidden) flushLearning(); });
window.addEventListener('pagehide', flushLearning);

async function start() {
  try {
    session = await request('session');
    available = true;
  } catch { /* Guest lessons also work when the database is unavailable. */ }
  if (session.user) {
    sync = new LearningSync(session.user.id, error => toast(error.message));
    if (sync.queue.length) {
      try {
        await sync.flush();
        const refreshed = await request('session');
        if (refreshed.user?.id !== session.user.id) { location.reload(); return; }
        session = refreshed;
      } catch (error) {
        for (const pending of sync.queue) {
          Object.assign(session.learning.fields, pending.fields);
          session.learning.best = Math.max(session.learning.best,pending.best);
          session.learning.attempts += pending.attempts;
        }
        toast(error.message);
      }
    }
    state = readState({ ...expandLearning(session.learning), theme:state.theme });
    sync.capture(state);
  }
  render({navigate:true});
}
void start();
