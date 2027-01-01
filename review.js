'use strict';
const review=$('review'), codeField=$('code'), slider=$('hour');
let frames=[], activeCode='';
function inspectHour(){
 const h=Number(slider.value), s=frames[h];
 const supplies=['Энергия','Уголь','Еда','Тепло'];
 const values=[...s.stock,s.temp];
 const config=activeCode.slice(h*4,h*4+4);
 const bars=values.map((v,i)=>'<div class="bar"><span>'+supplies[i]+'</span><meter min="0" max="'+(i===3?24:60)+'" value="'+Math.max(0,v)+'"></meter><b>'+v+(i===3?'°':'')+'</b></div>').join('');
 $('summary').innerHTML='<b>Час '+h+' из '+(frames.length-1)+'</b>'+bars;
 $('move').textContent=h?'Работники по комнатам — '+config.slice(0,3).split('').join(' / ')+'. Обогрев — '+['выкл','эко','макс'][config[3]]+'. На улице '+Shift.fronts[Math.floor((h-1)/8)][0]+' °C.':'Стартовые запасы до первого решения.';
 $('outcome').textContent=Shift.result(s)||(s.temp<12?'Производство снижено на 25%.':'Смена продолжается.');
}
function reviewCode() {
 try {
   activeCode=codeField.value.trim();
   frames=Replay.read(activeCode);
   slider.max=frames.length-1;
   slider.value=frames.length-1;
   $('info').hidden=false;
   $('message').textContent='';
   inspectHour();
 } catch(e) { $('info').hidden=true; $('message').textContent=e.message; }
}
$('reviewOpen').onclick=()=>{
 stop();render();
 codeField.value=state.hour&&state.replay?state.replay:'';
 $('info').hidden=true;
 $('message').textContent=state.hour?'Это сохранение начато в старой версии. Для записи нужна новая смена.':'Сделай первый ход или вставь код другой партии.';
 if(codeField.value)reviewCode();
 review.showModal();
};
$('reviewClose').onclick=()=>review.close();
$('read').onclick=reviewCode;
slider.oninput=inspectHour;
codeField.oninput=()=>{$('info').hidden=true;$('message').textContent=''};
$('copy').onclick=async()=>{
 if(!codeField.value.trim())return;
 reviewCode();
 if($('info').hidden)return;
 try {
   await navigator.clipboard.writeText(activeCode);
   $('message').textContent='Код скопирован. Передай его вместе с описанием проблемы.';
 } catch {
   codeField.focus();codeField.select();$('message').textContent='Код выделен. Выбери «Копировать».';
 }
};
