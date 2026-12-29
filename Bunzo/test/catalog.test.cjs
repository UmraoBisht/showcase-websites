const {test} = require('node:test');
const assert = require('node:assert/strict');
const {readFileSync, existsSync} = require('node:fs');
const {dishes,hero,pizzas,range,menu,layers,offers,bites,tray,totals,weigh} = require('../catalog.js');

test('the catalog has all of the reachable dishes and the correct section counts',()=>{
  assert.equal(hero.length,4);
  assert.equal(pizzas.length,3);
  assert.equal(menu.length,5);
  assert.deepEqual(range.map(([,ids])=>ids.length),[6,6,6]);
  assert.equal(offers.length,5);
  assert.equal(bites.length,6);
  for(const id of [...hero,...pizzas,...range.flatMap(x=>x[1]),...menu.flatMap(x=>x[2]),...tray,
      ...bites.map(x=>x[1]),...offers.flatMap(x=>x[5])]){
    assert.ok(dishes[id]?.price>0 && dishes[id].grams>0,id);
  }
});
test('burger weights match both stages of the reference',()=>{
  assert.equal(layers.length,11);
  const grams=rows=>rows.reduce((sum,[,g])=>sum+g,0);
  assert.equal(grams(layers.slice(0,6)),330);
  assert.equal(grams(layers),486);
  assert.equal(grams(layers),dishes.double.grams);
});
test('tray applies the most valuable matching combo and retains the other items',()=>{
  const pile=['double','bucket','wings','nuggets','cola','fries','cola','donuts'];
  const result=weigh(pile);
  assert.deepEqual(result.items,{crunchMeal:1,double:1,cola:1,donuts:1});
  assert.equal(result.grams,2526);
  assert.equal(result.original,1652);
  assert.equal(result.price,1466);
  assert.equal(result.original-result.price,186);
  assert.deepEqual(weigh([...pile].reverse()),result);
  assert.deepEqual(totals(result.items),{price:1466,grams:2526});
});
test('tray handles empty, incomplete and repeated combinations without double counting',()=>{
  const combo=['double','fries','cola'];
  assert.deepEqual(weigh([]).items,{});
  assert.deepEqual(weigh(['fries','double']).matches,[]);
  assert.deepEqual(weigh([...combo,...combo]).items,{doubleMeal:2});
  assert.deepEqual(weigh([...combo,'double','fries']).items,{doubleMeal:1,double:1,fries:1});
  assert.deepEqual(weigh([...Array(8).fill('slice'),'cola','cola','dips']).items,{wheelMeal:1});
});
test('demo order matches the receipt and supports repeated quantities',()=>{
  assert.deepEqual(totals({doubleMeal:1,hot:1,fries:1,double:1}),{price:1576,grams:2482});
  assert.deepEqual(totals({double:2}),{price:698,grams:972});
});
test('no runtime code uses the reference screenshots',()=>{
  for(const file of ['index.html','app.js','art.js','motion.js','style.css','mobile.css','scenes.css','type.js','catalog.js','server.mjs']){
    assert.doesNotMatch(readFileSync(file,'utf8'),/screenshots[\\/]|\.(?:png|jpe?g)\b/);
  }
  for(const id of ['burgers','fries','sides','layers','hero','wheelMeal','crunchMeal','lotMeal','carrier','scaleBase','bites','pizzas','studio']){
    assert.ok(existsSync('assets/'+id+'.webp'),id);
  }
});

test('the pull-apart mask is scoped to the full pizza, leaving tray slices intact',()=>{
  const html=readFileSync('index.html','utf8');
  const css=['style.css','scenes.css','mobile.css'].map(file=>readFileSync(file,'utf8')).join('\n');
  assert.match(html,/class="pull-slice pie-photo"/);
  assert.match(css,/\.pie \.pull-slice\{clip-path:/);
  assert.doesNotMatch(css,/\.slice\b[^{}]*\{[^}]*clip-path:/);
});
