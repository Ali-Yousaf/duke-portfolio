// Simple, dependency-free markdown + front-matter loader
// Exposes: window.markdown.loadDevlog(path) => Promise<{meta, html}>
(function(){
  function escapeHtml(str){
    return String(str).replace(/[&<>"']/g, function(s){
      return { '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;' }[s];
    });
  }

  function slugify(str){
    return String(str || '').toLowerCase().trim()
      .replace(/[`"'’‘·]/g, '')
      .replace(/[^a-z0-9\s-]/g, '')
      .replace(/\s+/g, '-')
      .replace(/-+/g, '-');
  }

  function parseFrontMatterAndBody(text){
    var lines = text.replace(/\r\n/g,'\n').split('\n');
    var meta = {};
    var bodyLines = [];
    var i = 0;
    // parse key: value until a line that is exactly ---
    for(; i < lines.length; i++){
      var ln = lines[i];
      if(ln.trim() === '---'){ i++; break; }
      if(ln.indexOf(':') !== -1){
        var idx = ln.indexOf(':');
        var key = ln.slice(0, idx).trim();
        var val = ln.slice(idx+1).trim();
        if(key) meta[key] = val;
      }
    }
    // rest is body
    bodyLines = lines.slice(i);
    return { meta: meta, body: bodyLines.join('\n') };
  }

  function renderInline(text){
    if(!text) return '';
    // code spans first (these should be escaped inside)
    text = text.replace(/`([^`]+)`/g, function(_, code){ return '<code>'+escapeHtml(code)+'</code>'; });
    // links
    text = text.replace(/\[([^\]]+)\]\(([^)]+)\)/g, function(_, t, u){ return '<a href="'+escapeHtml(u)+'">'+t+'</a>'; });
    // bold **text**
    text = text.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
    // italic *text*
    text = text.replace(/(^|\s)\*([^*]+)\*(?=$|\s)/g, '$1<em>$2</em>');
    return text;
  }

  function splitTableRow(line){
    // split on | but allow optional leading/trailing |
    var parts = line.split('|').map(function(s){ return s.trim(); });
    // remove leading/trailing empty parts from leading/trailing pipes
    if(parts.length && parts[0] === '') parts.shift();
    if(parts.length && parts[parts.length-1] === '') parts.pop();
    return parts;
  }

  function renderMarkdownToHtml(md){
    var lines = md.replace(/\r\n/g,'\n').split('\n');
    var out = [];
    var i = 0;
    var inCode = false;
    var codeBuf = [];
    while(i < lines.length){
      var ln = lines[i];
      // fenced code block
      if(ln.startsWith('```')){
        if(!inCode){ inCode = true; codeBuf = []; i++; continue; }
        else { inCode = false; out.push('<pre><code>'+escapeHtml(codeBuf.join('\n'))+'</code></pre>'); i++; continue; }
      }
      if(inCode){ codeBuf.push(lines[i]); i++; continue; }

      // table detection: header row with | and separator row of ---
      if(ln.indexOf('|') !== -1 && i+1 < lines.length && /^[\s|:.-]+$/.test(lines[i+1])){
        var header = splitTableRow(ln);
        i += 2; // skip header and separator
        var rows = [];
        while(i < lines.length && lines[i].trim() !== '' && lines[i].indexOf('|') !== -1){
          rows.push(splitTableRow(lines[i]));
          i++;
        }
        var thead = '<thead><tr>'+header.map(function(h){ return '<th>'+renderInline(escapeHtml(h))+'</th>'; }).join('')+'</tr></thead>';
        var tbody = '<tbody>' + rows.map(function(r){ return '<tr>' + r.map(function(c){ return '<td>'+renderInline(escapeHtml(c))+'</td>'; }).join('') + '</tr>'; }).join('') + '</tbody>';
        out.push('<table>'+thead+tbody+'</table>');
        continue;
      }

      // headings
      var h = ln.match(/^(#{1,6})\s+(.*)$/);
      if(h){ var level = h[1].length; var text = h[2].trim(); var id = slugify(text); out.push('<h'+level+' id="'+id+'">'+renderInline(escapeHtml(text))+'</h'+level+'>'); i++; continue; }

      // blockquote
      if(ln.startsWith('>') ){ var q = []; while(i<lines.length && lines[i].startsWith('>')){ q.push(lines[i].replace(/^>\s?/, '')); i++; } out.push('<blockquote>'+renderInline(escapeHtml(q.join('\n')) )+'</blockquote>'); continue; }

      // unordered list
      if(ln.match(/^\s*[-*]\s+/)){
        var items = [];
        while(i<lines.length && lines[i].match(/^\s*[-*]\s+/)){
          items.push(lines[i].replace(/^\s*[-*]\s+/, ''));
          i++;
        }
        out.push('<ul>'+items.map(function(it){ return '<li>'+renderInline(escapeHtml(it))+'</li>'; }).join('')+'</ul>');
        continue;
      }

      // ordered list
      if(ln.match(/^\s*\d+\.\s+/)){
        var items = [];
        while(i<lines.length && lines[i].match(/^\s*\d+\.\s+/)){
          items.push(lines[i].replace(/^\s*\d+\.\s+/, ''));
          i++;
        }
        out.push('<ol>'+items.map(function(it){ return '<li>'+renderInline(escapeHtml(it))+'</li>'; }).join('')+'</ol>');
        continue;
      }

      // paragraph (collect until blank)
      if(ln.trim() === ''){ i++; continue; }
      var para = [];
      while(i<lines.length && lines[i].trim() !== ''){ para.push(lines[i]); i++; }
      out.push('<p>'+renderInline(escapeHtml(para.join(' ').trim()))+'</p>');
    }
    return out.join('\n');
  }

  async function loadDevlog(path){
    var r = await fetch(path);
    if(!r.ok) throw new Error('Fetch failed: '+r.status);
    var txt = await r.text();
    var parsed = parseFrontMatterAndBody(txt);
    var html = renderMarkdownToHtml(parsed.body);
    return { meta: parsed.meta, html: html };
  }

  window.markdown = { loadDevlog: loadDevlog, parseFrontMatterAndBody: parseFrontMatterAndBody, renderMarkdownToHtml: renderMarkdownToHtml, escapeHtml: escapeHtml };
})();
