(() => {
 const $=id=>document.getElementById(id);
 const fixed=['visual','brand','avatar','lioraTypography','avatarDescription','avatarPersonality'];
 let active=null;
 const invalidate=()=>{promptRequestId++;if(step===6)step=5;render();};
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
  captureManualSettings:()=>Object.fromEntries(fixed.map(k=>[k,data[k]??''])),
  restoreManualSettings(settings){if(settings)Object.assign(data,settings);save();},
  clearApplied(){for(const k of fixed)delete data[k];active=null;save();invalidate();},
  apply(profile){
   data.visual=useStyleDescription;
   data.brand=[profile.base_style,profile.colors&&'Farben: '+profile.colors,profile.image_style&&'Bildstil: '+profile.image_style,profile.font&&'Schriftwirkung: '+profile.font].filter(Boolean).join('\n');
   data.avatar='Eigenes Avatarbild später hochladen';data.avatarDescription=profile.description;data.avatarPersonality=profile.personality;delete data.lioraTypography;save();invalidate();
  },
  setProfileMode(profile){active=profile;invalidate();},
  decorate(){
   let notice=$('selectedProfileStyleNotice');
   if(!notice){notice=document.createElement('div');notice.id='selectedProfileStyleNotice';notice.className='profile-notice';const text=document.createElement('span');text.id='profileNoticeText';const button=document.createElement('button');button.id='editSelectedAvatarStyle';button.type='button';button.className='btn secondary';button.textContent='Avatarprofil bearbeiten';notice.append(text,button);$('storyAvatarPicker').append(notice);}
   notice.hidden=!active;$('profileNoticeText').textContent=active?'Avatar und Basisstil: '+active.name:'';
  }
 };
 window.lioraNewsBridge={getCustomer:()=>window.lioraDirectorSession?.(),request:(action,body)=>request('director-news',action,body)};
 window.lioraProfileBridge.decorate();
 const menu=$('accountMenu');for(const id of ['showStory','showAvatars'])$(id).addEventListener('click',()=>{menu.open=false;});
 document.addEventListener('click',event=>{if(!menu.contains(event.target))menu.open=false;});
})();
