'use strict';
const $ = id=>document.getElementById(id);
const dialog=document.querySelector('dialog'), help=document.querySelector('details');
const key='zero-shift.community.1';
let state=Frontier.start(), timer, speed=1, saved=true;
try {
  const x=JSON.parse(localStorage.getItem(key));
  if(x) state=Save.validate(x);
} catch { saved=false; }
if(!state.jobs)state.replay=Replay.restore(state);
let rooms,resources;
function roomLabels(){
  rooms=tr(['Генераторная','Шахта','Теплица'],['Generator','Coal mine','Greenhouse']);
  resources=tr(['Энергия','Уголь','Еда'],['Power','Coal','Food']);
}
roomLabels();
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
function buildRooms(){
$('rooms').replaceChildren();
rooms.forEach((name,i)=>{
 const el=document.createElement('section');
 el.className='room';
 el.innerHTML='<div class="staff"><b>'+name+'</b><div><button aria-label="'+tr('Снять работника — ','Remove worker — ')+name+'">−</button><b></b><button aria-label="'+tr('Добавить работника — ','Assign worker — ')+name+'">+</button></div></div><div class="stock"></div>';
 el.querySelectorAll('button').forEach((b,j)=>b.onclick=()=>{state=(state.jobs?Frontier.quick:Shift.assign)(state,i,j?1:-1);render()});
 $('rooms').append(el);
});
}
buildRooms();
$('lang').onclick=()=>{
  stop();english=!english;
  try{localStorage.setItem('zs-language',tr('ru','en'))}catch{}
  language();roomLabels();buildRooms();render();
};
function sign(v){return (v>0?'+':'')+v}
$('snow').innerHTML=Array.from({length:85},(_,i)=>
  '<circle cx="'+(i*137%480)+'" cy="'+(i*73%150)+'" r="'+(i%3*.45+.7)+'"/>').join('');
function render(){
 const s=state, end=translate(Shift.result(s)), free=s.jobs?s.jobs.filter(j=>!j).length:5-s.crew.reduce((a,b)=>a+b);
 const f=Math.min(5,Math.floor(s.hour/8)), [t,label]=Shift.fronts[f];
 const engine=s.jobs?Frontier:Shift;
 const delta=engine.rates(s), change=engine.step(s).temp-s.temp;
 document.querySelector('.sky').dataset.front=f;
 $('weather').textContent=t+'° · '+translate(label);
 $('clock').textContent=s.hour+tr(' / 48 ч',' / 48 h');
 document.querySelector('progress').value=s.hour;
 $('forecast').textContent=f<5?tr('Через ','In ')+(8-s.hour%8)+tr(' ч · ',' h · ')+translate(Shift.fronts[f+1][1])+' '+Shift.fronts[f+1][0]+' °C':tr('До конца смены · ','Remaining · ')+(48-s.hour)+tr(' ч',' h');
 showOperations(s);
 const hint=guideText(s);
 $('guide').hidden=!hint;
 $('guideText').textContent=hint;
 $('free').textContent=tr('Свободно ','Idle ')+free+'/5';
 [...$('rooms').children].forEach((el,i)=>{
   el.querySelector('svg')?.remove();
   el.insertAdjacentHTML('afterbegin',scene(i,s.crew[i]));
   el.querySelector('.staff div b').textContent=s.crew[i];
   el.querySelectorAll('button').forEach((b,j)=>b.disabled=!!end||(j?free===0||s.crew[i]===3:!s.crew[i]));
   el.style.setProperty('--level',Math.min(100,s.stock[i]/60*100)+'%');
   el.style.setProperty('--tone',colors[i]);
   el.querySelector('.stock').innerHTML='<span>'+resources[i]+'</span>'+s.stock[i]+'<br><em class="'+(delta[i]<0?'minus':'')+'">'+sign(delta[i])+tr('/ч','/h')+'</em>';
 });
 $('temp').textContent=sign(s.temp)+' °C · '+sign(change)+tr('°/ч','°/h');
 [...$('heat').children].forEach((b,i)=>{b.setAttribute('aria-pressed',s.heat===i);b.disabled=!!end});
 $('tick').disabled=!!timer||!!end;
 $('run').disabled=!!end;
 $('run').textContent=timer?tr('Ⅱ Пауза','Ⅱ Pause'):tr('▶ Старт','▶ Start');
 $('speed').textContent='×'+speed;
 try{if(saved)localStorage.setItem(key,JSON.stringify(s))} catch {saved=false}
 $('status').textContent=(saved?'':tr('Сохранение недоступно. ','Autosave unavailable. '))+(end|| (s.temp<12?tr('Холод! Выработка упала на 25%.','Cold! Production down 25%.'):free&&!hint?tr('Назначь свободных работников кнопкой +.','Use + to assign idle workers.'):tr('Следи за расходом. Ни один запас не должен упасть до нуля.','Keep all supplies above zero.')));
}
function stop(){clearInterval(timer);timer=null}
function promptReset(end){
 stop();render();
 dialog.querySelector('h2').textContent=end||tr('Начать заново?','Restart shift?');
 dialog.querySelector('p').textContent=end?tr('Пройдено часов — ','Hours survived — ')+state.hour+tr(' из 48.',' of 48.'):tr('Текущий прогресс будет потерян.','This will erase your current progress.');
 if(end&&state.jobs)dialog.querySelector('p').textContent+=' '+score(state);
 dialog.showModal();
}
function tick(){
 if(!state.jobs&&state.replay) state.replay+=Replay.decision(state);
 const previous=state;
 state=(state.jobs?Frontier:Shift).step(state);
 const end=translate(Shift.result(state));
 if(end) promptReset(end); else {render();if(state.jobs)notifyShift(previous,state)}
}
function play(){help.open=false;timer=setInterval(tick,1000/speed)}
$('run').onclick=()=>{if(timer) stop(); else play();render()};
$('tick').onclick=tick;
$('speed').onclick=()=>{speed=speed===4?1:speed*2;if(timer){stop();play()}render()};
[...$('heat').children].forEach((b,i)=>b.onclick=()=>{state.heat=i;render()});
$('restart').onclick=()=>promptReset('');
$('cancel').onclick=()=>dialog.close();
$('skipGuide').onclick=()=>{guideSkipped=true;render();$('operations').children[1].focus()};
$('reset').onclick=()=>{dialog.close();guideSkipped=false;saved=true;state=Frontier.start();render()};
help.ontoggle=()=>{if(help.open){stop();render()}};
document.onvisibilitychange=()=>{if(document.hidden){stop();render()}};
render();
