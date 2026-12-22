const api = globalThis.browser ?? globalThis.chrome;
const defaults = {clean:true,ping:true,ref:false,hints:false,lang:false,video:true,sites:[]};
const videoSites = ['youtube.com','youtu.be','youtube-nocookie.com','googlevideo.com','ytimg.com','youtubei.googleapis.com'];
const params = 'utm_source utm_medium utm_campaign utm_content utm_term utm_id utm_source_platform utm_creative_format utm_marketing_tactic fbclid gclid dclid msclkid twclid ttclid mc_cid mc_eid igshid wbraid gbraid'.split(' ');
const hints = 'arch bitness full-version full-version-list model platform-version wow64 form-factors'.split(' ').map(x=>'sec-ch-ua-'+x).concat('device-memory','sec-ch-device-memory');
function domain(raw) {
  const input=raw.trim().toLowerCase();
  if(!/^[\p{L}\p{N}.-]+$/u.test(input)) throw Error('주소 경로 없이 도메인만 입력하세요.');
  const name=new URL('https://'+input).hostname;
  if(!name.includes('.') || name.length>253 || name.split('.').some(p=>!/^([a-z0-9]|[a-z0-9][a-z0-9-]{0,61}[a-z0-9])$/.test(p))) throw Error('도메인을 확인하세요.');
  return name;
}
function makeRules(s){
  const except=[...new Set([...s.sites,...(s.video?videoSites:[])])].sort();
  const base=except.length?{excludedRequestDomains:except,excludedInitiatorDomains:except}:{};
  const rules=[];
  function add(id,action,condition,priority=1){rules.push({id,priority,action,condition:{...base,...condition}})}
  if(s.clean){
    const nav={resourceTypes:['main_frame'],requestMethods:['get']};
    // Literal filters avoid Chromium's compiled RE2 size limit.
    params.forEach((key,i)=>{
      for(const [offset,sep] of ['?','&'].entries()){
        add(100+2*i+offset,{type:'redirect',redirect:{transform:{queryTransform:{removeParams:params}}}},
          {...nav,urlFilter:sep+key+'=',isUrlFilterCaseSensitive:true},2);
      }
    });
    // Keep signed URLs and authorization callbacks intact.
    'x-amz-signature x-goog-signature signature sig code state token access_token samlresponse'.split(' ').forEach((key,i)=>{
      for(const [offset,sep] of ['?','&'].entries())
        add(200+2*i+offset,{type:'allow'},{...nav,urlFilter:sep+key+'=',isUrlFilterCaseSensitive:false},3);
    });
  }
  if(s.ping)add(3,{type:'block'},{resourceTypes:api.runtime.getBrowserInfo?['ping','beacon']:['ping'],domainType:'thirdParty'});
  const remove=header=>({operation:'remove',header});
  if(s.ref)add(4,{type:'modifyHeaders',requestHeaders:[remove('referer')]},{domainType:'thirdParty',resourceTypes:['main_frame','image','media','sub_frame','script','stylesheet','font','xmlhttprequest']});
  const web={regexFilter:'^https?://',excludedResourceTypes:['websocket']};
  if(s.hints)add(5,{type:'modifyHeaders',requestHeaders:hints.map(remove)},web);
  if(s.lang)add(6,{type:'modifyHeaders',requestHeaders:[{operation:'set',header:'accept-language',value:'en-US,en;q=0.9'}]},web);
  return rules;
}
async function applyRules(s){
  const d=api.declarativeNetRequest;
  const old=await d.getDynamicRules();
  await d.updateDynamicRules({removeRuleIds:old.map(r=>r.id),addRules:makeRules(s)});
}
