const assert=require('node:assert/strict');
const S=require('../sim.js'),F=require('../frontier.js'),Save=require('../save.js');
const first=F.start(42);
assert.equal(F.send(first,1),first);
assert.equal(F.build(first,3),first);
const upgraded=F.build(first,1);
assert.deepEqual(upgraded.stock,[16,16,18]);
assert.equal(F.build(upgraded,1),upgraded);
assert.equal(F.rates(upgraded)[0],F.rates(first)[0]+.5);
const team=F.send(F.assign(first,3,0),1);
assert.equal(F.eta(team),2);
assert.equal(F.assign(team,3,1),team);
assert.equal(F.send(team,2),team);
assert.equal(F.send({...first,hour:47,jobs:[1,2,3,0,0]},1).route,0);
assert.equal(F.eta(F.send(F.assign(first,0,0),1)),3);
assert.throws(()=>F.read('ZS2-0000-44444101'));
assert.throws(()=>F.read('ZS2-0000-123101001'));
const travelling=F.step(team);
assert.deepEqual(Save.decode(Save.encode(travelling)),travelling);
assert.throws(()=>Save.encode({...travelling,left:8}));
assert.throws(()=>Save.encode({...travelling,trips:90}));
const back=F.step(travelling);
assert.equal(back.trips,1);
assert.equal(back.cargo,17);
assert.equal(back.jobs.filter(j=>!j).length,2);
assert.equal(F.step(F.send({...F.assign(first,3,0),hour:16},2)).left,7);
for(let seed=0;seed<10000;seed+=97){
 let s=F.build(F.send(F.assign(F.start(seed),3,0),1),2);
 for(let h=0;h<48;h++){
   if(!s.route){
     s=F.assign(s,3,1);
     s=F.assign(s,4,s.stock[1]<16?2:3);
   }
   s.heat=F.weather(s).temp>=-20?1:2;
   if(h===21)s=Save.decode(Save.encode(s));
   s=F.step(s);
 }
 assert.equal(S.result(s),'Смена завершена!');
 assert.deepEqual(F.read(s.replay).at(-1),s);
 assert.deepEqual(Save.decode(Save.encode(s)),s);
}
console.log('Frontier OK: 104 weather seeds, replay, travel, staffing, construction, saves');
