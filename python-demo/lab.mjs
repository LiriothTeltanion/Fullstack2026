const $=name=>document.getElementById(name);
let manifest, selected, active, timer, runStarted, sourceMap, requestId=0;

function status(state,heading,message){
  document.body.dataset.state=state;
  $('state').textContent=heading;
  $('status').textContent=message;
  $('stop').disabled=state!=='busy';
  $('run').disabled=state==='busy'||!selected;
}
function stop(){
  clearTimeout(timer);
  if(active)active.terminate();
  active=null;
}
function end(success,message,detail){
  stop();
  status(success?'done':'error',success?'Complete':'Try again',message);
  $('output').textContent=detail;
  $('output').parentElement.scrollTop=0;
}
function chooseProgram(updateURL){
  stop();
  const path=$('exercises').value, card=manifest[path];
  selected=card.variants.find(x=>x.id===Number($('program').value))||card.variants[0];
  const reader=new URL('../code.html',location.href);
  reader.searchParams.set('folder',path);
  reader.searchParams.set('file',selected.source);
  $('library').href=reader.href;
  const url=new URL(location.href);
  url.searchParams.set('exercise',path);
  url.searchParams.set('program',selected.entry);
  if(updateURL)history.replaceState(null,'',url);
  $('week').textContent='Week '+card.week+' / '+path.split('/')[1].replace(/([a-z0-9])([A-Z])/g,'$1 $2');
  $('title').textContent=card.title;
  document.title=card.title+' · Python lab';
  $('mode').textContent=selected.mode;
  $('notice').textContent=selected.notice;
  $('hint').textContent=selected.hint;
  $('answers').value=selected.examples[0];
  const interactive=Boolean(selected.examples[0]);
  $('answers').hidden=$('inputRule').hidden=$('example').hidden=!interactive;
  $('inputs').textContent=interactive?'Input':'Worked example';
  $('output').textContent='Choose Run Python to start.';
  $('chart').replaceChildren();
  $('local').textContent='The first run loads '+(selected.id===4?'Python and Django (about 24 MB)':'Python (about 14 MB)')+'. Each run starts with fresh files.';
  if(sourceMap){$('files').value=selected.entry;showSource()}
  status('ready','Ready',selected.entry);
}
function showSource(){
  $('source').textContent=sourceMap?.[$('files').value]||'This package marker is intentionally empty.';
}
async function select(path,program){
  const id=++requestId, card=manifest[path];
  sourceMap=null;
  $('exercises').value=path;
  $('programBox').hidden=card.variants.length===1;
  $('program').replaceChildren(...card.variants.map(v=>new Option(v.label,v.id)));
  $('program').value=String((card.variants.find(v=>v.entry===program)||card.variants[0]).id);
  $('files').replaceChildren();
  $('source').textContent='Loading source…';
  $('count').textContent=card.sourceCount+' Python file'+(card.sourceCount>1?'s':'');
  chooseProgram(true);
  try {
    const response=await fetch('examples/'+card.uid+'.json',{credentials:'omit'});
    if(!response.ok)throw Error('Missing capsule');
    const files=await response.json();
    if(id!==requestId)return;
    sourceMap=files;
    $('files').replaceChildren(...Object.keys(files).map(k=>new Option(k,k)));
    $('files').value=selected.entry;showSource();
  }catch {
    if(id===requestId)$('source').textContent='The source copy is unavailable.';
  }
}
function run(){
  if(active||!selected)return;
  runStarted=performance.now();
  $('chart').replaceChildren();
  $('output').textContent='Preparing an isolated Python session…';
  status('busy','Running','Starting Python…');
  if(matchMedia('(max-width:760px)').matches)document.querySelector('.terminal').scrollIntoView({block:'nearest'});
  try{
    const worker=new Worker(new URL('./worker.mjs',import.meta.url),{type:'module'});
    active=worker;
    timer=setTimeout(()=>end(false,'Time limit reached.','Try a shorter example or check the runtime files.'),selected.id===4?65000:45000);
    worker.onerror=event=>{
      event.preventDefault();
      if(active===worker)end(false,'Unable to start the runtime.','Open this site from a secure local origin with WebAssembly and Web Workers enabled.');
    };
    worker.onmessage=({data})=>{
      if(worker!==active)return;
      if(data.progress){$('output').textContent=data.progress;return}
      const seconds=((performance.now()-runStarted)/1000).toFixed(2);
      const message=data.success?'Python '+data.version+' · '+seconds+' s':data.error||'Check the input.';
      end(data.success,message,data.output||data.error||'The program finished without printing.');
      for(const [label,percent] of data.chart||[]){
        const row=document.createElement('label'),meter=document.createElement('meter');
        row.textContent=label+' · '+percent+'% ';meter.min=0;meter.max=100;meter.value=percent;
        row.append(meter);$('chart').append(row);
      }
    };
    worker.postMessage({path:$('exercises').value,variant:selected.id,input:$('answers').value});
  }catch(e){end(false,'Check your browser settings.',e.message)}
}
async function initialize(){
  try{
    const response=await fetch('manifest.json',{credentials:'omit'});
    if(!response.ok)throw Error('Course manifest unavailable.');
    manifest=await response.json();
    const params=new URL(location.href).searchParams, wanted=params.get('exercise');
    for(const [path,card] of Object.entries(manifest)){
      const day=path.split('/')[1].match(/^Day\d+/)?.[0]||'Remote';
      $('exercises').append(new Option('W'+card.week+' · '+day+' · '+card.title,path));
    }
    // select enables Run before it fetches the optional source preview.
    // Wire every control first so even the earliest tap reaches the worker.
    $('exercises').onchange=()=>select($('exercises').value);
    $('program').onchange=()=>chooseProgram(true);
    $('files').onchange=showSource;
    $('example').onclick=()=>{$('answers').value=selected.examples[0];$('answers').focus()};
    $('stop').onclick=()=>{stop();status('ready','Stopped','Session discarded.');$('output').textContent='Run again to start a new session.'};
    $('run').onclick=run;
    $('answers').addEventListener('keydown',e=>{if((e.ctrlKey||e.metaKey)&&e.key==='Enter')run()});
    window.addEventListener('pagehide',stop);
    const valid=Object.hasOwn(manifest,wanted);
    const loading=select(valid?wanted:Object.keys(manifest)[0],params.get('program'));
    if(wanted&&!valid)status('error','Select a program','That exercise is missing. The first example is selected.');
    await loading;
  }catch{
    $('notice').textContent='Open the course through its website or local app. A file opened directly from disk cannot load Python workers.';
    status('error','Unavailable','Course files could not load.');
  }
}
initialize();
