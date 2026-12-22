let queue=Promise.resolve();
async function settings(){return {...defaults,...(await api.storage.local.get('prefs')).prefs}}
async function sync(next){
  const previous=await settings();
  const value=next??previous;
  await applyRules(value);
  try {await api.storage.local.set({prefs:value})}
  catch(e){await applyRules(previous);throw e}
  return {value,count:(await api.declarativeNetRequest.getDynamicRules()).length};
}
function schedule(next){
  queue=queue.catch(()=>{}).then(()=>sync(next));
  return queue;
}
function initialize(){schedule().catch(e=>console.error('Quiet Link:',e.message))}
api.runtime.onInstalled.addListener(initialize);
api.runtime.onStartup.addListener(initialize);
api.runtime.onMessage.addListener((msg,sender,reply)=>{
  if(sender.id!==api.runtime.id || msg?.type!=='sync')return;
  schedule(msg.value).then(reply,e=>reply({error:e.message}));
  return true;
});
