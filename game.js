'use strict';
const $ = id=>document.getElementById(id);
const dialog=document.querySelector('dialog'), help=document.querySelector('details');
const key='zero-shift.community.1';
let state=Shift.start(), timer, speed=1, saved=true;
try {
  const x=JSON.parse(localStorage.getItem(key));
  const triple=(a,max)=>Array.isArray(a)&&a.length===3&&a.every(v=>Number.isFinite(v)&&v>=0&&v<=max);
  if(x&&triple(x.crew,3)&&x.crew.every(Number.isInteger)&&x.crew.reduce((a,b)=>a+b)<=5&&
     triple(x.stock,60)&&Number.isInteger(x.hour)&&x.hour>=0&&x.hour<=48&&
     Number.isFinite(x.temp)&&x.temp<=24&&[0,1,2].includes(x.heat)) state=x;
} catch { saved=false; }
state.replay=Replay.restore(state);
const rooms=['Генераторная','Шахта','Теплица'], resources=['Энергия','Уголь','Еда'];
const colors=['#68ceff','#ffa451','#81e3a9'];
function scene(i,n) {
 const art=[
 '<circle cx="60" cy="40" r="26" fill="#162939" stroke-width="6"/><path d="M66 19L45 44H60L53 61 76 35H61Z" fill="currentColor"/>',
 '<path d="M12 58L40 23 62 47 79 30 110 58M15 66H105M31 66L17 19H103L89 66" fill="none" stroke-width="4"/><path d="M39 42H85L78 58H46Z" fill="#79442a"/>',
 '<path d="M15 58H105M15 33H105" stroke-width="5"/>'+[30,60,90].map(x=>[30,55].map(y=>'<path transform="translate('+x+' '+y+')" d="M0 0Q-16 -5 -12 -16Q0 -15 0 0Q1 -17 13 -15Q13 -3 0 0" fill="#54b77b"/>').join('')).join('')
 ];
 return '<svg aria-hidden="true" viewBox="0 0 120 90" style="color:'+colors[i]+'"><g stroke="currentColor"><path d="M5 77V8H115V77" opacity=".4" fill="none"/><path d="M38 7H82" stroke-width="4"/>'+art[i]+'</g>'+
 Array.from({length:n},(_,j)=>'<g transform="translate('+(24+j*35)+' 75)" stroke="#0f1a24" stroke-width="2"><path d="M-5 10V-6H5V10" fill="#ed873b"/><circle cy="-11" r="6" fill="#ffce97"/><path d="M-8 -11Q0 -25 8 -11Z" fill="#ffb745"/></g>').join('')+'</svg>';
}
rooms.forEach((name,i)=>{
 const el=document.createElement('section');
 el.className='room';
 el.innerHTML='<div class="staff"><b>'+name+'</b><div><button aria-label="Снять работника — '+name+'">−</button><b></b><button aria-label="Добавить работника — '+name+'">+</button></div></div><div class="stock"></div>';
 el.querySelectorAll('button').forEach((b,j)=>b.onclick=()=>{state=Shift.assign(state,i,j?1:-1);render()});
 $('rooms').append(el);
});
function sign(v){return (v>0?'+':'')+v}
function render(){
 const s=state, end=Shift.result(s), free=5-s.crew.reduce((a,b)=>a+b);
 const f=Math.min(5,Math.floor(s.hour/8)), [t,label]=Shift.fronts[f];
 const delta=Shift.rates(s), change=Shift.step(s).temp-s.temp;
 $('weather').textContent=t+'° · '+label;
 $('clock').textContent=s.hour+' / 48 ч';
 document.querySelector('progress').value=s.hour;
 $('forecast').textContent=f<5?'Через '+(8-s.hour%8)+' ч · '+Shift.fronts[f+1][1]+' '+Shift.fronts[f+1][0]+' °C':'До конца смены · '+(48-s.hour)+' ч';
 $('free').textContent='Свободно '+free+'/5';
 [...$('rooms').children].forEach((el,i)=>{
   el.querySelector('svg')?.remove();
   el.insertAdjacentHTML('afterbegin',scene(i,s.crew[i]));
   el.querySelector('.staff div b').textContent=s.crew[i];
   el.querySelectorAll('button').forEach((b,j)=>b.disabled=!!end||(j?free===0||s.crew[i]===3:!s.crew[i]));
   el.querySelector('.stock').innerHTML='<span>'+resources[i]+'</span>'+s.stock[i]+'<br><em class="'+(delta[i]<0?'minus':'')+'">'+sign(delta[i])+'/ч</em>';
 });
 $('temp').textContent=sign(s.temp)+' °C · '+sign(change)+'°/ч';
 [...$('heat').children].forEach((b,i)=>{b.setAttribute('aria-pressed',s.heat===i);b.disabled=!!end});
 $('tick').disabled=!!timer||!!end;
 $('run').disabled=!!end;
 $('run').textContent=timer?'Ⅱ Пауза':'▶ Старт';
 $('speed').textContent='×'+speed;
 try{localStorage.setItem(key,JSON.stringify(s))} catch {saved=false}
 $('status').textContent=(saved?'':'Сохранение недоступно. ')+(end|| (s.temp<12?'Холод! Выработка упала на 25%.':free?'Назначь свободных работников кнопкой +.':'Следи за расходом. Ни один запас не должен упасть до нуля.'));
}
function stop(){clearInterval(timer);timer=null}
function promptReset(end){
 stop();render();
 dialog.querySelector('h2').textContent=end||'Начать заново?';
 dialog.querySelector('p').textContent=end?'Пройдено часов — '+state.hour+' из 48.':'Текущий прогресс будет потерян.';
 dialog.showModal();
}
function tick(){
 if(state.replay) state.replay+=Replay.decision(state);
 state=Shift.step(state);
 const end=Shift.result(state);
 if(end) promptReset(end); else render();
}
function play(){help.open=false;timer=setInterval(tick,1000/speed)}
$('run').onclick=()=>{if(timer) stop(); else play();render()};
$('tick').onclick=tick;
$('speed').onclick=()=>{speed=speed===4?1:speed*2;if(timer){stop();play()}render()};
[...$('heat').children].forEach((b,i)=>b.onclick=()=>{state.heat=i;render()});
$('restart').onclick=()=>promptReset('');
$('cancel').onclick=()=>dialog.close();
$('reset').onclick=()=>{dialog.close();state=Shift.start();state.replay='ZS1-';render()};
help.ontoggle=()=>{if(help.open){stop();render()}};
document.onvisibilitychange=()=>{if(document.hidden){stop();render()}};
render();
