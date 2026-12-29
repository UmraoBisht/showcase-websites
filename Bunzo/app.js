'use strict';
const {dishes, hero, range, menu, layers, offers, bites, pizzas, tray, totals, weigh} = Kitchen;
const {food, logo, logoTop} = Art;
const {draw, type} = Display;
const $ = (s, root=document) => root.querySelector(s);
const all = (s, root=document) => [...root.querySelectorAll(s)];
const clamp = (x,min=0,max=1) => Math.min(max, Math.max(min,x));
const fmt = n => n.toLocaleString('en-IN');
const price = n => '₹'+fmt(n);
const money = n => '<span class="money">₹'+type(fmt(n))+'</span>';
const grams = n => type(fmt(n)+' g');
const imageOf = id => food(dishes[id].art);
const heading = lines => lines.split('|').map(type).join('<br>');
const systemMotion = matchMedia('(prefers-reduced-motion: reduce)');
let preference, scroller;
try { preference = localStorage.getItem('bunzo.motion'); } catch {}
const reduced = {get matches(){return preference ? preference==='reduced' : systemMotion.matches;}};
const motionButton = $('#motion');
function reflectMotion(){
  document.documentElement.classList.toggle('reduced',reduced.matches);
  configureScroller();
  motionButton.setAttribute('aria-pressed',String(reduced.matches));
  motionButton.title=reduced.matches?'Restore motion':'Reduce motion';
}
reflectMotion();
motionButton.onclick=()=>{
  preference=reduced.matches?'normal':'reduced';
  try {localStorage.setItem('bunzo.motion',preference);} catch {}
  reflectMotion();
  if(reduced.matches) {
    document.getAnimations().forEach(a=>{if(a.effect?.getTiming().iterations!==Infinity)a.finish();});
  }
  timeDeal();
  if(active===9) startPhysics();
  say(reduced.matches?'Reduced motion on':'Motion restored');
};
systemMotion.addEventListener('change',()=>{reflectMotion(); timeDeal();});
const mobile = matchMedia('(max-aspect-ratio: 1/1), (max-width: 700px) and (min-height: 500px)');
const sections = all('main section');
const names = ['Combos','Burger','Menu','Range','Build a tray','Pizza','Offers','Bites','Order','Play'];
function motion(el, frames, duration=500, opts={}) {
  return el.animate(frames,{duration:reduced.matches ? 1 : duration,easing:'cubic-bezier(.22,.75,.2,1)',...opts});
}
function configureScroller(){
  if(reduced.matches || document.hidden) {
    scroller?.destroy();
    scroller=null;
  } else if(window.Lenis && !scroller) {
    scroller=Motion.createScroller(window.Lenis);
  }
}
function go(section,progress=0) {
  const el = $('#'+section);
  const top=el.offsetTop+progress*(el.offsetHeight-$('.scene',el).offsetHeight);
  const instant=reduced.matches || Math.abs(top-scrollY)>innerHeight*1.65;
  if(scroller) scroller.to(top,instant);
  else window.scrollTo({top,behavior:instant?'instant':'smooth'});
}
function swipe(el, callback) {
  let start;
  el.addEventListener('pointerdown',e=>{
    if (e.target.closest('a, button:not(.blocks)')) return;
    start=[e.clientX,e.clientY];
    el.setPointerCapture(e.pointerId);
  });
  el.addEventListener('pointercancel',()=>start=null);
  el.addEventListener('pointerup', e=>{
    if (!start) return;
    const dx = e.clientX-start[0], dy = e.clientY-start[1];
    start=null;
    if (Math.abs(dx)>32 && Math.abs(dx)>Math.abs(dy)) {
      callback(dx<0?1:-1);
      const suppress=e=>e.stopImmediatePropagation();
      el.addEventListener('click',suppress,{once:true,capture:true});
      setTimeout(()=>el.removeEventListener('click',suppress,true),0);
    }
  });
}

$('.home').innerHTML=logo();
const links = sections.slice(0,8).map((el,i)=>'<a href="#'+el.id+'">'+names[i]+'</a>');
$('#links').innerHTML=links.join('');
all('#links a').forEach(el=>el.classList.add('ticket'));
$('footer nav').innerHTML=links.join('')+'<button id="credits">Photo credits</button>';
$('#credits').onclick=()=>$('dialog').showModal();
$('dialog button').onclick=()=>$('dialog').close();
const toggleNav = open=>{
  $('#sections').setAttribute('aria-expanded',open);
  $('#links').classList.toggle('open',open);
};
$('#sections').onclick=()=>toggleNav(!$('#links').classList.contains('open'));
let audio;
function sound(frequency=170) {
  if (!audio || $('#sound').ariaPressed!=='true') return;
  const osc=audio.createOscillator(), gain=audio.createGain(), time=audio.currentTime;
  osc.frequency.setValueAtTime(frequency,time);
  osc.frequency.exponentialRampToValueAtTime(frequency/3,time+.13);
  gain.gain.setValueAtTime(.15,time);
  gain.gain.exponentialRampToValueAtTime(.0001,time+.16);
  osc.connect(gain).connect(audio.destination);
  osc.start(time); osc.stop(time+.17);
}
$('#sound').onclick=()=>{
  audio ||= new AudioContext();
  audio.resume();
  const enable=$('#sound').ariaPressed==='false';
  $('#sound').ariaPressed=String(enable);
  $('#sound').ariaLabel=enable?'Mute sound':'Turn sound on';
  sound(430);
};

