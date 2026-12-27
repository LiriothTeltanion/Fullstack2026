// Dedicated module worker. Only source capsules from the checked-in course manifest can run.
import {loadPyodide} from './runtime/pyodide.mjs';
const root = new URL('./',import.meta.url);
const vendor = new URL('runtime/',root);
async function read(relative) {
  const target=new URL(relative,root);
  if (target.origin!==root.origin || !target.pathname.startsWith(root.pathname)) throw Error('Unexpected resource.');
  const response=await fetch(target,{credentials:'omit',redirect:'error'});
  if (!response.ok) throw Error('Missing local resource: '+relative);
  return new Uint8Array(await response.arrayBuffer());
}
function json(bytes){return JSON.parse(new TextDecoder().decode(bytes))}
async function hash(bytes) {
  return [...new Uint8Array(await crypto.subtle.digest('SHA-256',bytes))].map(v=>v.toString(16).padStart(2,'0')).join('');
}
self.onmessage=async(event)=>{
  self.onmessage=null;
  try {
    const {path,variant,input}=event.data;
    const cards=json(await read('manifest.json'));
    if (!Object.hasOwn(cards,path)) throw Error('Unknown exercise.');
    const card=cards[path], selected=card.variants.find(v=>v.id===variant);
    if (!selected||typeof input!=='string'||input.length>3000) throw Error('Check the selected program and input.');
    const [raw,runner,py]=await Promise.all([
      read('examples/'+card.uid+'.json'),read('session.py'),
      loadPyodide({indexURL:vendor.href,fullStdLib:false,stdout:()=>{},stderr:()=>{}}),
    ]);
    // A Windows Git checkout can translate the final newline to CRLF.
    const canonical=new TextEncoder().encode(new TextDecoder().decode(raw).replaceAll('\r\n','\n'));
    if(await hash(canonical)!==card.digest)throw Error('The source files changed. Refresh the local copy.');
    const files=json(raw);
    const fs=py.FS;
    fs.mkdir('/course');fs.chdir('/course');
    for(const [name,text] of Object.entries(files)){
      if(!/^[a-z0-9._/-]+$/i.test(name)||name.startsWith('/')||name.includes('..'))throw Error('Invalid source name.');
      if(name.includes('/'))fs.mkdirTree(name.slice(0,name.lastIndexOf('/')));
      fs.writeFile(name,text);
    }
    if(variant===4){
      self.postMessage({progress:'Loading Django and creating an in-memory database…'});
      const pkgs=json(await read('runtime/dependencies.json'));
      for(const name of ['django','djangorestframework','asgiref','sqlparse','tzdata']){
        const archive=await read('runtime/'+name+'.zip');
        if (await hash(archive)!==pkgs[name].sha256)throw Error('Package integrity check failed.');
        py.unpackArchive(archive,'zip',{extractDir:'/packages'});
      }
    }
    const post=self.postMessage.bind(self);
    // All runtime assets have arrived. The lessons themselves run without any network clients.
    for (const name of ['fetch','XMLHttpRequest','WebSocket','EventSource','importScripts','Worker','SharedWorker','indexedDB','caches']) {
      try {Object.defineProperty(self,name,{value:undefined,writable:false,configurable:false})}catch{ /* unavailable */ }
    }
    py.globals.set('request_json',JSON.stringify({id:variant,entry:selected.entry,answers:input}));
    const output=py.runPython(new TextDecoder().decode(runner));
    post(JSON.parse(output));
  } catch(e) {
    self.postMessage({success:false,error:(e.message || String(e)).slice(-1250)});
  } finally { self.close(); }
};
