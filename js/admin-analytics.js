import {csvText,xlsxBlob,downloadBlob} from './analytics-export.js';
const n=v=>Number(v)||0;
export const ratio=(a,b)=>n(b)>0?n(a)/n(b):null;
const pct=(a,b)=>{const r=ratio(a,b);return r===null?'—':Math.round(r*100)+'%';};
const fmt=v=>n(v).toLocaleString('hu-HU');
const mins=v=>Math.round(n(v)/60*10)/10;
const lang=v=>({en:'Angol',de:'Német'}[v]||'—');
const categories={learning:'Tanulás',quiz:'Leckezáró',cards:'Szókártyák',vocabulary:'Szókincs',game:'Minijáték',placement:'Szintfelmérő',levelcheck:'Szintzáró',exam:'Nyelvvizsga',other:'Egyéb'};
export function budapestDay(now=new Date()){
 const parts=new Intl.DateTimeFormat('en-CA',{timeZone:'Europe/Budapest',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(now);
 return ['year','month','day'].map(t=>parts.find(p=>p.type===t).value).join('-');
}
export function shiftDay(day,offset){const d=new Date(day+'T00:00:00Z');d.setUTCDate(d.getUTCDate()+offset);return d.toISOString().slice(0,10);}
export function validRange(from,to,today=budapestDay()){
 const valid=s=>{if(typeof s!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(s))return false;const d=new Date(s+'T00:00:00Z');return Number.isFinite(d.getTime())&&d.toISOString().slice(0,10)===s;};
 return valid(from)&&valid(to)&&from>='2000-01-01'&&from<=to&&to<=today&&Date.parse(to)-Date.parse(from)<=365*86400000;
}
export function lessonRows(data,catalog){
 return data.lessons.flatMap(r=>{const lesson=catalog[r.lang]?.find(l=>l.id===r.lesson);return lesson?[{...r,title:lesson.title,topic:lesson.topic,level:lesson.level}]:[];});
}
export function topicRows(rows){
 const map=new Map();
 for(const r of rows){const key=r.lang+':'+r.topic;const t=map.get(key)||{lang:r.lang,topic:r.topic,correct:0,scored:0,events:0};t.correct+=n(r.correct);t.scored+=n(r.scored);t.events+=n(r.events);map.set(key,t);}
 return [...map.values()].filter(r=>r.scored>=10).sort((a,b)=>a.correct/a.scored-b.correct/b.scored||b.scored-a.scored);
}
export function exportSheets(data,catalog){
 const ls=lessonRows(data,catalog),ts=topicRows(ls),r=data.retention,last=data.daily.at(-1)||{};
 return [
 {name:'Összesítés',rows:[['Mutató','Érték'],['Kezdőnap',data.from],['Zárónap',data.to],['Új, még létező fiókok',n(data.registered)],['Aktív tanulók',n(data.active)],['Tanulási események',n(data.events)],['Tanulási perc',mins(data.seconds)],['DAU',n(last.dau)],['WAU',n(last.wau)],['MAU',n(last.mau)],['7 napos jogosult kohorsz',n(r.eligible7)],['7 napon belül visszatért',n(r.returned7)],['7 napos megtartás (arány)',ratio(r.returned7,r.eligible7)??''],['30 napos jogosult kohorsz',n(r.eligible30)],['30 napon belül visszatért',n(r.returned30)],['30 napos megtartás (arány)',ratio(r.returned30,r.eligible30)??'']]},
 {name:'Napi trend',rows:[['Nap','Regisztrációk','DAU','WAU','MAU','Esemény','Perc'],...data.daily.map(r=>[r.day,n(r.registrations),n(r.dau),n(r.wau),n(r.mau),n(r.events),mins(r.seconds)])]},
 {name:'Nyelvek',rows:[['Nyelv','Aktív tanuló','Esemény','Perc','Helyes','Értékelt'],...data.languages.map(r=>[lang(r.lang),n(r.users),n(r.events),mins(r.seconds),n(r.correct),n(r.scored)])]},
 {name:'Tevékenységek',rows:[['Típus','Aktív tanuló','Esemény','Perc'],...data.categories.map(r=>[categories[r.category]||'Egyéb',n(r.users),n(r.events),mins(r.seconds)])]},
 {name:'Leckék',rows:[['Nyelv','Szint','Téma','Lecke','Aktív tanuló','Esemény','Perc','Sikeresen lezáró tanuló','Helyes','Értékelt'],...ls.map(r=>[lang(r.lang),r.level,r.topic,r.title,n(r.users),n(r.events),mins(r.seconds),n(r.completed_users),n(r.correct),n(r.scored)])]},
 {name:'Nehéz témák',rows:[['Nyelv','Téma','Helyes','Értékelt','Pontosság (arány)'],...ts.map(r=>[lang(r.lang),r.topic,r.correct,r.scored,ratio(r.correct,r.scored)])]}
 ];
}
export function createAnalytics({getContext,render,escape,catalog,onDenied}){
 let data=null,busy=false,error='',epoch=0,to=budapestDay(),from=shiftDay(to,-29),trend='dau',rankLang='all',rankLevel='all';
 const paint=()=>{if(getContext().active)render();};
 function invalidate(){epoch++;data=null;busy=false;error='';}
 function reset(){invalidate();to=budapestDay();from=shiftDay(to,-29);trend='dau';rankLang='all';rankLevel='all';}
 async function load(){
  const ctx=getContext();if(!ctx.active||!ctx.uid||!ctx.client)return;
  if(!validRange(from,to)){error='Érvényes, legfeljebb 366 napos, nem jövőbeli dátumtartomány szükséges.';paint();return;}
  const seq=++epoch;busy=true;data=null;error='';paint();
  const current=()=>{const c=getContext();return seq===epoch&&c.active&&c.uid===ctx.uid&&c.client===ctx.client;};
  try{
   const p_lessons=Object.entries(catalog).flatMap(([l,ls])=>ls.map(x=>l+':'+x.id));
   const {data:value,error:err}=await ctx.client.rpc('admin_analytics',{p_from:from,p_to:to,p_lessons});
   if(!current())return;if(err)throw err;data=value;
  }catch(e){if(!current())return;if(e?.code==='42501'){onDenied();return;}error='Az elemzés nem tölthető be. Ellenőrizd az új SQL-migrációt és a kapcsolatot.';}
  if(current()){busy=false;paint();}
 }
 const table=(headers,rows)=>'<div class="table-wrap"><table><thead><tr>'+headers.map(h=>'<th scope="col">'+escape(h)+'</th>').join('')+'</tr></thead><tbody>'+rows.map(r=>'<tr>'+r.map(v=>'<td>'+escape(v)+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>';
 const metric=(label,v)=>'<section class="card stat">'+escape(label)+'<strong>'+escape(v)+'</strong></section>';
 const options=(pairs,chosen)=>pairs.map(([v,l])=>'<option value="'+escape(v)+'" '+(chosen===v?'selected':'')+'>'+escape(l)+'</option>').join('');
 const trends={dau:'Napi aktív (DAU)',wau:'Heti aktív (WAU)',mau:'Havi aktív (MAU)',registrations:'Új fiókok',seconds:'Tanulási perc',events:'Tanulási esemény'};
 function chart(rows){
  const value=r=>trend==='seconds'?mins(r.seconds):n(r[trend]);
  const max=Math.max(1,...rows.map(value));const width=Math.max(600,rows.length*15);
  return '<section class="card section"><div class="row between"><h2>Aktivitási és regisztrációs trend</h2><select id="analytics-trend" aria-label="Diagram mutató">'+options(Object.entries(trends),trend)+'</select></div><p class="muted">Minden nap szerepel, a nulla aktivitásúak is. WAU: gördülő 7, MAU: gördülő 30 nap.</p><div class="analytics-scroll"><div class="analytics-chart" style="min-width:'+width+'px">'+rows.map(r=>'<div class="analytics-column" tabindex="0" aria-label="'+escape(r.day+': '+value(r))+'" title="'+escape(r.day+': '+value(r))+'"><div class="analytics-track"><span style="height:'+Math.max(0,Math.min(100,100*value(r)/max))+'%"></span></div><small>'+escape(r.day.slice(5))+'</small></div>').join('')+'</div></div><p class="muted">Maximum: '+fmt(max)+' · '+escape(trends[trend])+'</p><details><summary>Diagram adatai táblázatban</summary>'+table(['Nap','Regisztráció','DAU','WAU','MAU','Perc'],rows.map(r=>[r.day,fmt(r.registrations),fmt(r.dau),fmt(r.wau),fmt(r.mau),fmt(mins(r.seconds))]))+'</details></section>';
 }
 function view(){
  const filters='<section class="card section"><h2>Elemzési időszak</h2><form id="analytics-filter"><div class="grid"><label class="field"><span>Kezdő dátum</span><input type="date" name="from" required value="'+escape(from)+'" min="2000-01-01" max="'+budapestDay()+'"></label><label class="field"><span>Záró dátum</span><input type="date" name="to" required value="'+escape(to)+'" min="2000-01-01" max="'+budapestDay()+'"></label></div><div class="actions"><button class="btn primary">Alkalmaz / frissít</button>'+[7,30,90,365].map(d=>'<button class="btn" type="button" data-analytics-days="'+d+'">'+d+' nap</button>').join('')+'</div></form><p class="muted">Legfeljebb 366 naptári nap. Budapest szerinti mai napig.</p></section>';
  if(!data)return filters+'<section class="card section" role="status">'+escape(error||'Elemzés betöltése…')+'</section>';
  const last=data.daily.at(-1)||{},r=data.retention;
  const ls=lessonRows(data,catalog).filter(x=>(rankLang==='all'||x.lang===rankLang)&&(rankLevel==='all'||x.level===rankLevel));
  const popular=[...ls].sort((a,b)=>n(b.users)-n(a.users)||n(b.events)-n(a.events)||a.title.localeCompare(b.title,'hu')).slice(0,15);
  const hard=topicRows(ls).slice(0,15);
  return filters+'<p class="muted">A mutatók a jelenleg létező fiókok szinkronizált, kliens által jelentett eseményeiből készülnek. Nem élő jelenlét vagy hiteles vizsgamérés. A gördülő mutatók a zárónapig számolnak, az időszak kezdete előtti napokat is felhasználhatják.</p><div class="grid section">'+metric('Új fiókok',fmt(data.registered))+metric('Aktív az időszakban',fmt(data.active))+metric('Tanulási perc',fmt(mins(data.seconds)))+metric('DAU · zárónap',fmt(last.dau))+metric('WAU · zárónap',fmt(last.wau))+metric('MAU · zárónap',fmt(last.mau))+'</div>'+chart(data.daily)+
   '<section class="card section"><h2>Felhasználói megtartás</h2><p class="muted">A kiválasztott időszakban regisztrált, jelenleg létező fiókokból azok aránya, akik a regisztráció napját követő 1–7 vagy 1–30. napon legalább egy szinkronizált tanulási eseményt rögzítettek. Csak a zárónapig teljes megfigyelési idővel rendelkezők számítanak.</p><div class="grid">'+[[7,r.returned7,r.eligible7],[30,r.returned30,r.eligible30]].map(([d,a,b])=>'<div class="card stat"><span>'+d+' napon belüli visszatérés</span><strong>'+pct(a,b)+'</strong><p>'+fmt(a)+' / '+fmt(b)+' értékelhető fiók · '+fmt(n(r.registered)-n(b))+' még nem értékelhető</p></div>').join('')+'</div></section>'+
   '<section class="card section"><h2>Nyelvek összehasonlítása</h2>'+table(['Nyelv','Aktív tanuló','Esemény','Perc','Pontosság'],['en','de'].map(l=>{const a=data.languages.find(x=>x.lang===l)||{};return [lang(l),fmt(a.users),fmt(a.events),fmt(mins(a.seconds)),pct(a.correct,a.scored)];}))+'<p class="muted">Egy kétnyelvű tanuló mindkét nyelvnél szerepelhet.</p></section>'+
   '<section class="card section"><h2>Tevékenységek megoszlása</h2>'+table(['Típus','Aktív tanuló','Esemény','Perc'],data.categories.map(a=>[categories[a.category]||'Egyéb',fmt(a.users),fmt(a.events),fmt(mins(a.seconds))]))+'</section>'+
   '<section class="card section"><h2>Leckék és nyelvtani témák</h2><div class="grid"><label class="field"><span>Nyelv</span><select id="analytics-lang">'+options([['all','Mindkettő'],['en','Angol'],['de','Német']],rankLang)+'</select></label><label class="field"><span>Szint</span><select id="analytics-level">'+options([['all','Összes'],...['A0','A1','A2','B1','B2','C1'].map(l=>[l,l])],rankLevel)+'</select></label></div><h3>Legnépszerűbb leckék · top 15</h3><p class="muted">Egyedi aktív tanulók száma, egyezésnél eseményszám alapján.</p>'+table(['Nyelv','Szint','Lecke','Tanuló','Esemény','Lezáró tanuló','Pontosság'],popular.map(a=>[lang(a.lang),a.level,a.title,fmt(a.users),fmt(a.events),fmt(a.completed_users),pct(a.correct,a.scored)]))+'<h3 class="section">Legnehezebb témák · top 15</h3><p class="muted">Legalább 10 automatikusan értékelt válasz témánként; helyes / értékelt összegből számított, súlyozott pontosság. Szókártya, szintfelmérő, szintzáró és vizsga nem része a leckék rangsorának.</p>'+(hard.length?table(['Nyelv','Téma','Helyes','Értékelt','Pontosság'],hard.map(a=>[lang(a.lang),a.topic,fmt(a.correct),fmt(a.scored),pct(a.correct,a.scored)])):'<p>Még nincs elegendő értékelt válasz.</p>')+'</section>'+
   '<section class="card section"><h2>Exportálás</h2><p class="muted">Összesített adatok, név és e-mail nélkül. Az export a teljes időszakot és mindkét nyelvet tartalmazza; a rangsor képernyőszűrője csak a megjelenítést módosítja.</p><div class="actions"><button class="btn primary" id="analytics-xlsx">Excel (.xlsx)</button><label class="field"><span>CSV adatlap</span><select id="analytics-csv-sheet">'+options(exportSheets(data,catalog).map((s,i)=>[String(i),s.name]),'1')+'</select></label><button class="btn" id="analytics-csv">CSV letöltése</button></div></section>';
 }
 function bind(main){
  const $=id=>main.querySelector('#'+id);
  if($('analytics-filter'))$('analytics-filter').onsubmit=e=>{e.preventDefault();const f=new FormData(e.target);from=String(f.get('from'));to=String(f.get('to'));invalidate();load();};
  for(const b of main.querySelectorAll('[data-analytics-days]'))b.onclick=()=>{to=budapestDay();from=shiftDay(to,1-Number(b.dataset.analyticsDays));invalidate();load();};
  for(const [id,set] of [['analytics-trend',v=>trend=v],['analytics-lang',v=>rankLang=v],['analytics-level',v=>rankLevel=v]])if($(id))$(id).onchange=e=>{set(e.target.value);paint();};
  if($('analytics-xlsx'))$('analytics-xlsx').onclick=()=>{if(data&&getContext().active)downloadBlob('lingvoria-'+data.from+'_'+data.to+'.xlsx',xlsxBlob(exportSheets(data,catalog)));};
  if($('analytics-csv'))$('analytics-csv').onclick=()=>{if(!data||!getContext().active)return;const s=exportSheets(data,catalog)[Number($('analytics-csv-sheet').value)];if(s)downloadBlob('lingvoria-'+data.from+'_'+data.to+'-'+s.name+'.csv',new Blob([csvText(s.rows)],{type:'text/csv;charset=utf-8'}));};
  if(!data&&!busy&&!error&&getContext().active)load();
 }
 return {view,bind,reset,invalidate};
}
