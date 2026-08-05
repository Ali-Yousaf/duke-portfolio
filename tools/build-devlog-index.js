#!/usr/bin/env node
const fs = require('fs');
const path = require('path');

const devlogsDir = path.join(__dirname, '..', 'devlogs');
const outFile = path.join(devlogsDir, 'index.json');

function walk(dir, rel = ''){
  let items = [];
  const names = fs.readdirSync(dir);
  names.forEach(name =>{
    const full = path.join(dir, name);
    const stat = fs.statSync(full);
    if(stat.isDirectory()){
      items = items.concat(walk(full, path.join(rel, name)));
    } else if(stat.isFile() && name.endsWith('.md')){
      const slug = path.join(rel, name.replace(/\.md$/,''));
      const txt = fs.readFileSync(full, 'utf8');
      const lines = txt.replace(/\r\n/g,'\n').split('\n');
      const meta = {};
      for(let i=0;i<lines.length;i++){
        const ln = lines[i];
        if(ln.trim() === '---'){ break; }
        if(ln.indexOf(':') !== -1){
          const idx = ln.indexOf(':');
          const key = ln.slice(0, idx).trim();
          const val = ln.slice(idx+1).trim();
          if(key) meta[key]=val;
        }
      }
      items.push({ slug: slug.replace(/\\\\/g, '/'), meta });
    }
  });
  return items;
}

try{
  const entries = walk(devlogsDir).sort((a,b)=>{
    const da = (a.meta.date||'').trim();
    const db = (b.meta.date||'').trim();
    return db.localeCompare(da);
  });
  fs.writeFileSync(outFile, JSON.stringify(entries, null, 2), 'utf8');
  console.log('Wrote', outFile, 'with', entries.length, 'entries');
} catch(e){
  console.error(e);
  process.exit(1);
}
