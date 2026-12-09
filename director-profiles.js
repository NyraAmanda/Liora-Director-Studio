(() => {
 const $=id=>document.getElementById(id);
 const fixed=['visual','brand','avatar','lioraTypography','avatarDescription','avatarPersonality','tone','voice'];
 const toneChoices=new Set(["Wie eine Freundin: locker und ehrlich","Humorvoll und verspielt","Klar und direkt","Ruhig und nahbar","Sachlich und verständlich","Emotional und persönlich","Eigene Beschreibung"]);
 let active=null,manual=null,bound=new Set();
 const invalidate=()=>{promptRequestId++;if(step===6)step=5;render();};
 const snapshot=(source,key)=>Object.hasOwn(source,key)?{own:true,value:source[key]}:{own:false};
 const write=(source,key,entry)=>{if(entry?.own)source[key]=entry.value;else delete source[key];};
 function refreshManual(){if(manual)for(const key of fixed)if(!bound.has(key))manual[key]=snapshot(data,key);}
 function clearApplied(){
  if(manual){refreshManual();for(const key of fixed)write(data,key,manual[key]);}
  active=null;manual=null;bound=new Set();save();invalidate();
 }
 function apply(profile){
  if(!active)manual=Object.fromEntries(fixed.map(key=>[key,snapshot(data,key)]));else refreshManual();
  for(const key of fixed)write(data,key,manual[key]);
  const style=[profile.base_style,profile.colors&&'Farben: '+profile.colors,profile.image_style&&'Bildstil: '+profile.image_style,profile.font&&'Schriftwirkung: '+profile.font].filter(x=>typeof x==='string'&&x.trim());
  const values={avatar:'Eigenes Avatarbild später hochladen',avatarDescription:profile.description||'',avatarPersonality:profile.personality||''};
  if(style.length){values.visual=useStyleDescription;values.brand=style.join('\n');}
  if(String(profile.font||'').trim())values.lioraTypography='';
  if(toneChoices.has(profile.tone))values.tone=profile.tone;
  if(String(profile.writing_style||'').trim())values.voice=profile.writing_style;
  active=profile;bound=new Set(Object.keys(values));Object.assign(data,values);save();invalidate();
 }
 async function request(endpoint,action,body={}){
  const session=window.lioraDirectorSession?.(),token=await window.lioraGetAccessToken();
  if(!session||!token)throw Error('Bitte zuerst anmelden.');
  const response=await fetch(LIORA_AUTH_CONFIG.url+'/functions/v1/'+endpoint,{method:'POST',headers:{'Content-Type':'application/json',apikey:LIORA_AUTH_CONFIG.publicKey},body:JSON.stringify({...body,action,token}),signal:AbortSignal.timeout(30000)});
  const result=await response.json().catch(()=>({}));
  if(window.lioraDirectorSession()?.epoch!==session.epoch)throw Error('Der angemeldete Zugang hat sich geändert.');
  if(!response.ok||result.success!==true){if(response.status===401||response.status===403)window.lioraDirectorSessionExpired();throw Error(response.status===404?'Die Speicherung muss noch in Supabase freigeschaltet werden.':result.error||'Die Anfrage ist gerade nicht möglich.');}
  return result;
 }
 window.lioraProfileBridge={
  getSession:()=>window.lioraDirectorSession?.(),
  request:(action,body)=>request('director-avatar-profiles',action,body),
  invalidate,
  isInherited:key=>bound.has(key),
  dataForStorage(source){const result={...source};if(manual){refreshManual();for(const key of bound)write(result,key,manual[key]);}return result;},
  clearApplied,
  apply,
  setProfileMode(profile){active=profile;invalidate();},
  decorate(){
   let notice=$('selectedProfileStyleNotice');
   if(!notice){notice=document.createElement('div');notice.id='selectedProfileStyleNotice';notice.className='profile-notice';const text=document.createElement('span');text.id='profileNoticeText';const button=document.createElement('button');button.id='editSelectedAvatarStyle';button.type='button';button.className='btn secondary';button.textContent='Avatarprofil bearbeiten';notice.append(text,button);$('storyAvatarPicker').append(notice);}
   notice.hidden=!active;$('profileNoticeText').textContent=active?'Hauptavatar: '+active.name+(bound.has('tone')||bound.has('voice')?' · Schreibstimme übernommen':''):'';
  }
 };
 window.lioraNewsBridge={getCustomer:()=>window.lioraDirectorSession?.(),request:(action,body)=>request('director-news',action,body)};
 window.lioraProfileBridge.decorate();
 const menu=$('accountMenu');for(const id of ['showStory','showAvatars'])$(id).addEventListener('click',()=>{menu.open=false;});
 document.addEventListener('click',event=>{if(!menu.contains(event.target))menu.open=false;});
})();
