(() => {
'use strict';
const $=s=>document.querySelector(s), $$=s=>Array.from(document.querySelectorAll(s));
const tool=document.documentElement.dataset.tool, isMath=tool==='sup'||tool==='sub';
const editor=$('#editor'), grid=$('#grid'), edge=$('#load-edge'), size=$('#size'), favorites=$('#favorites');
const {list,shift,splitGlyphs}=Glyphs, item=id=>list.find(x=>x.id===id);
const icon=k=>'<svg class="i" aria-hidden="true"><use href="#icon-'+k+'"/></svg>';
const button=(label,html,cls='')=>{
  const b=document.createElement('button');
  b.type='button'; b.className=cls;
  b.setAttribute('aria-label',label); b.title=label;
  b.innerHTML=html; return b;
};
function read(k,fallback){try{return localStorage.getItem('ftb:'+k)??fallback}catch{return fallback}}
function store(k,v){try{localStorage.setItem('ftb:'+k,v);return true}catch{return false}}
function savedStyles(){
  try {const arr=JSON.parse(read('saved','[]'));return new Set(arr.filter(item))}catch{return new Set()}
}
let saved=savedStyles(), filter='All styles', shown=12,selectedStyle='bold',chatMode='name',mode='digits',timer;
let range=[0,0],storageOk=true;
let modeLocked=false,format='unicode',origin='sample';
const examples={'font-changer':['Luna 24','Midnight Sky','Player 07','Nova'],home:['Hello World','Dream Big','Good Vibes','Love You','Stargazer','Stay Curious'],sub:['H2O + CO2','C6H12O6','H2SO4','Na2CO3'],sup:['x2 + y2','m2','E = mc2','Volume in cm3'],old:['Royal Ink','Midnight','Elizabeth','Black Rose'],weird:['Stay Weird','Glitch Mode','Odd One Out'],discord:['Pixel Hero','Night Owl','Echo','Sage']};
let exampleIndex=0;
function notify(message){
  const t=$('#toast'); clearTimeout(timer);t.textContent=message;t.hidden=false;
  timer=setTimeout(()=>{t.hidden=true},2300);
}
const inputText=()=>editor.value || editor.dataset.sample;
const order={discord:'bold tiny goth bubble script mono double spark black bracket heavy lightning',weird:'glitch flip reverse blade strike over spaced dot outline tinyheart',old:'goth black blackcaps lower moon eclipse heavy bats'};
let styles=list;
if(order[tool]){
  styles=order[tool].split(' ').map(item);
  if(tool==='discord')styles=styles.concat(list.filter(o=>!styles.includes(o)));
}
function convert(o){return o.fn(inputText(),$('#level')?Number($('#level').value):2)}
$$('dialog').forEach(d=>{
  d.querySelector('.dismiss').onclick=()=>d.close();
  d.addEventListener('click',e=>{
    const r=d.getBoundingClientRect();
    if(e.target===d&&(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom))d.close();
  });
});
function heartState(b,o){
  const liked=saved.has(o.id);
  b.setAttribute('aria-pressed',String(liked));
  const caption=b.querySelector('.action-text');
  if(caption)caption.textContent=liked?'Saved':'Save';
  const label=liked?'Remove '+o.name+' from favorites':'Save '+o.name+' to favorites';
  b.title=label; b.setAttribute('aria-label',label)
}
function updateCount(){
  const count=$('#favcount');count.textContent=saved.size;count.hidden=saved.size===0;
}
function toggle(o){
  if(saved.has(o.id))saved.delete(o.id);else saved.add(o.id);
  storageOk=store('saved',JSON.stringify(Array.from(saved)));
  $$('[data-style="'+o.id+'"] .heart').forEach(b=>heartState(b,o));
  updateCount();
  if(favorites.open){renderSaved();}else notify(!storageOk?'Favorites are available for this page only.':saved.has(o.id)?'Saved to favorites':'Removed from favorites');
}
function renderSaved(){
  const el=$('#saved');el.replaceChildren();
  if(!saved.size){
    el.innerHTML='<p>Tap the heart beside a style to save it here. You can reuse it with any new text.</p>';
  }else{
    if(!storageOk)el.innerHTML='<p>Storage is disabled. Favorites will last until you leave this page.</p>';
    saved.forEach(id=>el.append(buildCard(item(id),true)));
  }
}
$('#openfavs').onclick=()=>{renderSaved();favorites.showModal()};
updateCount();
window.addEventListener('storage',e=>{
 if(e.key==='ftb:saved'||e.key===null){saved=savedStyles();updateCount();renderCards();if(favorites.open)renderSaved()}
});
function fallbackCopy(str) {
  const temp=document.createElement('textarea');
  temp.readOnly=true;temp.value=str;
  temp.style.cssText='position:fixed;top:0;left:0;opacity:0;font-size:16px';
  const previous=document.activeElement;
  (document.querySelector('dialog[open]')||document.body).append(temp);
  let ok=false;
  try{temp.focus();temp.select();temp.setSelectionRange(0,str.length);ok=!!document.execCommand('copy')}catch{}
  temp.remove();previous?.focus({preventScroll:true});return ok;
}
// Invalidate both the visible feedback and any late clipboard response
// when a different result or message format becomes active.
let copyRevision=0,activeCopy=null;
function resetCopyButton(b){
  clearTimeout(b.resetId);
  b.innerHTML=icon('copy')+'<span>'+(b.id==='copy-md'?'Copy Markdown':'Copy')+'</span>';
  b.classList.remove('success');
  if(activeCopy===b)activeCopy=null;
}
function invalidateCopy(){
  copyRevision++;
  if(activeCopy)resetCopyButton(activeCopy);
  const toast=$('#toast');
  if(!toast.hidden&&toast.textContent.startsWith('Copied ')){
    clearTimeout(timer);
    toast.hidden=true;
    toast.textContent='';
  }
}
async function copy(str,b,key=false,special=''){
  const kind=key?'character':special||b.closest('article').dataset.style;
  const from=key?'picker':origin;
  if(!str)return;
  invalidateCopy();
  const ticket=copyRevision;
  try{await navigator.clipboard.writeText(str)}catch{
    if(ticket!==copyRevision)return;
    if(!fallbackCopy(str)){
      const d=$('#manual'),t=d.querySelector('textarea');t.value=str;d.showModal();t.focus();t.select();return;
    }
  }
  if (window.ftbCopyEvent) window.ftbCopyEvent(tool,kind,from);
  if(ticket!==copyRevision||!b.isConnected)return;
  if(key){notify('Copied '+str);return}
  activeCopy=b;
  b.classList.add('success');b.innerHTML=icon('check')+'<span>Copied!</span>';
  if(!favorites.open)notify('Copied to clipboard');
  b.resetId=setTimeout(()=>resetCopyButton(b),1450);
}
// U+0332 can be rendered as a full-width blank with mathematical letters.
// Keep the original code points selectable, but draw the lines with CSS.
function showStyle(node,text,id){
  if(!['underline','underline-bold','line'].includes(id)||!text.includes('\u0332')){
    node.textContent=text;
    return;
  }
  const body=document.createDocumentFragment();
  let end=0;
  for(const run of text.matchAll(/(?:[\p{L}\p{N}]\u0332)+/gu)){
    if(end<run.index)body.append(text.slice(end,run.index));
    const line=document.createElement('span');
    line.className='lined-run';
    for(const ch of run[0].split('\u0332')){
      if(!ch)continue;
      const mark=document.createElement('span');
      mark.className='low-mark';
      mark.textContent='\u0332';
      line.append(ch,mark);
    }
    body.append(line);
    end=run.index+run[0].length;
  }
  if(end<text.length)body.append(text.slice(end));
  node.replaceChildren(body);
}
function drawOutput(card,o){
  const out=card.querySelector('.out');
  const next=convert(o);
  showStyle(out,next,o.id);
  if(tool==='discord'){
    const heavy=['block','circles','underline-bold','underline','line','strike','blade'].includes(o.id);
    card.classList.toggle('wide-letters',heavy);
    card.classList.toggle('long-name',inputText().length>14);
  }
}
function buildCard(o,inWindow=false,math=false){
  const card=document.createElement('article');
  card.className='card';card.dataset.style=o.id;
  card.innerHTML='<div class="result"><h3 class="label"></h3><div class="out" dir="auto"></div></div><div class="commands"></div>';
  card.querySelector('h3').textContent=o.name;
  const output=card.querySelector('.out');
  if(!math)drawOutput(card,o);
  const commands=card.querySelector('.commands');
  if(tool==='discord'&&!inWindow){
    const view=button('Preview '+o.name+' in chat',icon('eye')+'<span class="action-text">Preview</span>','previewbtn bare');
    view.onclick=()=>{
      invalidateCopy();selectedStyle=o.id;format='unicode';renderChat();
      $('.chat').scrollIntoView({block:'center'});
    };
    commands.append(view);
  }
  if(!math){
    const heart=button('Favorite',icon('heart')+(tool==='discord'?'<span class="action-text">Save</span>':''),'heart bare');heartState(heart,o);
    heart.onclick=()=>toggle(o);commands.append(heart);
  }
  const c=button('Copy '+o.name,icon('copy')+'<span>Copy</span>','copy');
  c.onclick=()=>copy(output.textContent,c);
  commands.append(c);return card;
}
const filterIcons={'All styles':icon('grid'),Bold:'<b>B</b>',Cursive:icon('pen'),Gothic:'<b>𝔊</b>',Cute:icon('heart'),Weird:icon('weird'),Classic:'<b class="type">T</b>'};
const styleSearch = $('#find-style');
if (styleSearch) {
  $('#finder').hidden=false;
  styleSearch.addEventListener('input',()=>chooseFilter('All styles',true));
  $('#reset-search').onclick=()=>{chooseFilter('All styles');styleSearch.focus()};
}
function chooseFilter(name,searching=false){
  if(styleSearch && !searching)styleSearch.value='';
  invalidateCopy();
  filter=name;shown=12;
  $$('.pill').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.filter===name)));
  renderCards()
}
function filters(){
 const host=$('#filters');
 if(['old','weird'].includes(tool)){
   host.innerHTML='<h2>'+ (tool==='old'?'Blackletter styles':'Weird styles')+'</h2>';return;
 }
 Object.entries(filterIcons).forEach(([name,mark])=>{
   const b=button(name,mark+'<span>'+name+'</span>','pill');
   b.dataset.filter=name;b.setAttribute('aria-pressed',String(filter===name));
   b.onclick=()=>chooseFilter(name);
   host.append(b)
 })
}
// Append in small groups on long lists without moving keyboard focus.
// Browsers without IntersectionObserver render the entire filtered set.
const observer = typeof IntersectionObserver==='function' && !isMath
  ? new IntersectionObserver(entries=>{
      if(edge.hidden || !entries.some(entry=>entry.isIntersecting))return;
      shown+=12;
      renderCards(true);
    },{rootMargin:'500px 0px'})
  : null;
