import Lenis from './assets/lenis.mjs';
const gs=window.gsap,ST=window.ScrollTrigger,$=id=>document.getElementById(id),stage=$('stage'),story=$('story'),header=$('header');
const jam=$('jam-pack'),ketchup=$('ketchup-pack'),jamCap=$('jam-cap'),ketchupCap=$('ketchup-cap'),jamMouth=$('jam-mouth'),jamRim=$('jam-front-rim'),ketchupMouth=$('ketchup-mouth'),spoon=$('spoon'),scoop=$('spoon-jam'),toast=$('toast'),smear=$('jam-spread'),paratha=$('paratha'),swirl=$('ketchup-spread'),stream=$('pour-stream');
const jamLayer=$('jam-video-layer'),ketchupLayer=$('ketchup-video-layer'),jamV=$('jam-video'),ketchupV=$('ketchup-video'),videoWorld=document.querySelector('.world'),actionBg=document.querySelector('.action-bg'),jamMatte=$('jam-matte'),ketchupMatte=$('ketchup-matte');
const fruitJam=['orange','grapes','mango'].map($),fruitTomato=['tomato1','tomato2','tomato3'].map($),copies=[...document.querySelectorAll('[data-scene]')],pref=matchMedia('(prefers-reduced-motion: reduce)'),TOTAL=9.85;
let tl=null,controller=null,lenis=null,resizeTimer=null,scene='',sizes={},headingMotion=null,activeCopy=null;const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
const dims=(el,w,h)=>{el.style.width=`${Math.round(w)}px`;el.style.height=`${Math.round(h)}px`};
const place=(el,p)=>gs.set(el,{x:p.x,y:p.y,scale:p.s??1,rotation:p.r??0});
const move=(el,p,d,at,ease='power2.inOut')=>tl.to(el,{x:p.x,y:p.y,scale:p.s??1,rotation:p.r??0,duration:d,ease},at);
const show=(el,d,at)=>tl.to(el,{autoAlpha:1,duration:d,ease:'power1.out'},at),hide=(el,d,at)=>tl.to(el,{autoAlpha:0,duration:d,ease:'power1.in'},at);
const ratio=(el,fb)=>{const i=el.querySelector('img');return i?.naturalWidth?i.naturalHeight/i.naturalWidth:fb};
function goTo(name){const t=name==='ketchup'?5.5:0,y=story.getBoundingClientRect().top+scrollY+(story.offsetHeight-stage.offsetHeight)*t/TOTAL;if(lenis&&!pref.matches)lenis.scrollTo(y,{duration:1.15});else scrollTo({top:y,behavior:pref.matches?'instant':'smooth'});history.replaceState(null,'',`#${name}`)}
function actualPoint(el,lx,ly){const x=Number(gs.getProperty(el,'x')),y=Number(gs.getProperty(el,'y')),r=Number(gs.getProperty(el,'rotation'))*Math.PI/180,s=Number(gs.getProperty(el,'scaleX'));return{x:x+s*(lx*Math.cos(r)-ly*Math.sin(r)),y:y+s*(lx*Math.sin(r)+ly*Math.cos(r))}}
function alignPour(){if(!sizes.kh)return;const a=actualPoint(ketchup,0,-sizes.kh*.45),b=actualPoint(paratha,0,-sizes.ph*.08),dx=b.x-a.x,dy=b.y-a.y,len=Math.hypot(dx,dy);stream.style.left=`${a.x}px`;stream.style.top=`${a.y}px`;stream.style.width=`${Math.max(18,Math.min(40,sizes.W*.033))}px`;stream.style.height=`${len+4}px`;stream.style.transform=`translateX(-50%) rotate(${-Math.atan2(dx,dy)*180/Math.PI}deg)`;}
// Seek to the latest requested video frame, rather than playing footage.
// Seeking may be asynchronous; queue only the newest target and resume on seeked.
const sceneVideos=[jamV,ketchupV],videoState=new Map(sceneVideos.map(video=>[video,{target:null,actual:null,failed:false}]));
function flushVideo(v){const q=videoState.get(v);if(!q||q.failed||q.target===null||v.readyState<1||v.seeking)return;
 const goal=Math.max(0,Math.min((v.duration||10)-1/24,q.target));
 if(Math.abs(v.currentTime-goal)<.021)return;
 try{v.currentTime=goal;q.actual=goal}catch(_){}
}
sceneVideos.forEach(v=>{v.muted=true;v.pause();['loadedmetadata','loadeddata','seeked','canplay'].forEach(e=>v.addEventListener(e,()=>flushVideo(v)));const fail=()=>{videoState.get(v).failed=true;stage.classList.add('footage-error');if(tl)scrubFootage(tl.time())};v.addEventListener('error',fail);v.querySelector('source')?.addEventListener('error',fail)});
// 150 exact source-video frames per 10-second scene at 15fps. A small,
 // complete image atlas guarantees immediate reverse/forward rendering and the
 // current group of high-res atlas frames replaces it when ready.
 const FRAME_RATE=15,FRAME_COUNT=150,FRAME_W=960,FRAME_H=540,HI_COLS=3,HI_ROWS=3,HI_N=9,LOW_COLS=10,LOW_W=320,LOW_H=180;
 const renderers=new Map();
 function createSequence(name,layer,video){
  const canvas=$(name+'-frames'),ctx=canvas.getContext('2d',{alpha:false}),hi=new Map(),low=new Image();
  const q={name,layer,video,canvas,ctx,hi,low,frame:0,last:-1,lastQuality:'',lowReady:false,lowFailed:false,failed:false,active:false,direction:1};
  const draw=()=>{if(!q.active||!ctx)return;const frame=q.frame,group=Math.floor(frame/HI_N),hiImg=hi.get(group);let image,cell,w,h,cols,quality;
   if(hiImg?.ready){image=hiImg.image;cell=frame%HI_N;w=FRAME_W;h=FRAME_H;cols=HI_COLS;quality='high'}
   else if(q.lowReady){image=low;cell=frame;w=LOW_W;h=LOW_H;cols=LOW_COLS;quality='low'}
   else return;
   if(q.last===frame&&q.lastQuality===quality)return;
   try{ctx.drawImage(image,(cell%cols)*w,Math.floor(cell/cols)*h,w,h,0,0,FRAME_W,FRAME_H);q.last=frame;q.lastQuality=quality;layer.dataset.frame=String(frame);layer.dataset.quality=quality}
   catch(_){}
  };
  function high(group){if(group<0||group>=Math.ceil(FRAME_COUNT/HI_N)||hi.has(group))return;
   const image=new Image();image.decoding='async';const item={image,ready:false};hi.set(group,item);
   image.onload=()=>{item.ready=true;draw()};image.onerror=()=>{item.failed=true};image.src='assets/sequences/'+name+'-'+String(group).padStart(2,'0')+'.webp';
  }
  function trim(group){for(const [index,item] of hi)if(Math.abs(index-group)>1){item.image.onload=null;item.image.onerror=null;hi.delete(index)}}
  q.render=(seconds,active)=>{const frame=Math.round(clamp(seconds,0,9.95)*FRAME_RATE);q.direction=frame>=q.frame?1:-1;q.frame=Math.min(FRAME_COUNT-1,frame);q.active=active;
   if(!active)return;const group=Math.floor(q.frame/HI_N);trim(group);high(group);high(group+q.direction);high(group-q.direction);draw();
   if(q.lowFailed&&!hi.get(group)?.ready){if(!layer.classList.contains('use-video')){layer.classList.add('use-video');video.preload='auto';video.load()}seekClip(video,seconds)}else layer.classList.remove('use-video');
  };
  low.decoding='async';low.onload=()=>{q.lowReady=true;draw()};low.onerror=()=>{q.lowFailed=true;if(q.active)q.render(q.frame/FRAME_RATE,true)};low.src='assets/sequences/'+name+'-low.webp';
  high(0);return q;
 }
 renderers.set(jamV,createSequence('jam',jamLayer,jamV));renderers.set(ketchupV,createSequence('ketchup',ketchupLayer,ketchupV));
 function seekClip(v,seconds){const q=videoState.get(v);q.target=Math.round(clamp(seconds,0,9.95)*24)/24;flushVideo(v)}