function intro() {
  if (reduced.matches || location.hash || scrollY>0) return;
  const splash=document.createElement('div');
  splash.className='splash';
  splash.innerHTML='<div>'+logo()+'</div>';
  document.body.append(splash);
  const mark=$('div',splash);
  for(let i=0;i<12;i++){
    const sprinkle=document.createElement('i');
    sprinkle.style.setProperty('--angle',i*30+'deg');
    mark.append(sprinkle);
  }
  const box=$('.home').getBoundingClientRect(), start=mark.getBoundingClientRect();
  const end='translate('+(box.left-start.left)+'px,'+(box.top-start.top)+'px) scale('+box.width/start.width+')';
  motion(mark,[{transform:'none'},{transform:end,color:'#ffebc6'}],460,{delay:840,fill:'forwards'});
  motion(splash,[{backgroundColor:'#fff'},{backgroundColor:'transparent'}],400,{delay:820,fill:'forwards'}).finished.then(()=>{
    splash.remove();
    if(!switching && active===0) motion(comboSlides[combo].meal,[{transform:'translateY(-5%) scale(.97)'},{transform:'none'}],430);
  });
}

let order={}, packing=false, packed=false, statusTimer, active=-1;
try {
  for (const [id,n] of Object.entries(JSON.parse(localStorage.getItem('bunzo.order')||'{}'))) {
    if (Object.hasOwn(dishes,id) && Number.isSafeInteger(n) && n>0) order[id]=n;
  }
} catch {}
function say(message) {
  const el=$('#status');
  el.textContent=message;
  el.classList.add('show');
  clearTimeout(statusTimer);
  statusTimer=setTimeout(()=>el.classList.remove('show'),1700);
}
function refresh() {
  const {grams}=totals(order);
  $('#total span').textContent=grams ? fmt(grams)+' g' : 'Order';
  $('#total i').style.rotate=(grams*.12)+'deg';
  $('#total').ariaLabel='Order, '+fmt(grams)+' grams';
  all('.card').forEach(el=>$('.plus',el).textContent=order[el.dataset.add]||'+');
  all('.dish').forEach(el=>el.classList.toggle('stamped',!!order[el.dataset.add]));
  try { localStorage.setItem('bunzo.order',JSON.stringify(order)); } catch {}
  if(!packing && !packed) receipt();
}
function add(items,origin) {
  if (packing) { say('Finishing your order…'); return; }
  if (packed) resetCheckout();
  for (const [id,n] of Object.entries(items)) order[id]=(order[id]||0)+n;
  refresh();
  const id=Object.keys(items)[0];
  say((Object.keys(items).length===1 ? dishes[id].name : 'Tray')+' added to order');
  sound(390);
  if (reduced.matches) return;
  const rect=origin.getBoundingClientRect(), target=$('#total').getBoundingClientRect();
  const fly=document.createElement('div');
  fly.className='fly'; fly.innerHTML=imageOf(id);
  document.body.append(fly);
  const x=rect.x+rect.width/2-fly.offsetWidth/2,y=rect.y+rect.height/2-fly.offsetHeight/2;
  const tx=target.x+(target.width-fly.offsetWidth)/2, ty=target.y+(target.height-fly.offsetHeight)/2;
  motion(fly,[
    {transform:'translate('+x+'px,'+y+'px) scale(.7)'},
    {transform:'translate('+(x+(tx-x)*.3)+'px,'+(y*.4-60)+'px) rotate(-12deg)'},
    {transform:'translate('+tx+'px,'+ty+'px) scale(.1)',opacity:.3}
  ],600,{easing:'ease-in-out'}).finished.then(()=>{
    fly.remove(); motion($('#total'),[{scale:1},{scale:1.15},{scale:1}],300);
  });
}
function purchase(section,id,label='Add to order',style='') {
  $(section+' .purchase').innerHTML=money(dishes[id].price)+'<button class="cta '+style+'" data-add="'+id+'">'+label+'</button>';
}
document.addEventListener('click',e=>{
  if (!e.target.closest('#sections')) toggleNav(false);
  const link=e.target.closest('a[href^="#"]');
  if (link) {
    e.preventDefault();
    if(location.hash!==link.hash) history.replaceState(null,'',link.hash);
    go(link.hash.slice(1));
    return;
  }
  const btn=e.target.closest('[data-add]');
  if (btn) add({[btn.dataset.add]:1},btn);
});

function controls(selector,labels,select) {
  const el=$(selector+' .controls');
  const arrow=(i,s)=>'<button class="arrow" aria-label="'+s+'" data-index="'+i+'">'+(i===-1?'←':'→')+'</button>';
  el.innerHTML=arrow(-1,'Previous')+labels.map((name,i)=>'<button data-index="'+i+'">'+name+'</button>').join('')+arrow(labels.length,'Next');
  el.onclick=e=>{
    const btn=e.target.closest('button');
    if (!btn) return;
    let i=Number(btn.dataset.index);
    const step=btn.classList.contains('arrow')?(i===-1?-1:1):0;
    if(step) i=Number($('[aria-pressed=true]',el).dataset.index)+step;
    select((i+labels.length)%labels.length,step);
  };
}
function pressed(selector,index) {
  all(selector).forEach((btn,i)=>btn.setAttribute('aria-pressed',i===index));
}

