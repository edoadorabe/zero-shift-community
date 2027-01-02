const assert=require('node:assert/strict');
const S=require('../sim.js');
let s=S.start();
assert.equal(S.assign(s,2,-1).crew[2],0);
s=S.assign(s,2,1);
assert.equal(S.assign(s,0,1),s);
assert.equal(S.assign(s,1,-1).crew[1],0);
assert.deepEqual(S.rates({...s,temp:11}),[0,-0.5,0]);
let idle=S.start();
while(!S.result(idle)) idle=S.step(idle);
assert.equal(S.result(idle),'Закончилась еда');
for(let h=0;h<48;h++){
  s.heat=(h>=12&&h<16)?2:[1,1,2,1,2,2][Math.floor(h/8)];
  const target=h%2?[2,1,2]:[2,2,1];
  for(const d of [-1,1]) target.forEach((v,i)=>{if(v-s.crew[i]===d)s=S.assign(s,i,d)});
  s=S.step(s);
  assert.equal(s.hour,h+1);
}
assert.equal(S.result(s),'Смена завершена!');
assert.equal(S.step(s),s);
console.log('OK',s);
require('./replay.cjs');
require('./save.cjs');
require('./frontier.cjs');
require('./guide.cjs');
