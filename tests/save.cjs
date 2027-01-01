const assert=require('node:assert/strict');
const S=require('../sim.js'), Save=require('../save.js'), R=require('../replay.js');
const run=R.read('ZS1-'+'2111'.repeat(18));
for(const [hour,state] of run.entries()){
  const snapshot={...state,replay:'ZS1-'+'2111'.repeat(hour)};
  assert.deepEqual(Save.decode(Save.encode(snapshot)),snapshot);
}
const file=JSON.parse(Save.encode(run[5]));
assert.equal(file.state.replay,null);
for(const patch of [{hour:49},{temp:-4},{crew:[3,3,1]},{crew:[1,1,1.5]},
 {stock:[61,1,1]},{stock:[0.3,1,1]},{heat:-1},{replay:'ZS1-1111'},{hour:0}]){
  assert.throws(()=>Save.decode(JSON.stringify({...file,state:{...file.state,...patch}})));
}
for(const x of ['{}','{',' '.repeat(16385),JSON.stringify({...file,version:4}),JSON.stringify({...file,format:'other'})])
  assert.throws(()=>Save.decode(x));
console.log('Portable saves OK');
