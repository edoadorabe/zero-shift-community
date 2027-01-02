'use strict';
const transfer = $('transfer');
let pending=null, requestId=0;
function clearPreview(){
  requestId++;
  pending=null;
  $('apply').disabled=true;
  $('preview').textContent='';
}
$('files').onclick=()=>{
  stop();render();clearPreview();
  $('import').value='';
  transfer.showModal();
};
$('dismiss').onclick=()=>transfer.close();
transfer.onclose=clearPreview;
$('export').onclick=()=>{
  const link=document.createElement('a');
  const url=URL.createObjectURL(new Blob([Save.encode(state)],{type:'application/json'}));
  link.href=url;
  link.download='zero-shift-h'+state.hour+'.json';
  document.body.append(link);
  link.click();link.remove();
  setTimeout(()=>URL.revokeObjectURL(url),30000);
};
$('import').onchange=async e=>{
  clearPreview();
  const id=requestId, file=e.target.files[0];
  if(!file)return;
  try {
    if(file.size>16384)throw Error();
    const text=await file.text();
    if(id!==requestId)return;
    pending=Save.decode(text);
    $('preview').textContent=tr('Час ','Hour ')+pending.hour+'/48 · '+pending.temp+' °C · '+
      resources.map((r,i)=>r+' '+pending.stock[i]).join(' · ')+
      tr('. Заменить текущую смену?', '. Replace your current shift?');
    $('apply').disabled=false;
  }catch{
    if(id===requestId) $('preview').textContent=tr('Файл не подошёл. Текущая смена сохранена.', 'Invalid save. Your shift is unchanged.');
  }
};
$('apply').onclick=()=>{
  if(!pending)return;
  state=pending;
  guideSkipped=false;
  saved=true;
  transfer.close();
  render();
};
