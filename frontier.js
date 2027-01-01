'use strict';
// New games use ZS2. The original engine remains the ZS1 compatibility path.
const Frontier = (base => {
  const skill=[1,2,3];
  const count=jobs=>[1,2,3].map(id=>jobs.filter(v=>v===id).length);
  const sum=a=>a.reduce((x,y)=>x+y,0);
  const flag=(s,b)=>!!(s.built & b);
  const start=(seed=Math.floor(Math.random()*10000))=>({
    ...base.start(),jobs:[1,2,3,1,0],seed,built:0,route:0,left:0,
    trips:0,cargo:0,coldest:19,storms:0,replay:'ZS2-'+String(seed).padStart(4,'0')+'-'
  });
  // Each front has one deterministic two-hour event.
  function weather(s,h=s.hour){
    const hour=Math.min(h,47), f=Math.floor(hour/8);
    const x=(s.seed*173+f*419+f*f*79)%997;
    const event=hour%8>=2+x%4 && hour%8<4+x%4 ? (x%3)+1 : 0;
    const [normal,label]=base.fronts[f];
    return {temp:normal+[0,-7,7,-4][event],event,label,
      slow:event===1||event===3||(label==='Метель'&&event!==2)};
  }
  function rates(s){
    const cold=s.temp<12 ? .75 : 1;
    return base.rates(s).map((v,i)=>v+cold*(
      (s.jobs[i]===skill[i] ? .5 : 0) + (s.jobs[4]===i+1 ? .5 : 0) + (flag(s,1<<i) ? .5 : 0)));
  }
  function assign(s,id,job){
    if(base.result(s)||![0,1,2,3].includes(job)||s.jobs[id]===4||
      !Number.isInteger(id)||id<0||id>4||s.crew[job-1]>=3) return s;
    const jobs=s.jobs.slice(); jobs[id]=job;
    return {...s,jobs,crew:count(jobs)};
  }
  function quick(s,i,d){
    const ids=[0,1,2,3,4].filter(k=>s.jobs[k]===(d>0?0:i+1));
    const id=ids.find(k=>d>0?k===i:k!==i)??ids[0];
    return assign(s,id,d>0?i+1:0);
  }
  function build(s,b){
    if(![1,2,4].includes(b)||base.result(s)||flag(s,b))return s;
    const price=8;
    if(s.stock[0]<=price||s.stock[1]<=6)return s;
    return {...s,built:s.built|b,stock:[s.stock[0]-price,s.stock[1]-6,s.stock[2]]};
  }
  const missions=[null,{distance:6,loot:[2,12,3]},{distance:10,loot:[6,5,16]}];
  function pace(s,h){return weather(s,h).slow?1:2}
  function eta(s){
    let h=0, left=s.left;
    while(left>0){left-=pace(s,s.hour+h);h++}
    return h;
  }
  function send(s,route){
    if(s.route||base.result(s)||![1,2].includes(route))return s;
    const ids=s.jobs.map((v,i)=>v===0?i:-1).filter(i=>i>=0).slice(0,2);
    if(ids.length<2)return s;
    const next={...s,route,left:missions[route].distance-(ids.includes(3)?2:0),
      jobs:s.jobs.map((v,i)=>ids.includes(i)?4:v)};
    return s.hour+eta(next)>48?s:next;
  }
  const decision=s=>s.jobs.join('')+s.heat+s.built+s.route;
  function step(s){
    if(base.result(s))return s;
    const w=weather(s), delta=rates(s), left=Math.max(0,s.left-pace(s,s.hour));
    const back=!!s.route&&!left;
    const loot=back?missions[s.route].loot:[0,0,0];
    const temp=Math.min(24,s.temp+2*s.heat-Math.ceil(-w.temp/10));
    return {...s,hour:s.hour+1,temp,left,route:back?0:s.route,
      jobs:back?s.jobs.map(v=>v===4?0:v):s.jobs,
      stock:s.stock.map((v,i)=>Math.max(0,Math.min(60,v+delta[i]+loot[i]))),
      trips:s.trips+Number(back),cargo:s.cargo+sum(loot),coldest:Math.min(temp,s.coldest),
      storms:s.storms+Number(w.slow),replay:s.replay+decision(s)};
  }
  function invalid(){throw Error('Некорректный код смены ZS2.')}
  // Rebuild pending actions from the last tick. Fix build order relative to dispatch
  // by using a constant price per shift (fixed construction costs).
  function plan(s,code){
    if(!/^[0-4]{5}[012][0-7][012]$/.test(code)||code.length!==8)invalid();
    if(base.result(s)){if(code!==decision(s))invalid();return s}
    const jobs=code.slice(0,5).split('').map(Number),crew=count(jobs);
    if(crew.some(n=>n>3))invalid();
    const [heat,built,route]=code.slice(5).split('').map(Number);
    let next={...s,heat};
    for(const bit of [1,2,4]) if(built&bit)next=build(next,bit);
    if(!s.route&&route){
      next=send({...next,jobs:jobs.map(j=>j===4?0:1)},route);
    }
    if(next.built!==built||next.route!==route||jobs.some((j,i)=>(j===4)!==(next.jobs[i]===4)))invalid();
    return {...next,jobs,crew};
  }
  function read(code){
    if(typeof code!=='string'||code.length>393||!/^ZS2-[0-9]{4}-(?:[0-4]{5}[012][0-7][012]){0,48}$/.test(code))invalid();
    const frames=[start(Number(code.slice(4,8)))];
    for(let i=9;i<code.length;i+=8){
      if(base.result(frames.at(-1)))invalid();
      frames.push(step(plan(frames.at(-1),code.slice(i,i+8))));
    }
    return frames;
  }
  function restore(s){
    const next=plan(read(s.replay).at(-1),decision(s));
    for(const k of Object.keys(next))if(JSON.stringify(next[k])!==JSON.stringify(s[k]))invalid();
    return next;
  }
  return {start,assign,quick,weather,rates,build,send,eta,step,missions,read,restore,decision};
})(typeof module==='undefined'?Shift:require('./sim.js'));
if(typeof module!=='undefined')module.exports=Frontier;
