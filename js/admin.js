import {createAnalytics} from './admin-analytics.js';
export const adminCategories={learning:'Tanulás',quiz:'Leckezáró',cards:'Szókártyák',vocabulary:'Szókincs',game:'Minijáték',placement:'Szintfelmérő',levelcheck:'Szintzáró',exam:'Nyelvvizsga',other:'Egyéb'};
export const percent=(correct,scored)=>Number(scored)>0?Math.round(100*Number(correct)/Number(scored))+'%':'—';
export const duration=seconds=>{const m=Math.round(Math.max(0,Number(seconds)||0)/60);return m>=60?Math.floor(m/60)+' ó '+m%60+' p':m+' p';};
export const adminRpc=async(client,name,args)=>{const {data,error}=await client.rpc(name,args);if(error)throw error;return data;};
export function createAdmin({getContext,render,setNav,escape,title,catalog}){
 let allowed=false,permission='unknown',data=null,detail=null,selected=null,error='',busy=false,days=30,query='',offset=0,epoch=0,accessEpoch=0;
 let tab='users';
 const analytics=createAnalytics({getContext:()=>({...getContext(),active:active()&&allowed&&tab==='analytics'&&!getContext().recovery}),render,escape,catalog,onDenied:()=>{reset();permission='denied';paint();}});
 const same=(ctx)=>{const now=getContext();return now.uid===ctx.uid&&now.client===ctx.client&&!now.recovery;};
 const active=()=>getContext().active;
 const paint=()=>{if(active())render();};
 const clearPage=()=>{analytics.reset();tab='users';epoch++;data=null;detail=null;selected=null;error='';busy=false;offset=0;query='';days=30;};
 const reset=()=>{accessEpoch++;clearPage();allowed=false;permission='unknown';setNav(false);};
 async function checkAccess(){
  const ctx=getContext(),seq=++accessEpoch;
  analytics.invalidate();epoch++;data=null;detail=null;selected=null;error='';busy=false;allowed=false;permission='unknown';setNav(false);paint();
  if(!ctx.uid||!ctx.client||ctx.recovery)return;
  try{
   const ok=await adminRpc(ctx.client,'admin_is_allowed',{});
   if(seq!==accessEpoch||!same(ctx))return;
   allowed=ok===true;permission=allowed?'allowed':'denied';
  }catch{if(seq!==accessEpoch||!same(ctx))return;permission='unavailable';}
  setNav(allowed);paint();
 }
 async function load(){
  const ctx=getContext();if(!allowed||!ctx.uid||!ctx.client||!ctx.active||ctx.recovery)return;
  const seq=++epoch;busy=true;data=null;detail=null;selected=null;error='';paint();
  try{
   const value=await adminRpc(ctx.client,'admin_overview',{p_days:days,p_query:query,p_offset:offset});
   if(seq!==epoch||!same(ctx)||!active())return;
   data=value;
  }catch(e){if(seq!==epoch||!same(ctx)||!active())return;if(e?.code==='42501'){reset();permission='denied';paint();return;}error='Az adatok lekérése sikertelen. Ellenőrizd a kapcsolatot és a migrációt.';}
  if(seq===epoch){busy=false;paint();}
 }
 async function openUser(id){
  const ctx=getContext();if(!allowed||!data||!ctx.active||ctx.recovery)return;
  selected=data.users.find(u=>u.id===id);if(!selected)return;
  const seq=++epoch;detail=null;error='';busy=true;paint();
  try{const value=await adminRpc(ctx.client,'admin_user_activity',{p_user:id,p_days:days});if(seq!==epoch||!same(ctx)||!active())return;detail=value;if(!value)error='A felhasználó már nem érhető el.';}
  catch(e){if(seq!==epoch||!same(ctx)||!active())return;if(e?.code==='42501'){reset();permission='denied';paint();return;}error='Az aktivitás lekérése sikertelen.';}
  if(seq===epoch){busy=false;paint();}
 }
 const num=n=>Number(n||0).toLocaleString('hu-HU');
 const date=s=>{if(!s)return '—';const d=new Date(s);return Number.isNaN(d.getTime())?'—':d.toLocaleString('hu-HU',{timeZone:'Europe/Budapest'});};
 const lang=l=>({en:'Angol',de:'Német'}[l]||'—');
 const label=r=>adminCategories[r.category]||'Egyéb';
 const chart=(rows,global=false)=>{
  const max=Math.max(1,...rows.map(r=>Number(r.seconds)||0));
  return '<section class="card section"><h2>Napi tanulási aktivitás</h2><p class="muted">A kiválasztott időszak utolsó legfeljebb 30 napjából az aktivitást tartalmazó napok.</p>'+(rows.length?rows.map(r=>'<div class="admin-day"><span>'+escape(r.day)+'</span><div class="admin-bar" aria-hidden="true"><span style="width:'+Math.min(100,Math.max(0,100*Number(r.seconds)/max))+'%"></span></div><span>'+duration(r.seconds)+(global?' · '+num(r.users)+' fő':'')+'</span></div>').join(''):'<p>Nincs mentett aktivitás.</p>')+'</section>';
 };
 function view(){
  const ctx=getContext(),heading=title('Adminisztráció','Felhasználók és szinkronizált tanulási aktivitás');
  if(!ctx.uid||ctx.recovery)return heading+'<section class="card"><p>Az adminfelülethez bejelentkezés szükséges.</p><a class="btn" href="#profile">Profil</a></section>';
  if(permission!=='allowed'||!allowed)return heading+'<section class="card"><p>'+({unknown:'Jogosultság ellenőrzése…',denied:'Nincs adminisztrátori jogosultságod.',unavailable:'Az adminisztrációs szolgáltatás nem érhető el.'}[permission])+'</p><button class="btn" id="admin-check">Jogosultság újraellenőrzése</button></section>';
  const tabs='<div class="actions section"><button class="btn '+(tab==='users'?'primary':'')+'" id="admin-users-tab" aria-pressed="'+(tab==='users')+'">Felhasználók</button><button class="btn '+(tab==='analytics'?'primary':'')+'" id="admin-analytics-tab" aria-pressed="'+(tab==='analytics')+'">Elemzések</button></div>';
  if(tab==='analytics')return heading+tabs+analytics.view();
  const filter='<section class="card section"><form class="form-grid" id="admin-filter"><label class="field"><span>Időszak</span><select name="days">'+[[7,'7 nap'],[30,'30 nap'],[90,'90 nap'],[0,'Teljes időszak']].map(([n,l])=>'<option value="'+n+'" '+(n===days?'selected':'')+'>'+l+'</option>').join('')+'</select></label><label class="field"><span>Név vagy e-mail</span><input name="query" maxlength="100" value="'+escape(query)+'"></label><div class="actions"><button class="btn primary">Szűrés / frissítés</button></div></form></section>';
  if(!data)return heading+tabs+filter+'<section class="card section" role="status">'+(error?escape(error):'Adatok betöltése…')+'</section>';
  const metric=(name,value)=>'<section class="card stat">'+name+'<strong>'+value+'</strong></section>';
  const wrap=(headers,rows)=>'<div class="table-wrap"><table><thead><tr>'+headers.map(h=>'<th scope="col">'+h+'</th>').join('')+'</tr></thead><tbody>'+rows.join('')+'</tbody></table></div>';
  if(selected){
   const u=selected;
   return heading+tabs+'<section class="card"><button class="btn" id="admin-back">Vissza a listához</button><h2 class="section">'+escape(u.name||'Névtelen profil')+'</h2><p>'+escape(u.email||'—')+'</p><p>Regisztráció: '+escape(date(u.created_at))+' · Utolsó bejelentkezés: '+escape(date(u.last_sign_in_at))+'</p><p>Utolsó szinkron: '+escape(date(u.updated_at))+' · Célszint: '+escape(u.target||'—')+'</p></section>'+
   '<div class="grid section">'+metric('Tanulási idő',duration(u.seconds))+metric('Események',num(u.events))+metric('Lezárt különböző leckék',num(u.completed))+metric('Helyes válaszok',percent(u.correct,u.scored))+'</div>'+
   (detail?chart(detail.daily)+'<section class="card section"><h2>Nyelvenkénti eredmények</h2>'+wrap(['Nyelv','Esemény','Idő','Lezárt lecke','Pontosság'],detail.languages.map(r=>'<tr><td>'+lang(r.lang)+'</td><td>'+num(r.events)+'</td><td>'+duration(r.seconds)+'</td><td>'+num(r.completed)+'</td><td>'+percent(r.correct,r.scored)+'</td></tr>'))+'</section><section class="card section"><h2>Tevékenységtípusok</h2>'+wrap(['Típus','Esemény','Idő'],detail.categories.map(r=>'<tr><td>'+label(r)+'</td><td>'+num(r.events)+'</td><td>'+duration(r.seconds)+'</td></tr>'))+'</section><section class="card section"><h2>Legutóbbi aktivitások</h2><p class="muted">Legfeljebb 100 napi, nyelvi és témaköri csoport. Nem nyers válasznapló.</p>'+wrap(['Nap','Nyelv','Téma','Típus','Idő','Pontosság'],detail.recent.map(r=>'<tr><td>'+escape(r.day)+'</td><td>'+lang(r.lang)+'</td><td>'+escape(catalog[r.lang]?.find(l=>l.id===r.lesson)?.title||r.lesson)+'</td><td>'+label(r)+'</td><td>'+duration(r.seconds)+'</td><td>'+percent(r.correct,r.scored)+'</td></tr>'))+'</section>':'<section class="card section" role="status">'+escape(error||'Aktivitás betöltése…')+'</section>');
  }
  return heading+tabs+'<p class="muted">Az összesített mutatók a teljes felhasználói körre vonatkoznak. A név/e-mail keresés csak a listát szűri. A tanulási mutatók a kiválasztott időszakban szinkronizált, kliens által rögzített eseményekből származnak; nem élő jelenlét vagy ellenőrzött vizsgastatisztika.</p>'+
   '<div class="grid">'+metric('Regisztrált fiókok (összes)',num(data.registered))+metric('Megerősített e-mail (összes)',num(data.confirmed))+metric('Aktív tanulók',num(data.active))+metric('Tanulási idő',duration(data.seconds))+metric('Lezárt különböző leckék',num(data.completed))+metric('Automatikus pontosság',percent(data.correct,data.scored))+'</div>'+filter+chart(data.daily,true)+
   '<section class="card section"><h2>Felhasználók</h2><p class="muted">'+num(data.total)+' találat · '+(data.users.length?num(offset+1)+'–'+num(offset+data.users.length):'0')+'</p>'+wrap(['Név / e-mail','Regisztráció','Utolsó belépés','Nyelv / cél','Tanulási idő','Leckék','Pontosság',''],data.users.map(u=>'<tr><td><strong>'+escape(u.name||'Névtelen')+'</strong><br><span class="muted">'+escape(u.email||'—')+'</span></td><td>'+escape(date(u.created_at))+'</td><td>'+escape(date(u.last_sign_in_at))+'</td><td>'+lang(u.language)+' / '+escape(u.target||'—')+'</td><td>'+duration(u.seconds)+'</td><td>'+num(u.completed)+'</td><td>'+percent(u.correct,u.scored)+'</td><td><button class="btn" data-admin-user="'+escape(u.id)+'">Részletek</button></td></tr>'))+'<div class="actions section"><button class="btn" id="admin-prev" '+(offset===0?'disabled':'')+'>Előző</button><button class="btn" id="admin-next" '+(offset+50>=data.total?'disabled':'')+'>Következő</button></div></section>';
 }
 function bind(main){
  const $=id=>main.querySelector('#'+id);
  if($('admin-check'))$('admin-check').onclick=checkAccess;
  if($('admin-users-tab'))$('admin-users-tab').onclick=()=>{if(tab==='users')return;analytics.invalidate();tab='users';epoch++;data=null;detail=null;selected=null;busy=false;error='';paint();};
  if($('admin-analytics-tab'))$('admin-analytics-tab').onclick=()=>{if(tab==='analytics')return;epoch++;data=null;detail=null;selected=null;busy=false;error='';tab='analytics';paint();};
  if(tab==='analytics'&&allowed){analytics.bind(main);return;}
  if($('admin-filter'))$('admin-filter').onsubmit=e=>{e.preventDefault();const f=new FormData(e.target);days=Number(f.get('days'));query=String(f.get('query')).trim();offset=0;load();};
  if($('admin-back'))$('admin-back').onclick=()=>{epoch++;selected=null;detail=null;busy=false;error='';paint();};
  if($('admin-prev'))$('admin-prev').onclick=()=>{offset=Math.max(0,offset-50);load();};
  if($('admin-next'))$('admin-next').onclick=()=>{offset+=50;load();};
  for(const b of main.querySelectorAll('[data-admin-user]'))b.onclick=()=>openUser(b.dataset.adminUser);
  if(allowed&&!data&&!busy&&!error&&getContext().active)load();
 }
 return {view,bind,reset,clearPage,checkAccess};
}
