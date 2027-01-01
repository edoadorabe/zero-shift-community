const assert=require('node:assert/strict');
const S=require('../sim.js'), R=require('../replay.js');
const idle='ZS1-'+'2111'.repeat(18);
assert.equal(S.result(R.read(idle).at(-1)),'Закончилась еда');
for(const c of [null,'','ZS1-','ZS1-0003','ZS1-3331','ZS1-0400',idle+'0000','ZS1-'+'0000'.repeat(49),'ZS1-0000<script>'])
  assert.throws(()=>R.read(c));
let s=S.start(), code='ZS1-';
for(let h=0;h<48;h++){
  s.heat=h>=12&&h<16?2:[1,1,2,1,2,2][Math.floor(h/8)];
  s.crew=h%2?[2,1,2]:[2,2,1];
  code+=R.decision(s);
  s=S.step(s);
  assert.deepEqual(R.read(code).at(-1),s);
}
assert.equal(S.result(s),'Смена завершена!');
assert.equal(R.restore({...s,replay:code}),code);
assert.equal(R.restore({...s,replay:idle}),null);
assert.equal(R.restore(s),null);
console.log('Replay OK');
