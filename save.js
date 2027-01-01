'use strict';
// Keep the existing browser slot. Portable files carry a separate format version.
const Save = ((replay,frontier) => {
  const format = 'zero-shift/post-01';
  function validate(s) {
    if(s?.jobs)return frontier.restore(s);
    const integer = (v,min,max)=>Number.isInteger(v)&&v>=min&&v<=max;
    const triple = (a,valid)=>Array.isArray(a)&&a.length===3&&a.every(valid);
    if(!s || !integer(s.hour,0,48) || !integer(s.temp,-3,24) || !integer(s.heat,0,2) ||
       !triple(s.stock,v=>integer(v*2,0,120)&&typeof v==='number') ||
       !triple(s.crew,v=>integer(v,0,3)) || s.crew.reduce((a,b)=>a+b)>5)
      throw Error('Invalid game state');
    const {hour,temp,heat,stock,crew}=s;
    const history=replay.restore(s);
    if(s.replay!=null && s.replay!==history) throw Error('Inconsistent replay');
    if(!hour && (temp!==19 || stock.join()!=='24,22,18')) throw Error('Invalid starting resources');
    return {hour,temp,heat,stock:[...stock],crew:[...crew],replay:history};
  }
  function encode(s) {return JSON.stringify({format,version:s.jobs?2:1,state:validate(s)},null,2)}
  function decode(text) {
    if(typeof text!=='string'||text.length>16384) throw Error('Invalid file size');
    const x=JSON.parse(text);
    const expected=x?.state?.jobs?2:1;
    if(x?.format!==format||x.version!==expected)throw Error('Unsupported file');
    return validate(x.state);
  }
  return {validate,encode,decode};
})(typeof module==='undefined'?Replay:require('./replay.js'),typeof module==='undefined'?Frontier:require('./frontier.js'));
if(typeof module!=='undefined') module.exports=Save;
