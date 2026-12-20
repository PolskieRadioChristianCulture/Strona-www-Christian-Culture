// Treat author content as plain text, including text from Lumina.
function postCopy(post, long) {
  const esc = escapeHtml;
  const text = String(post.body || '').replace(/<br\s*\/?>|<\/p>/gi,'\n').replace(/<[^>]+>/g,' ').trim();
  const lines = text.split(/\r?\n/).map(s=>s.trim());
  const title = String(post.postTitle || '').trim();
  const blocks = [];
  let list = false;
  function inline(line) {
    return line.split(/(https?:\/\/[^\s<>"']+)/gi).map((part,i)=>{
      if (!(i%2)) return esc(part).replace(/\*\*([^*]+)\*\*/g,'<strong>$1</strong>');
      const raw = part.replace(/[.,!?;:]+$/,'');
      try {
        const url = new URL(raw);
        if (url.username || url.password) return esc(part);
        return '<a rel="noopener noreferrer nofollow ugc" target="_blank" href="'+esc(url.href)+'" title="'+esc(url.href)+'">'+esc(url.host)+'</a>'+esc(part.slice(raw.length));
      } catch { return esc(part); }
    }).join('');
  }
  for(const line of lines) {
    const item = line.match(/^[-*•]\s+(.+)/);
    if(list && !item) blocks.push('</ul>');
    if(item && !list) blocks.push('<ul>');
    list = !!item;
    if(!line) continue;
    if(item) {
      blocks.push('<li>'+inline(item[1]).replace(/^([^:<]{1,28}:) /,'<strong>$1</strong> ')+'</li>');
    } else if(line===title || (line.length<65 && /:$/.test(line) && !line.includes('://'))) {
      blocks.push('<p class="post-lead">'+inline(line)+'</p>');
    } else {
      const row = /^(?:👉|🌍|📱|💳|🔗)\s*/u.test(line);
      blocks.push((row?'<p class="post-detail">':'<p>')+inline(line)+'</p>');
    }
  }
  if(list) blocks.push('</ul>');
  const tags = Array.isArray(post.tags) ? post.tags.map(t=>String(t||'').trim()).filter(Boolean) : [];
  if(tags.length) blocks.push('<p class="hash">'+tags.map(t=>esc(t.startsWith('#')?t:'#'+t)).join(' ')+'</p>');
  const preview = long ? '<div class="post-preview">'+lines.filter(Boolean).slice(0,5).map(line=>{
    const plain = esc(line.replace(/^[*•-]\s+/,'• ').replace(/\*\*([^*]+)\*\*/g,'$1'));
    return line===title ? '<strong>'+plain+'</strong>' : plain;
  }).join('\n')+'</div>' : '';
  return preview+'<div class="post-full">'+blocks.join('\n')+'</div>';
}
