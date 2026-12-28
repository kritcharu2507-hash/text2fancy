/* Local-only event hooks. No typed text, copied strings or network calls. */
(() => {
  'use strict';
  const tools=new Set(['home','font-changer','discord','old','weird','sub','sup']);
  const styles=new Set(Glyphs.list.map(s=>s.id).concat(
    'character','md-bold','md-italic','md-underline','md-strike'));
  const origins=new Set(['user','sample','picker']);
  const started=new Set();
  function emit(event){
    try{(window.dataLayer=window.dataLayer||[]).push(event)}catch{}
  }
  window.ftbInputEvent=tool=>{
    if(!tools.has(tool)||started.has(tool))return;
    started.add(tool);
    const key='ftb:input:'+tool;
    try{
      if(sessionStorage.getItem(key))return;
      sessionStorage.setItem(key,'1');
    }catch{}
    emit({event:'tool_input',tool_id:tool,input_origin:'user'});
  };
  window.ftbCopyEvent=(tool,style,origin='sample')=>{
    if(!tools.has(tool)||!styles.has(style)||!origins.has(origin))return;
    const key='ftb:copies:'+tool+':'+style+':'+origin;
    try{sessionStorage.setItem(key,String(Number(sessionStorage.getItem(key)||0)+1))}catch{}
    emit({event:'style_copy',tool_id:tool,style_id:style,input_origin:origin});
  };
})();
