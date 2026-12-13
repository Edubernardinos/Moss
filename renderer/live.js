/* Editor "live preview": blocos editáveis com formatação e imagens no lugar. */
(function () {
  const esc = (s) =>
    String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

  const IMAGE_ONLY = /^\s*(?:!\[\[[^\]]+\]\]|!\[[^\]]*\]\([^)]+\))\s*$/;
  const FENCE = /^\s*(```|~~~)(.*)$/;
  const HEADING = /^(#{1,6})\s+(.*)$/;
  const HR = /^\s*(-{3,}|\*{3,}|_{3,})\s*$/;
  const QUOTE = /^\s*>/;
  const LIST = /^(\s*)([-*+]|\d+[.)])\s+(.*)$/;
  const TABLE = /^\s*\|.*\|\s*$/;
  const TABLE_SEP = /^\s*\|[\s:|-]+\|\s*$/;

  function inlineToMd(node) {
    if (node.nodeType === 3) {
      return node.nodeValue.replace(/\u00a0/g, ' ');
    }
    if (node.nodeType !== 1) return '';

    const tag = node.tagName;
    const kids = () => Array.from(node.childNodes).map(inlineToMd).join('');

    switch (tag) {
      case 'BR':
        return '\n';
      case 'STRONG':
        return '**' + kids() + '**';
      case 'B':
        return '**' + kids() + '**';
      case 'EM':
        return '*' + kids() + '*';
      case 'I':
        return '*' + kids() + '*';
      case 'DEL':
      case 'S':
        return '~~' + kids() + '~~';
      case 'MARK':
        return '==' + kids() + '==';
      case 'CODE':
        return '`' + kids() + '`';
      case 'IMG': {
        const alt = node.getAttribute('alt') || '';
        if (node.classList.contains('internal-embed')) return '![[' + alt + ']]';
        return '![' + alt + '](' + (node.getAttribute('src') || '') + ')';
      }
      case 'A': {
        const text = kids();
        if (node.classList.contains('internal-link')) {
          const target = node.dataset.target || text;
          return text && text !== target ? '[[' + target + '|' + text + ']]' : '[[' + target + ']]';
        }
        return '[' + text + '](' + (node.getAttribute('href') || '') + ')';
      }
      case 'INPUT':
        return '';
      case 'DIV':
      case 'P':
        return kids() + '\n';
      default:
        return kids();
    }
  }

  function parse(text) {
    const lines = (text || '').replace(/\r\n/g, '\n').split('\n');
    let frontmatter = '';
    let i = 0;
    if (lines[0] === '---') {
      const end = lines.findIndex((l, idx) => idx > 0 && l === '---');
      if (end > 0) {
        frontmatter = lines.slice(0, end + 1).join('\n');
        i = end + 1;
      }
    }

    const blocks = [];
    const push = (b) => blocks.push(b);

    while (i < lines.length) {
      const line = lines[i];
      if (/^\s*$/.test(line)) { i++; continue; }

      const fence = line.match(FENCE);
      if (fence) {
        const mark = fence[1];
        const body = [];
        i++;
        while (i < lines.length && !lines[i].trim().startsWith(mark)) body.push(lines[i++]);
        i++;
        push({ type: 'code', fence: mark, content: body.join('\n') });
        continue;
      }

      const heading = line.match(HEADING);
      if (heading) {
        push({ type: 'heading', level: heading[1].length, text: heading[2] });
        i++;
        continue;
      }

      if (HR.test(line)) {
        push({ type: 'hr', raw: '---' });
        i++;
        continue;
      }

      if (IMAGE_ONLY.test(line)) {
        push({ type: 'image', raw: line.trim() });
        i++;
        continue;
      }

      if (TABLE.test(line) && i + 1 < lines.length && TABLE_SEP.test(lines[i + 1])) {
        const rows = [];
        while (i < lines.length && TABLE.test(lines[i])) rows.push(lines[i++]);
        push({ type: 'table', raw: rows.join('\n') });
        continue;
      }

      if (QUOTE.test(line)) {
        const body = [];
        while (i < lines.length && QUOTE.test(lines[i])) body.push(lines[i++].replace(/^\s*>\s?/, ''));
        push({ type: 'quote', lines: body });
        continue;
      }

      const item = line.match(LIST);
      if (item) {
        const indent = Math.floor(item[1].replace(/\t/g, '  ').length / 2);
        const marker = item[2];
        const rest = item[3];
        const task = rest.match(/^\[( |x|X)\]\s+(.*)$/);
        if (task) push({ type: 'list', indent, marker, checked: task[1].toLowerCase() === 'x', text: task[2] });
        else push({ type: 'list', indent, marker, checked: null, text: rest });
        i++;
        continue;
      }

      const para = [line];
      i++;
      while (i < lines.length && !/^\s*$/.test(lines[i])) {
        const next = lines[i];
        if (
          FENCE.test(next) || HEADING.test(next) || HR.test(next) || IMAGE_ONLY.test(next) ||
          QUOTE.test(next) || LIST.test(next) ||
          (TABLE.test(next) && i + 1 < lines.length && TABLE_SEP.test(lines[i + 1]))
        ) break;
        para.push(next);
        i++;
      }
      push({ type: 'paragraph', lines: para });
    }

    return { frontmatter, blocks };
  }

  function el(tag, cls, attrs) {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (attrs) for (const k in attrs) n.setAttribute(k, attrs[k]);
    return n;
  }

  function makeEditable(block, type, attrs) {
    block.dataset.type = type;
    block.contentEditable = 'true';
    if (attrs) for (const k in attrs) block.dataset[k] = attrs[k];
    return block;
  }

  function createBlock(block, ctx) {
    switch (block.type) {
      case 'heading': {
        const h = el('h' + block.level, 'live-block live-heading');
        h.dataset.level = block.level;
        makeEditable(h, 'heading');
        h.innerHTML = MD.inline(block.text, ctx);
        return h;
      }
      case 'paragraph': {
        const p = el('div', 'live-block live-paragraph');
        makeEditable(p, 'paragraph');
        p.innerHTML = block.lines.map((l) => MD.inline(l, ctx)).join('<br>');
        return p;
      }
      case 'quote': {
        const q = el('blockquote', 'live-block live-quote');
        makeEditable(q, 'quote');
        q.innerHTML = block.lines.map((l) => MD.inline(l, ctx)).join('<br>');
        return q;
      }
      case 'list': {
        const li = el('div', 'live-block live-list-item');
        li.dataset.type = 'list';
        li.dataset.indent = block.indent;
        li.dataset.marker = block.marker;
        li.contentEditable = 'false';
        li.style.marginLeft = block.indent * 1.4 + 'em';
        if (block.checked !== null) {
          li.dataset.checked = block.checked ? '1' : '0';
          const box = el('input', 'task-list-item-checkbox');
          box.type = 'checkbox';
          box.checked = block.checked;
          li.appendChild(box);
        } else {
          const ordered = /\d/.test(block.marker);
          const bullet = el('span', 'live-bullet');
          bullet.contentEditable = 'false';
          bullet.textContent = ordered ? block.marker : '•';
          li.appendChild(bullet);
        }
        const text = el('span', 'live-list-text');
        text.contentEditable = 'true';
        text.innerHTML = MD.inline(block.text, ctx);
        li.appendChild(text);
        return li;
      }
      case 'code': {
        const pre = el('pre', 'live-block live-code');
        pre.dataset.type = 'code';
        pre.dataset.fence = block.fence;
        pre.contentEditable = 'false';
        const code = el('code');
        code.contentEditable = 'true';
        code.textContent = block.content;
        pre.appendChild(code);
        return pre;
      }
      case 'image': {
        const box = el('div', 'live-block live-image');
        box.dataset.type = 'image';
        box.dataset.raw = block.raw;
        box.contentEditable = 'false';
        box.draggable = true;
        box.innerHTML = MD.inline(block.raw, ctx);
        const img = box.querySelector('img');
        if (img) img.draggable = false;
        if (/^\s*!\[\[[^\]]+\]\]\s*$/.test(block.raw)) {
          const handle = el('div', 'live-image-resize');
          handle.title = 'Arrastar para redimensionar';
          handle.draggable = false;
          box.appendChild(handle);
        }
        return box;
      }
      case 'table': {
        const box = el('div', 'live-block live-table');
        box.dataset.type = 'table';
        box.dataset.raw = block.raw;
        box.contentEditable = 'false';
        box.innerHTML = MD.render(block.raw, ctx);
        return box;
      }
      case 'hr':
      default: {
        const hr = el('hr', 'live-block live-hr');
        hr.dataset.type = 'hr';
        hr.contentEditable = 'false';
        return hr;
      }
    }
  }

  function render(root, text, ctx) {
    const data = parse(text);
    root.dataset.frontmatter = data.frontmatter || '';
    root.innerHTML = '';
    if (!data.blocks.length) {
      const p = el('div', 'live-block live-paragraph');
      makeEditable(p, 'paragraph');
      p.dataset.placeholder = 'Escreva...';
      root.appendChild(p);
      return;
    }
    for (const b of data.blocks) root.appendChild(createBlock(b, ctx));
  }

  function serialize(root) {
    const blocks = Array.from(root.querySelectorAll(':scope > .live-block'));
    const parts = [];
    for (let i = 0; i < blocks.length; i++) {
      const b = blocks[i];
      const type = b.dataset.type;
      let md = '';
      if (type === 'heading') {
        md = '#'.repeat(Number(b.dataset.level) || 1) + ' ' + inlineToMd(b);
      } else if (type === 'paragraph') {
        md = inlineToMd(b);
      } else if (type === 'quote') {
        md = inlineToMd(b).replace(/\n/g, '\n> ');
        if (md) md = '> ' + md;
      } else if (type === 'list') {
        const indent = '  '.repeat(Number(b.dataset.indent) || 0);
        const marker = b.dataset.marker || '-';
        const text = b.querySelector('.live-list-text') || b;
        const checked = b.dataset.checked;
        const box = b.querySelector('input[type="checkbox"]');
        const prefix = checked !== undefined ? '- [' + (box && box.checked ? 'x' : ' ') + '] ' : marker + ' ';
        md = indent + prefix + inlineToMd(text);
      } else if (type === 'code') {
        const code = b.querySelector('code');
        const fence = b.dataset.fence || '```';
        md = fence + '\n' + (code ? code.innerText : '') + '\n' + fence;
      } else if (type === 'image' || type === 'table') {
        md = b.dataset.raw || '';
      } else if (type === 'hr') {
        md = '---';
      } else {
        md = inlineToMd(b);
      }
      md = md.replace(/\n{3,}/g, '\n\n').trim();
      if (md) parts.push(md);
    }

    let out = '';
    for (let i = 0; i < parts.length; i++) {
      const prev = blocks[i - 1];
      const cur = blocks[i];
      const bothLists = prev && cur && prev.dataset.type === 'list' && cur.dataset.type === 'list';
      out += (i === 0 ? '' : bothLists ? '\n' : '\n\n') + parts[i];
    }
    const fm = root.dataset.frontmatter;
    if (fm) out = fm + '\n\n' + out;
    return out.replace(/\n+$/, '\n');
  }

  function placeCaret(el, atEnd) {
    el.focus();
    const range = document.createRange();
    range.selectNodeContents(el);
    range.collapse(!atEnd);
    const sel = window.getSelection();
    sel.removeAllRanges();
    sel.addRange(range);
  }

  function editableOf(node) {
    return node.closest ? node.closest('[contenteditable="true"]') : null;
  }

  function blockOf(node) {
    return node.closest ? node.closest('.live-block') : null;
  }

  function newParagraph() {
    const p = el('div', 'live-block live-paragraph');
    makeEditable(p, 'paragraph');
    return p;
  }

  function newBlockLike(block, frag) {
    const type = block.dataset.type;
    let next;
    if (type === 'list') {
      next = el('div', 'live-block live-list-item');
      next.dataset.type = 'list';
      next.dataset.indent = block.dataset.indent || '0';
      next.dataset.marker = block.dataset.marker || '-';
      next.contentEditable = 'false';
      next.style.marginLeft = Number(next.dataset.indent) * 1.4 + 'em';
      const box = block.querySelector('input[type="checkbox"]');
      if (box) {
        next.dataset.checked = '0';
        const cb = el('input', 'task-list-item-checkbox');
        cb.type = 'checkbox';
        next.appendChild(cb);
      } else {
        const bullet = el('span', 'live-bullet');
        bullet.contentEditable = 'false';
        bullet.textContent = /\d/.test(next.dataset.marker) ? next.dataset.marker : '•';
        next.appendChild(bullet);
      }
      const num = String(next.dataset.marker).match(/^(\d+)([.)])$/);
      if (num) next.dataset.marker = Number(num[1]) + 1 + num[2];
      const text = el('span', 'live-list-text');
      text.contentEditable = 'true';
      text.appendChild(frag);
      next.appendChild(text);
    } else if (type === 'quote') {
      next = el('blockquote', 'live-block live-quote');
      makeEditable(next, 'quote');
      next.appendChild(frag);
    } else if (type === 'heading') {
      next = newParagraph();
      next.appendChild(frag);
    } else {
      next = newParagraph();
      next.appendChild(frag);
    }
    return next;
  }

  function splitBlock(block, editable) {
    const sel = window.getSelection();
    if (!sel.rangeCount) {
      const p = newParagraph();
      block.after(p);
      placeCaret(p);
      return;
    }
    const range = sel.getRangeAt(0);
    const after = range.cloneRange();
    after.selectNodeContents(editable);
    after.setStart(range.endContainer, range.endOffset);
    const frag = after.extractContents();
    const next = newBlockLike(block, frag);
    block.after(next);
    const edit = next.querySelector('[contenteditable="true"]') || next;
    placeCaret(edit);
  }

  function keydown(e) {
    const block = blockOf(e.target);
    if (!block) return;
    if (e.key === 'Enter' && !e.shiftKey && block.dataset.type !== 'code') {
      e.preventDefault();
      const edit = editableOf(e.target) || block;
      splitBlock(block, edit);
      block.dispatchEvent(new Event('input', { bubbles: true }));
      return;
    }
    if ((e.ctrlKey || e.metaKey) && (e.key === 'b' || e.key === 'i')) {
      e.preventDefault();
      document.execCommand(e.key === 'b' ? 'bold' : 'italic');
      block.dispatchEvent(new Event('input', { bubbles: true }));
    }
  }

  function checkboxChange(e) {
    const box = e.target;
    if (!box.matches || !box.matches('input[type="checkbox"]')) return;
    const block = blockOf(box);
    if (!block) return;
    block.dataset.checked = box.checked ? '1' : '0';
    block.dispatchEvent(new Event('input', { bubbles: true }));
  }

  function insertImage(root, wiki, ctx) {
    const anchor = window.getSelection().anchorNode || document.activeElement;
    const block = blockOf(anchor);
    const img = createBlock({ type: 'image', raw: wiki }, ctx);
    if (block) block.after(img);
    else root.appendChild(img);
    if (!img.nextElementSibling) {
      const p = newParagraph();
      img.after(p);
    }
    const next = img.nextElementSibling;
    if (next) placeCaret(next.querySelector('[contenteditable="true"]') || next);
    root.dispatchEvent(new Event('input', { bubbles: true }));
  }

  window.Live = { render, serialize, placeCaret, insertImage };
  window.Live.attach = function (root, onInput, onLink) {
    let dragBlock = null;

    function clearDropMarks() {
      root.querySelectorAll('.live-drop-before,.live-drop-after').forEach((x) => {
        x.classList.remove('live-drop-before', 'live-drop-after');
      });
    }

    root.addEventListener('mousedown', (e) => {
      const handle = e.target.closest ? e.target.closest('.live-image-resize') : null;
      if (!handle) return;
      e.preventDefault();
      e.stopPropagation();
      const box = handle.closest('.live-image');
      const img = box && box.querySelector('img');
      if (!img) return;
      const startX = e.clientX;
      const startW = img.getBoundingClientRect().width;
      const onMove = (ev) => {
        const w = Math.max(40, Math.round(startW + ev.clientX - startX));
        img.style.width = w + 'px';
        img.setAttribute('width', w);
        const m = (box.dataset.raw || '').match(/^\s*!\[\[([^\]|]+)(?:\|([^\]]*))?\]\]\s*$/);
        if (m) box.dataset.raw = '![[' + m[1] + '|' + w + ']]';
      };
      const onUp = () => {
        document.removeEventListener('mousemove', onMove);
        document.removeEventListener('mouseup', onUp);
        root.dispatchEvent(new Event('input', { bubbles: true }));
      };
      document.addEventListener('mousemove', onMove);
      document.addEventListener('mouseup', onUp);
    });

    root.addEventListener('dragstart', (e) => {
      const box = e.target.closest ? e.target.closest('.live-image') : null;
      if (!box || !root.contains(box)) return;
      dragBlock = box;
      e.dataTransfer.effectAllowed = 'move';
      e.dataTransfer.setData('text/plain', 'image-block');
      box.classList.add('live-dragging');
    });

    root.addEventListener('dragend', () => {
      if (dragBlock) dragBlock.classList.remove('live-dragging');
      dragBlock = null;
      clearDropMarks();
    });

    root.addEventListener('dragover', (e) => {
      if (!dragBlock) return;
      const target = e.target.closest ? e.target.closest('.live-block') : null;
      if (!target || target === dragBlock || !root.contains(target)) return;
      e.preventDefault();
      e.dataTransfer.dropEffect = 'move';
      clearDropMarks();
      const r = target.getBoundingClientRect();
      target.classList.add(e.clientY > r.top + r.height / 2 ? 'live-drop-after' : 'live-drop-before');
    });

    root.addEventListener('drop', (e) => {
      if (!dragBlock) return;
      const target = e.target.closest ? e.target.closest('.live-block') : null;
      if (!target || target === dragBlock) return;
      e.preventDefault();
      const r = target.getBoundingClientRect();
      if (e.clientY > r.top + r.height / 2) target.after(dragBlock);
      else target.before(dragBlock);
      clearDropMarks();
      dragBlock.classList.remove('live-dragging');
      dragBlock = null;
      root.dispatchEvent(new Event('input', { bubbles: true }));
    });

    root.addEventListener('input', (e) => onInput(e));
    root.addEventListener('keydown', keydown);
    root.addEventListener('change', checkboxChange);
    root.addEventListener('paste', (e) => {
      const dt = e.clipboardData;
      if (!dt) return;
      const hasImage = Array.from(dt.items || []).some((i) => /^image\//.test(i.type));
      if (hasImage) return;
      const text = dt.getData('text/plain');
      if (text) {
        e.preventDefault();
        document.execCommand('insertText', false, text);
      }
    });
    root.addEventListener('click', (e) => {
      const a = e.target.closest ? e.target.closest('a') : null;
      if (!a) return;
      e.preventDefault();
      if (onLink) onLink(a);
    });
  };
})();
