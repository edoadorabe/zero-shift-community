'use strict';
// Each hour stores the three worker counts and the boiler setting.
// No arbitrary state is deserialized. Reconstruct the run with the game engine.
const Replay = (engine => {
  function decision(s) { return s.crew.join('') + s.heat; }
  function read(code) {
    if(typeof code!=='string'||code.length>196||!/^ZS1-(?:[0-3]{3}[012]){1,48}$/.test(code))
      throw Error('Проверь код. Нужен ZS1- и от 1 до 48 решений по 4 цифры.');
    const states=[engine.start()];
    for(let i=4; i<code.length; i+=4) {
      const current=states[states.length-1];
      const crew=code.slice(i,i+3).split('').map(Number);
      if(crew.reduce((a,b)=>a+b)>5||engine.result(current))
        throw Error('Невозможный ход перед часом '+(current.hour+1)+'.');
      states.push(engine.step({...current,crew,heat:Number(code[i+3])}));
    }
    return states;
  }
  function restore(s) {
    if(!s.hour) return 'ZS1-';
    try {
      const last=read(s.replay).at(-1);
      if(last.hour===s.hour && last.temp===s.temp && last.stock.every((v,i)=>v===s.stock[i])) return s.replay;
    } catch {}
    return null;
  }
  return {decision,read,restore};
})(typeof module==='undefined'?Shift:require('./sim.js'));
if(typeof module!=='undefined') module.exports=Replay;