function mapClip(t,stops){for(let i=1;i<stops.length;i++){const a=stops[i-1],b=stops[i];if(t<=b[0])return a[1]+(b[1]-a[1])*clamp((t-a[0])/(b[0]-a[0]))}return stops.at(-1)[1]}
function scrubFootage(t){
 const jamActive=t>=.78&&t<=4.90,ketchupActive=t>=5.77&&t<=8.58;
 renderers.get(jamV).render(mapClip(t,[[.90,0],[1.95,3],[3.18,6],[4.60,9.72]]),jamActive);
 renderers.get(ketchupV).render(mapClip(t,[[5.92,0],[6.76,2.30],[7.85,6.6],[8.23,9.60]]),ketchupActive);
 const active=jamActive?jamV:ketchupActive?ketchupV:null;const failed=!!active&&renderers.get(active).lowFailed&&videoState.get(active).failed;stage.dataset.footageFallback=String(failed);stage.dataset.actionTone=t>=5.89&&t<8.42&&!failed?'warm':'default';if(failed&&active===ketchupV)header.classList.add('on-dark');
 stage.dataset.jamVideo=String(renderers.get(jamV).last);stage.dataset.ketchupVideo=String(renderers.get(ketchupV).last);
}
function state(){if(!tl)return;const t=tl.time();let n='intro';if(t>=.98)n='open';if(t>=1.99)n='scoop';if(t>=3.22)n='spread';if(t>=5.12)n='ketchup';if(t>=6.02)n='uncap';if(t>=6.8)n='pour';if(t>=8.51)n='final';if(scene!==n){const first=!scene;scene=n;stage.dataset.scene=n;copies.forEach(c=>c.setAttribute('aria-hidden',String(c.dataset.scene!==n)));switchHeading(n,first)}header.classList.toggle('on-dark',t>=4.96&&t<5.89);document.querySelectorAll('nav [data-go]').forEach(a=>{if(a.dataset.go===(t>=4.96?'ketchup':'jam'))a.setAttribute('aria-current','page');else a.removeAttribute('aria-current')});header.classList.toggle('at-footer',story.getBoundingClientRect().bottom<stage.offsetHeight*.8);alignPour();scrubFootage(t)}
// Headline changes are short, interruptible transitions triggered by scene ID.
 // They finish even if a visitor stops scrolling halfway through a chapter change.
 // Every animated <b> travels only inside its own non-overlapping mask.
 function switchHeading(name,immediate=false){
  const next=copies.find(c=>c.dataset.scene===name);if(!next)return;
  if(next===activeCopy&&!immediate)return;
  const outgoing=activeCopy,dir=outgoing&&copies.indexOf(next)<copies.indexOf(outgoing)?-1:1;
  headingMotion?.kill();headingMotion=null;
  const rows=c=>c.querySelectorAll('.headline-line>b'),details=c=>c.querySelectorAll('.eyebrow,.description');
  const reveal=()=>{
   gs.set(copies.filter(c=>c!==next),{autoAlpha:0});
   gs.set(next,{autoAlpha:1});gs.set(rows(next),{yPercent:0,opacity:1});gs.set(details(next),{autoAlpha:1,y:0});
  };
  activeCopy=next;
  if(immediate||pref.matches||!outgoing){reveal();return}
  gs.set(copies.filter(c=>c!==outgoing&&c!==next),{autoAlpha:0});
  gs.set(next,{autoAlpha:0});gs.set(rows(next),{yPercent:dir*110,opacity:0});gs.set(details(next),{autoAlpha:0,y:dir*7});
  const canExit=Number(gs.getProperty(outgoing,'opacity'))>.01,enterAt=canExit?.205:0;
  headingMotion=gs.timeline({onComplete:()=>{if(activeCopy===next)reveal()}});
  if(canExit){
   headingMotion.to(rows(outgoing),{yPercent:-dir*110,opacity:0,duration:.18,stagger:.025,ease:'power2.in'},0);
   headingMotion.to(details(outgoing),{autoAlpha:0,y:-dir*6,duration:.13,ease:'power1.in'},0);
  }
  headingMotion.set(outgoing,{autoAlpha:0},enterAt);
  headingMotion.set(next,{autoAlpha:1},enterAt);
  headingMotion.to(rows(next),{yPercent:0,opacity:1,duration:.32,stagger:.055,ease:'power3.out'},enterAt);
  headingMotion.to(details(next),{autoAlpha:1,y:0,duration:.24,stagger:.035,ease:'power2.out'},enterAt+.055);
 }
