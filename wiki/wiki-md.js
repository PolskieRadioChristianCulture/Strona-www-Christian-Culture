// Strict, zero-XSS Markdown renderer for Wiki Culture
// Allowlist-only: escapes ALL raw HTML first, allows only safe URLs,
// builds anchored headings/TOC, wikilinks [[slug|label]], tables, and footnotes [^1].

export function escapeHtml(s = '') {
  return String(s ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function safeUrl(raw = '') {
  const s = String(raw || '').trim();
  if (!s) return '#';
  if (s.startsWith('/') && !s.startsWith('//')) return s;
  if (s.startsWith('#')) return s;
  try {
    const u = new URL(s);
    if (u.protocol === 'https:' || u.protocol === 'http:') return u.href;
  } catch {}
  return '#';
}

function slugHeading(text = '') {
  return String(text || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/ł/g, 'l')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '') || 'sekcja';
}

function inlineMd(escaped) {
  let out = escaped;
  // Inline code
  out = out.replace(/`([^`]+)`/g, '<code>$1</code>');
  // Bold & italic
  out = out.replace(/\*\*\*([^*]+)\*\*\*/g, '<strong><em>$1</em></strong>');
  out = out.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
  out = out.replace(/(^|[\s(„])\*([^*\n]+)\*/g, '$1<em>$2</em>');
  // Wikilinks [[slug|label]] or [[slug]]
  out = out.replace(/\[\[([a-z0-9-]+)\|([^\]]+)\]\]/gi, (_, slug, label) =>
    `<a class="wk-wikilink" href="/wiki/haslo/${slug.toLowerCase()}" data-link>${label}</a>`);
  out = out.replace(/\[\[([a-z0-9-]+)\]\]/gi, (_, slug) =>
    `<a class="wk-wikilink" href="/wiki/haslo/${slug.toLowerCase()}" data-link>${slug}</a>`);
  // Markdown links [text](url) — strictly sanitized URL
  out = out.replace(/\[([^\]]+)\]\(([^)\s]+(?:\([^)]*\))?[^)\s]*)\)/g, (_, label, rawUrl) => {
    const decodedUrl = rawUrl.replace(/&amp;/g, '&');
    const url = safeUrl(decodedUrl);
    if (url === '#') return label;
    const isExt = /^https?:\/\//i.test(url) && !url.startsWith('https://polskieradio.cc');
    return `<a href="${escapeHtml(url)}"${isExt ? ' target="_blank" rel="noopener noreferrer"' : ''}>${label}</a>`;
  });
  // Footnote references [^1]
  out = out.replace(/\[\^([0-9a-zA-Z_-]+)\]/g, (_, n) =>
    `<sup class="wk-fn-ref"><a href="#fn-${n}" id="fnref-${n}">[${n}]</a></sup>`);
  return out;
}

export function renderWikiMarkdown(markdown = '') {
  const lines = String(markdown || '').replace(/\r\n/g, '\n').split('\n');
  const toc = [];
  const footnotes = [];
  const html = [];
  let inList = null;
  let inTable = false;
  let tableHeaderDone = false;
  const headingSeen = new Map();

  const closeList = () => { if (inList) { html.push(`</${inList}>`); inList = null; } };
  const closeTable = () => { if (inTable) { html.push('</tbody></table></div>'); inTable = false; tableHeaderDone = false; } };

  for (let i = 0; i < lines.length; i++) {
    const raw = lines[i];
    const trimmed = raw.trim();

    // Footnote definition [^1]: ...
    const fnMatch = trimmed.match(/^\[\^([0-9a-zA-Z_-]+)\]:\s*(.+)$/);
    if (fnMatch) {
      closeList(); closeTable();
      footnotes.push({ id: fnMatch[1], text: inlineMd(escapeHtml(fnMatch[2])) });
      continue;
    }

    if (!trimmed) { closeList(); closeTable(); continue; }

    // Table row
    if (trimmed.startsWith('|') && trimmed.endsWith('|')) {
      closeList();
      const cells = trimmed.slice(1, -1).split('|').map(c => c.trim());
      if (cells.every(c => /^:?-{2,}:?$/.test(c))) {
        tableHeaderDone = true;
        continue;
      }
      if (!inTable) {
        html.push('<div class="wk-table-wrap"><table><thead><tr>' +
          cells.map(c => `<th>${inlineMd(escapeHtml(c))}</th>`).join('') +
          '</tr></thead><tbody>');
        inTable = true;
        tableHeaderDone = false;
      } else {
        html.push('<tr>' + cells.map(c => `<td>${inlineMd(escapeHtml(c))}</td>`).join('') + '</tr>');
      }
      continue;
    } else {
      closeTable();
    }

    // Headings
    const hMatch = trimmed.match(/^(#{2,3})\s+(.+)$/);
    if (hMatch) {
      closeList();
      const lvl = hMatch[1].length;
      const text = hMatch[2].trim();
      let id = slugHeading(text);
      const seen = headingSeen.get(id) || 0;
      headingSeen.set(id, seen + 1);
      if (seen > 0) id = `${id}-${seen}`;
      toc.push({ level: lvl, id, text });
      html.push(`<h${lvl} id="${id}">${inlineMd(escapeHtml(text))}</h${lvl}>`);
      continue;
    }

    // Blockquote
    if (trimmed.startsWith('>')) {
      closeList();
      html.push(`<blockquote>${inlineMd(escapeHtml(trimmed.replace(/^>\s?/, '')))}</blockquote>`);
      continue;
    }

    // Unordered list
    if (/^[-*]\s+/.test(trimmed)) {
      if (inList !== 'ul') { closeList(); html.push('<ul>'); inList = 'ul'; }
      html.push(`<li>${inlineMd(escapeHtml(trimmed.replace(/^[-*]\s+/, '')))}</li>`);
      continue;
    }

    // Ordered list
    if (/^\d+\.\s+/.test(trimmed)) {
      if (inList !== 'ol') { closeList(); html.push('<ol>'); inList = 'ol'; }
      html.push(`<li>${inlineMd(escapeHtml(trimmed.replace(/^\d+\.\s+/, '')))}</li>`);
      continue;
    }

    closeList();
    html.push(`<p>${inlineMd(escapeHtml(trimmed))}</p>`);
  }

  closeList();
  closeTable();

  if (footnotes.length) {
    html.push('<section class="wk-footnotes" aria-label="Przypisy"><h2>Przypisy</h2><ol>' +
      footnotes.map(f => `<li id="fn-${f.id}">${f.text} <a href="#fnref-${f.id}" aria-label="Wróć do tekstu">↩</a></li>`).join('') +
      '</ol></section>');
  }

  return { html: html.join('\n'), toc };
}
