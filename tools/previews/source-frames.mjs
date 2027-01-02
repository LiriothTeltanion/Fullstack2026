/** Generate two readable still-card source views from each exercise's tracked source.
 * npm ci --prefix tools/previews
 * node tools/previews/source-frames.mjs [folder substring]
 * SOURCE_PREVIEW_OUT/JOBS/CHROME_PATH may override the output folder, worker count and browser.
 * SOURCE_PREVIEW_DEPS may identify an already installed tools/previews node_modules.
 */
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';

const cwd=path.resolve(import.meta.dirname,'../..');
const require=createRequire(process.env.SOURCE_PREVIEW_DEPS ?
  path.join(path.resolve(process.env.SOURCE_PREVIEW_DEPS),'../package.json') : import.meta.url);
const { chromium }=require('playwright-core');
const sharp=require('sharp');
const art=JSON.parse(fs.readFileSync(path.join(cwd,'assets/course/art.json'),'utf8'));
const tracked=execFileSync('git',['ls-files','-z'],{cwd,encoding:'utf8',maxBuffer:64*1024*1024}).split('\0');
const out=process.env.SOURCE_PREVIEW_OUT ?? path.join(cwd,'assets/course/previews');
const files=tracked.filter(f=>!/(?:^|\/)(?:node_modules|dist|build|vendor|\.env[^/]*|\.git|__pycache__|coverage)(?:\/|$)/i.test(f));
const source=/\.(?:py|js|jsx|ts|tsx|sql|html|css|md)$/i;
const blockedFile=/(?:^|\/)(?:package-lock|yarn\.lock|\.env|secrets?|credentials?|settings\.py|config\.[jt]s)(?:\.|$)/i;
const secret=/(?:-----BEGIN [^-]*PRIVATE KEY|\b(?:gh[opusr]_|github_pat_|sk-(?:proj-)?|xox[baprs]-|AKIA)[A-Za-z0-9_-]{8,}|\beyJ[a-zA-Z0-9_-]+\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+|:\/\/[^\s:/@]+:[^\s/@]+@|\bBearer\s+[A-Za-z0-9._-]{12,}|\b(?:api[_-]?key|access[_-]?token|secret[_-]?key|client[_-]?secret|password|passwd|auth[_-]?token|authorization)\b['"]?\s*(?::|=)\s*['"][^'"]{3,}['"]|\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}\b)/i;
const width=720,height=450;
function scoreLine(s){
 const t=s.trim();
 if(!t) return -3;
 if(/^([{}\];(),]+|[#/]\/*.*)$/.test(t)) return -1.2;
 if(t.length<5) return 0;
 if(t.length>95) return 0.1;
 return 1 + Number(/\b(?:def|class|function|select|from|where|return|for|while|if|else|const|let|export|async|await|create|join|update|insert|reduce|map|filter|useState|interface|type|import)\b/i.test(t))*2
  + Number(/[=<>[\](),{}:]/.test(t))*.8;
}
function excerpt(file,lines,start,n){
 const parts=lines.slice(start,start+n);
 if(parts.some(s=>secret.test(s)))return null;
 const indent=Math.min(...parts.filter(s=>s.trim()).map(s=>s.match(/^ */)[0].length));
 const visible=parts.map(s=>{
  const line=s.slice(Number.isFinite(indent)?indent:0);
  return line.length>56?line.slice(0,55)+'…':line;
 });
 const meaningful=parts.filter(s=>s.trim() && scoreLine(s)>0).length;
 if(meaningful<Math.min(2,parts.length) || !parts.some(s=>s.trim()))return null;
 const isDoc=/\.md$/i.test(file);
 const score=parts.reduce((a,s)=>a+scoreLine(s),0) + (isDoc?-12:6)
  - (/\.(test|spec)\.|\/tests?\//i.test(file)?7:0) - (/(?:\/|^)(?:main\.[jt]sx?|index\.html|__init__\.py)$/i.test(file)?2:0)
  + Number(parts[0].trim()!=='') - Number(parts.at(-1).trim()==='');
 return {file,start,parts:visible,score,key:visible.join('\n'),end:start+parts.length};
}
function select(folder){
 const candidates=[];
 for(const file of files){
  if(!file.startsWith(folder+'/')||!source.test(file)||blockedFile.test(file))continue;
  const location=path.join(cwd,file);
  if(!fs.existsSync(location)||!fs.statSync(location).isFile()||fs.statSync(location).size>220000)continue;
  const raw=fs.readFileSync(location,'utf8');
  if(raw.includes('\u0000')||raw.includes('\uFFFD')||raw.includes('PRIVATE KEY-----'))continue;
  const lines=raw.replace(/\r/g,'').split('\n').map(x=>x.replace(/\t/g,'  '));
  for(let i=0;i<lines.length;i++){
   const n=Math.min(8,lines.length-i);
   if(n<3&&lines.length>3)continue;
   const e=excerpt(file,lines,i,n);
   if(e)candidates.push(e);
  }
 }
 candidates.sort((a,b)=>b.score-a.score||a.file.localeCompare(b.file)||a.start-b.start);
 const a=candidates[0];
 if(!a)throw new Error('No safe source in '+folder);
 const eligible=candidates.filter(b=>b.key!==a.key && (b.file!==a.file||b.start!==a.start));
 const rank=b=>b.score+
  (b.file!==a.file?3:0) - (b.file===a.file?Math.max(0,Math.min(a.end,b.end)-Math.max(a.start,b.start))*5:0)
  - (b.file===a.file&&b.start>=a.start&&b.end<=a.end?12:0);
 eligible.sort((x,y)=>rank(y)-rank(x));
 const b=eligible[0];
 if(!b)throw new Error('No distinct second safe source in '+folder);
 return [a,b];
}

const esc=s=>s.replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const tokens=/(#[^\n]*|\/\/.*$|--\s.*$)|('(?:[^'\\]|\\.)*'|"(?:[^"\\]|\\.)*"|`[^`]*`)|(\b(?:def|class|if|else|elif|return|yield|pass|import|from|as|with|for|while|try|except|raise|lambda|assert|in|is|not|and|or|True|False|None|const|let|var|function|export|default|async|await|new|typeof|instanceof|interface|type|extends|public|private|super|this|throw|catch|switch|case|break|SELECT|FROM|WHERE|JOIN|ON|AS|GROUP|ORDER|BY|COUNT|SUM|HAVING|CREATE|TABLE|INSERT|UPDATE|VALUES|INTO|SET|DELETE|LIMIT|DISTINCT)\b)|(\b\d+(?:\.\d+)?\b)|([{}[\]().,;:+*=<>|%!?&/-])/g;
function highlight(line){
 let s='',last=0;
 for(const m of line.matchAll(tokens)){
  s+=esc(line.slice(last,m.index));
  const cls=m[1]?'comment':m[2]?'string':m[3]?'keyword':m[4]?'number':'syntax';
  s+='<span class="'+cls+'">'+esc(m[0])+'</span>';last=m.index+m[0].length;
 }
 return s+esc(line.slice(last));
}
function render({id,subject},folder,e,i){
 const rel=e.file.slice(folder.length+1);
 const wk=id.match(/^w(\d+)-/i)?.[1]??'--';
 const type=path.extname(e.file).slice(1).toUpperCase();
 return '<!doctype html><html lang="en"><head><meta charset="utf-8"><style>'+
 ':root{color-scheme:dark}*{box-sizing:border-box}body{width:720px;height:450px;margin:0;background:radial-gradient(ellipse at 92% 3%,#13334d,#0a152a 58%,#0b1426);color:#eff7ff;font-family:"Segoe UI",sans-serif;overflow:hidden}header{margin:17px 23px 0;display:flex;justify-content:space-between;color:#7fdcf3;font:600 13px Consolas,monospace;letter-spacing:.7px}h1{font-size:24px;font-weight:700;line-height:31px;margin:5px 23px 9px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.panel{margin:0 21px;border-radius:11px;background:#0a1424;border:1px solid #3d748f;overflow:hidden;box-shadow:0 8px 22px #0008}.toolbar{height:36px;padding:7px 12px;display:flex;align-items:center;gap:9px;background:#14283f;border-bottom:1px solid #2f536e;white-space:nowrap;font:600 14px Consolas,monospace;color:#c7e9f8}.dot{width:9px;height:9px;border-radius:50%;background:#68dfd3;flex:none;box-shadow:0 0 10px #58bccb7c}.file{overflow:hidden;text-overflow:ellipsis;flex:1}.lang{color:#16d4ed;font-size:11px;padding:3px 6px;border:1px solid #366a83;border-radius:4px}.editor{padding:11px 8px 13px;min-height:268px}.line{display:flex;align-items:center;height:30px;font:600 18px/30px Consolas,monospace;white-space:pre}.line:nth-child(2n){background:#12213980}.num{min-width:53px;text-align:right;padding-right:14px;color:#84a6bf;font:400 14px Consolas,monospace}.code{display:block;white-space:pre;overflow:hidden;flex:1;font-feature-settings:"liga" 0;color:#e4eefb}.keyword{color:#7edaff}.comment{color:#9dadbc;font-weight:400}.string{color:#88e5b0}.number{color:#ffc16e}.syntax{color:#d1b1ff}.footer{display:flex;align-items:center;justify-content:space-between;margin:12px 23px 0;color:#92b5ca;font:500 13px Consolas,monospace}.brand{font:700 19px "Segoe UI",sans-serif;color:#b5ebfd}.brand b{color:#65e4f3}.progress{display:flex;gap:5px;align-items:center}.progress i{display:block;width:28px;height:4px;background:#33546c;border-radius:4px}.progress i.active{background:#67e7f0}'+
 '</style></head><body><header><span>FULLSTACK 2026 / SOURCE LAB</span><span>WEEK '+esc(wk)+' &nbsp; • &nbsp; EXCERPT '+(i+1)+'/2</span></header><h1>'+esc(subject)+'</h1>'+
 '<section class="panel"><div class="toolbar"><span class="dot"></span><span class="file">'+esc(rel)+'</span><span class="lang">'+esc(type)+'</span></div><div class="editor">'+
 e.parts.map((line,k)=>'<div class="line"><span class="num">'+(e.start+k+1)+'</span><span class="code">'+highlight(line)+'</span></div>').join('')+
 '</div></section><footer class="footer"><span class="brand">KC <b>✦</b> LT</span><span>TRACKED SOURCE &nbsp; • &nbsp; LINES '+(e.start+1)+'–'+e.end+'</span><span class="progress"><i '+(i===0?'class="active"':'')+'></i><i '+(i===1?'class="active"':'')+'></i></span></footer></body></html>';
}
async function toWebp(page,html){
 await page.setContent(html);await page.evaluate(()=>document.fonts.ready);
 const image=await page.screenshot({type:'png'});
 for(const quality of [90,82,74,64]){
  const b=await sharp(image).webp({quality,effort:4}).toBuffer();
  const meta=await sharp(b).metadata();
  if(meta.width!==width||meta.height!==height)throw new Error('Wrong frame dimensions');
  if(b.length<60_000)return b;
 }
 throw new Error('Source frame exceeds 60 KB');
}
const filter=process.argv[2]??'';
const queue=Object.entries(art).filter(([folder,a])=>a.source&&folder.includes(filter));
const planned=queue.map(([folder,a])=>({folder,a,excerpts:select(folder)}));
const browser=await chromium.launch(process.env.CHROME_PATH?{executablePath:process.env.CHROME_PATH,args:['--hide-scrollbars']}:{channel:'chrome',args:['--hide-scrollbars']});
fs.mkdirSync(out,{recursive:true});
const failures=[], hashes=new Set();
const hash=b=>createHash('sha256').update(b).digest('hex');
async function worker(){
 const page=await browser.newPage({viewport:{width,height},deviceScaleFactor:1});
 try{
  while(planned.length){
   const {folder,a,excerpts}=planned.shift();
   try{
    const buffers=[];
    for(let i=0;i<2;i++)buffers.push(await toWebp(page,render(a,folder,excerpts[i],i)));
    if(hash(buffers[0])===hash(buffers[1]))throw new Error('Duplicate source frames');
    for(let i=0;i<2;i++){
     fs.writeFileSync(path.join(out,a.id+'.code'+(i+1)+'.webp'),buffers[i]);hashes.add(hash(buffers[i]));
    }
    console.log('OK '+a.id+' '+excerpts.map(e=>e.file.slice(folder.length+1)+':'+(e.start+1)).join(' | ')+' '+buffers.map(b=>b.length).join('/'));
   }catch(error){failures.push(a.id);console.error('FAIL '+a.id+' '+error.message);}
  }
 }finally{await page.close();}
}
try{await Promise.all(Array.from({length:Math.min(6,Math.max(1,Number(process.env.JOBS)||4))},worker));}
finally{await browser.close();}
console.log('Captured '+(queue.length-failures.length)+' / '+queue.length+' pairs; '+hashes.size+' unique frames.');
process.exitCode=failures.length?1:0;
