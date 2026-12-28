/* All transformations operate on Unicode code points. Characters outside
   the selected alphabet stay intact, including accents and emoji. */
const Glyphs = (() => {
  const range = (start,n) => Array.from({length:n},(_,i)=>String.fromCodePoint(start+i)).join('');
  const latin = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
  const gaps = new Map(Object.entries({
    '𝑕':'ℎ','𝒝':'ℬ','𝒠':'ℰ','𝒡':'ℱ','𝒣':'ℋ','𝒤':'ℐ','𝒧':'ℒ','𝒨':'ℳ','𝒭':'ℛ','𝒺':'ℯ','𝒼':'ℊ','𝓄':'ℴ',
    '𝔆':'ℭ','𝔋':'ℌ','𝔌':'ℑ','𝔕':'ℜ','𝔝':'ℨ','𝔺':'ℂ','𝔿':'ℍ','𝕅':'ℕ','𝕇':'ℙ','𝕈':'ℚ','𝕉':'ℝ','𝕑':'ℤ'
  }));
  function alphabet(upper,lower=upper+26,nums) {
    const set = (typeof upper==='number' ? range(upper,26)+range(lower,26) : upper) +
      (typeof nums==='number' ? range(nums,10) : (nums || '0123456789'));
    const chars = Array.from(set,c=>gaps.get(c)||c);
    return s=>Array.from(s,c=>chars[latin.indexOf(c)]||c).join('');
  }
  const identity=s=>s;
  const script=alphabet(0x1d4d0), lightScript=alphabet(0x1d49c), gothic=alphabet(0x1d504),black=alphabet(0x1d56c);
  const bold=alphabet(0x1d5d4,undefined,0x1d7ec),serif=alphabet(0x1d400,undefined,0x1d7ce);
  const doubles=alphabet(0x1d538,undefined,0x1d7d8),mono=alphabet(0x1d670,undefined,0x1d7f6);
  const italic=alphabet(0x1d434),boldItalic=alphabet(0x1d468),sansIt=alphabet(0x1d608),heavyIt=alphabet(0x1d63c,undefined,0x1d7ec);
  const circles=alphabet(0x24b6,0x24d0,'⓪'+range(0x2460,9)),darkCircles=alphabet(0x1f150,0x1f150,'⓿'+range(0x2776,9));
  const squared=alphabet(0x1f130,0x1f130),blocks=alphabet(0x1f170,0x1f170);
  const full=alphabet(0xff21,0xff41,0xff10);
  const small=alphabet('ᴀʙᴄᴅᴇꜰɢʜɪᴊᴋʟᴍɴᴏᴘǫʀꜱᴛᴜᴠᴡxʏᴢ'.repeat(2));
  const sub = {a:'ₐ',e:'ₑ',h:'ₕ',i:'ᵢ',j:'ⱼ',k:'ₖ',l:'ₗ',m:'ₘ',n:'ₙ',o:'ₒ',p:'ₚ',r:'ᵣ',s:'ₛ',t:'ₜ',u:'ᵤ',v:'ᵥ',x:'ₓ',
    '+':'₊','-':'₋','−':'₋','=':'₌','(':'₍',')':'₎',β:'ᵦ',γ:'ᵧ',ρ:'ᵨ',φ:'ᵩ',χ:'ᵪ'};
  const sup = Object.fromEntries(Array.from('ABDEGHIJKLMNOPRTUVWabcdefghijklmnopqrstuvwxyz+-=()', (c,i)=>[c,Array.from('ᴬᴮᴰᴱᴳᴴᴵᴶᴷᴸᴹᴺᴼᴾᴿᵀᵁⱽᵂᵃᵇᶜᵈᵉᶠᵍʰⁱʲᵏˡᵐⁿᵒᵖ𐞥ʳˢᵗᵘᵛʷˣʸᶻ⁺⁻⁼⁽⁾')[i]]));
  sup['−']='⁻';
  Array.from('0123456789',(c,i)=>{sub[c]='₀₁₂₃₄₅₆₇₈₉'[i];sup[c]='⁰¹²³⁴⁵⁶⁷⁸⁹'[i]});
  const shift=(s,table,mode='all',start=0,end=s.length)=>{
    const m=mode==='selection';
    const src=m?s.slice(start,end):s;
    let skipped=new Set();
    const mapped=Array.from(src,c=>{
      if(mode==='digits'&&!/[0-9]/.test(c))return c;
      if(!table[c]&&/\p{L}/u.test(c))skipped.add(c);
      return table[c]||c
    }).join('');
    return {result:m?s.slice(0,start)+mapped+s.slice(end):mapped,skipped:Array.from(skipped)};
  };
  const decorate=(lhs,fn=identity,rhs=lhs)=>s=>lhs+' '+fn(s)+' '+rhs;
  const mark=(c,fn=identity)=>s=>fn(s).replace(/[\p{L}\p{N}]/gu,t=>t+c);
  function flip(s){
    const from='abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789?!.,()[]';
    const dest=Array.from('ɐqɔpǝɟƃɥᴉɾʞןɯuodbɹsʇnʌʍxʎz∀𐐒ƆᗡƎℲפHIſꓘ˥WNOԀΌᴚS⊥∩ΛMX⅄Z0ƖᄅƐㄣϛ9ㄥ86¿¡˙\' )([]'.replace(" )([]",")(" + "]["));
    return splitGlyphs(s).reverse().map(c=>dest[from.indexOf(c)]||c).join('');
  }
  const splitter=typeof Intl.Segmenter==='function' ? new Intl.Segmenter('en',{granularity:'grapheme'}):null;
  const splitGlyphs=s=>splitter?Array.from(splitter.segment(s),a=>a.segment):Array.from(s);
  // Match complete whole-number powers, keeping unsupported expressions intact.
  function powers(input) {
    return input.replace(/([\p{L}\p{N}\)\]])\^([+\-−]?[0-9]+)(?![0-9]|[.,][0-9]|[\^eE][+\-]?[0-9])/gu,
      (match,base,exponent)=>base+shift(exponent,sup).result);
  }
  // Only neutral, simple formulas. Keeping terms separate protects coefficients.
  function formula(input) {
    return input.split(/(\s+|[+·→=])/u).map(part=>{
      const m=part.match(/^(\d*)((?:(?:[A-Z][a-z]?|\((?:[A-Z][a-z]?\d*)+\))\d*)+)$/);
      return m?m[1]+shift(m[2],sub,'digits').result:part;
    }).join('');
  }
  function preferSpecial(input,tool) {
    if(tool==='sup')return /[\p{L}\p{N}\)\]]\^/u.test(input);
    if(tool==='sub')return /(?:^|[\s+·→=])\d+[A-Z(]/.test(input);
    return false;
  }
  const mdTokens={bold:'**',italic:'*',underline:'__',strike:'~~'};
  function markdown(input,format) {
    const marker=Object.hasOwn(mdTokens,format)?mdTokens[format]:null;
    if(!marker)return input;
    // Leave spaces and blank lines outside the markers and escape literal markup.
    return input.split('\n').map(line=>line.replace(/^(\s*)(\S(?:.*\S)?)(\s*)$/u,
      (_,left,core,right)=>left+marker+core.replace(/[\\*_~|\x60]/gu,c=>'\\'+c)+marker+right)).join('\n');
  }
  function glitch(s,strength=2){
    const up=['\u0304','\u030b','\u0350','\u033d','\u0303','\u0301','\u030a'];
    const low=['\u0326','\u032f','\u0331','\u0323','\u033a','\u0325'];
    return s.replace(/[\p{L}\p{N}]/gu,(letter,i)=>{
      const a=up[i%up.length], b=low[(i*5)%low.length];
      if(strength===1)return letter+(i%2?b:a);
      if(strength===2)return letter+a+b;
      if(strength===3)return letter+'\u0336'+a+b+up[(i+3)%up.length];
      return letter+'\u0338'+up[(i+2)%up.length]+b+a+low[(i+2)%low.length]+up[(i+5)%up.length];
    });
  }
  const list=[];
  function add(id,name,kind,fn){
    list.push({id,name,kind,fn});
  }
  add('script','Bold Script','Cursive',script);
  add('goth','Old English','Gothic',gothic);
  add('bold','Bold Sans','Bold',bold);
  add('bubble','Bubble','Cute',circles);
  add('double','Double Struck','Classic',doubles);
  add('tiny','Small Caps','Classic',small);
  add('fancy','Cursive','Cursive',lightScript);
  add('black','Bold Gothic','Gothic',black);
  add('bold-italic','Bold Italic','Bold',heavyIt);
  add('spark','Starry Night','Cute',decorate('✧･ﾟ',script,'･ﾟ✧'));
  add('mono','Monospace','Classic',mono);
  add('glitch','Glitch','Weird',glitch);
  add('love','Sweetheart','Cute',decorate('♡',lightScript));
  add('italics','Italic Serif','Classic',italic);
  add('serif','Bold Serif','Bold',serif);
  add('outline','Outlined Squares','Weird',squared);
  add('moon','Moonlight','Gothic',decorate('☾',gothic,'☽'));
  add('cloud','Cloud Nine','Cute',decorate('☁',small));
  add('italic-script','Flowing Ink','Cursive',decorate('༺',script,'༻'));
  add('flip','Upside Down','Weird',flip);
  add('circles','Dark Bubbles','Bold',darkCircles);
  add('thick-serif','Bold Italic Serif','Bold',boldItalic);
  add('block','Dark Squares','Bold',blocks);
  add('sans','Sans Serif','Classic',alphabet(0x1d5a0,undefined,0x1d7e2));
  add('wide','Full Width','Classic',full);
  add('underline','Underline','Classic',mark('\u0332'));
  add('strike','Strikethrough','Weird',mark('\u0336'));
  add('reverse','Backwards','Weird',s=>splitGlyphs(s).reverse().join(''));
  add('angel','Angel Wings','Cute',decorate('ʚ',script,'ɞ'));
  add('serenade','Handwritten','Cursive',decorate('୨୧',lightScript));
  add('heavy','Gothic Frame','Gothic',decorate('꧁',black,'꧂'));
  add('eclipse','Midnight','Gothic',decorate('✦',black));
  add('floral','Flower Power','Cute',decorate('✿',circles));
  add('starlight','Starlight','Cursive',decorate('⋆₊˚',lightScript,'˚₊⋆'));
  add('thin','Italic Sans','Classic',sansIt);
  add('blade','Slashed','Weird',mark('\u0338'));
  add('tinyheart','Heart Chain','Cute',s=>splitGlyphs(s).join('♡'));
  add('blackcaps','Gothic Capitals','Gothic',s=>gothic(s.toUpperCase()));
  add('crown','Royal Script','Cursive',decorate('♛',script));
  add('lower','Gothic Lowercase','Gothic',s=>gothic(s.toLowerCase()));
  add('underline-bold','Bold Underline','Bold',mark('\u0332',bold));
  add('spaced','Spaced Out','Weird',s=>splitGlyphs(s).join(' '));
  add('bats','Vampire','Gothic',decorate('†',black));
  add('over','Overline','Weird',mark('\u0305'));
  add('line','Signature','Cursive',mark('\u0332',script));
  add('dot','Dotted','Weird',mark('\u0307'));
  add('bracket','Gamer Tag','Bold',decorate('【',bold,'】'));
  add('lightning','Electric','Bold',decorate('ϟ',heavyIt));
  add('sup','Superscript','Classic',s=>shift(s,sup).result);
  add('sub','Subscript','Classic',s=>shift(s,sub).result);
  return {list,sub,sup,shift,splitGlyphs,formula,powers,preferSpecial,markdown};
})();
if(typeof module!=='undefined') module.exports=Glyphs;