const comboRoot=$('#combos');
const carousel=$('.carousel',comboRoot);
const comboSlides=hero.map((id,i)=>{
  const frame=document.createElement('div');
  frame.className='combo-frame';
  frame.dataset.slide=i;
  frame.hidden=i!==0;
  frame.innerHTML='<div class="combo-wall"></div><div class="billboard">'+draw(['DOUBLE','WHEEL','CRUNCH','THE LOT'][i])+
    '</div><div class="meal-stage">'+imageOf(id)+'</div>';
  const image=$('img',frame);
  if(i!==0) image.fetchPriority='low';
  carousel.append(frame);
  return {frame,image,wall:$('.combo-wall',frame),meal:$('.meal-stage',frame),title:$('.letters',frame)};
});
// Decode the next pictures during idle time. Keep the current meal in place
// until the requested one is ready, including after a browser cache eviction.
function prepare(slide){
  if (!slide.ready) {
    slide.image.loading='eager';
    slide.ready=slide.image.decode().catch(()=>{slide.ready=null;});
  }
  return slide.ready;
}
const idle=window.requestIdleCallback || (fn=>setTimeout(fn,120));
function warmSlide(i){
  if(i>=comboSlides.length) return;
  idle(()=>{
    if(active===0 && !document.hidden) prepare(comboSlides[i]).then(()=>warmSlide(i+1));
  });
}
let combo=0, requested=0, direction=1, switching=false;
function selectCombo(index){
  const item=dishes[hero[index]];
  combo=index;
  comboRoot.dataset.combo=index;
  $('h1',comboRoot).textContent='Bunzo Burger \u2014 '+item.name;
  $('.grams',comboRoot).innerHTML=grams(item.grams);
  $('.caption p',comboRoot).innerHTML='<strong>'+item.name+'.</strong> '+item.description;
  purchase('#combos',item.id);
  if(active===0) setTheme();
}
async function switchCombo(){
  if(switching) return;
  switching=true;
  try {
    while(requested!==combo) {
      const index=requested, next=comboSlides[index], old=comboSlides[combo];
      await prepare(next);
      if(index!==requested) continue;
      if(!next.image.naturalWidth){
        requested=combo;
        pressed('#combos .controls button:not(.arrow)',combo);
        say('Could not load that meal. Try again.');
        break;
      }
      carousel.append(next.frame);
      next.frame.hidden=false;
      selectCombo(index);
      if(active===0 && !reduced.matches && !document.hidden){
        sound();
        // Interpolate only the changing layers, keeping the shadows static.
        const timing={duration:510,easing:'linear'};
        const animations=[
          next.wall.animate([{opacity:0},{opacity:1,offset:.72},{opacity:1}],timing),
          old.meal.animate(Motion.slideFrames(direction,false,21),timing),
          next.meal.animate(Motion.slideFrames(direction,true,32),timing),
          old.title.animate(Motion.slideFrames(direction,false,6),timing),
          next.title.animate(Motion.slideFrames(direction,true,10),timing),
          motion($('.caption',comboRoot),[{transform:'translateY(10px)',opacity:.15},{transform:'none',opacity:1}],300)
        ];
        await Promise.allSettled(animations.map(a=>a.finished));
      }
      old.frame.hidden=true;
      old.ready=null;
    }
  } finally {switching=false;}
}
function showCombo(index,dir){
  const target=(index+hero.length)%hero.length;
  if(target===requested) return;
  direction=dir || Math.sign(target-requested);
  requested=target;
  pressed('#combos .controls button:not(.arrow)',requested);
  switchCombo();
}
controls('#combos',['Double','Wheel','Crunch','Lot'],showCombo);
swipe($('#combos .scene'),d=>showCombo(requested+d,d));
selectCombo(0);
pressed('#combos .controls button:not(.arrow)',0);
warmSlide(1);

let level=-1;
$('#burger h2').innerHTML=heading('Eleven|layers.|One of|a kind.');
$('.stack').innerHTML=layers.map((_,i)=>food('layer'+i)).join('');
$('.ingredients').innerHTML=layers.map(([name,g],i)=>'<button data-level="'+i+'">'+name+'<span>'+g+' g</span></button>').reverse().join('');
$('.ingredients').onclick=e=>{const btn=e.target.closest('button'); if(btn) go('burger',Number(btn.dataset.level)/10);};
$('.stack').onclick=()=>go('burger',Math.min(10,level+1)/10);
purchase('#burger','double','Add the Bunzo Double','red');
function stackTo(index) {
  if (level===index) return;
  const total=layers.slice(0,index+1).reduce((sum,l)=>sum+l[1],0);
  $('#burger .counter').innerHTML=draw(String(total))+' '+draw('g')+'<span class="sr">'+total+' grams</span>';
  $('#burger .caption p').innerHTML='<strong>'+layers[index][0]+'.</strong> '+layers[index][2];
  all('.ingredients button').forEach((btn,i)=>{
    btn.classList.toggle('future',10-i>index);
    btn.setAttribute('aria-pressed',10-i===index);
  });
  all('.stack .food').forEach((el,i)=>{
    el.classList.toggle('landed',i<=index);
    el.style.transitionDelay=(level+1<i && i<=index ? (i-level-1)*45:0)+'ms';
  });
  $('#burger .scene').classList.toggle('complete',index===10);
  if(level>=0 && active===1) sound(110+index*11);
  level=index;
}

