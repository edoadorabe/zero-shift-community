'use strict';
// Preview the same send decision used by Scout. Never change jobs or saves.
const DepotGuide=((engine,base)=>{
  function next(s,skipped=false){
    if(skipped || !s.jobs || s.trips || base.result(s)) return null;
    if(s.route) return s.route===1 ? {step:'travel',hours:engine.eta(s)} : null;
    const pair=s.jobs.flatMap((job,i)=>job===0?[i]:[]).slice(0,2);
    const trip=engine.send(s,1);
    if(trip!==s) return {step:'ready',pair,hours:engine.eta(trip)};

    // Compare the normal route with the scout's shortcut. Only the first
    // two idle workers travel, so Tim may be idle but outside that pair.
    const scout=3;
    const preview={...s,jobs:[1,2,3,0,0],crew:[1,1,1]};
    if(engine.send(preview,1)===preview) return {step:'late',pair};
    if(s.hour===0 && s.jobs.join('')==='12310') return {step:'start'};
    const normalHours=engine.eta({...s,left:engine.missions[1].distance});
    if(s.hour+normalHours>48 && !pair.includes(scout)){
      return {step:'scout',missing:2-pair.length,pair};
    }
    return {step:'crew',missing:2-pair.length};
  }
  function returned(before,s,skipped=false){
    return !skipped && before.route===1 && before.trips===0 && s.trips===1 && !base.result(s);
  }
  return {next,returned};
})(typeof module==='undefined'?Frontier:require('./frontier.js'),
   typeof module==='undefined'?Shift:require('./sim.js'));
if(typeof module!=='undefined') module.exports=DepotGuide;
