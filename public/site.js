/* Shared controls. Hosted links are ordinary document navigations.
   On disk only, target the sibling HTML file in the extracted directory. */
(() => {
  'use strict';
  const root=document.documentElement;
  try{if(localStorage.getItem('ftb:theme')==='night')root.classList.add('night')}catch{}
  document.addEventListener('DOMContentLoaded',()=>{
    if(location.protocol==='file:'){
      for(const a of document.querySelectorAll('a[href^="/"]')){
        const url=a.getAttribute('href');
        if(/^\/[a-z-]*$/.test(url)) a.setAttribute('href',(url.slice(1)||'index')+'.html');
      }
    }
    const theme=document.querySelector('#theme');
    const menu=document.querySelector('#toolmenu'),tools=document.querySelector('#toolbtn');
    function drawTheme(){
      const night=root.classList.contains('night');
      theme.querySelector('use').setAttribute('href',night?'#icon-sun':'#icon-moon');
      theme.setAttribute('aria-label',night?'Switch to light mode':'Switch to dark mode');
    }
    drawTheme();
    theme.addEventListener('click',()=>{
      const state=root.classList.toggle('night')?'night':'light';
      try{localStorage.setItem('ftb:theme',state)}catch{}
      drawTheme();
    });
    function openMenu(on){
      menu.hidden=!on;
      tools.setAttribute('aria-expanded', String(on));
    }
    tools.addEventListener('click',()=>openMenu(menu.hidden));
    for(const event of ['click','focusin']){
      document.addEventListener(event,e=>{if(!e.target.closest('.drop'))openMenu(false)});
    }
    document.addEventListener('keydown',e=>{
      if(e.key==='Escape'&&!menu.hidden){openMenu(false);tools.focus()}
    });
    window.addEventListener('pageshow',()=>openMenu(false));
  });
})();
