import {icon} from './icons.js';
import {modules, lessons, docs, docUrl, reference, glossary} from './content.js';
import {questions, fieldGuides} from './questions.js';
import {labs, labPath, writeSpec} from './labs.js';
import {runLab} from './runner.js';

const byId = id => document.getElementById(id);
const main = byId('main');
const searchModal = byId('search-modal');
const helpModal = byId('help-modal');
const escape = value => String(value ?? '').replace(/[&<>"']/g,char => ({
  '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;',
})[char]);
const normalize = value => String(value).normalize('NFD').replace(/\p{Diacritic}/gu,'')
  .toLowerCase().replaceAll('đ','d').trim();
const matches = (value, term) => normalize(term).split(/\s+/).every(word => normalize(value).includes(word));
const lookup = (collection,id) => collection.find(item => item.id === id);
const group = id => lessons.filter(lesson => lesson.module === id);
const sourceLink = key => `<a class="source-link" target="_blank" rel="noopener" href="${docUrl(key)}">${escape(docs[key][0])} ${icon('external',14)}</a>`;
const iconbox = (glyph,tone='violet') => `<span class="iconbox tone-${tone}">${icon(glyph,21)}</span>`;
const badge = level => `<span class="badge ${({'Cơ bản':'basic','Trung cấp':'intermediate','Nâng cao':'advanced'})[level] ?? ''}">${escape(level)}</span>`;
const countText = n => String(n).padStart(2,'0');
const button = (label, href, glyph, kind='primary') =>
  `<a class="button ${kind}" href="${href}">${glyph ? icon(glyph,18) : ''}${escape(label)}</a>`;
const iconButton = (label, action, name, cls='') =>
  `<button type="button" class="icon-button ${cls}" data-action="${action}" aria-label="${escape(label)}" title="${escape(label)}">${icon(name,19)}</button>`;

const storageKey = 'playwright-academy-v1';
function readState() {
  let saved = {};
  try { saved = JSON.parse(localStorage.getItem(storageKey)) ?? {}; } catch { /* Storage may be unavailable. */ }
  const valid = (key, collection) => Array.isArray(saved[key]) ? [...new Set(saved[key].filter(id => lookup(collection,id)))] : [];
  const drafts = Object.create(null);
  for (const lab of labs) {
    const code = saved.drafts?.[lab.id];
    if (typeof code === 'string') drafts[lab.id] = code.slice(0,14000);
  }
  return {
    lessons:valid('lessons',lessons), labs:valid('labs',labs), bookmarks:valid('bookmarks',lessons), drafts,
    last:lookup(lessons,saved.last)?.id,
    best:Math.max(0,Math.min(100,Number(saved.best) || 0)),
    attempts:Math.max(0,Number(saved.attempts) || 0),
    theme:saved.theme === 'light' ? 'light' : 'dark',
  };
}
const state = readState();
let toastTimer;
function toast(message) {
  byId('toast').textContent = message;
  byId('toast').classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => byId('toast').classList.remove('show'),2800);
}
function save() {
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
  ['HỌC TẬP',[
    ['home','Tổng quan','home'],['learn','Lộ trình học','route'],['labs','Phòng thực hành','flask'],['quiz','Quiz kiểm tra','quiz'],
  ]],
  ['TÀI NGUYÊN', [
    ['cheats','Cheat Sheet','terminal'],['guides','Kinh nghiệm thực tế','layers'],['resources','Tài liệu & Thuật ngữ','book'],
  ]],
  ['CÁ NHÂN', [['progress','Tiến độ của tôi','chart']]],
];
const navItems = nav.flatMap(([,items]) => items);
const navGroup = key => ({lesson:'learn',lab:'labs',module:'learn'})[key] ?? key;
let route = {key:'home',id:''};
let quiz;
let activeRun;

