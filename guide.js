'use strict';
// Preview the same send decision used by Scout. Never change jobs or saves.
const DepotGuide=((engine,base)=>{
  function next(s,skipped=false){
    if(skipped || !s.jobs || s.trips || base.result(s)) return null;
    if(s.route) return s.route===1 ? {step:'travel',hours:engine.eta(s)} : null;
    const pair=s.jobs.flatMap((job,i)=>job===0?[i]:[]).slice(0,2);
    if(pair.length<2){
      // Try the shortest possible crew before suggesting reassignment.
      const preview=engine.assign(engine.assign(s,3,0),pair.find(i=>i!==3)??4,0);
      if(!engine.send(preview,1).route) return {step:'late'};
      if(s.hour===0 && s.jobs.join('')==='12310') return {step:'start'};
      return {step:'crew',missing:2-pair.length};
    }
    const trip=engine.send(s,1);
    return trip===s ? {step:'late',pair} : {step:'ready',pair,hours:engine.eta(trip)};
  }
  function returned(before,s,skipped=false){
    return !skipped && before.route===1 && before.trips===0 && s.trips===1 && !base.result(s);
  }
  return {next,returned};
})(typeof module==='undefined'?Frontier:require('./frontier.js'),
   typeof module==='undefined'?Shift:require('./sim.js'));
if(typeof module!=='undefined') module.exports=DepotGuide;
