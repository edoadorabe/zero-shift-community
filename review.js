'use strict';
const review=$('review'), codeField=$('code'), slider=$('hour');
let frames=[], activeCode='';
function inspectHour(){
 const h=Number(slider.value), s=frames[h];
 const supplies=[...resources,tr('Тепло','Heat')];
 const values=[...s.stock,s.temp];
 const config=s.jobs?s.crew.join('')+s.heat:activeCode.slice(h*4,h*4+4);
 const bars=values.map((v,i)=>'<div class="bar"><span>'+supplies[i]+'</span><meter min="0" max="'+(i===3?24:60)+'" value="'+Math.max(0,v)+'"></meter><b>'+v+(i===3?'°':'')+'</b></div>').join('');
 $('summary').innerHTML='<b>'+tr('Час ','Hour ')+h+tr(' из ',' of ')+(frames.length-1)+'</b>'+bars;
 $('move').textContent=h?tr('Работники по комнатам — ','Workers by room — ')+config.slice(0,3).split('').join(' / ')+tr('. Обогрев — ','. Heating — ')+tr(['выкл','эко','макс'],['off','eco','max'])[config[3]]+tr('. На улице ','. Outside ')+(s.jobs?Frontier.weather(s,h-1).temp:Shift.fronts[Math.floor((h-1)/8)][0])+' °C.':tr('Стартовые запасы до первого решения.','Initial supplies before the first decision.');
 if(s.jobs)$('move').textContent+=' '+score(s);
 $('outcome').textContent=translate(Shift.result(s))||(s.temp<12?tr('Производство снижено на 25%.','Production down 25%.'):tr('Смена продолжается.','Shift in progress.'));
}
function reviewCode() {
 try {
   activeCode=codeField.value.trim();
   frames=activeCode.startsWith('ZS2-')?Frontier.read(activeCode):Replay.read(activeCode);
   slider.max=frames.length-1;
   slider.value=frames.length-1;
   $('info').hidden=false;
   $('message').textContent='';
   inspectHour();
 } catch(e) { $('info').hidden=true; $('message').textContent=tr(e.message,"Invalid replay. Check the prefix and hourly decisions."); }
}
$('reviewOpen').onclick=()=>{
 stop();render();
 codeField.value=state.hour&&state.replay?state.replay:'';
 $('info').hidden=true;
 $('message').textContent=state.hour?tr('Это сохранение начато в старой версии. Для записи нужна новая смена.','Start a new shift to record decisions. This save predates replays.'):tr('Сделай первый ход или вставь код другой партии.','Play an hour or paste a replay code.');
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
   $('message').textContent=tr('Код скопирован. Передай его вместе с описанием проблемы.','Code copied. Include it with your report.');
 } catch {
   codeField.focus();codeField.select();$('message').textContent=tr('Код выделен. Выбери «Копировать».','Code selected. Choose Copy.');
 }
};