let spread=-1;
$('.tabletop').innerHTML=food('fries')+food('burnt')+food('cola');
controls('#menu',menu.map(m=>m[0]),i=>go('menu',(i+1)/5));
swipe($('.binding'),d=>go('menu',(clamp(spread+d,0,4)+1)/5));
function turn(index) {
  if (spread===index) return;
  const [title,subtitle,ids]=menu[index], book=$('.book');
  const before=spread;
  spread=index;
  const row = id=>{
    const item=dishes[id];
    const veggie=['garden','fries','donuts','cola','lime','dips'].includes(id);
    return '<button class="dish '+(order[id]?'stamped':'')+'" data-add="'+id+'">'+imageOf(id)+
      '<span><strong><i class="'+(veggie?'veg':'')+'">'+(veggie?'●':'▲')+'</i> '+item.name+'</strong><small>'+item.description+'</small></span>'+
      '<span>'+money(item.price)+'<small>'+item.grams+' g</small></span></button>';
  };
  book.innerHTML='<div class="page left"><h2>'+type(title)+'</h2><div class="pop">'+imageOf(ids[0])+'</div><p>'+subtitle+'</p></div>'+
    '<div class="page right"><div class="folio"><b>'+title+'</b> Tap a dish to add it <span>'+type(index+1)+'</span></div>'+ids.map(row).join('')+'</div>';
  book.dataset.page=index;
  pressed('#menu .controls button:not(.arrow)',index);
  if (before!==-1 && active===2) {
    const forward=index>before;
    const page=$(forward?'.right':'.left',book);
    motion(mobile.matches?book:page,[{transform:'rotateY('+(forward?-100:100)+'deg)',opacity:.7},{transform:'rotateY(0deg)',opacity:1}],510);
    motion($('.pop'),[{transform:'rotateX(83deg)'},{transform:'rotateX(-9deg)'},{transform:'rotateX(0deg)'}],640);
    sound(235);
  }
}
turn(0);
$('.binding').insertAdjacentHTML('beforeend','<button class="cover" aria-label="Open menu">'+logo()+'<span>'+type('Menu')+'</span></button>');
$('.cover').onclick=()=>go('menu',.2);

let category=0;
$('.categories').innerHTML=range.map(([title,ids],i)=>'<button>'+imageOf(i===1?'loaded':i===2?'doubleMeal':ids[0])+type(title)+'</button>').join('');
function showRange(i) {
  category=i;
  $('#range').dataset.category=i;
  pressed('.categories button',i);
  $('.cards').innerHTML=range[i][1].map((id,k)=>{
    const item=dishes[id];
    const desc=id==='doubleMeal'?'Bunzo Double burger, fries, cola and ketchup.':item.description;
    return '<button class="card" data-add="'+id+'" style="--i:'+k+'">'+imageOf(id)+
      '<span class="card-name">'+type(item.name)+'</span><span class="card-description">'+desc+'</span>'+
      '<span class="card-price">'+(k===0?money(item.price):price(item.price))+'</span><small>'+fmt(item.grams)+' g</small>'+
      '<span class="plus">'+(order[id]||'+')+'</span></button>';
  }).join('');
  if(active===3) sound(270);
  setTheme();
}
all('.categories button').forEach((btn,i)=>btn.onclick=()=>showRange(i));

let pile=[];
$('#tray h2').innerHTML=type('Pile it up.');
$('.machine').insertAdjacentHTML('afterbegin',food('scaleBase'));
$('.choices').innerHTML=tray.map(id=>'<button data-pile="'+id+'">'+imageOf(id)+'<span>'+(id==='fries'?'Fries':dishes[id].name)+'</span><b>'+price(dishes[id].price)+'</b></button>').join('');
$('.choices').onclick=e=>{
  const btn=e.target.closest('button');
  if (!btn) return;
  const id=btn.dataset.pile;
  if (pile.length===24) {say('Pan full. Add the tray or clear it.'); return;}
  pile.push(id);
  const n=pile.length-1;
  const el=document.createElement('span');
  el.innerHTML=imageOf(id);
  el.style.left=[32,57,8,43,21,64,5][n%7]+'%';
  el.style.bottom=(n===0?1:Math.floor(n/3)*4+Math.sin(n)*1.4+1)+'%';
  el.style.zIndex=n;
  el.style.rotate=(n%3-1)*4+'deg';
  $('.pile').append(el);
  motion(el,[{translate:'0 -90vh'},{translate:'0 5%',offset:.68},{translate:'0 -10%',offset:.81},{translate:'0 0'}],560,{easing:'ease-in'});
  motion($('.pan'),[{translate:'0 0'},{translate:'0 5%'},{translate:'0 0'}],310,{delay:330});
  setTimeout(()=>sound(125),350);
  updateScale();
};
function updateScale() {
  const {grams:g,price:p,matches,original}=weigh(pile);
  const match=matches.at(-1);
  $('.weigh').innerHTML='<div>'+grams(g)+'</div><p>'+(match ? '<strong>That is '+dishes[match].name+'.</strong> You just saved '+price(original-p)+'.' : '')+'</p>';
  $('.cost').innerHTML=(match?'<s>'+price(original)+'</s> ':'')+money(p);
  $('.dial i').style.rotate=(g*.12)+'deg';
  $('.clear').disabled=$('#add-tray').disabled=!pile.length;
  $('.pile').style.scale=Math.min(1,1.15-pile.length*.021);
}
function clearTray() {pile=[]; $('.pile').replaceChildren(); updateScale();}
$('.clear').onclick=clearTray;
$('#add-tray').onclick=e=>{
  if(!pile.length || packing) return;
  add(weigh(pile).items,e.currentTarget); clearTray();
};
updateScale();

