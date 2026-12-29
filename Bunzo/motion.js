'use strict';
const Motion = (() => {
  const lerp = (a,b,t) => a+(b-a)*t;
  // Sample the same curve for lettering and food. Web Animations interpolates
  // between these samples on its timeline, independent of the refresh rate.
  function slideFrames(direction, arriving, distance) {
    const start = arriving ? direction*distance : 0;
    const end = arriving ? 0 : -direction*distance;
    return Array.from({length:21},(_,i)=>{
      const t=i/20;
      const ease=1-(1-t)**4*(1+4*t);
      const opacity=arriving ? Math.min(1,t*1.8) : Math.max(0,1-t*2.4);
      return {opacity,transform:'translate3d('+lerp(start,end,ease)+'%,0,0)'};
    });
  }

  function createScroller(Lenis) {
    const engine=new Lenis({
      autoRaf:false, lerp:.115, smoothWheel:true, syncTouch:false,
      wheelMultiplier:1
    });
    // Advance a local clock only while scrolling. Exclude idle time and
    // bound long frames so the first tick after a pause cannot jump.
    let frame=0, previous=0, clock=1;
    engine.raf(clock);
    function tick(time) {
      frame=0;
      clock+=Math.max(1,Math.min(48,time-previous));
      previous=time;
      engine.raf(clock);
      if(engine.isScrolling==='smooth') frame=requestAnimationFrame(tick);
    }
    function wake(){
      if(frame) return;
      previous=performance.now();
      frame=requestAnimationFrame(tick);
    }
    engine.on('virtual-scroll',wake);
    return {
      to(top,immediate) {
        engine.scrollTo(top,{immediate,lerp:.135});
        if(engine.isScrolling==='smooth') wake();
      },
      destroy() {
        cancelAnimationFrame(frame);
        engine.destroy();
      }
    };
  }
  return {slideFrames,createScroller};
})();
if(typeof module!=='undefined') module.exports=Motion;

