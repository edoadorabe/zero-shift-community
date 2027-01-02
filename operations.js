'use strict';
const names=()=>tr(['Лев','Яна','Мира','Тим','Ася'],['Lev','Yana','Mira','Tim','Asya']);
const titles=()=>tr(['Жители','Вылазки','Стройка','Итоги'],['Crew','Scout','Build','Stats']);
const buildings=()=>tr(['Турбина','Дробилка','Гидропоника'],['Turbine','Crusher','Hydroponics']);
const routes=()=>tr(['','Склад у тоннеля','Полярная станция'],['','Tunnel depot','Polar station']);
const events=()=>tr(['','Пурга','Оттепель','Гололёд'],['','Whiteout','Thaw','Ice']);
const panel=document.getElementById('panel');
document.getElementById('leave').onclick=()=>panel.close();
// UI preference for this shift only. A replay contains no tutorial flags.
let guideSkipped=false;
function crewPrompt(missing){
 return missing===1 ? tr('Освободи ещё одного жителя кнопкой −.','Use − to free one more worker.')
   : tr('Освободи двоих кнопкой −.','Use − to free two workers.');
}
function guideText(s,inPanel=false){
 const hint=DepotGuide.next(s,guideSkipped);
 if(!hint)return '';
 const duration=hint.hours ? hint.hours+tr(' ч',' h') : '';
 switch(hint.step){
   case 'start': return inPanel
     ? tr('Ася свободна. Закрой окно и нажми − в генераторной, чтобы освободить Тима.',
          'Asya is idle. Close Scout and tap − in Generator to free Tim.')
     : tr('Ася свободна. Нажми − в генераторной, чтобы освободить Тима, затем открой «Вылазки».',
     'Asya is idle. Tap − in Generator to free Tim, then open Scout.');
   case 'scout':
     if(hint.missing===2) return tr('Чтобы успеть на склад, освободи Тима и ещё одного жителя в «Жителях».',
       'To make it back in time, free Tim and one other worker in Crew.');
     if(hint.missing===1) return tr('Успеете только с Тимом. Освободи его в «Жителях».',
       'Only Tim can get the team back in time. Free him in Crew.');
     return hint.pair.map(i=>names()[i]).join(' + ')+tr(' не успеют. В «Жителях» оставь свободными Тима и одного напарника.',
       ' will be too late. In Crew, leave only Tim and one partner idle.');
   case 'crew': return crewPrompt(hint.missing);
   case 'ready': {
     const pair=hint.pair.map(i=>names()[i]).join(' + ');
     return pair+' · '+routes()[1]+' · '+duration+tr(' туда и обратно.',' round trip.')+
       (inPanel?'':tr(' Открой «Вылазки».',' Open Scout.'));
   }
   case 'travel': return routes()[1]+tr(' · до возвращения ',' · back in ')+duration;
   case 'late': return (hint.pair.length===2?hint.pair.map(i=>names()[i]).join(' + ')+' · ':'')+tr('Отряд не успеет вернуться со склада до конца смены.',
     'The team cannot return from the depot before the shift ends.');
 }
}
function badges(s){
 return [
  [s.trips>0,tr('Первый выход','First patrol')],
  [s.built===7,tr('Все цеха','All workshops')],
  [s.hour===48&&!s.stock.includes(0)&&s.temp>0,tr('Выжили','Survivors')],
  [s.hour===48&&s.coldest>=12&&Math.min(...s.stock)>0,tr('Тепло все 48 ч','Warm for 48 h')]
 ];
}
function score(s){
 return tr('Походы ','Trips ')+s.trips+tr(' · Цеха ',' · Rooms ')+buildings().filter((_,i)=>s.built&(1<<i)).length+
 tr(' · Награды ',' · Awards ')+badges(s).filter(a=>a[0]).length+'/4';
}
function showOperations(s){
 $('operations').replaceChildren();$('annex').replaceChildren();
 if(!s.jobs){
   $('operations').textContent=tr('Классика · начни новую смену для вылазок','Classic · restart to unlock expeditions');
   return;
 }
 const w=Frontier.weather(s);
 $('weather').textContent=w.temp+'° · '+(events()[w.event]||translate(w.label));
 if(w.event)$('forecast').textContent=tr('Событие · ','Event · ')+events()[w.event]+' · '+(w.slow?tr('путь дольше','slower travel'):tr('потепление','warmer air'));
 document.querySelector('.sky').dataset.front=w.slow?2:w.event===2?0:Math.min(5,Math.floor(s.hour/8));
 titles().forEach((label,i)=>{
   const btn=document.createElement('button');
   btn.textContent=i===1&&s.route?tr('Отряд ','Team ')+Frontier.eta(s)+tr(' ч',' h'):label;
   btn.onclick=()=>openPanel(i);
   $('operations').append(btn);
 });
 buildings().forEach((name,i)=>{
   if(!(s.built&(1<<i)))return;
   const box=document.createElement('div');
   box.style.color=colors[i];
   box.textContent=name+' +'+(s.temp<12?'0.375':'0.5');
   $('annex').append(box);
 });
}
function showPanel(title,content){
 stop();render();
 $('heading').textContent=title;
 $('inside').innerHTML=content;
 if(!panel.open)panel.showModal();
}
function openPanel(i){
 const s=state, ended=!!Shift.result(s);
 const disabled=v=>v||ended?'disabled':'';
 const article=(name,body,button='')=>'<article><b>'+name+'</b><p>'+body+'</p>'+button+'</article>';
 const action=(n,label,off)=>'<button data-action="'+n+'" '+disabled(off)+'>'+label+'</button>';
 let html='';
 if(i===0){
   const roles=tr(['Энергетик','Шахтёр','Агроном','Разведчик','Инженер'],['Electrician','Miner','Grower','Scout','Engineer']);
   const spots=[tr('Свободен','Idle'),...rooms];
   html=names().map((name,k)=>{
     const description=k<3?rooms[k]+' +0.5':k===3?tr('Путь короче на 2 км','Travel distance −2 km'):tr('Любой цех +0.5','Any work station +0.5');
     const picker=s.jobs[k]===4?tr('В пути','On patrol'):'<select aria-label="'+name+'" data-id="'+k+'" '+disabled(false)+'>'+
       spots.map((v,j)=>'<option value="'+j+'" '+(s.jobs[k]===j?'selected':j&&s.crew[j-1]>=3?'disabled':'')+'>'+v+'</option>').join('')+'</select>';
     return article(name+' · '+roles[k],description,picker);
   }).join('');
 }else if(i===1){
   if(s.route)html=article(routes()[s.route],names().filter((_,k)=>s.jobs[k]===4).join(' + ')+
      ' · '+s.left+tr(' км · до возврата ',' km · due in ')+Frontier.eta(s)+tr(' ч',' h'));
   else {
     const team=names().filter((_,k)=>!s.jobs[k]).slice(0,2);
     const hint=guideText(s,true);
     const fallback=team.length<2?crewPrompt(2-team.length):team.join(' + ');
     html=ended?'':'<p>'+(hint||fallback)+'</p>';
     for(const id of [1,2]){
       const next=Frontier.send(s,id);
       const loot=Frontier.missions[id].loot.map((n,k)=>resources[k]+' +'+n).join(' · ');
       html+=article(routes()[id],loot,action(id,next!==s?tr('Отправить · ','Send · ')+Frontier.eta(next)+tr(' ч',' h'):
         team.length<2?tr('Нет отряда','No team'):tr('Не успеют','Too late'),next===s));
     }
   }
   html+='<p>'+tr('Скорость 2 км/ч, в метель и гололёд 1 км/ч. Вернувшихся назначь заново.','Travel at 2 km/h, or 1 km/h in storms and ice. Reassign returning workers.')+'</p>';
 }else if(i===2){
   html='<p>'+tr('Цена с учётом скидки инженера — 8 энергии и 6 угля за цех. Работает без персонала.','Engineer rate per room — 8 power and 6 coal. No crew required.')+'</p>';
   buildings().forEach((name,k)=>{
     const bit=1<<k,done=s.built&bit,off=Frontier.build(s,bit)===s;
     html+=article(name,resources[k]+tr(' +0.5/ч при +12 °C и выше',' +0.5/h at 12 °C or warmer'),
       action(bit,done?tr('Построено','Built'):off?tr('Не хватает запасов','Low supplies'):tr('Построить','Build'),off));
   });
 }else{
   html=article(score(s),tr('Минимум ','Low ')+s.coldest+' °C · '+tr('Груз ','Cargo ')+s.cargo+
     tr(' · Непогода ',' · Bad weather ')+s.storms+tr(' ч',' h'))+
     badges(s).map(([ok,label])=>'<p class="badge '+(ok?'earned':'')+'">'+(ok?'✓ ':'○ ')+label+'</p>').join('');
 }
 showPanel(titles()[i],html);
 $('inside').querySelectorAll('select').forEach(el=>el.onchange=()=>{
   state=Frontier.assign(state,+el.dataset.id,+el.value);openPanel(0);
 });
 $('inside').querySelectorAll('button').forEach(el=>el.onclick=()=>{
   state=(i===1?Frontier.send:Frontier.build)(state,+el.dataset.action);openPanel(i);
 });
}
function notifyShift(before,s){
 const w=Frontier.weather(s);
 const returned=s.trips>before.trips;
 if(!returned&&(!w.event||w.event===Frontier.weather(before).event))return;
 let msg='';
 if(returned){
   const reminder=DepotGuide.returned(before,s,guideSkipped)
     ? tr('Отряд вернулся со склада. Назначь обоих на работу в «Жителях».',
          'Back from the depot. Reassign both workers in Crew.')
     : tr('Отряд вернулся. Назначь двоих жителей заново.','Team back. Reassign both workers.');
   msg+='<p>'+reminder+'</p><p>'+tr('Привезли · ','Delivered · ')+
   resources.map((r,i)=>r+' '+Frontier.missions[before.route].loot[i]).join(' · ')+'</p>';
 }
 if(w.event)msg+='<p>'+events()[w.event]+' · '+w.temp+' °C · '+(w.slow?tr('путь дольше','slower travel'):tr('теплеет','warming'))+'</p>';
 showPanel(tr('Сводка · час ','Update · hour ')+s.hour,msg);
}
