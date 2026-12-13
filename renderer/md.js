/* Renderizador Markdown pequeno, com o subconjunto que o vault usa. */
(function () {
  const esc = (s) =>
    s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

  function inline(raw, ctx) {
    const store = [];
    const keep = (html) => '\u0000' + (store.push(html) - 1) + '\u0000';

    let s = esc(raw);

    s = s.replace(/`([^`]+)`/g, (m, code) => keep('<code>' + code + '</code>'));

    s = s.replace(/!\[\[([^\]|]+)(?:\|([^\]]*))?\]\]/g, (m, target, size) => {
      const src = ctx.resolveEmbed(target.trim());
      if (!src) return keep('<span class="internal-embed missing">' + target.trim() + '</span>');
      const w = size && /^\d+$/.test(size.trim()) ? ' width="' + size.trim() + '"' : '';
      return keep('<img class="internal-embed" src="' + esc(src) + '"' + w + ' alt="' + target.trim() + '">');
    });

    s = s.replace(/\[\[([^\]|]+)(?:\|([^\]]*))?\]\]/g, (m, target, alias) => {
      const label = alias || target;
      const path = ctx.resolveLink(target.trim());
      if (!path) return keep('<span class="internal-link is-unresolved">' + label + '</span>');
      return keep('<a class="internal-link" data-href="' + esc(path) + '" data-target="' + esc(target.trim()) + '">' + label + '</a>');
    });

    s = s.replace(/!\[([^\]]*)\]\(([^)]+)\)/g, (m, alt, url) =>
      keep('<img src="' + esc(ctx.resolveUrl(url)) + '" alt="' + alt + '">')
    );
    s = s.replace(/\[([^\]]+)\]\(([^)]+)\)/g, (m, text, url) =>
      keep('<a class="external-link" href="' + esc(ctx.resolveUrl(url)) + '">' + text + '</a>')
    );

    s = s.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
    s = s.replace(/(^|[^*])\*([^*]+)\*/g, '$1<em>$2</em>');
    s = s.replace(/~~([^~]+)~~/g, '<del>$1</del>');
    s = s.replace(/==([^=]+)==/g, '<mark>$1</mark>');
    s = s.replace(/(^|\s)(#[A-Za-zÀ-ÿ0-9_/-]+)/g, '$1<span class="tag">$2</span>');

    return s.replace(/\u0000(\d+)\u0000/g, (m, i) => store[Number(i)]);
  }

  function render(text, ctx) {
    const lines = (text || '').replace(/\r\n/g, '\n').split('\n');
    let html = '';
    let i = 0;
    let listStack = [];

    const closeLists = (toDepth) => {
      while (listStack.length > toDepth) html += listStack.pop() ? '</ul>' : '</ul>';
    };

    const flushParagraph = (buf) => {
      if (!buf.length) return;
      html += '<p>' + buf.map((l) => inline(l, ctx)).join('<br>') + '</p>';
      buf.length = 0;
    };

    const para = [];

    while (i < lines.length) {
      const line = lines[i];

      if (/^\s*$/.test(line)) {
        flushParagraph(para);
        closeLists(0);
        i++;
        continue;
      }

      const fence = line.match(/^\s*(```|~~~)(.*)$/);
      if (fence) {
        flushParagraph(para);
        closeLists(0);
        const mark = fence[1];
        const body = [];
        i++;
        while (i < lines.length && !lines[i].trim().startsWith(mark)) body.push(lines[i++]);
        i++;
        html += '<pre><code>' + esc(body.join('\n')) + '</code></pre>';
        continue;
      }

      const heading = line.match(/^(#{1,6})\s+(.*)$/);
      if (heading) {
        flushParagraph(para);
        closeLists(0);
        const level = heading[1].length;
        html +=
          '<h' + level + ' data-heading="' + esc(heading[2]) + '">' + inline(heading[2], ctx) + '</h' + level + '>';
        i++;
        continue;
      }

      if (/^\s*(-{3,}|\*{3,}|_{3,})\s*$/.test(line)) {
        flushParagraph(para);
        closeLists(0);
        html += '<hr>';
        i++;
        continue;
      }

      if (/^\s*>/.test(line)) {
        flushParagraph(para);
        closeLists(0);
        const body = [];
        while (i < lines.length && /^\s*>/.test(lines[i])) body.push(lines[i++].replace(/^\s*>\s?/, ''));
        html += '<blockquote>' + render(body.join('\n'), ctx) + '</blockquote>';
        continue;
      }

      if (/^\s*\|.*\|\s*$/.test(line) && i + 1 < lines.length && /^\s*\|[\s:|-]+\|\s*$/.test(lines[i + 1])) {
        flushParagraph(para);
        closeLists(0);
        const rows = [];
        while (i < lines.length && /^\s*\|.*\|\s*$/.test(lines[i])) rows.push(lines[i++]);
        const head = rows[0].split('|').slice(1, -1);
        const body = rows.slice(2);
        html += '<table><thead><tr>' + head.map((c) => '<th>' + inline(c.trim(), ctx) + '</th>').join('') + '</tr></thead><tbody>';
        for (const row of body) {
          html += '<tr>' + row.split('|').slice(1, -1).map((c) => '<td>' + inline(c.trim(), ctx) + '</td>').join('') + '</tr>';
        }
        html += '</tbody></table>';
        continue;
      }

      const item = line.match(/^(\s*)([-*+]|\d+[.)])\s+(.*)$/);
      if (item) {
        flushParagraph(para);
        const depth = Math.floor(item[1].replace(/\t/g, '  ').length / 2) + 1;
        while (listStack.length < depth) {
          html += '<ul>';
          listStack.push(true);
        }
        while (listStack.length > depth) html += listStack.pop() ? '</ul>' : '</ul>';
        const rest = item[3];
        const task = rest.match(/^\[( |x|X)\]\s+(.*)$/);
        if (task) {
          const checked = task[1].toLowerCase() === 'x';
          html +=
            '<li class="task-list-item" data-line="' + i + '"><input type="checkbox" class="task-list-item-checkbox"' +
            (checked ? ' checked' : '') +
            '><span>' + inline(task[2], ctx) + '</span></li>';
        } else {
          html += '<li>' + inline(rest, ctx) + '</li>';
        }
        i++;
        continue;
      }

      para.push(line);
      i++;
    }
    flushParagraph(para);
    closeLists(0);
    return html;
  }

  window.MD = { render, inline };
})();