let pizzaIndex=0, angle=0, dragAngle, stretch=-1;
const pie=$('.pie');
function rotate(degrees) {
  angle=degrees;
  pie.style.rotate=angle+'deg';
  pie.setAttribute('aria-valuenow',Math.round((angle%360+360)%360)%360);
}
function pointerAngle(e) {
  const rect=$('.plate').getBoundingClientRect();
  return Math.atan2((e.clientY-rect.top)/rect.height-.5,(e.clientX-rect.left)/rect.width-.5)*180/Math.PI;
}
pie.onpointerdown=e=>{
  dragAngle=pointerAngle(e);
  pie.setPointerCapture(e.pointerId);
};
pie.onpointermove=e=>{
  if (!pie.hasPointerCapture(e.pointerId) || dragAngle===undefined) return;
  const next=pointerAngle(e);
  rotate(angle+next-dragAngle);
  dragAngle=next;
};
pie.onlostpointercapture=()=>dragAngle=undefined;
pie.onkeydown=e=>{
  if(!['ArrowLeft','ArrowRight'].includes(e.key)) return;
  e.preventDefault(); e.stopPropagation();
  rotate(angle+(e.key==='ArrowLeft'?-15:15));
};
function pull(p) {
  const cm=Math.round(p*40);
  if (cm===stretch) return;
  stretch=cm;
  $('.length').innerHTML=type(cm)+' cm';
  const y=p*19, x=p*5;
  $('.pull-slice',pie).style.transform='translate('+x+'%,'+y+'%) scale('+(1+p*.15)+')';
  let strands='';
  if (cm) for(let i=0;i<16;i++){
    const side = i%2?1:-1;
    const sy=53+(i%8)*4.7;
    const sx=50+(sy-50)*.414*side;
    const endX=sx+x+side*p*1.6;
    const endY=sy+y*.97;
    const middleX=(sx+endX)/2-side*p*(1+i%5);
    strands+='<path d="M'+sx+' '+sy+' Q'+middleX+' '+(sy+y*.9)+' '+endX+' '+endY+'" stroke-width="'+(.12+(i%5===0?.55:0))+'"/>';
  }
  $('.cheese').innerHTML=strands;
}
$('.toppings').innerHTML=pizzas.map(id=>'<button>'+food(id)+dishes[id].name+'</button>').join('');
function showPizza(i) {
  pizzaIndex=i;
  const id=pizzas[i];
  $('.pizza-heading h2').innerHTML=heading(dishes[id].name.replace(' ','|'));
  $('.pizza-heading p').textContent=dishes[id].description+' Grab it and spin it.';
  pie.dataset.topping=id;
  pressed('.toppings button',i);
  purchase('#pizza',id,'Add this pizza');
  if(active===5) {
    motion(pie,[{transform:'rotate(-45deg) scale(.7)',opacity:.3},{transform:'none',opacity:1}],490);
    sound();
  }
}
all('.toppings button').forEach((btn,i)=>btn.onclick=()=>showPizza(i));
showPizza(0); pull(0);