function renderCards(add=false){
  if(isMath){renderMath();return}
  const words=(styleSearch?.value||'').toLowerCase().split(/[\s-]+/).filter(Boolean);
  const results=styles.filter(o=>{
    if(filter!=='All styles'&&o.kind!==filter)return false;
    if(!words.length)return true;
    const label=(o.name+' '+o.kind).toLowerCase();
    return words.every(word=>label.includes(word));
  });
  if(styleSearch && !add){
    $('#matches').textContent=results.length+(results.length===1?' style':' styles');
    $('#no-styles').hidden=results.length>0;
  }
  if(observer)observer.disconnect();
  else shown=results.length;
  if(!add)grid.replaceChildren();
  const before=grid.children.length;
  results.slice(before,shown).forEach(o=>grid.append(buildCard(o)));
  edge.hidden=results.length<=shown;
  if(observer && !edge.hidden)observer.observe(edge);
  renderChat()
}

function activateSwitch(host,b){
 host.querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',String(b===x)));
}
function renderChat(){
 if(tool!=='discord')return;
 const messageMode=chatMode==='msg';
 const styled=convert(item(selectedStyle));
 const useMarkdown=messageMode&&format!=='unicode';
 const plain=inputText();
 showStyle($('#alias'),messageMode?'Pixel Hero':styled,messageMode?'':selectedStyle);
 showStyle($('#message'),messageMode?(useMarkdown?plain:styled):'Anyone up for a game?',messageMode&&!useMarkdown?selectedStyle:'');
 $('#message').dataset.format=useMarkdown?format:'unicode';
 $('.chat').classList.toggle('glitched',!useMarkdown&&selectedStyle==='glitch');
 $('#copy-chat').hidden=useMarkdown;
 const cpLabel=messageMode?'Copy styled message':'Copy display name';
 $('#copy-chat').setAttribute('aria-label',cpLabel);
 $('#copy-chat').title=cpLabel;
 $('#message-controls').hidden=!messageMode;
 $('#md-panel').hidden=!useMarkdown;
 $('#markup').textContent=useMarkdown?Glyphs.markdown(plain,format):'';
 $('#copy-md').disabled=!plain.trim();
 $('#md-tip').textContent=useMarkdown?'Paste into Discord chat. Use a Unicode style below for a display name.':'Choose a format to copy Markdown, or preview a Unicode style below.';
 activateSwitch($('#formats'),$('[data-fmt="'+format+'"]'));
 $$('.previewbtn').forEach(b=>{
   const on=!useMarkdown&&b.closest('article').dataset.style===selectedStyle;
   b.classList.toggle('previewing',on);b.setAttribute('aria-pressed',String(on));
 })
}
$$('[data-chat]').forEach(b=>b.onclick=()=>{
 invalidateCopy();
 chatMode=b.dataset.chat;activateSwitch($('#chatmode'),b);renderChat()
});
$$('[data-fmt]').forEach(b=>b.onclick=()=>{
 invalidateCopy();
 format=b.dataset.fmt;
 renderChat();
});
if($('#copy-chat'))$('#copy-chat').onclick=()=>copy(convert(item(selectedStyle)),$('#copy-chat'),false,selectedStyle);
if($('#copy-md'))$('#copy-md').onclick=()=>copy($('#markup').textContent,$('#copy-md'),false,'md-'+format);

