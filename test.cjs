const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
process.chdir(__dirname);
async function run(target){
  let rules=[],store={},msg;
  const api={runtime:{id:'test',onMessage:{addListener:f=>msg=f},onInstalled:{addListener(){}},onStartup:{addListener(){}}},
    storage:{local:{get:async()=>store,set:async data=>{store=data}}},
    declarativeNetRequest:{getDynamicRules:async()=>rules,updateDynamicRules:async o=>{rules=o.addRules}}};
  const ctx=vm.createContext({URL,[target==='chrome'?'chrome':'browser']:api,importScripts:f=>load(f)});
  if(target==='firefox')api.runtime.getBrowserInfo=()=>{};
  const load=f=>vm.runInContext(fs.readFileSync(target+'/'+f,'utf8'),ctx);
  const manifest=require('./'+target+'/manifest.json');
  (manifest.background.scripts||[manifest.background.service_worker]).forEach(load);
  const send=value=>new Promise(resolve=>msg({type:'sync',value},{id:'test'},resolve));
  const {value,count}=await send();
  assert.equal(count,59);
  assert.equal(new Set(rules.map(r=>r.id)).size,59);
  assert(!rules.some(r=>r.condition.regexFilter));
  const match=(id,url)=>rules.some(r=>Math.floor(r.id/100)===id && url.includes(r.condition.urlFilter));
  assert(match(1,'https://example.com/p?v=1&utm_source=x'));
  assert(!match(1,'https://example.com/p?v=utm_source=x'));
  assert(match(2,'https://example.com/?state=z&utm_source=x'));
  assert(match(2,'https://example.com/?utm_source=x&sig=x'));
  assert.equal(rules.find(r=>r.id===3).condition.resourceTypes.includes('beacon'),target==='firefox');
  assert(rules.every(r=>r.condition.excludedRequestDomains.includes('youtube.com')));
  assert.throws(()=>ctx.domain('a.com/path'));
  assert.equal(ctx.domain('Example.COM'),'example.com');
  assert.equal(ctx.domain('한글.kr'),new URL('https://한글.kr').hostname);
  assert.equal((await send({...value,hints:true,lang:true,ref:true,sites:['example.com']})).count,62);
  assert(rules.every(r=>r.condition.excludedInitiatorDomains.includes('example.com')));
  assert.equal((await send()).count,62);
  assert.equal((await send({...value,clean:false,ping:false})).count,0);
  console.log(target,'passed');
}
run('chrome').then(()=>run('firefox')).catch(e=>{console.error(e);process.exitCode=1});
