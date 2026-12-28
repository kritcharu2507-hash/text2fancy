(() => {
  'use strict';
  const get=id=>document.getElementById(id);
  const note=get('note'), topic=get('topic'), state=get('feedback-state'), fallback=get('note-fallback');
  function reset(){
    state.textContent='';fallback.value='';fallback.hidden=true;note.setCustomValidity('');
  }
  note.addEventListener('input',reset);
  topic.addEventListener('change',reset);
  get('feedback').addEventListener('submit',event=>event.preventDefault());
  function draft(){
    reset();
    if(!note.value.trim()){
      note.setCustomValidity('Write a short note before copying or downloading.');
      note.reportValidity();return '';
    }
    return 'Text2Fancy feedback\n'+topic.value+'\n\n'+note.value.trim()+'\n';
  }
  get('copy-note').addEventListener('click',async()=>{
    const text=draft();
    if(!text)return;
    try{
      await navigator.clipboard.writeText(text);
    }catch{
      fallback.value=text;fallback.hidden=false;fallback.focus();fallback.select();
      let ok=false;
      try{ok=!!document.execCommand('copy')}catch{}
      if(!ok){
        state.textContent='Use your device’s Copy command on the selected note below.';return;
      }
      fallback.hidden=true;
    }
    state.textContent='Feedback copied. Share it when you’re ready.';
  });
  get('download-note').addEventListener('click',()=>{
    const text=draft();
    if(!text)return;
    const url=URL.createObjectURL(new Blob([text],{type:'text/plain;charset=utf-8'}));
    const file=document.createElement('a');
    file.href=url;file.download='Text2Fancy-feedback.txt';
    document.body.append(file);file.click();file.remove();
    setTimeout(()=>URL.revokeObjectURL(url),30000);
    state.textContent='Download requested. Your feedback stays on your device.';
  });
})();