function changeMode(next,lock){
 mode=next;
 modeLocked=lock;
 activateSwitch($('#mathmode'),$('[data-mode="'+next+'"]'));
}
function renderMath(){
 if(!grid.childElementCount)grid.append(buildCard({name:tool==='sub'?'Subscript':'Superscript',id:tool},false,true));
 const text=inputText();
 const suggest=Glyphs.preferSpecial(text,tool);
 const special=tool==='sub'?'formula':'powers';
 if(!modeLocked&&mode!==(suggest?special:'digits'))changeMode(suggest?special:'digits',false);
 const noSelection=mode==='selection'&&(!editor.value||range[0]===range[1]);
 let out;
 if(mode==='powers')out={result:Glyphs.powers(text),skipped:[]};
 else if(mode==='formula')out={result:Glyphs.formula(text),skipped:[]};
 else out=shift(text,Glyphs[tool],mode,...range);
 const display=grid.querySelector('.out');
 display.classList.toggle('empty-selection',noSelection);
 const next=noSelection?'Highlight text to convert':out.result;
 if(display.textContent!==next)invalidateCopy();
 display.textContent=next;
 grid.querySelector('.copy').disabled=noSelection||!out.result.trim();
 const info=$('#charhelp');
 info.hidden=false;
 const name=tool==='sub'?'subscript':'superscript';
 let help='';
 if(noSelection) help='Highlight only the part of the input you want to change.';
 else if(mode==='powers') help=(modeLocked?'':'Exponents selected for ^. ')+'Use x^2 or 10^-3. Only whole-number powers change.';
 else if(mode==='formula')help=(modeLocked?'':'Formulas selected for the leading number. ')+'Keep the first 2 on the line in 2H₂O. Use Selection for charges.';
 else if(out.skipped.length){
    help='No Unicode '+name+' in this tool for '+out.skipped.slice(0,12).join(', ')+(out.skipped.length>12?' …':'')+'. These letters stay as typed.';
 }else if(mode==='digits'&&suggest)help=tool==='sub'?'This changes every digit. Use Formulas to keep leading counts.':'This changes every digit. Use Exponents to convert powers written with ^.';
 else if(mode==='digits'&&tool==='sup'&&/^\s*\d+\s*[A-Za-z]+\d/.test(text))help='All digits are raised. For 45 m², use Selection on the final 2 only.';
 else if(mode==='digits')help=tool==='sup'?'Only digits are raised. Use Exponents for x^2.':'Only digits move down. Try 2H2O in Formulas to keep the leading 2.';
 else if(mode==='selection')help='Only the highlighted part changes. The rest stays exactly as typed.';
 else help='Supported letters, numbers and operators change. Choose Numbers only to keep letters on the line.';
 info.textContent=help;
}
function rememberSelection(){
 if(isMath){
   range=[editor.selectionStart,editor.selectionEnd];
   if(mode==='selection')renderMath();
 }
}
$$('[data-mode]').forEach(b=>b.onclick=()=>{
 changeMode(b.dataset.mode,true);
 if(mode==='selection'&&!editor.value){
   const sample=tool==='sub'?'2H2O':'45 m2';
   const n=tool==='sub'?2:4;
   editor.value=sample;origin='sample';
   editor.setSelectionRange(n,n+1);
   update();
 }
 rememberSelection();renderMath();
});
$$('.try-math button').forEach(b=>b.onclick=()=>{
 changeMode(b.dataset.use,true);
 setInput(b.dataset.value,false,'sample');
 if(mode==='selection'){
   const offset=tool==='sub'?1:4;
   editor.setSelectionRange(offset,offset+1);
   rememberSelection();
 }
});
['select','keyup','pointerup','selectionchange'].forEach(e=>editor.addEventListener(e,rememberSelection));
document.addEventListener('selectionchange',()=>{if(document.activeElement===editor)rememberSelection()});
if($('#keys')){
 const symbols=isMath?[...new Set(Object.values(Glyphs[tool]))]:Array.from(item('goth').fn('ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz'));
 symbols.forEach(ch=>{const b=button('Copy '+ch,'');b.textContent=ch;b.onclick=()=>copy(ch,b,true);$('#keys').append(b)})
}
function progress(el){el.style.setProperty('--progress',100*(el.value-el.min)/(el.max-el.min)+'%')}
function applySize(){progress(size);document.documentElement.style.setProperty('--preview',size.value+'px')}
size.value=read('size','29');applySize();
size.oninput=()=>{applySize();store('size',size.value)};
if($('#level')){
  const level=$('#level');
  function setLevel(){
    progress(level);
    const tag=['Light','Medium','Strong','Extreme'][Number(level.value)-1];
    $('#strength').value=tag;
    level.setAttribute('aria-valuetext',tag);
    document.documentElement.dataset.intensity=level.value;
  }
  setLevel();
  level.oninput=()=>{setLevel();update()};
  $('#reset-level').onclick=()=>{level.value='2';setLevel();update()};
}
function update(){
  invalidateCopy();
  const chars=splitGlyphs(editor.value);
  if(chars.length>500){
    editor.value=chars.slice(0,500).join('');notify('Only the first 500 characters are shown.');
  }
  if(!editor.value)origin='sample';
  if(origin==='user'&&editor.value.trim())window.ftbInputEvent?.(tool);
  $('#clear').disabled=!editor.value;
  $('#count').textContent=Math.min(chars.length,500)+' / 500';
  if(isMath){rememberSelection();renderMath();return}
  grid.querySelectorAll('article').forEach(el=>drawOutput(el,item(el.dataset.style)));
  renderChat()
}
function userInput(e){
 if(e.isComposing)return;
 origin=editor.value?'user':'sample';
 if(!editor.value) modeLocked=false;
 update();
}
editor.addEventListener('input',userInput);
editor.addEventListener('compositionend',userInput);
function setInput(s,select=false,source='sample'){
 origin=source;
 if(!s)modeLocked=false;
 editor.value=s;editor.focus({preventScroll:true});
 if(select)editor.select();
 update();
}
$('#example').onclick=()=>{
 if(isMath)modeLocked=false;
 const arr=examples[tool];
 if(editor.value===arr[exampleIndex%arr.length])exampleIndex++;
 setInput(arr[exampleIndex++%arr.length],true)
};
$('#clear').onclick=()=>setInput('');
$('#paste').onclick=async()=>{
 try{
   const s=await navigator.clipboard.readText();
   if(!s){notify('Your clipboard is empty.');return}
   setInput(s,false,'user')
 }catch{editor.focus();notify('Paste directly into the text box with Ctrl+V, ⌘V or a long press.')}
};
if(!isMath)filters();
renderCards();update();
window.addEventListener('pageshow',()=>{update()});
})();