let deal=-1,dealTimer;
$('.deals').innerHTML=offers.map((_,i)=>'<button aria-label="Offer '+(i+1)+'">'+type(i+1)+'</button>').join('');
function timeDeal() {
  clearTimeout(dealTimer);
  if (active===6 && !reduced.matches && !document.hidden) dealTimer=setTimeout(()=>showOffer(deal+1),9000);
}
function showOffer(index) {
  const current=$('.posters .poster');
  deal=(index+offers.length)%offers.length;
  const [name,cost,old,description,,parts]=offers[deal];
  $('#offers').dataset.deal=deal;
  const colors=['#c52410','#0b673e','#efa208','#297eac','#f1a596'];
  const inks=['#ffeac1','#ffcb3a','#a2210a','#ffebc5','#7a190f'];
  const colorsFor=i=>'--paper:'+colors[i]+';--ink:'+inks[i];
  const words=name.toUpperCase().split(' ');
  const title=draw(words[0],1)+draw(words[1],-1);
  const next=document.createElement('div');
  next.className='poster deal'+deal;
  next.style.cssText=colorsFor(deal);
  next.innerHTML='<div class="bent">'+title+'</div><div class="circle"><s>'+price(old)+'</s>'+money(cost)+'</div><div class="lineup">'+parts.map(food).join('')+'</div>';
  $('.posters').replaceChildren(next);
  if(current && active===6 && !reduced.matches) {
    const edge=Array.from({length:51},(_,i)=>(50+2*Math.sin(i*.33)+Math.random()*1.6)+'% '+i*2+'%').join(',');
    for(const direction of [-1,1]) {
      const half=current.cloneNode(true), outer=direction===1?'100%':'0%';
      const rip=document.createElement('div');
      rip.className='rip';
      half.style.clipPath='polygon('+outer+' 0%,'+edge+','+outer+' 100%)';
      rip.append(half); $('.posters').append(rip);
      motion(rip,[{transform:'none'},{transform:'translate('+direction*5+'%,-2%) rotate('+direction*3+'deg)',offset:.38},
        {transform:'translate('+direction*82+'%,12%) rotate('+direction*17+'deg)'}],830,{easing:'cubic-bezier(.5,0,.35,1)'}).finished.then(()=>rip.remove());
    }
    sound(220);
  }
  $('#offers h2').innerHTML=type(name);
  $('#offers .caption p').innerHTML=description+' <strong>You keep '+price(old-cost)+'.</strong>';
  $('#offers .purchase').innerHTML='<button class="cta" data-add="deal'+deal+'">Add this offer</button>';
  all('.deals button').forEach((btn,i)=>{
    btn.style.cssText=colorsFor(i); btn.ariaPressed=String(i===deal);
  });
  timeDeal(); setTheme();
}
$('.tear').onclick=()=>showOffer(deal+1);
all('.deals button').forEach((btn,i)=>btn.onclick=()=>showOffer(i));
swipe($('#offers .scene'),d=>showOffer(deal+d));
showOffer(0);

let bite=3;
const photoPos=i=>[i%3,Math.floor(i/3)];
function photo(i,col=0,row=0,cols=1,rows=1) {
  const [x,y]=photoPos(i);
  return 'background-size:'+cols*300+'% '+rows*200+'%;background-position:'+(x*cols+col)*100/(cols*3-1)+'% '+(y*rows+row)*100/(rows*2-1)+'%';
}
$('.previews').innerHTML=bites.map((b,i)=>'<button aria-label="'+b[0].replace('|',' ')+'" style="'+photo(i)+'"></button>').join('');
$('.blocks').innerHTML='<i></i>'.repeat(30);
function showBite(index,x=3,y=2) {
  bite=(index+bites.length)%bites.length;
  const [name,id,desc]=bites[bite];
  $('#bites h2').innerHTML=heading(name);
  $('#bites .bite-heading p').innerHTML='<strong>'+dishes[id].name+'</strong> — '+desc;
  pressed('.previews button',bite);
  all('.blocks i').forEach((tile,i)=>{
    const col=i%6,row=Math.floor(i/6);
    const delay=Math.hypot(x-col,y-row)*58;
    const update=()=>tile.style.cssText=photo(bite,col,row,6,5);
    clearTimeout(tile.timer);
    if(active===7 && !reduced.matches){
      tile.timer=setTimeout(update,delay+200);
      motion(tile,[{transform:'rotateY(0)'},{transform:'rotateY(90deg) scale(.87)'},{transform:'rotateY(0)'}],400,{delay,easing:'ease-in-out'});
    } else update();
  });
  if(active===7) sound(260);
  purchase('#bites',id);
}
all('.previews button').forEach((btn,i)=>btn.onclick=()=>showBite(i));
$('.blocks').onclick=e=>{
  const i=all('.blocks i').indexOf(e.target);
  showBite(bite+1,i%6,Math.floor(i/6));
};
swipe($('.blocks'),d=>showBite(bite+d));
showBite(bite);

