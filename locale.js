'use strict';
let english=false;
try {english=localStorage.getItem('zs-language')==='en'}catch{}
const tr=(ru,en)=>english?en:ru;
const words={
 'Ясно':'Clear','Снег':'Snow','Метель':'Blizzard','Убежище замёрзло':'Shelter frozen',
 'Нет энергии':'Out of power','Закончился уголь':'Out of coal','Закончилась еда':'Out of food',
 'Смена завершена!':'Shift complete!'
};
const translate=s=>english?(words[s]||s):s;
function language(){
  document.documentElement.lang=tr('ru','en');
  document.title=tr('Нулевая смена','Zero Shift')+' · Community Edition';
  document.querySelectorAll('[data-en]').forEach(el=>{
    el.dataset.ru??=el.textContent;
    el.textContent=tr(el.dataset.ru,el.dataset.en);
  });
  const labels={lang:['English','Русский'],code:['Код повтора','Replay code'],hour:['Час смены','Shift hour'],
    review:['Разбор смены','Review shift'],speed:['Скорость','Speed'],transfer:['Сохранения','Save files']};
  for(const [id,pair] of Object.entries(labels)) document.getElementById(id).setAttribute('aria-label',tr(...pair));
  document.querySelector('progress').setAttribute('aria-label',tr('Прогресс смены','Shift progress'));
}
language();