function getRoute() {
  const [key,id=''] = location.hash.slice(1).split('/');
  return {key:navItems.some(row => row[0] === key) || ['module','lesson','lab'].includes(key) ? key : 'home',id};
}
function chrome() {
  const active = navGroup(route.key);
  const name = navItems.find(row => row[0] === active)?.[1] ?? 'Tổng quan';
  byId('sidebar').innerHTML = `<a href="#home" class="brand" aria-label="Playwright Academy · Tổng quan">
    <img src="assets/mark.svg" width="39" height="39" alt=""><span>Playwright<span>Academy</span></span></a>
    <nav>${nav.map(([title,links]) => `<div class="nav-group"><div class="nav-label">${title}</div>
      ${links.map(([key,text,glyph]) => `<a class="nav-link ${key === active ? 'selected' : ''}" href="#${key}" ${key === active ? 'aria-current="page"' : ''}>${icon(glyph,19)}<span>${text}</span>${key === 'labs' ? '<span class="nav-lab-count">' + labs.length + '</span>' : ''}</a>`).join('')}</div>`).join('')}</nav>
    <div class="sidebar-footer"><a class="mini-progress" href="#progress"><div>${icon('chart',17)}<strong>Tiến độ học tập</strong><b>${progress()}%</b></div>
      <div class="progress-track" aria-hidden="true"><span style="width:${progress()}%"></span></div>
      <small>${state.lessons.length} / ${lessons.length} bài học hoàn thành</small></a></div>`;
  byId('topbar').innerHTML = `<div class="top-inner">
    ${iconButton('Mở menu','menu','menu','mobile-menu')}
    <div class="breadcrumb">${icon('home',16)}<span>Học viện</span>${icon('chevron',14)}<strong>${escape(name)}</strong></div>
    <button class="search-trigger" data-action="search">${icon('search',18)}<span>Tìm kiếm bài học, lab…</span><kbd>Ctrl K</kbd></button>
    ${iconButton(state.theme === 'light' ? 'Bật giao diện tối' : 'Bật giao diện sáng','theme',state.theme === 'light' ? 'moon' : 'sun','theme-button')}
    <a href="#progress" class="profile" aria-label="Tiến độ của tôi" title="Tiến độ của tôi">${icon('chart',18)}</a>
  </div>`;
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
  return `<a href="#module/${module.id}" class="content-card module-card">
    <div class="card-top">${iconbox(module.icon,module.tone)}${badge(module.level)}</div>
    <h3>${escape(module.title)}</h3><p>${escape(module.desc)}</p>
    <div class="card-foot"><span>${icon('book',15)} ${all.length} bài học</span><span>${done ? done + '/' + all.length + ' đã học' : 'Xem học phần'}</span></div></a>`;
}
function labCard(lab) {
  const done = state.labs.includes(lab.id);
  return `<a href="#lab/${lab.id}" class="content-card lab-card">
    <div class="card-top">${iconbox(lab.icon,lab.tone)}${badge(lab.level)}</div>
    <h3>${escape(lab.title)}</h3><p>${escape(lab.desc)}</p>
    <div class="card-foot"><span>${icon(lab.checks.length ? 'code' : 'terminal',15)} ${lab.checks.length ? 'Chạy trên web' : 'Playwright Test'}</span>
    <span class="${done ? 'positive' : ''}">${done ? icon('check',15) + ' Đã hoàn thành' : 'Mở bài lab'}</span></div></a>`;
}
function stat(glyph,tone,value,label,href) {
  return `<a class="stat" href="${href}">${iconbox(glyph,tone)}<div><strong>${value}</strong><span>${escape(label)}</span></div></a>`;
}
function home() {
  const lesson = nextLesson();
  return `<section class="hero"><div class="hero-image" aria-hidden="true"></div>
    <div class="hero-content"><div class="hero-tag">${icon('spark',14)} HỌC AUTOMATION TESTING</div>
    <h1>Làm chủ<br><span>Playwright</span></h1>
    <p>Viết test tự tin, thực hành ngay trên web và xây dựng kỹ năng Automation QA từ nền tảng đến nâng cao.</p>
    <div class="hero-actions">${button(state.lessons.length || state.last ? 'Tiếp tục học' : 'Bắt đầu học','#lesson/' + lesson.id,'play')}
      ${button('Mở phòng thực hành','#labs','flask','hero-secondary')}</div></div></section>
    <section class="stats" aria-label="Nội dung học tập">${stat('book','violet',lessons.length,'Bài học','#learn')}
    ${stat('flask','teal',labs.length,'Bài thực hành','#labs')}
    ${stat('quiz','blue',questions.length,'Câu hỏi quiz','#quiz')}
    ${stat('trophy','orange',progress() + '%','Tiến độ học tập','#progress')}</section>
    <section class="dashboard-section">${section('Lộ trình học','Học theo từng chủ đề, từ test đầu tiên đến CI/CD.','#learn','Xem lộ trình')}
    <div class="cards">${[modules[0],modules[1],modules[3],modules[2],modules[4],modules[5]].map(moduleCard).join('')}</div></section>
    <section class="dashboard-section">${section('Thực hành với ứng dụng demo','Tự viết locator, thao tác UI và xem test chạy.','#labs','Xem phòng lab')}
    <div class="cards">${[labs[0],labs[2],labs[5]].map(labCard).join('')}</div></section>
    <section class="practice-banner"><div>${iconbox('terminal','violet')}<div><h2>Tra nhanh cú pháp Playwright</h2><p>Locators, assertions, mock API và lệnh terminal thường dùng.</p></div></div>${button('Mở Cheat Sheet','#cheats','code','secondary')}</section>`;
}
function filters(types,label) {
  return `<div class="filters" role="group" aria-label="${escape(label)}"><button class="filter selected" aria-pressed="true" data-filter="all">Tất cả</button>
    ${types.map(type => `<button class="filter" aria-pressed="false" data-filter="${escape(type)}">${escape(type)}</button>`).join('')}</div>`;
}
function library() {
  return pageHead('route','violet','Lộ trình học','8 học phần đi từ tư duy kiểm thử tới thiết kế bộ test có thể vận hành trên CI.') +
    filters(['Cơ bản','Trung cấp','Nâng cao'],'Lọc học phần') +
    `<div class="cards" id="filtered-list">${modules.map(moduleCard).join('')}</div>`;
}
function lessonRow(lesson,index) {
  const done = state.lessons.includes(lesson.id);
  return `<a href="#lesson/${lesson.id}" class="lesson-row">
    <span class="lesson-index ${done ? 'done' : ''}">${done ? icon('check',17) : countText(index+1)}</span>
    <span class="lesson-name">${escape(lesson.title)}</span><span class="lesson-time">${icon('clock',15)} ${lesson.time} phút</span></a>`;
}
function modulePage(module) {
  const list = group(module.id);
  return `<div class="back-link">${button('Lộ trình học','#learn','route','subtle')}</div>` +
    pageHead(module.icon,module.tone,module.title,module.desc,module.level) +
    `<div class="section-head"><div><h2>Bài học</h2><p>${list.length} bài · khoảng ${list.reduce((sum,item) => sum + item.time,0)} phút</p></div></div>
    <div class="row-list">${list.map(lessonRow).join('')}</div>`;
}
function codeBlock(code, lang='TypeScript') {
  return `<div class="code-block"><div class="code-bar"><span>${icon('code',17)} ${lang}</span>
    <button class="text-button copy-code" data-action="copy">${icon('copy',16)} Sao chép</button></div>
    <pre><code>${escape(code)}</code></pre></div>`;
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
    <div class="lesson-meta"><span>${icon('clock',16)} ${lesson.time} phút</span>
    <button class="text-button ${saved ? 'bookmarked' : ''}" data-action="bookmark" aria-pressed="${saved}">${icon('bookmark',17)} ${saved ? 'Đã lưu' : 'Lưu bài'}</button></div>
    <section><h2>Khái niệm</h2><p>${escape(lesson.explanation)}</p></section>
    <section><h2>Cách áp dụng</h2><p>${escape(lesson.workflow)}</p></section>
    <section><h2>Ví dụ</h2>${codeBlock(lesson.code, ['setup','codegen','debugging','flake','shards'].includes(lesson.id) ? 'Terminal' : lesson.id === 'pipeline' ? 'YAML' : 'TypeScript')}</section>
    <aside class="tip">${icon('bulb',22)}<div><h3>Lỗi thường gặp</h3><p>${escape(lesson.pitfall)}</p></div></aside>
    <div class="lesson-source">${sourceLink(lesson.doc)}</div>
    <div class="lesson-actions"><button class="button ${done ? 'secondary' : 'primary'}" data-action="complete">${icon('checkCircle',18)} ${done ? 'Đã hoàn thành' : 'Đánh dấu hoàn thành'}</button>
    ${lab ? button('Thực hành bài này','#lab/' + lab.id,'flask','secondary') : ''}
    ${next ? button('Bài tiếp theo','#lesson/' + next.id,'','subtle') : button('Về tiến độ','#progress','chart','subtle')}</div></article>
    <aside class="lesson-aside"><h2>Trong học phần</h2>${list.map(item =>
      `<a href="#lesson/${item.id}" ${item.id === lesson.id ? 'aria-current="page"' : ''}>${icon(state.lessons.includes(item.id) ? 'checkCircle' : 'file',17)}${escape(item.title)}</a>`).join('')}</aside></div>`;
}
function labLibrary() {
  return pageHead('flask','teal','Phòng thực hành','Thử các tình huống kiểm thử với ứng dụng demo. Mỗi bài có mục tiêu, gợi ý và mã mẫu.') +
    filters(['Cơ bản','Trung cấp','Nâng cao'],'Lọc bài thực hành') +
    `<div class="cards" id="filtered-list">${labs.map(labCard).join('')}</div>`;
}
function labPage(lab) {
  const live = lab.checks.length > 0;
  const done = state.labs.includes(lab.id);
  const draft = state.drafts[lab.id] ?? (live ? '// Viết các lệnh Playwright tại đây.\n' : lab.code);
  return `<div class="back-link">${button('Phòng thực hành','#labs','flask','subtle')}</div>` +
    pageHead(lab.icon,lab.tone,lab.title,lab.desc,lab.level) +
    `<div class="lab-task"><div>${icon('target',22)}<div><h2>Nhiệm vụ</h2><p>${escape(lab.task)}</p></div></div>
    <details><summary>${icon('bulb',17)} Gợi ý</summary><p>${escape(lab.hint)}</p></details></div>
    <div class="lab-grid">
      <section class="lab-pane"><div class="pane-head"><h2>${icon('code',18)} Trình soạn test</h2><span>TypeScript</span></div>
      <label class="visually-hidden" for="lab-source">Mã test</label>
      <textarea id="lab-source" maxlength="14000" spellcheck="false" autocapitalize="off" autocomplete="off" aria-describedby="runner-note">${escape(draft)}</textarea>
      <div class="editor-actions">${live ? `<button class="button primary" data-action="run">${icon('play',18)} Chạy test</button>` : ''}
        <button class="button secondary" data-action="solution">${icon('bulb',17)} Nạp mã mẫu</button>
        <button class="button subtle" data-action="export-spec">${icon('download',17)} Tải spec</button>
        ${live ? '' : '<button class="button subtle" data-action="complete-cli" aria-pressed="' + done + '">' + icon('checkCircle',17) + (done ? ' Đã đánh dấu hoàn thành' : ' Tôi đã chạy thành công') + '</button>'}</div>
      <p class="runner-note" id="runner-note">${live ? 'Bộ chạy web hỗ trợ một tập lệnh Playwright và thao tác trên demo hiện tại.' : 'Chạy spec bằng Playwright Test để sử dụng sự kiện của trình duyệt.'}
        <button class="text-button" data-action="runner-help">${live ? 'Cú pháp hỗ trợ' : 'Cách chạy'}</button></p></section>
      <section class="lab-pane"><div class="pane-head"><h2><span class="live-dot"></span> Ứng dụng demo</h2><div class="pane-actions">
        <a class="icon-button" href="${labPath(lab)}" target="_blank" rel="noopener" title="Mở demo trong tab mới" aria-label="Mở demo trong tab mới">${icon('external',17)}</a>
        ${iconButton('Đặt lại ứng dụng demo','reset-demo','reset')}</div></div>
        <iframe id="lab-frame" class="lab-frame" title="Ứng dụng demo · ${escape(lab.title)}" src="${labPath(lab)}&amp;embed=1"></iframe></section>
    </div>
    <section class="lab-pane console"><div class="pane-head"><h2>${icon('terminal',18)} Kết quả chạy</h2><span id="lab-status">${state.labs.includes(lab.id) ? 'Đã hoàn thành' : 'Đang chờ'}</span></div>
      <div id="lab-log" role="log" aria-live="polite"><p>${live ? 'Chạy test để xem từng thao tác và assertion.' : 'Kết quả cho bài này hiển thị trong Playwright Test trên máy của bạn.'}</p></div></section>`;
}
function quizPage() {
  if (!quiz) {
    return pageHead('quiz','blue','Quiz kiểm tra','Ôn lại kiến thức Playwright và cách xử lý tình huống trong dự án thật.') +
      `<div class="quiz-setup content-card"><div>${iconbox('target','violet')}<h2>Chọn chủ đề</h2><p>Xem đáp án và giải thích sau mỗi câu. Điểm cao nhất được lưu trên trình duyệt.</p></div>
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
        data-action="answer" data-index="${index}" ${answer ? 'disabled' : ''}><span>${'ABCD'[index]}</span>${escape(option)}</button>`).join('')}</div>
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
  return pageHead('terminal','violet','Cheat Sheet','Tra nhanh snippets, CLI và các API Playwright thường dùng khi viết test.') +
    `<div class="inline-search">${icon('search',19)}<label for="cheat-search" class="visually-hidden">Tìm cú pháp</label><input id="cheat-search" placeholder="Tìm theo cú pháp hoặc mô tả…"></div>` +
    filters([...new Set(reference.map(row => row[0]))],'Lọc cú pháp') + `<div class="cheats" id="filtered-list">${cheatList()}</div>`;
}
function guidesPage() {
  return pageHead('layers','orange','Kinh nghiệm thực tế','Tình huống để luyện cách chọn test, review code, điều tra lỗi và phỏng vấn.') +
    `<div class="guide-grid">${fieldGuides.map(guide => `<article class="content-card guide-card">${iconbox(guide.icon,guide.tone)}
    <h2>${escape(guide.title)}</h2><p>${escape(guide.summary)}</p><ol>${guide.items.map(item => `<li>${escape(item)}</li>`).join('')}</ol></article>`).join('')}</div>`;
}
function resourcePage() {
  return pageHead('book','teal','Tài liệu & Thuật ngữ','Đọc tài liệu Playwright gốc và tra các khái niệm sẽ gặp trong công việc.') +
    `<section class="practice-banner"><div>${iconbox('download','violet')}<div><h2>Bộ demo và bài test cho máy của bạn</h2><p>Chạy demo cục bộ với Node.js và thử các spec bằng Playwright Test.</p></div></div>
    <a class="button secondary" href="assets/playwright-demo-kit.zip" download>${icon('download',18)} Tải bộ thực hành</a></section>
    <section class="dashboard-section">${section('Tài liệu chính thức')}<div class="doc-grid">${Object.keys(docs).map(sourceLink).join('')}</div></section>
    <section class="dashboard-section">${section('Thuật ngữ')}<dl class="glossary">${glossary.map(([name,desc]) => `<div><dt>${escape(name)}</dt><dd>${escape(desc)}</dd></div>`).join('')}</dl></section>`;
}
function empty(message) {
  return `<div class="empty">${icon('search',25)}<p>${escape(message)}</p></div>`;
}
function progressPage() {
  const bookmarks = lessons.filter(lesson => state.bookmarks.includes(lesson.id));
  return pageHead('chart','violet','Tiến độ của tôi','Tiến độ và bài đã lưu được ghi trên trình duyệt này.') +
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
    closeMenu();
  }
  chrome();
  const pages = {home, learn:library, labs:labLibrary, quiz:quizPage, cheats:cheatPage, guides:guidesPage, resources:resourcePage, progress:progressPage};
  if (route.key === 'module') {
    const module = lookup(modules,route.id);
    main.innerHTML = module ? modulePage(module) : library();
  } else if (route.key === 'lesson') {
    const lesson = lookup(lessons,route.id);
    main.innerHTML = lesson ? lessonPage(lesson) : library();
  } else if (route.key === 'lab') {
    const lab = lookup(labs,route.id);
    main.innerHTML = lab ? labPage(lab) : labLibrary();
  } else main.innerHTML = pages[route.key]();
  document.title = (main.querySelector('h1')?.textContent || 'Học Automation Testing') + ' · Playwright Academy';
  if (navigate) {
    window.scrollTo(0,0);
    main.focus({preventScroll:true});
  } else if (focus) main.querySelector(focus)?.focus({preventScroll:true});
}
function closeMenu() {
  document.body.classList.remove('menu-open');
  byId('scrim').hidden = true;
}
function openMenu() {
  document.body.classList.add('menu-open');
  byId('scrim').hidden = false;
  byId('sidebar').querySelector('.selected')?.focus();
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
}
const searchIndex = [
  ...lessons.map(item => ({title:item.title,tag:'Bài học',href:'#lesson/' + item.id,glyph:'book',text:[item.explanation,item.workflow,item.code].join(' ')})),
  ...modules.map(item => ({title:item.title,tag:'Học phần',href:'#module/' + item.id,glyph:item.icon,text:item.desc})),
  ...labs.map(item => ({title:item.title,tag:'Bài lab',href:'#lab/' + item.id,glyph:'flask',text:item.desc + ' ' + item.task})),
  ...navItems.map(([id,title,glyph]) => ({title,tag:'Trang',href:'#' + id,glyph,text:''})),
];
function searchResults(term) {
  const recommended = [searchIndex[3],searchIndex.find(item => item.href === '#lab/login'),searchIndex.find(item => item.href === '#cheats')];
  const results = normalize(term) ? searchIndex.filter(item => matches(item.title + ' ' + item.text,term))
    .sort((a,b) => Number(matches(b.title,term)) - Number(matches(a.title,term))).slice(0,14) : recommended;
  byId('search-output').innerHTML = results.length ? results.map(item => `<a href="${item.href}" class="search-result">${icon(item.glyph,18)}<span>${escape(item.title)}</span><small>${item.tag}</small></a>`).join('') : empty('Không tìm thấy nội dung phù hợp.');
}
function openSearch() {
  if (searchModal.open) return byId('global-search').focus();
  searchModal.innerHTML = `<div class="modal-head"><h2 id="search-label">Tìm kiếm</h2>${iconButton('Đóng tìm kiếm','close-dialog','x')}</div>
    <div class="inline-search">${icon('search',20)}<label class="visually-hidden" for="global-search">Tìm bài học và lab</label><input id="global-search" placeholder="Ví dụ locator, API, CI…" autofocus></div>
    <div id="search-output"></div>`;
  searchModal.showModal();
  searchResults('');
  byId('global-search').focus();
}
function openHelp(lab) {
  const syntax = lab.checks.length ? `<h3>Lab chạy trong trình duyệt</h3>
    <p>Viết phần thân của test. Biến <code>page</code> trỏ tới demo, và mỗi lần chạy sẽ đặt lại demo.</p>
    <ul><li>Locators: <code>getByRole</code>, <code>getByLabel</code>, <code>getByText</code>, <code>getByTestId</code>, <code>locator</code>, <code>frameLocator</code>, <code>filter({ hasText })</code> và <code>nth</code>.</li>
    <li>Actions: <code>click</code>, <code>fill</code>, <code>press</code> với Tab hoặc Enter, <code>focus</code>, <code>check</code>, <code>uncheck</code>, <code>selectOption</code> và <code>setInputFiles</code> với tên tệp.</li>
    <li>Assertions: <code>toBeVisible</code>, <code>toBeHidden</code>, <code>toBeEnabled</code>, <code>toBeDisabled</code>, <code>toBeChecked</code>, <code>toBeFocused</code>, <code>toHaveText</code>, <code>toContainText</code>, <code>toHaveCount</code>, <code>toHaveValue</code>, <code>toHaveAttribute</code> và <code>not</code>.</li></ul>` : '';
  helpModal.innerHTML = `<div class="modal-head"><h2 id="help-label">Hướng dẫn chạy test</h2>${iconButton('Đóng hướng dẫn','close-dialog','x')}</div><div class="help-content">
    ${syntax}<h3>Playwright Test trên máy</h3><p>Tải bộ demo trong <a href="#resources">Tài liệu & Thuật ngữ</a>, giải nén và làm theo README. Đặt spec bạn tải từ lab vào thư mục <code>tests</code>.</p>
    ${codeBlock('npm ci\nnpx playwright install chromium\nnpm test','Terminal')}</div>`;
  helpModal.showModal();
}
async function startRun(lab) {
  if (activeRun && !activeRun.signal.aborted) return;
  const frame = byId('lab-frame');
  const log = byId('lab-log');
  const status = byId('lab-status');
  const trigger = main.querySelector('[data-action=run]');
  const source = byId('lab-source').value;
  const controller = new AbortController();
  activeRun = controller;
  log.replaceChildren();
  status.textContent = 'Đang chạy';
  status.className = '';
  trigger.disabled = true;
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
      status.textContent = 'Đã hoàn thành';
      status.className = 'positive';
      report('pass','Hoàn thành nhiệm vụ · ' + result.count + ' assertion đạt.');
    } else {
      status.textContent = 'Thiếu kiểm tra';
      report('warn','Còn ' + result.remaining + ' kiểm tra trong nhiệm vụ. Xem mục tiêu và thêm assertion phù hợp.');
    }
  } catch (error) {
    if (controller.signal.aborted) return;
    status.textContent = 'Chưa đạt';
    status.className = 'negative';
    report('fail',error.message);
  } finally {
    if (activeRun === controller) activeRun = undefined;
    trigger.disabled = false;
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
    if (searchModal.open) searchModal.close();
    if (helpModal.open) helpModal.close();
    closeMenu();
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
    if (action === 'runner-help') openHelp(lab);
    if (action === 'export-spec') downloadSpec(lab);
    if (action === 'complete-cli' && !lab.checks.length) {
      toggleIn('labs',lab.id);
      rerender('[data-action=complete-cli]');
      toast('Đã cập nhật tiến độ lab.');
    }
    if (action === 'solution') {
      state.drafts[lab.id] = lab.code;
      save();
      byId('lab-source').value = lab.code;
      byId('lab-source').focus();
      toast('Đã nạp mã mẫu.');
    }
    if (action === 'reset-demo') {
      activeRun?.abort();
      byId('lab-frame').contentWindow?.academyDemo?.reset();
      byId('lab-status').textContent = 'Đang chờ';
      byId('lab-status').className = '';
      byId('lab-log').innerHTML = '<p>Ứng dụng demo đã được đặt lại.</p>';
    }
  }
});
document.addEventListener('input',event => {
  if (event.target.id === 'global-search') searchResults(event.target.value);
  if (event.target.id === 'cheat-search') byId('filtered-list').innerHTML =
    cheatList(event.target.value,main.querySelector('.filter.selected')?.dataset.filter ?? 'all');
  if (event.target.id === 'lab-source') {
    state.drafts[route.id] = event.target.value;
    save();
  }
});
document.addEventListener('keydown',event => {
  if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k' && !helpModal.open) {
    event.preventDefault();
    openSearch();
  }
  if (event.key === 'Escape' && document.body.classList.contains('menu-open')) {
    closeMenu();
    byId('topbar').querySelector('[data-action=menu]')?.focus();
  }
  if (searchModal.open && event.key === 'Enter' && event.target.id === 'global-search') {
    event.preventDefault();
    byId('search-output').querySelector('a')?.click();
  }
});
byId('scrim').addEventListener('click',closeMenu);
document.querySelector('.skip').addEventListener('click',event => {
  event.preventDefault();
  main.focus();
  main.scrollIntoView();
});
for (const modal of [searchModal,helpModal]) modal.addEventListener('click',event => {
  if (event.target === modal) {
    const box = modal.getBoundingClientRect();
    if (event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom) modal.close();
  }
});
window.addEventListener('hashchange',() => {
  if (location.hash !== '#main') render({navigate:true});
});
render({navigate:true});
