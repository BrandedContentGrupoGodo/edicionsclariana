const sections=[
 {title:'Posa la moto a punt',view:[180,160,700,390],
 clip:'214,282 306,282 306,202 598,202 598,168 742,168 742,240 833,240 833,265 776,308 830,370 830,416 861,416 861,437 834,452 834,534 220,534 220,443 212,443 212,420 250,420 250,300 214,300',
 items:[['Cadena i nivells','tensió, oli i refrigerant',231,288],['Pneumàtics','pressió i dibuix correctes',219,431],['Llums i intermitents','comprova que funcionin',830,247],['Frens','revisa pastilles i líquid',856,422]]},
 {title:'Equipa’t bé',view:[200,538,650,494],
 clip:'487,582 490,573 499,556 515,553 540,553 549,561 558,574 563,582 565,599 642,613 669,613 669,625 612,625 606,675 630,732 630,786 662,772 693,772 693,789 636,829 604,851 604,963 655,944 692,944 692,963 661,963 616,985 661,999 661,1021 357,1021 357,998 437,984 445,906 398,887 368,887 368,870 409,870 450,882 462,835 423,840 423,719 361,719 361,701 431,701 451,644 496,632',
 items:[['Casc homologat i ben cordat','',666,618],['Jaqueta amb proteccions','',365,710],['Guants específics de moto','',689,779],['Pantalons amb reforços','',373,879],['Calçat tancat que protegeixi els turmells','',689,952]]},
 {title:'Anticipa’t a la carretera',items:[['Adapta la velocitat'],['Mantén la distància de seguretat'],['Fes-te visible'],['Evita els angles morts'],['Anticipa els errors dels altres'],['Evita distraccions']]}
];
const car='M7 62V48L14 34H41L49 48V62ZM8 48H48M15 55H19M37 55H41M12 63V68M44 63V68';
const bike='M94 51V72M84 60L89 40H99L104 60M79 37L94 43L109 37M87 26a7 7 0 1 0 14 0a7 7 0 1 0-14 0';
const icons=[
 ['M12 72A48 48 0 1 1 108 72M22 60H28M30 36L35 41M60 23V30M90 36L85 41','M60 64L90 39M56 64a4 4 0 1 0 8 0a4 4 0 1 0-8 0'],
 [car+bike,'M55 51H79M61 45L55 51L61 57M73 45L79 51L73 57'],
 ['M55 22Q109 16 109 45Q109 74 55 68Z','M12 35L42 25M12 51L42 41M12 67L42 57'],
 ['M26 66L13 79M34 66Q8 66 20 33Q24 21 41 20L95 13Q116 12 105 48Q100 66 84 66Z','M54 57V46L44 39M54 46L64 39M49 32a5 5 0 1 0 10 0a5 5 0 1 0-10 0M75 26L81 20M79 34L88 32'],
 [car+bike,'M58 14V27M43 18L49 28M73 18L67 28'],
 ['M45 8H75Q80 8 80 13V77Q80 82 75 82H45Q40 82 40 77V13Q40 8 45 8ZM56 15H64M59 75H61','M28 45a32 32 0 1 0 64 0a32 32 0 1 0-64 0M37 22L83 68']
];
const panel=document.querySelector('#panel'), nav=document.querySelector('nav');
let page=0,point=0;
const num=n=>String(n+1).padStart(2,'0');
nav.innerHTML=sections.map((s,i)=>'<button aria-controls="panel"><b>'+num(i)+'</b>'+s.title+'</button>').join('');
function select(i){
 point=i;
 panel.querySelectorAll('button').forEach(el=>el.setAttribute('aria-pressed',el.dataset.id==i));
  const n=sections[page].items.length;
 const stage=panel.querySelector('.stage');
 if(stage){
   const [x,y,w,h]=sections[page].view;
   const [a,b]=[[[414,392],[284,458],[737,296],[753,453]],[[560,598],[488,697],[608,811],[463,898],[589,982]]][page][i];
   let ring=stage.querySelector('.ring');
   if(!ring){
     ring=document.createElement('span');
     ring.className='ring';
     stage.append(ring);
   }
   ring.style.left=100*(a-x)/w+'%';
   ring.style.top=100*(b-y)/h+'%';
 }
 document.querySelector('#progress').innerHTML='Punt '+(i+1)+' de '+n+'<div class="track"><div style="width:'+100*(i+1)/n+'%"></div></div>';
}
function show(index,i=0){
 page=index;
 const s=sections[page];
 [...nav.children].forEach((el,j)=>el.setAttribute('aria-pressed',j===page));
 if(s.view){
 const [x,y,w,h]=s.view;
 panel.innerHTML='<div class="stage"><svg aria-hidden="true" viewBox="'+s.view.join(' ')+'"><defs><clipPath id="crop"><polygon points="'+s.clip+'"/></clipPath></defs><image href="assets/moto/original.png" width="1055" height="1491" clip-path="url(#crop)"/></svg>'+
 s.items.map(([label,desc,a,b],j)=>'<button class="pin" data-id="'+j+'" aria-label="'+label+'" style="left:'+100*(a-x)/w+'%;top:'+100*(b-y)/h+'%">'+(j+1)+'</button>').join('')+
 '</div><div class="list">'+s.items.map(([label,desc],j)=>'<button class="item" data-id="'+j+'"><b>'+num(j)+'</b><span><strong>'+label+(desc?': ':'')+'</strong>'+desc+'</span></button>').join('')+'</div>';
 }else{
 panel.innerHTML='<div class="road">'+s.items.map(([label],j)=>'<button data-id="'+j+'"><svg aria-hidden="true" viewBox="0 0 120 90"><path d="'+icons[j][0]+'"/><g><path d="'+icons[j][1]+'"/></g></svg>'+label+'</button>').join('')+'</div>';
 }
 select(i);
}
nav.addEventListener('click',e=>{const b=e.target.closest('button');if(b)show([...nav.children].indexOf(b))});
panel.addEventListener('click',e=>{const b=e.target.closest('button');if(b)select(+b.dataset.id)});
function step(delta){
 const i=point+delta;
 if(i<0){const prev=(page+2)%3;show(prev,sections[prev].items.length-1)}
 else if(i===sections[page].items.length)show((page+1)%3);
 else select(i);
}
document.querySelector('#prev').onclick=()=>step(-1);
document.querySelector('#next').onclick=()=>step(1);
show(0);

