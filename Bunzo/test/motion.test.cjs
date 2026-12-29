const {test} = require('node:test');
const assert = require('node:assert/strict');
const {slideFrames,createScroller} = require('../motion.js');

test('hero slides move in either direction without overshoot or a change of layout',()=>{
  for(const dir of [-1,1]) for(const incoming of [true,false]) {
    const frames=slideFrames(dir,incoming,32);
    const positions=frames.map(frame=>{
      assert.deepEqual(Object.keys(frame),['opacity','transform']);
      return parseFloat(frame.transform.split('(')[1]);
    });
    assert.equal(frames[0].opacity, incoming?0:1);
    assert.equal(frames.at(-1).opacity, incoming?1:0);
    assert.equal(positions[0],incoming?dir*32:0);
    assert.equal(positions.at(-1),incoming?0:-dir*32);
    assert.ok(positions.slice(1).every((x,i)=>dir*(x-positions[i])<=0));
    assert.ok(Math.abs(positions.at(-1)-positions.at(-2))<.01);
  }
});

test('scroll ticks stop at rest, coalesce wheel events and skip idle time',t=>{
  const frames=new Map(),times=[];
  let id=0, engine;
  global.requestAnimationFrame=fn=>{frames.set(++id,fn);return id;};
  global.cancelAnimationFrame=key=>frames.delete(key);
  t.after(()=>{delete global.requestAnimationFrame;delete global.cancelAnimationFrame;});
  function tick(time){
    assert.equal(frames.size,1);
    const fn=frames.get(id);
    frames.delete(id);
    fn(time);
  }
  class FakeLenis{
    constructor(opts){engine=this;assert.equal(opts.autoRaf,false);}
    on(event,fn){assert.equal(event,'virtual-scroll');this.wake=fn;}
    scrollTo(top,{immediate}){this.isScrolling=immediate?false:'smooth';}
    raf(time){times.push(time);}
    destroy(){this.disposed=true;}
  }
  const scroll=createScroller(FakeLenis);
  scroll.to(4000,true);
  assert.equal(frames.size,0);
  scroll.to(4200,false);
  engine.wake();
  engine.wake();
  const now=performance.now();
  tick(now+16);
  engine.isScrolling=false;
  tick(now+32);
  assert.equal(frames.size,0);
  engine.wake();
  tick(now+60000);
  assert.ok(times.at(-1)-times.at(-2)<=48);
  scroll.to(4300,false);
  scroll.destroy();
  assert.ok(engine.disposed);
  assert.equal(frames.size,0);
});
