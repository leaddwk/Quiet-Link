const $=id=>document.getElementById(id);
const panel=document.querySelector('fieldset');
let saved;
function statusText(text,error=false){$('status').textContent=text;$('status').className=error?'error':''}
function draw(){
  for(const k in saved)if(k!=='sites')$(k).checked=saved[k];
  $('list').replaceChildren();
  for(const name of saved.sites){
    const row=document.createElement('div'),remove=document.createElement('button');
    row.className='row';remove.textContent='삭제';
    remove.onclick=()=>update({...saved,sites:saved.sites.filter(x=>x!==name)});
    row.append(name,remove);$('list').append(row);
  }
}
async function update(value){
  panel.disabled=$('reset').disabled=true;
  try{
    const result=await api.runtime.sendMessage({type:'sync',value});
    if(result.error)throw Error(result.error);
    saved=result.value;
    $('count').textContent='규칙 '+result.count+'개 적용';
    statusText('기기에 저장됨 · 열린 페이지는 새로고침');
    $('site').value='';
  }catch(e){statusText(e.message,true)}
  finally{if(saved)draw();panel.disabled=!saved;$('reset').disabled=false}
}
panel.onchange=e=>{if(e.target.type==='checkbox')update({...saved,[e.target.id]:e.target.checked})};
document.querySelector('form').onsubmit=e=>{
  e.preventDefault();
  try{update({...saved,sites:[...new Set([...saved.sites,domain($('site').value)])]})}
  catch(err){statusText(err.message,true)}
};
$('reset').onclick=()=>{if(confirm('예외 목록도 지우고 기본 설정으로 돌아갈까요?'))update(defaults)};
update();