const checkout=$('#checkout'), orderScene=$('#order .scene');
$('.receipt-heading span').innerHTML=logo();
$('.bag').insertAdjacentHTML('beforeend',food('carrier'));
$('.package').insertAdjacentHTML('beforeend',food('cola'));
$('#checkout h2').innerHTML=heading('Where|does|it land?');
function receipt() {
  const {price:p,grams:g}=totals(order);
  const ids=Object.keys(order);
  $('.receipt-heading b').textContent='Your order';
  $('.receipt h2').textContent='';
  $('.lines').innerHTML=ids.length?ids.map(id=>{
    const item=dishes[id], count=order[id];
    return '<div class="line">'+imageOf(id)+'<span>'+item.name+'<small>'+fmt(item.grams*count)+' g</small></span>'+
      '<div><button data-dec="'+id+'" aria-label="Remove one '+item.name+'">−</button>'+count+
      '<button data-inc="'+id+'" aria-label="Add one '+item.name+'">+</button></div><b>'+price(item.price*count)+'</b></div>';
  }).join(''):'<div class="empty"><h3>Your bag is empty.</h3><a class="cta red" href="#menu">Explore the menu</a></div>';
  $('.receipt-total').innerHTML='<span>'+fmt(g)+' g of food</span>'+money(p);
  const submit=$('button[type=submit]',checkout);
  submit.disabled=!ids.length;
  submit.textContent='Place order, '+price(p);
  $('.bag-fill').innerHTML=ids.length ? imageOf(ids.at(-1))+food('lime') : food('fries')+food('lime');
}
$('.lines').onclick=e=>{
  const btn=e.target.closest('button');
  if (!btn||packing||packed) return;
  const {inc,dec}=btn.dataset, id=inc||dec;
  order[id]+=inc ? 1:-1;
  if(!order[id]) delete order[id];
  sound(260); refresh();
  $('.lines [data-'+(inc?'inc':'dec')+'="'+id+'"]')?.focus({preventScroll:true});
};
function mode(i) {
  pressed('.fulfil button',i);
  checkout.elements.address.disabled=i===1;
  checkout.elements.address.parentElement.hidden=i===1;
}
all('.fulfil button').forEach((btn,i)=>btn.onclick=()=>mode(i));
const pause=ms=>new Promise(r=>setTimeout(r,reduced.matches?5:ms));
checkout.onsubmit=async e=>{
  e.preventDefault();
  const ids=Object.keys(order);
  if(!ids.length||packing||packed) return;
  packing=true;
  const number=Math.floor(Math.random()*900)+100;
  checkout.reset();
  mode(0);
  const hasPizza=ids.some(id=>dishes[id].boxed);
  orderScene.classList.toggle('with-box',hasPizza);
  orderScene.classList.add('packing');
  $('.receipt h2').innerHTML=type('Packing...');
  $('.receipt-heading b').textContent='Order '+number;
  $('.lines').innerHTML=ids.map(id=>'<div class="line"><i></i><span>'+(order[id]>1?order[id]+' × ':'')+dishes[id].name+'</span><b>'+price(order[id]*dishes[id].price)+'</b></div>').join('');
  $('.bag-fill').replaceChildren();
  if (mobile.matches) go('order');
  await pause(550);
  const queue=ids.map((id,i)=>({id,i})).sort((a,b)=>Number(dishes[b.id].boxed)-Number(dishes[a.id].boxed));
  const duration=Math.max(175,Math.min(560,4800/ids.length));
  for (const {id,i} of queue) {
    const item=dishes[id];
    const box=item.boxed;
    const falling=document.createElement('div');
    falling.className='falling'+(box?' into-box':'');
    falling.innerHTML=box ? food(pizzas.includes(id)?id:'hot') : imageOf(id);
    $('.package').append(falling);
    await motion(falling,[{transform:'translateY(-110vh) rotate(25deg)'},{transform:box?'scaleY(.42)':'rotate(-7deg)'}],duration,{easing:'ease-in'}).finished;
    falling.remove();
    const row=all('.line')[i];
    row.classList.add('checked');
    $('.lines').scrollTop=Math.max(0,row.offsetTop-$('.lines').offsetTop-10);
    if(box) orderScene.classList.add('boxed');
    sound(150);
    await pause(110);
  }
  $('.seal').innerHTML='<b>SEALED BY BUNZO BURGER</b>'+type(number);
  orderScene.classList.add('sealed');
  await pause(660);
  $('.receipt h2').innerHTML=type('All packed.');
  orderScene.classList.add('packed');
  $('.lines').scrollTop=0;
  sound(520);
  packed=true; packing=false; order={}; refresh();
};
function resetCheckout() {
  packed=false;
  orderScene.classList.remove('packing','sealed','packed','boxed','with-box');
  $('.seal').replaceChildren();
  receipt();
}
$('#restart').onclick=()=>{resetCheckout(); go('combos');};

