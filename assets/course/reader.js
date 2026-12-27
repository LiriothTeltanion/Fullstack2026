/* The library reads a single public snapshot. Course sources are always text. */
(() => {
  'use strict';
  const el = (id) => document.getElementById(id);
  const typeNames = {
    py: 'Python', js: 'JavaScript', mjs: 'JavaScript', cjs: 'JavaScript', jsx: 'React',
    ts: 'TypeScript', tsx: 'React', html: 'HTML', md: 'Markdown', sql: 'SQL', css: 'CSS',
    txt: 'Text', json: 'JSON', ejs: 'EJS', vue: 'Vue'
  };
  const types = [...new Set(Object.values(typeNames))].sort();
  const github = 'https://github.com/LiriothTeltanion/Fullstack2026/blob/main/';
  const number = (n) => n.toLocaleString('en-US');
  const words = (s) => s.replace(/[_-]+/g, ' ').replace(/([a-z])([A-Z])/g,'$1 $2');
  const compare = new Intl.Collator('en', { numeric: true }).compare;
  const PAGE = 40;
  const state = { files: [], matches: [], byPath: new Map(), examples: new Map(), position: 0, folder: '', labs: false, demos: false, routes: new Map() };
  let debounce, generation = 0;
  function textNode(tag, value, cls) {
    const element = document.createElement(tag);
    element.textContent = value;
    if (cls) element.className = cls;
    return element;
  }
  function makeFile([path, source]) {
    const parts = path.split('/');
    const name = parts.pop();
    const folder = parts.join('/');
    const week = String(Number(path.match(/^Week(\d+)/)[1]));
    const type = typeNames[name.split('.').pop().toLowerCase()] || 'Other';
    const example = state.examples.get(path);
    let parent = folder;
    while (parent && !state.routes.has(parent)) parent = parent.split('/').slice(0,-1).join('/');
    const demo = state.routes.get(parent);
    const primary = !!demo && name === 'README.md' && folder === parent;
    const heading = example ? example[1] : primary ? words(folder.split('/').pop()) : name;
    const context = parts.slice(1).reverse().map(words).join(' · ');
    const label = [path, context, type, heading].join(' ').toLowerCase();
    return { path, source, folder, name, type, week, context, heading, label, code: source.toLowerCase(), example, demo, primary };
  }
  function fromAddress() {
    const url = new URL(location.href);
    const get = (k) => url.searchParams.get(k) || '';
    el('q').value = get('q');
    el('kind').value = types.includes(get('type')) ? get('type') : '';
    el('week').value = /^(?:[1-9]|1[0-4])$/.test(get('week')) ? get('week') : '';
    state.folder = get('folder').replace(/\/+$/, '');
    state.demos = get('demos') === '1';
    state.labs = !state.demos && get('examples') === '1';
    apply(get('file'), false);
  }
  function address(method) {
    const url = new URL(location.href);
    url.search = '';
    const values = {
      q: el('q').value.trim(), week: el('week').value, type: el('kind').value,
      folder: state.folder, demos: state.demos ? '1' : '', examples: state.labs ? '1' : '',
      file: state.matches[state.position]?.path
    };
    for (const [key, value] of Object.entries(values)) if (value) url.searchParams.set(key, value);
    if (url.href !== location.href) history[method](null, '', url);
  }
  function reset() {
    el('q').value = el('week').value = el('kind').value = state.folder = '';
    state.demos = false;
    state.labs = false;
    apply();
    el('q').focus();
  }
  function apply(requested = '', update = true) {
    clearTimeout(debounce);
    closePreview();
    const query = el('q').value.trim().toLowerCase();
    const week = el('week').value, kind = el('kind').value;
    state.terms = [...new Set(query.split(/\s+/).filter(Boolean))];
    state.matches = state.files.filter(file =>
      (!state.demos || file.primary) && (!state.labs || file.example) && (!week || file.week === week) && (!kind || file.type === kind) &&
      (!state.folder || file.path.startsWith(state.folder + '/')) &&
      state.terms.every(term => file.label.includes(term) || file.code.includes(term))
    );
    if (!requested && state.folder) requested = state.folder + '/README.md';
    state.position = Math.max(0, state.matches.findIndex(file => file.path === requested));
    const count = state.matches.length;
    el('demos').setAttribute('aria-pressed', String(state.demos));
    el('examples').setAttribute('aria-pressed', String(state.labs));
    el('scope').hidden = !state.folder;
    el('scope').textContent = words(state.folder.split('/').pop()) + ' ×';
    el('scope').setAttribute('aria-label', 'Remove folder filter ' + state.folder);
    el('total').textContent = number(count) + ' of ' + number(state.files.length) + ' files';
    el('workspace').hidden = !count;
    el('nothing').hidden = !!count;
    if (count) {
      results();
      read();
    }
    if (update) address('replaceState');
  }
  function results() {
    const list = el('results');
    list.replaceChildren();
    const start = Math.floor(state.position / PAGE) * PAGE;
    const addPage = (label, pos) => {
      const b = textNode('button', label, 'more');
      b.onclick = () => choose(pos, false);
      list.append(b);
    };
    if (start) addPage('↑ Previous files', start - PAGE);
    state.matches.slice(start, start + PAGE).forEach((file, index) => {
      const pos = start + index;
      const item = textNode('button', '', 'file');
      item.dataset.index = String(pos);
      if (pos === state.position) item.setAttribute('aria-current', 'true');
      item.append(textNode('small', 'Week ' + file.week + '  /  ' + file.type + (file.example ? '  /  ▶ Run' : file.demo ? '  /  ▶ '+file.demo.label : '')));
      item.append(textNode('b', file.heading));
      const context = file.context || words(file.folder);
      item.append(textNode('span', context.length > 105 ? context.slice(0, 102) + '…' : context));
      item.title = file.path;
      item.onclick = () => choose(pos, true);
      if (state.demos && file.demo) {
        const row = textNode('div', '', 'demo-row');
        const open = textNode('a', '▶ Open', 'quick-demo');
        open.href = file.demo.href;
        open.setAttribute('aria-label', 'Open demo for '+file.heading+' · '+file.context);
        row.append(item, open);
        list.append(row);
      } else list.append(item);
    });
    if (start + PAGE < state.matches.length) addPage('Next files ↓', start + PAGE);
    const current = list.querySelector('[aria-current]');
    list.scrollTop = current.offsetTop - list.offsetTop - 4;
  }
  function choose(pos, jump) {
    if (!state.matches[pos]) return;
    closePreview();
    const list = el('results');
    state.position = pos;
    const button = list.querySelector('[data-index="' + pos + '"]');
    if (!button) results();
    else {
      list.querySelector('[aria-current]')?.removeAttribute('aria-current');
      button.setAttribute('aria-current', 'true');
      const y = button.offsetTop - list.offsetTop;
      if (y < list.scrollTop || y + button.offsetHeight > list.scrollTop + list.clientHeight) list.scrollTop = y;
    }
    read();
    address('pushState');
    if (jump && matchMedia('(max-width:850px)').matches) {
      el('reader').focus({preventScroll:true});
      el('reader').scrollIntoView({block:'start'});
    }
  }
  function highlight(node, line) {
    const lower = line.toLowerCase();
    let offset = 0, hits = 0;
    while (offset < line.length && hits < 50) {
      let best = -1, size = 0;
      for (const term of state.terms) {
        const i = lower.indexOf(term, offset);
        if (i >= 0 && (best < 0 || i < best)) { best = i; size = term.length; }
      }
      if (best === -1) break;
      node.append(line.slice(offset, best), textNode('mark', line.slice(best, best + size)));
      offset = best + size;
      ++hits;
    }
    node.append(line.slice(offset));
    return hits;
  }
  function read() {
    const file = state.matches[state.position];
    const src = el('source');
    const link = github + file.path.split('/').map(encodeURIComponent).join('/');
    el('github').href = link;
    el('ordinal').textContent = number(state.position + 1) + ' / ' + number(state.matches.length);
    el('prev').disabled = !state.position;
    el('next').disabled = state.position + 1 >= state.matches.length;
    el('filename').textContent = file.example ? file.heading + ' · ' + file.name : file.name;
    el('directory').textContent = file.folder.split('/').join(' / ');
    el('demo').hidden = !file.demo;
    if (file.demo) {
      el('demo').href = file.demo.href;
      el('demo').textContent = '▶ Open demo · '+file.demo.label;
    }
    el('run').hidden = !file.example;
    el('run').disabled = false;
    const lines = file.source.split(/\r?\n/);
    const block = document.createDocumentFragment();
    let first;
    lines.forEach((line, index) => {
      const row = textNode('div', '', 'line');
      const lineNumber = textNode('a', String(index + 1), 'number');
      lineNumber.href = link + '#L' + (index + 1);
      lineNumber.target = '_blank';
      lineNumber.rel = 'noopener noreferrer';
      lineNumber.tabIndex = -1;
      lineNumber.setAttribute('aria-label', 'GitHub line ' + (index + 1));
      const code = textNode('code', '');
      if (state.terms.length && highlight(code, line)) {
        row.classList.add('match');
        if (!first) { first = row; el('github').href = lineNumber.href; }
      } else if (!state.terms.length) code.textContent = line;
      row.append(lineNumber, code); block.append(row);
    });
    el('meta').textContent = file.type + ' · ' + number(lines.length) + ' lines';
    src.replaceChildren(block);
    src.scrollTop = first ? first.getBoundingClientRect().top - src.getBoundingClientRect().top + src.scrollTop - 45 : 0;
  }
  function closePreview() {
    generation += 1;
    el('frame').replaceChildren();
    el('preview').hidden = true;
    el('run').disabled = false;
  }
  async function run() {
    const file = state.matches[state.position];
    if (!file?.example) return;
    closePreview();
    const ticket = generation;
    el('run').disabled = true;
    const [path, title, refs, approved] = file.example;
    try {
      // A new submission never becomes executable by adding HTML to the index.
      // Bind this page and every local dependency to an explicitly reviewed digest.
      const sources = [path, ...refs].map(key => state.byPath.get(key).source.replace(/\r\n/g, '\n'));
      const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(sources.join('\0')));
      const hash = Array.from(new Uint8Array(digest), n => n.toString(16).padStart(2, '0')).join('');
      if (ticket !== generation) return;
      if (hash !== approved) throw new Error('Changed example');
      // Parse an inert document. Every dependency must match a reviewed local
      // file, and the isolated frame receives no external references.
      const doc = new DOMParser().parseFromString(sources[0], 'text/html');
      const folder = path.slice(0, path.lastIndexOf('/') + 1);
      if (doc.querySelector('base,iframe,object,embed,script:not([src]),meta[http-equiv]')) {
        throw new Error('Unexpected document structure');
      }
      const pending = new Set(refs);
      for (const tag of doc.querySelectorAll('script[src],link[href]')) {
        const css = tag.localName === 'link';
        const ref = folder + tag.getAttribute(css ? 'href' : 'src');
        if (!pending.delete(ref) || !ref.endsWith(css ? '.css' : '.js')) {
          throw new Error('Unexpected dependency');
        }
        const inline = doc.createElement(css ? 'style' : 'script');
        inline.textContent = sources[refs.indexOf(ref) + 1];
        tag.replaceWith(inline);
      }
      if (pending.size) throw new Error('Missing dependency');
      const csp = doc.createElement('meta');
      csp.httpEquiv = 'Content-Security-Policy';
      csp.content = "default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; base-uri 'none'; form-action 'none'";
      doc.head.prepend(csp);
      const frame = document.createElement('iframe');
      frame.title = title;
      frame.setAttribute('sandbox','allow-scripts');
      frame.referrerPolicy = 'no-referrer';
      frame.srcdoc = '<!doctype html>' + doc.documentElement.outerHTML;
      el('preview-title').textContent = title;
      el('frame').replaceChildren(frame);
    } catch {
      if (ticket !== generation) return;
      el('preview-title').textContent = 'Preview unavailable. Check the reviewed sources and use a secure connection.';
    }
    el('preview').hidden = false;
    el('preview').scrollIntoView({block:'nearest'});
  }
  async function load() {
    const get = async url => {
      const res = await fetch(url, {credentials:'omit'});
      if (!res.ok) throw new Error('Missing resource');
      return res.json();
    };
    try {
      const [rows, labs, routes] = await Promise.all([get('lessons.json'), get('assets/course/examples.json'), get('assets/course/demos.json')]);
      state.routes = new Map(Object.entries(routes));
      el('demo-count').textContent = number(state.routes.size);
      state.examples = new Map(labs.map(item => [item[0],item]));
      state.files = rows.map(makeFile).sort((a,b) => compare(a.path,b.path));
      state.byPath = new Map(state.files.map(f => [f.path,f]));
      el('labs').textContent = number(labs.length);
      fromAddress();
    } catch {
      el('failure').hidden = false;
      el('total').textContent = 'Index unavailable';
    }
  }
  for (let i=1; i<=14; i++) el('week').add(new Option('Week '+i, String(i)));
  for (const type of types) el('kind').add(new Option(type,type));
  el('q').oninput = () => { clearTimeout(debounce); debounce = setTimeout(() => apply(),150); };
  el('week').onchange = el('kind').onchange = () => apply();
  el('reset').onclick = el('clear').onclick = reset;
  el('retry').onclick = () => location.reload();
  el('demos').onclick = () => {
    state.demos = !state.demos;
    state.labs = false;
    if (state.demos) el('kind').value = el('week').value = el('q').value = state.folder = '';
    apply();
  };
  el('examples').onclick = () => {
    state.demos = false;
    state.labs = !state.labs;
    if (state.labs) el('kind').value = el('week').value = el('q').value = state.folder = '';
    apply();
  };
  el('scope').onclick = () => { state.folder = ''; apply(); };
  el('siblings').onclick = () => {
    const file = state.matches[state.position];
    state.folder = file.folder;
    state.demos = false;
    state.labs = false; el('week').value = el('kind').value = el('q').value = '';
    apply(file.path, false);address('pushState');
    if (matchMedia('(max-width:850px)').matches) el('results').scrollIntoView({block:'start'});
  };
  el('jump').onclick = () => {
    const item = el('results').querySelector('[aria-current]');
    item.focus({preventScroll:true}); el('results').scrollIntoView({block:'start'});
  };
  el('prev').onclick = () => choose(state.position - 1, false);
  el('next').onclick = () => choose(state.position + 1, false);
  el('run').onclick = run;
  el('stop').onclick = () => { closePreview(); el('run').focus(); };
  window.addEventListener('popstate',fromAddress);
  load();
})();
