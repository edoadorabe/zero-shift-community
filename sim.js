'use strict';
const Shift = (() => {
  const fronts = [[-12,'Ясно'],[-21,'Снег'],[-34,'Метель'],[-18,'Снег'],[-38,'Метель'],[-25,'Снег']];
  const start = () => ({hour:0, stock:[24,22,18], crew:[2,1,1], heat:1, temp:19});
  function rates(s) {
    const cold = s.temp < 12 ? 0.75 : 1;
    const [power,mine,farm] = s.crew.map(n => n * cold);
    return [2*power-2-s.heat, 2*mine-2*s.heat, 2*farm-3];
  }
  function result(s) {
    if (s.temp <= 0) return 'Убежище замёрзло';
    const empty = s.stock.findIndex(v => v<=0);
    if (empty>=0) return ['Нет энергии','Закончился уголь','Закончилась еда'][empty];
    return s.hour>=48 ? 'Смена завершена!' : '';
  }
  function step(s) {
    if(result(s)) return s;
    const delta = rates(s);
    const loss = Math.ceil(-fronts[Math.floor(s.hour/8)][0]/10);
    return {...s, hour:s.hour+1, temp:Math.min(24,s.temp+2*s.heat-loss),
      stock:s.stock.map((v,i)=>Math.max(0,Math.min(60,v+delta[i])))};
  }
  function assign(s,i,d) {
    if(result(s)||![0,1,2].includes(i)||![-1,1].includes(d)) return s;
    const crew=s.crew.slice();
    crew[i]+=d;
    if(crew[i]<0||crew[i]>3||crew.reduce((a,b)=>a+b)>5) return s;
    return {...s,crew};
  }
  return {start,fronts,rates,step,assign,result};
})();
if(typeof module!=='undefined') module.exports=Shift;