// Small fixed-step playground: gravity, floor restitution and pair collisions.
$('.giant').innerHTML='<svg viewBox="-2 0 296 109" fill="currentColor">'+logoTop+'</svg>';
const playground=$('.playground');
const pieces=['bucket','double','donuts','cola','lime','wings','fries','slice','crunch','garden','dips','nuggets'].map((id,i)=>{
  const el=document.createElement('button');
  el.ariaLabel='Toss '+dishes[id].name;
  el.innerHTML=food(id);
  playground.append(el);
  const radius=[6.8,7,5,3.8,3.8,6.8,6,4.3,6.3,5.5,5,4][i];
  el.style.width=2*radius+'%';
  const body={el,r:radius,x:7+i*7.75,y:-12-i*4,vx:0,vy:0,a:0,spin:0};
  function toss(dx=0) {
    body.vy=-.92-Math.random()*.65;
    body.vx=clamp(dx,-1.65,1.65)||Math.random()*1.7-.85;
    body.spin=body.vx*3;
    startPhysics();
  }
  el.onpointerenter=e=>{if(e.pointerType==='mouse'&&Math.abs(e.movementX)+Math.abs(e.movementY)>1) toss(e.movementX*.16);};
  el.onclick=()=>{toss(); sound(130);};
  return body;
});
let frame=0, lastTime=0, ticks=0, stopTime=0;
function startPhysics() {
  stopTime=performance.now()+3600;
  if(!frame && active===9) {
    lastTime=performance.now();
    frame=requestAnimationFrame(physics);
  }
}
function physics(time) {
  frame=0;
  if (active!==9 || document.hidden) return;
  const floor=playground.clientHeight/playground.clientWidth*100;
  if (reduced.matches) {
    for(const b of pieces) {
      b.y=floor-b.r*.82;
      b.el.style.transform='translate('+b.x+'vw,'+b.y+'vw) translate(-50%,-50%)';
    }
    return;
  }
  if(time-lastTime < 30) {frame=requestAnimationFrame(physics);return;}
  ticks+=Math.min(4,(time-lastTime)/16.67);
  lastTime=time;
  let moving=false;
  while(ticks>=1) {
    ticks--;
    for(const b of pieces) {
      b.vy+=.052; b.y+=b.vy; b.x+=b.vx; b.a+=b.spin;
      const bottom=floor-b.r*.82;
      if(b.y>=bottom){
        b.y=bottom; b.vy=Math.abs(b.vy)<.12?0:-b.vy*.39;
        b.vx*=.9; b.spin*=.84; b.a*=.86;
      }
      if(b.x<b.r||b.x>100-b.r) {b.vx*=-.7; b.x=clamp(b.x,b.r,100-b.r);}
      if(b.y<bottom-.05||Math.abs(b.vx)+Math.abs(b.vy)+Math.abs(b.a)>.04) moving=true;
    }
    for (let i=0;i<pieces.length;i++) for(let j=i+1;j<pieces.length;j++) {
      const a=pieces[i],b=pieces[j],dx=b.x-a.x,dy=b.y-a.y;
      const dist=Math.hypot(dx,dy)||.01, overlap=(a.r+b.r)*.73-dist;
      if(overlap<=0)continue;
      a.x-=dx/dist*overlap*.42; b.x+=dx/dist*overlap*.42;
      const impulse=Math.max(0,((a.vx-b.vx)*dx+(a.vy-b.vy)*dy)/dist)*.72;
      a.vx-=impulse*dx/dist; b.vx+=impulse*dx/dist;
      a.vy-=impulse*dy/dist; b.vy+=impulse*dy/dist;
    }
  }
  for(const b of pieces) b.el.style.transform='translate('+b.x+'vw,'+b.y+'vw) translate(-50%,-50%) rotate('+b.a+'deg)';
  if(moving && time<stopTime) frame=requestAnimationFrame(physics);
}

function setTheme() {
  const dark=(active===0&&combo===2)||active===1||(active===3&&category===1)||active===4||active===9||(active===6&&(deal===2||deal===4));
  $('header').classList.toggle('dark-ink',dark);
}
showRange(0); refresh();
// Mount image tiles only around the viewport. Distant sections retain their
// state and scroll height without decoding their backgrounds or compositing.
const proximity=new IntersectionObserver(entries=>{
  for(const {target,isIntersecting} of entries) target.classList.toggle('near',isIntersecting);
},{rootMargin:'25% 0px'});
sections.forEach(section=>proximity.observe(section));
let layout=[];
function measure(){
  layout=sections.map(el=>({
    top:el.offsetTop,
    distance:Math.max(1,el.offsetHeight-$('.scene',el).offsetHeight)
  }));
}
function sync() {
  const mid=scrollY+innerHeight*.5;
  const index=layout.findLastIndex(s=>s.top<=mid);
  if(index<0)return;
  const progress=clamp((scrollY-layout[index].top)/layout[index].distance);
  if(active!==index){
    active=index;
    all('#links a').forEach((link,i)=>{
      if(i===active)link.setAttribute('aria-current','location');
      else link.removeAttribute('aria-current');
    });
    sections.forEach((s,i)=>s.classList.toggle('active',i===active));
    setTheme(); timeDeal();
    if(active===9) startPhysics();
  }
  if(index===1) stackTo(Math.round(progress*10));
  if(index===2){
    const opened=progress>.035;
    if($('.binding').classList.contains('opened')!==opened) $('.binding').classList.toggle('opened',opened);
    if($('.cover').inert!==opened) $('.cover').inert=opened;
    if($('.book').inert===opened) $('.book').inert=!opened;
    turn(clamp(Math.round(progress*5)-1,0,4));
  }
  if(index===5) pull(progress);
}
// Native scroll events are already delivered at frame boundaries. Read the
// cached section geometry here without an extra RAF or a competing snap.
window.addEventListener('scroll',sync,{passive:true});
const dimensions=new ResizeObserver(()=>{measure();sync();});
sections.forEach(s=>dimensions.observe(s));
window.addEventListener('resize',()=>{measure();sync();});
document.addEventListener('visibilitychange',()=>{
  configureScroller();
  timeDeal();
  if(!document.hidden && active===9) startPhysics();
});
document.addEventListener('keydown',e=>{
  if(e.key==='Escape')toggleNav(false);
  if(e.target.matches('input')||$('dialog').open)return;
  const dir=e.key==='ArrowLeft'?-1:e.key==='ArrowRight'?1:0;
  if (!dir) return;
  const cycle=[
    ()=>showCombo(requested+dir,dir),()=>go('burger',clamp(level+dir,0,10)/10),
    ()=>go('menu',(clamp(spread+dir,0,4)+1)/5),()=>showRange((category+dir+3)%3),
    null,()=>showPizza((pizzaIndex+dir+3)%3),()=>showOffer(deal+dir),()=>showBite(bite+dir)
  ][active];
  if(cycle) {e.preventDefault();cycle();}
});
stackTo(0); measure(); sync(); intro();

