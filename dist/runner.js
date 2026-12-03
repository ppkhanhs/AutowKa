const keywords = new Set(['const','await','page','expect']);
const lexer = /\s+|\/\/[^\n]*|\/\*[\s\S]*?\*\/|"(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*'|[a-zA-Z_$][\w$]*|-?\d+(?:\.\d+)?|[.,:;=(){}]/gy;

function tokenize(source) {
  if (source.length > 14000) throw new Error('Mỗi lần chạy hỗ trợ tối đa 14.000 ký tự.');
  const tokens = [];
  let line = 1;
  let index = 0;
  while (index < source.length) {
    lexer.lastIndex = index;
    const match = lexer.exec(source);
    if (!match) throw new Error('Dòng ' + line + ' · Ký hiệu chưa được hỗ trợ: ' + source[index]);
    const raw = match[0];
    if (!/^\s|^\/[/*]/.test(raw)) tokens.push({raw,line});
    line += (raw.match(/\n/g) ?? []).length;
    index = lexer.lastIndex;
  }
  tokens.push({raw:'',line});
  return tokens;
}

function parse(source) {
  const tokens = tokenize(source);
  let i = 0;
  const peek = () => tokens[i].raw;
  const fail = message => { throw new Error('Dòng ' + tokens[i].line + ' · ' + message); };
  const take = raw => {
    if (peek() !== raw) fail('Cần “' + raw + '”.');
    i++;
  };
  function literal(depth=0) {
    if (depth > 5) fail('Object lồng quá sâu.');
    const raw = peek();
    if (/^['"]/.test(raw)) {
      i++;
      return raw.slice(1,-1).replace(/\\(['"\\nrt])/g,(_, ch) => ({n:'\n', r:'\r', t:'\t'})[ch] ?? ch);
    }
    if (/^-?\d/.test(raw)) { i++; return Number(raw); }
    if (raw === 'true' || raw === 'false') { i++; return raw === 'true'; }
    if (raw === '{') {
      i++;
      const object = Object.create(null);
      while (peek() !== '}') {
        const key = peek();
        if (!/^[a-zA-Z]\w*$/.test(key)) fail('Cần tên thuộc tính.');
        i++;
        take(':');
        object[key] = literal(depth+1);
        if (peek() !== ',') break;
        i++;
      }
      take('}');
      return object;
    }
    fail('Dùng chuỗi, số, boolean hoặc object làm đối số.');
  }
  function calls() {
    const methods = [];
    while (peek() === '.') {
      i++;
      const name = peek();
      if (!/^[a-zA-Z]\w*$/.test(name)) fail('Cần tên phương thức.');
      i++;
      if (name === 'not' && peek() !== '(') { methods.push({name,args:[]}); continue; }
      take('(');
      const args = [];
      while (peek() !== ')') {
        args.push(literal());
        if (peek() !== ',') break;
        i++;
      }
      take(')');
      methods.push({name,args});
    }
    return methods;
  }
  function chain() {
    const root = peek();
    if (!/^[a-zA-Z_$]\w*$/.test(root)) fail('Cần page hoặc tên biến locator.');
    i++;
    return {root,methods:calls()};
  }
  const program = [];
  while (peek()) {
    const line = tokens[i].line;
    const start = i;
    if (peek() === 'const') {
      i++;
      const name = peek();
      if (!/^[a-zA-Z_$]\w*$/.test(name) || keywords.has(name)) fail('Tên biến chưa hợp lệ.');
      i++;
      take('=');
      program.push({kind:'define',line,name,chain:chain()});
    } else {
      take('await');
      if (peek() === 'expect') {
        i++;
        take('(');
        const target = chain();
        take(')');
        const methods = calls();
        const negate = methods[0]?.name === 'not';
        if (negate) methods.shift();
        if (methods.length !== 1) fail('Cần một matcher sau expect(...).');
        program.push({kind:'assert',line,target,negate,method:methods[0]});
      } else {
        const target = chain();
        const action = target.methods.pop();
        if (!action) fail('Cần thao tác như click() hoặc fill(...).');
        program.push({kind:'act',line,target,action});
      }
    }
    if (peek() === ';') i++;
    else if (peek() && tokens[i].line === tokens[i-1].line) fail('Thêm dấu chấm phẩy hoặc xuống dòng giữa các lệnh.');
    if (i - start > 300 || program.length > 80) fail('Chia test thành các bước ngắn hơn.');
  }
  return program;
}

function text(node) {
  return (node?.textContent ?? '').replace(/\s+/g,' ').trim();
}
function same(actual, expected, exact=true) {
  return exact ? actual === expected : actual.toLowerCase().includes(String(expected).toLowerCase());
}
function role(node) {
  const explicit = node.getAttribute('role');
  if (explicit) return explicit.split(' ')[0];
  const tag = node.localName;
  if (/^h[1-6]$/.test(tag)) return 'heading';
  if (tag === 'input') {
    return ({checkbox:'checkbox', radio:'radio', search:'searchbox', range:'slider', number:'spinbutton',
      button:'button', submit:'button', reset:'button', text:'textbox', email:'textbox', tel:'textbox', url:'textbox'})[node.type];
  }
  if (tag === 'a' && node.hasAttribute('href')) return 'link';
  if (tag === 'select') return node.multiple ? 'listbox' : 'combobox';
  if (tag === 'th') return node.scope === 'row' ? 'rowheader' : 'columnheader';
  return ({button:'button', textarea:'textbox', option:'option', li:'listitem', ul:'list', ol:'list',
    table:'table', tr:'row', td:'cell', main:'main', dialog:'dialog'})[tag];
}
function name(node) {
  const labelled = node.getAttribute('aria-labelledby');
  if (labelled) {
    const names = labelled.split(/\s+/).map(id => text(node.ownerDocument.getElementById(id))).join(' ').trim();
    if (names) return names;
  }
  const label = node.getAttribute('aria-label');
  if (label !== null) return label;
  if (node.labels?.length) {
    return [...node.labels].map(item => {
      const copy = item.cloneNode(true);
      copy.querySelectorAll('input, select, textarea, button').forEach(control => control.remove());
      return text(copy);
    }).join(' ');
  }
  if (node.localName === 'input' && role(node) === 'button') return node.value;
  return text(node);
}
const visible = node => Boolean(node?.isConnected && node.getClientRects().length &&
  node.ownerDocument.defaultView.getComputedStyle(node).visibility === 'visible');

const locators = new Set(['getByRole','getByText','getByLabel','getByTestId','getByPlaceholder','locator','frameLocator']);
function resolve(document, target, variables) {
  let find = target.root === 'page' ? () => [document.querySelector('#demo')].filter(Boolean) : variables.get(target.root);
  if (!find) throw new Error('Chưa khai báo locator “' + target.root + '”.');
  for (const {name:method,args:[value,options]} of target.methods) {
    const previous = find;
    if (locators.has(method)) {
      if (typeof value !== 'string' || !value) throw new Error(method + ' cần một đối số chuỗi.');
      find = () => [...new Set(previous().flatMap(scope => {
        if (method === 'locator') return [...scope.querySelectorAll(value)];
        if (method === 'frameLocator') {
          const frames = [...scope.querySelectorAll(value)];
          if (frames.length > 1) throw new Error('frameLocator khớp nhiều iframe.');
          return frames.map(node => node.contentDocument?.querySelector('#demo')).filter(Boolean);
        }
        const descendants = [...scope.querySelectorAll('*')];
        if (method === 'getByTestId') return descendants.filter(n => n.getAttribute('data-testid') === value);
        if (method === 'getByPlaceholder') return descendants.filter(n => same(n.getAttribute('placeholder') ?? '',value,options?.exact === true));
        if (method === 'getByLabel') return descendants.filter(n =>
          (n.labels?.length || n.hasAttribute('aria-label') || n.hasAttribute('aria-labelledby')) &&
          same(name(n),value,options?.exact === true));
        if (method === 'getByRole') return descendants.filter(n => role(n) === value &&
          (options?.name === undefined || same(name(n),options.name,options.exact === true)));
        return descendants.filter(n => same(text(n),value,options?.exact === true) &&
          ![...n.children].some(child => same(text(child),value,options?.exact === true)));
      }))];
    } else if (method === 'filter' && typeof value?.hasText === 'string') {
      find = () => previous().filter(node => same(text(node),value.hasText,false));
    } else if (method === 'first' || method === 'last' || (method === 'nth' && Number.isInteger(value))) {
      const index = method === 'first' ? 0 : method === 'last' ? -1 : value;
      find = () => [previous().at(index)].filter(Boolean);
    } else throw new Error('Phương thức locator chưa được hỗ trợ: ' + method + '().');
  }
  return find;
}

async function retry(operation, signal, failure) {
  const end = performance.now() + 3200;
  do {
    if (signal.aborted) throw new Error('Lần chạy đã dừng.');
    const result = operation();
    if (result) return result;
    await new Promise(resolve => setTimeout(resolve,50));
  } while (performance.now() < end);
  throw new Error(failure());
}
function one(nodes) {
  if (nodes.length > 1) throw new Error('Locator khớp ' + nodes.length + ' phần tử. Hãy thu hẹp phạm vi.');
  return nodes[0];
}

const actions = new Set(['click','fill','press','focus','check','uncheck','selectOption','setInputFiles']);
async function act(find, {name:method,args:[value]}, signal) {
  if (!actions.has(method)) throw new Error('Thao tác chưa hỗ trợ: ' + method + '().');
  const node = await retry(() => {
    const current = one(find());
    return visible(current) && !current.matches(':disabled,[aria-disabled=true]') ? current : null;
  }, signal, () => 'Không tìm thấy phần tử có thể thao tác với ' + method + '().');
  const win = node.ownerDocument.defaultView;
  const fire = type => node.dispatchEvent(new win.Event(type,{bubbles:true}));
  if (method === 'focus') node.focus();
  if (method === 'click') {
    if (node.localName === 'a') throw new Error('Mở link trong app demo hoặc chạy bước này bằng Playwright Test.');
    node.focus();
    node.click();
  }
  if (method === 'fill') {
    if (typeof value !== 'string' || !node.matches('input:not([type=file],[type=checkbox],[type=radio]),textarea') || node.readOnly) {
      throw new Error('fill() cần chuỗi và một input chỉnh sửa được.');
    }
    node.focus();
    node.value = value;
    fire('input');
    fire('change');
  }
  if (method === 'press') {
    if (value === 'Tab') {
      const focusable = [...node.ownerDocument.querySelectorAll('input,select,button,textarea,a[href],[tabindex]')]
        .filter(item => visible(item) && !item.matches(':disabled') && item.tabIndex >= 0);
      focusable[focusable.indexOf(node)+1]?.focus();
    } else if (value === 'Enter') {
      if (node.matches('button')) node.click();
      else node.form?.requestSubmit();
    } else throw new Error('Bộ chạy web hỗ trợ press("Tab") và press("Enter").');
  }
  if (method === 'selectOption') {
    if (node.localName !== 'select' || ![...node.options].some(option => option.value === value && !option.disabled)) {
      throw new Error('Không tìm thấy option được bật với giá trị đã cho.');
    }
    node.value = value;
    fire('input');
    fire('change');
  }
  if (method === 'check' || method === 'uncheck') {
    if (!node.matches('input[type=checkbox],input[type=radio]')) throw new Error('Cần một checkbox hoặc radio.');
    if (node.checked !== (method === 'check')) node.click();
    if (node.checked !== (method === 'check')) throw new Error('Không thể thay đổi trạng thái đã chọn.');
  }
  if (method === 'setInputFiles') {
    if (!node.matches('input[type=file]') || typeof value !== 'string' || !/^[\w.-]+$/.test(value)) {
      throw new Error('Cần input type=file và tên tệp mẫu, ví dụ notes.txt.');
    }
    const transfer = new win.DataTransfer();
    transfer.items.add(new win.File(['Playwright Academy'],value,{type:'text/plain'}));
    node.files = transfer.files;
    fire('input');
    fire('change');
  }
}

const matchers = {
  toBeVisible: node => visible(node),
  toBeHidden: node => !visible(node),
  toBeEnabled: node => Boolean(node && !node.matches(':disabled,[aria-disabled=true]')),
  toBeDisabled: node => Boolean(node?.matches(':disabled,[aria-disabled=true]')),
  toBeChecked: node => Boolean(node?.checked),
  toBeFocused: node => node !== undefined && node.ownerDocument.activeElement === node,
  toHaveText: (node,value) => Boolean(node && same(text(node),value)),
  toContainText: (node,value) => Boolean(node && text(node).includes(value)),
  toHaveValue: (node,value) => node?.value === value,
  toHaveAttribute: (node,key,value) => Boolean(node && node.getAttribute(key) === value),
};
async function assert(find,{name:method,args},negate,signal) {
  const test = Object.hasOwn(matchers,method) ? matchers[method] : null;
  if (!test && method !== 'toHaveCount') throw new Error('Matcher chưa hỗ trợ: ' + method + '().');
  let observed = [];
  await retry(() => {
    observed = find();
    const passed = method === 'toHaveCount' ? observed.length === args[0] : test(one(observed),...args);
    return negate ? !passed : passed;
  }, signal, () => (negate ? 'not.' : '') + method + '(' + args.map(arg => JSON.stringify(arg)).join(', ') +
    ') chưa đạt. ' + (method === 'toHaveCount' ? 'Số phần tử thấy: ' + observed.length :
      observed.length ? 'Nội dung thấy: ' + (text(observed[0]).slice(0,100) || '(trống)') : 'Locator không tìm thấy phần tử.'));
  return { method, args, negate, nodes:observed.map(node => [node.dataset.testid,text(node)]) };
}

export async function runLab({source, frame, checks, signal, report}) {
  const program = parse(source);
  if (!program.length) throw new Error('Thêm một thao tác hoặc assertion trước khi chạy.');
  const view = frame.contentWindow;
  if (!view?.academyDemo) throw new Error('App demo đang tải. Thử chạy lại khi giao diện đã xuất hiện.');
  view.academyDemo.reset();
  const document = view.document;
  const variables = new Map();
  const assertions = [];
  for (const instruction of program) {
    if (signal.aborted) throw new Error('Lần chạy đã dừng.');
    const {kind, line} = instruction;
    try {
      if (kind === 'define') {
        if (variables.has(instruction.name)) throw new Error('Biến đã được khai báo.');
        variables.set(instruction.name,resolve(document,instruction.chain,variables));
      }
      if (kind === 'act') {
        await act(resolve(document,instruction.target,variables),instruction.action,signal);
        report('step','Dòng ' + line + ' · ' + instruction.action.name + '()');
      }
      if (kind === 'assert') {
        const result = await assert(resolve(document,instruction.target,variables),instruction.method,instruction.negate,signal);
        assertions.push(result);
        report('pass','Dòng ' + line + ' · ' + result.method + '() đạt');
      }
    } catch (error) {
      throw new Error('Dòng ' + line + ' · ' + error.message);
    }
  }
  const remaining = checks.filter(([id, method, expected]) => !assertions.some(observed =>
    !observed.negate && observed.method === method && observed.nodes.some(([key, content]) => key === id &&
      (expected === undefined || (method === 'toBeVisible' ? content === expected : observed.args[0] === expected)))));
  return {passed: remaining.length === 0, remaining: remaining.length, count: assertions.length};
}