function build(){if(!gs||!ST)return;if(controller)controller.kill(false);if(tl)tl.kill();headingMotion?.kill();headingMotion=null;activeCopy=null;scene='';
 const W=stage.clientWidth,H=stage.clientHeight,M=W<=700,jh=M?Math.min(H*.47,W*1.03):Math.min(H*.59,W*.38),jw=jh*467/787,kh=M?Math.min(H*.53,W*1.31):Math.min(H*.68,W*.47),kw=kh*317/1005,sw=M?W*.65:Math.min(W*.29,H*.54),sh=sw*ratio(spoon,.6),tw=M?W*.65:Math.min(W*.41,H*.64),th=tw*ratio(toast,.76),pw=M?W*.68:Math.min(W*.43,H*.70),ph=pw*ratio(paratha,.75);sizes={W,H,M,jh,jw,kh,kw,sw,sh,tw,th,pw,ph};
 const p=(x,y,s=1,r=0)=>({x:x*W,y:y*H,s,r}),J0=p(M?.50:.73,M?.64:.54,1,-8),JO=p(M?.42:.665,M?.64:.60,1,0),JP=p(M?.22:.48,M?.645:.72,M?.48:.65),K0=p(M?.50:.73,M?.63:.54,1,7),KO=p(M?.49:.70,M?.63:.57),KP=p(M?.40:.595,M?.54:.45,M?Math.min(.59,W*.59/kh):.73,102),KU=p(M?.27:.49,M?.645:.73,M?.59:.62),T=p(M?.69:.72,M?.69:.705),P=p(M?.67:.77,M?.79:.77),JE=p(M?.225:.31,M?.59:.64,M?.47:.50),KE=p(M?.75:.65,M?.64:.71,M?.40:.43),TE=p(M?.25:.235,M?.80:.79,M?.67:.67),PE=p(M?.75:.78,M?.80:.79,M?.63:.67);
 if(!M){JP.x=Math.min(JP.x,T.x-tw*.5-jw*JP.s*.5-Math.max(25,Math.min(75,W*.033)));JE.x=TE.x+tw*TE.s*.5+jw*JE.s*.5+Math.max(16,Math.min(30,W*.017));}
 // Match the visible product bases, not their centers. Asset alpha bounds
 // (50% opacity): jar last opaque row 786/787, bottle 1003/1005.
 const visibleBase=(boxW,boxH,assetW,assetH,opaqueEnd,scale)=>Math.min(Math.round(boxH),Math.round(boxW)*assetH/assetW)*(opaqueEnd/assetH-.5)*scale;
 JE.y=KE.y+visibleBase(kw,kh,317,1005,1003,KE.s)-visibleBase(jw,jh,467,787,786,JE.s);

 function atSpoon(x,y,r=0,s=1){const a=r*Math.PI/180,lx=-sw*.275*s,ly=sh*.226*s;return{x:x-lx*Math.cos(a)+ly*Math.sin(a),y:y-lx*Math.sin(a)-ly*Math.cos(a),r,s}}
 const mouth={x:JO.x,y:JO.y-jh*.3735},SE=atSpoon(mouth.x+W*.10,mouth.y-H*(M?.075:.13),-6,M?.84:1),SA=atSpoon(mouth.x+W*.045,mouth.y-H*.035,-13,M?.84:1),SD=atSpoon(mouth.x,mouth.y+jh*.027,-18,M?.84:1),SL=atSpoon(mouth.x+W*.045,mouth.y-H*(M?.07:.12),-9,M?.84:1),ST1=atSpoon(T.x-tw*.16,T.y-th*.14-H*.09,6,M?.58:.81),ST2=atSpoon(T.x-tw*.16,T.y-th*.11,7,M?.58:.81),ST3=atSpoon(T.x+tw*(M?.02:.095),T.y-th*.05,10,M?.58:.81),ST4=atSpoon(T.x+tw*.02,T.y-H*.18,-2,M?.58:.81);
 [[jam,jw,jh],[ketchup,kw,kh],[jamRim,jw*.84,jh*.165],[spoon,sw,sh],[toast,tw,th],[paratha,pw,ph],[$('jam-shadow'),jw*1.45,Math.max(24,jh*.12)],[$('ketchup-shadow'),kw*1.85,Math.max(24,kh*.12)]].forEach(a=>dims(...a));
 const fj=[{p:p(M?.20:.57,M?.54:.37,1,-12),w:M?W*.25:Math.min(W*.15,H*.24)},{p:p(M?.82:.87,M?.50:.28,1,9),w:M?W*.24:Math.min(W*.15,H*.25)},{p:p(M?.80:.865,M?.79:.77,1,-8),w:M?W*.23:Math.min(W*.13,H*.22)}],fk=[{p:p(M?.23:.60,M?.50:.36,1,-10),w:M?W*.25:Math.min(W*.15,H*.24)},{p:p(M?.79:.88,M?.51:.27,1,13),w:M?W*.24:Math.min(W*.14,H*.23)},{p:p(M?.80:.87,M?.79:.76,1,4),w:M?W*.25:Math.min(W*.15,H*.24)}];
 [...fruitJam,...fruitTomato].forEach((e,i)=>{const f=i<3?fj[i]:fk[i-3];dims(e,f.w,e.naturalWidth?f.w*e.naturalHeight/e.naturalWidth:f.w)});
 gs.set(stage,{autoAlpha:1});gs.set(videoWorld,{autoAlpha:1});gs.set([jamLayer,ketchupLayer,actionBg,jamMatte,ketchupMatte],{autoAlpha:0});gs.set('.layer',{xPercent:-50,yPercent:-50,autoAlpha:0,scale:1,rotation:0});gs.set('.scene-copy',{autoAlpha:0});gs.set('.scene-copy h1 b,.scene-copy h2 b',{yPercent:0,opacity:1});gs.set('.scene-copy .eyebrow,.scene-copy .description',{autoAlpha:1,y:0});gs.set('.scene-copy[data-scene="intro"]',{autoAlpha:1});gs.set([jamCap,ketchupCap],{x:0,y:0,scale:1,rotation:0,autoAlpha:1});gs.set([jamMouth,ketchupMouth,scoop],{autoAlpha:0});gs.set(smear,{autoAlpha:0,clipPath:'inset(0 100% 0 0)'});gs.set(swirl,{autoAlpha:0,clipPath:'ellipse(0% 0% at 50% 50%)'});gs.set(stream,{autoAlpha:0,clipPath:'inset(0 0 100% 0)'});gs.set(['.ketchup-bg','.final-bg','#ghost-ketchup'],{autoAlpha:0});gs.set('#ghost-jam',{autoAlpha:.8,x:0,y:0});
 place(jam,J0);gs.set(jam,{autoAlpha:1});place($('jam-shadow'),{x:J0.x,y:J0.y+jh*.47,s:1,r:0});gs.set($('jam-shadow'),{autoAlpha:.72});fruitJam.forEach((f,i)=>{place(f,fj[i].p);gs.set(f,{autoAlpha:1})});fruitTomato.forEach((f,i)=>place(f,{...fk[i].p,s:.8}));place(ketchup,{...K0,x:W*.83,s:.78,r:12});place($('ketchup-shadow'),{x:K0.x,y:K0.y+kh*.48,s:1,r:0});place(toast,{...T,y:H*.96,s:.88});place(paratha,{...P,y:H*.96,s:.9});place(spoon,SE);place(jamRim,{x:mouth.x,y:mouth.y,s:1,r:0});gs.set(spoon,{zIndex:26});gs.set(jamRim,{autoAlpha:0});
 tl=gs.timeline({paused:true,defaults:{ease:'none'},onUpdate:state});
 // Single persistent product story: lid, spoon, spread, tilt, and pour.
 move(jam,{...J0,r:-3,y:J0.y-H*.025},.78,0);fruitJam.forEach((f,i)=>move(f,{...fj[i].p,x:fj[i].p.x+(i===0?-1:1)*W*.025,y:fj[i].p.y-H*.03,r:fj[i].p.r+(i%2?6:-5)},.8,0));tl.to('#ghost-jam',{x:-W*.07,y:H*.05,duration:1.05},0);
 move(jam,JO,.52,.78);tl.to('#jam-shadow',{x:JO.x,y:JO.y+jh*.48,duration:.52},.78);fruitJam.forEach((f,i)=>tl.to(f,{x:fj[i].p.x+(i===0?-1:1)*W*.075,y:fj[i].p.y-H*.08,rotation:fj[i].p.r+15,autoAlpha:0,duration:.55,ease:'power2.in'},.82+i*.06));hide('#ghost-jam',.42,.88);
 show(jamMouth,.22,1.23);tl.to(jamCap,{x:-jw*(M?.17:.48),y:-jh*(M?.20:.27),rotation:M?-20:-32,duration:.54,ease:'power2.inOut'},1.23);tl.to(jamCap,{x:-jw*(M?.13:.77),y:jh*(M?.99:.84),scale:M?.55:1,rotation:-7,duration:.42,ease:'power2.inOut'},1.76);
 show(spoon,.24,1.60);move(spoon,SA,.38,1.61);move(spoon,SD,.35,1.98);show(jamRim,.10,2.12);show(scoop,.16,2.34);move(spoon,SL,.48,2.39);hide(jamRim,.12,2.63);
 move(jam,JP,.56,2.91);tl.to('#jam-shadow',{x:JP.x,y:JP.y+jh*JP.s*.49,scale:.72,duration:.56},2.91);show(toast,.35,3);move(toast,T,.57,3);move(spoon,ST1,.62,2.92);move(spoon,ST2,.28,3.54);show(smear,.14,3.80);tl.to(smear,{clipPath:'inset(0 72% 0 0)',duration:.18,ease:'power1.out'},3.81);hide(scoop,.25,3.84);move(spoon,ST3,.56,3.84);tl.to(smear,{clipPath:'inset(0 0% 0 0)',duration:.56,ease:'power1.inOut'},3.84);move(spoon,ST4,.33,4.39);hide(spoon,.26,4.49);
 tl.to('.ketchup-bg',{autoAlpha:1,duration:.76,ease:'power1.inOut'},4.70);tl.to(jam,{x:JP.x-W*.12,y:JP.y+H*.035,rotation:-5,autoAlpha:0,duration:.19,ease:'power2.in'},4.68);tl.to(toast,{x:T.x-W*.18,y:T.y+H*.055,autoAlpha:0,duration:.13,ease:'power2.in'},4.76);hide($('jam-shadow'),.16,4.68);
 show(ketchup,.47,4.92);move(ketchup,K0,.73,4.92);show($('ketchup-shadow'),.50,5);tl.to('#ghost-ketchup',{autoAlpha:.86,duration:.42},5.04);fruitTomato.forEach((f,i)=>{show(f,.43,5.05+i*.09);move(f,fk[i].p,.55,5.06+i*.09)});
 move(ketchup,KO,.52,5.85);fruitTomato.forEach((f,i)=>tl.to(f,{x:fk[i].p.x+(i===0?-1:1)*W*.055,y:fk[i].p.y-H*.07,autoAlpha:0,duration:.40,ease:'power1.in'},5.90+i*.06));hide('#ghost-ketchup',.45,5.91);tl.to('#ketchup-shadow',{x:KO.x,y:KO.y+kh*.48,duration:.52},5.85);show(ketchupMouth,.19,6.24);tl.to(ketchupCap,{x:kw*.32,y:-kh*.15,rotation:30,duration:.50,ease:'power2.inOut'},6.23);hide(ketchupCap,.19,6.66);
 move(ketchup,KP,.63,6.65);hide($('ketchup-shadow'),.36,6.60);show(paratha,.38,6.66);move(paratha,P,.55,6.65);tl.to(stream,{autoAlpha:1,clipPath:'inset(0 0 0% 0)',duration:.30,ease:'power1.out'},7.22);tl.to(swirl,{autoAlpha:1,clipPath:'ellipse(15% 15% at 50% 50%)',duration:.25,ease:'power1.out'},7.43);tl.to(swirl,{clipPath:'ellipse(75% 75% at 50% 50%)',duration:.61,ease:'power1.inOut'},7.57);tl.to(stream,{clipPath:'inset(100% 0 0 0)',autoAlpha:0,duration:.22,ease:'power1.in'},8.04);move(ketchup,KU,.57,8.10);
 tl.to('.final-bg',{autoAlpha:1,duration:.75,ease:'power1.inOut'},8.25);move(ketchup,KE,.61,8.49);move(paratha,PE,.65,8.46);tl.set(jam,{x:JE.x-W*.13,y:JE.y+H*.07,rotation:-7,scale:.40},8.45);show(jam,.58,8.47);move(jam,JE,.68,8.47);tl.to(jamCap,{x:0,y:0,scale:1,rotation:0,autoAlpha:1,duration:.55,ease:'power2.inOut'},8.51);hide(jamMouth,.18,8.94);tl.set(toast,{x:TE.x-W*.12,y:TE.y+H*.08,rotation:-6,scale:.56},8.45);show(toast,.55,8.48);move(toast,TE,.66,8.48);tl.set(ketchupCap,{x:0,y:-kh*.11,rotation:0},8.47);show(ketchupCap,.25,8.56);tl.to(ketchupCap,{x:0,y:0,rotation:0,duration:.42,ease:'power2.inOut'},8.66);hide(ketchupMouth,.18,8.92);tl.to({v:0},{v:1,duration:.5},TOTAL-.5);
 // Crossfade the original hero into one continuous clip per food action.
 // The old artwork world remains completely hidden throughout the physical action.
 hide(videoWorld,.24,.76);show(actionBg,.40,.76);show(jamMatte,.40,.76);show(jamLayer,.32,.90);
 hide(jamLayer,.32,4.57);hide(actionBg,.42,4.66);hide(jamMatte,.42,4.66);show(videoWorld,.32,4.92);
 hide(videoWorld,.24,5.78);show(actionBg,.43,5.78);show(ketchupMatte,.43,5.78);show(ketchupLayer,.30,5.92);
 hide(ketchupLayer,.31,8.21);hide(actionBg,.45,8.25);hide(ketchupMatte,.45,8.25);show(videoWorld,.32,8.50);
 const stops=[0,.60,1.78,2.88,4.35,5.60,6.62,7.56,8.06,9.34],closest=t=>stops.reduce((a,b)=>Math.abs(b-t)<Math.abs(a-t)?b:a);
 if(pref.matches){controller=ST.create({trigger:story,start:'top top',end:'bottom bottom',onUpdate:self=>{tl.time(closest(self.progress*TOTAL));state()}})}else{controller=ST.create({trigger:story,start:'top top',end:'bottom bottom',animation:tl,scrub:.5,onUpdate:state});}ST.refresh();const percent=clamp(-story.getBoundingClientRect().top/Math.max(1,story.offsetHeight-stage.offsetHeight));if(pref.matches)tl.time(closest(percent*TOTAL));else tl.progress(percent);state();document.documentElement.dataset.story='ready';
}
function opening(){const loader=$('intro-loader'),mark=$('loader-mark'),target=document.querySelector('.header .wordmark');const clear=()=>{document.documentElement.classList.remove('has-loader');loader?.remove()};if(pref.matches||!loader||!mark||!target||!document.documentElement.classList.contains('has-loader')){clear();return}const a=mark.getBoundingClientRect(),b=target.getBoundingClientRect(),dx=b.left+b.width/2-a.left-a.width/2,dy=b.top+b.height/2-a.top-a.height/2;const intro=gs.timeline({onComplete:clear});intro.fromTo(mark,{autoAlpha:0,scale:.78},{autoAlpha:1,scale:1,duration:.46,ease:'power2.out'},0);intro.to('.loader-progress',{autoAlpha:0,duration:.22},.62);intro.to(loader,{'--loader-bg':0,duration:.65,ease:'power2.inOut'},.74);intro.to(mark,{x:dx,y:dy,scaleX:b.width/a.width,scaleY:b.height/a.height,duration:.84,ease:'power3.inOut'},.62);intro.fromTo('.header nav,.header .brand-caption,.header .concept',{autoAlpha:0,y:-8},{autoAlpha:1,y:0,duration:.4,stagger:.05,ease:'power2.out'},1.12)}
async function init(){if(!gs||!ST){document.documentElement.dataset.story='unavailable';return}gs.registerPlugin(ST);await Promise.all([...document.images].map(i=>i.decode().catch(()=>{})));await document.fonts.ready;if(!pref.matches){lenis=new Lenis({smoothWheel:true,syncTouch:false,autoRaf:false,duration:1});lenis.on('scroll',ST.update);gs.ticker.add(t=>lenis?.raf(t*1000));gs.ticker.lagSmoothing(0)}build();opening();new ResizeObserver(()=>{clearTimeout(resizeTimer);resizeTimer=setTimeout(build,150)}).observe(stage);pref.addEventListener('change',()=>{if(pref.matches&&lenis){lenis.destroy();lenis=null}build()});document.querySelectorAll('[data-go]').forEach(a=>a.addEventListener('click',e=>{e.preventDefault();goTo(a.dataset.go)}));window.addEventListener('scroll',()=>header.classList.toggle('at-footer',story.getBoundingClientRect().bottom<stage.offsetHeight*.8),{passive:true});if(location.hash==='#ketchup')setTimeout(()=>goTo('ketchup'),100);window.kissanPrototype={seek(t){const y=story.getBoundingClientRect().top+scrollY+(story.offsetHeight-stage.offsetHeight)*clamp(t/TOTAL);if(lenis)lenis.scrollTo(y,{immediate:true});else scrollTo(0,y);ST.update();tl.time(clamp(t,0,TOTAL));state()},state(){return{time:tl?.time(),scene,viewport:[innerWidth,innerHeight],pageWidth:document.documentElement.scrollWidth,frames:[...renderers.values()].map(q=>({name:q.name,target:q.frame,drawn:q.last,quality:q.lastQuality,lowReady:q.lowReady,active:q.active,opacity:getComputedStyle(q.layer).opacity})),videos:sceneVideos.map(v=>({id:v.id,time:v.currentTime,target:videoState.get(v)?.target,duration:v.duration,ready:v.readyState,seeking:v.seeking,error:v.error?.message||null,opacity:getComputedStyle(v).opacity})),assets:[...document.images].map(i=>({src:i.getAttribute('src'),ok:i.complete&&i.naturalWidth>0})),reduced:pref.matches,total:TOTAL}}};}
init();
