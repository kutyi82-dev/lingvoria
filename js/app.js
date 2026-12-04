import {catalog,languages,levels,tools} from './content/catalog.js';
import {searchLessons,comparisons} from './handbook.js';
import {generate} from './exercises.js';
import {createStudio} from './studio.js';
import {createExam} from './exam-ui.js';
import {createAdmin} from './admin.js';
import {lessonStats,learningPlan,adaptiveTasks,placementSummary,latestPlacement,latestLevelCheck} from './adaptive.js';
import {placementTasks} from './placement.js';
import {findVerbs,verbForms} from './verbs.js';
import {evaluate} from './evaluation.js';
import {localDriver,dayKey,metrics,merge,validState} from './state.js';
import {synchronize} from './sync.js';
import {configured,connect,remoteDriver,redirectURL} from './online.js';
import {captchaConfigured,mountCaptcha,submitAuth} from './captcha.js';

const $=id=>document.getElementById(id);
const main=$('main');
let captchaController;
let assessment;
const escape=value=>String(value??'').replace(/[&<>"']/g,char=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[char]);
const button=(label,cls='')=>`<button class="btn ${cls}" type="button">${label}</button>`;
const link=(href,label,cls='')=>`<a class="btn ${cls}" href="${href}">${label}</a>`;
const tag=label=>`<span class="tag">${label}</span>`;
const minutes=seconds=>Math.round(seconds/60);
const meter=(num,max)=>`<div class="meter" role="progressbar" aria-label="Haladás" aria-valuenow="${Math.min(num,max)}" aria-valuemax="${max}"><span style="width:${Math.min(100,100*num/max)}%"></span></div>`;
const driver=localDriver({getItem:key=>localStorage.getItem(key),setItem:(key,value)=>localStorage.setItem(key,value),removeItem:key=>localStorage.removeItem(key)});
let local=driver.read(null), data=local.state, language=data.profile.language, uid=null, client, session, recoveryMode=false;
let onlineProblem='', syncStatus='', syncing=false, syncTimer, pendingSync=false, notification, exercise, flash, currentTool=0, selectedLevel='A1';
const pages={home:'Áttekintés',map:'Tudástérkép',handbook:'Nyelvtani kézikönyv',coach:'Tanulási terv',placement:'Szintfelmérő',verbs:'Igeragozó',words:'Szókincstár',games:'Minijátékok',rewards:'Motiváció',exam:'Nyelvvizsgafelkészítő',lesson:'Nyelvtani akadémia',practice:'Gyakorlás',exercise:'Gyakorlás',cards:'Szókártyák',progress:'Fejlődés',admin:'Adminisztráció',profile:'Profil'};
const lessonURL=id=>'#lesson/'+id;
const exercisesURL=(id,stage)=>'#exercise/'+id+'/'+stage;
const route=()=>location.hash.slice(1).split('/');
const getLesson=id=>catalog[language].find(item=>item.id===id);
const stat=()=>metrics(data,language);
const skills=()=>lessonStats(catalog[language],data.events,language);
const plan=()=>learningPlan(skills(),data.profile.target,5,latestPlacement(data.events,language)?.startLevel??null);
const difficultyLabel={guided:'Segített',standard:'Normál',challenge:'Haladó'};
const dateLabel=ms=>new Date(ms).toLocaleDateString('hu-HU');
function notice(message){
  $('notice').textContent=message;$('notice').hidden=false;
  clearTimeout(notification);notification=setTimeout(()=>$('notice').hidden=true,5500);
}
function download(name,value) {
  const blob=new Blob([value],{type:'application/json'});
  const url=URL.createObjectURL(blob), a=document.createElement('a');
  a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),1200);
}
function saveLocal(){
  const ok=driver.write(uid,data);
  if(!ok)notice('A böngésző nem tudta elmenteni az adatokat. Exportáld őket a Profil oldalon.');
  return ok;
}
function save(){
  saveLocal();
  if(uid){pendingSync=true;clearTimeout(syncTimer);syncTimer=setTimeout(sync,550);}
}
async function sync(){
  if(!client||!uid||syncing)return;
  const owner=uid;
  syncing=true;pendingSync=false;syncStatus='Szinkronizálás…';
  $('sync-status')?.replaceChildren(syncStatus);
  try{
    await synchronize(remoteDriver(client,owner),()=>uid===owner?data:driver.read(owner).state,merged=>{
      if(uid===owner){data=merge(data,merged);if(!exercise&&!flash&&!assessment&&!['words','games','rewards','exam'].includes(route()[0]))language=data.profile.language;saveLocal();return data;}
      return merged;
    });
    if(uid===owner)syncStatus='A szinkronizálás sikerült.';
  }catch{if(uid===owner)syncStatus='A felhőmentés sikertelen. Próbáld újra itt, vagy exportáld a mentést.';}
  finally{
    syncing=false;$('sync-status')?.replaceChildren(syncStatus);
    if(pendingSync&&uid)syncTimer=setTimeout(sync,500);
    if(!exercise&&!flash&&uid===owner&&['home','progress','map','profile','coach'].includes(route()[0]||'home')&&!main.contains(document.activeElement))render();
  }
}
function changeProfile(fields){
  data={...data,profile:{...data.profile,...fields,changed:Math.max(Date.now(),data.profile.changed+1),stamp:crypto.randomUUID()}};
  save();
}
function record(kind,lesson,seconds,answers=[],completed=false){
  const at=Date.now();
  const event={id:crypto.randomUUID(),lang:language,lesson,kind,at,day:dayKey(new Date(at)),seconds:Math.min(7200,Math.max(1,Math.round(seconds))),completed,answers};
  data={...data,events:[...data.events,event]};
  save();
}
function saveStudioRound(groups,seconds){
  const at=Date.now(),runId=crypto.randomUUID(),total=Math.min(7200,Math.max(1,Math.round(seconds)));
  const events=groups.map((group,i)=>({...group,id:crypto.randomUUID(),runId,lang:language,at,day:dayKey(new Date(at)),seconds:Math.floor(total/groups.length)+(i<total%groups.length?1:0),completed:false}));
  data={...data,events:[...data.events,...events]};save();
}
function speak(text){
  if(!('speechSynthesis' in window)||!('SpeechSynthesisUtterance' in window)){notice('A böngészőben nem érhető el a felolvasás.');return;}
  speechSynthesis.cancel();
  const utterance=new SpeechSynthesisUtterance(text.replaceAll('|',''));
  utterance.lang=language==='en'?'en-GB':'de-DE';
  utterance.voice=speechSynthesis.getVoices().find(voice=>voice.lang.toLowerCase().startsWith(language))||null;
  utterance.rate=.86;
  utterance.onerror=event=>{if(!['interrupted','canceled'].includes(event.error))notice('Ezen az eszközön nem sikerült a felolvasás.');};
  speechSynthesis.speak(utterance);
}
function bindAudio(){
  for(const control of main.querySelectorAll('[data-say]'))control.onclick=()=>speak(control.dataset.say);
}
const say=text=>`<button class="btn" type="button" aria-label="Példamondat felolvasása" data-say="${escape(text)}">Felolvasás</button>`;
const title=(name,summary)=>`<header><h1>${name}</h1><p class="muted">${summary}</p></header>`;
const studio=createStudio({getContext:()=>({lang:language,events:data.events,entries:catalog[language]}),render,saveRound:saveStudioRound,escape,link,tag,meter,title,say,notice,bindAudio});
const exam=createExam({getContext:()=>({lang:language,events:data.events}),render,saveRound:saveStudioRound,escape,title,meter,notice,speak});
const admin=createAdmin({getContext:()=>({client,uid,active:route()[0]==='admin',recovery:recoveryMode}),render,setNav:visible=>{$('admin-nav').hidden=!visible;},escape,title,catalog});
function lessonCards(lessons,completed){
  return `<div class="grid">${lessons.map(l=>`<a class="card card-link" href="${lessonURL(l.id)}">${tag(l.level+' · '+l.topic)}<h3>${l.title}</h3><span class="muted">${completed.has(l.id)?'✓ Befejezve':'Lecke megnyitása'}</span></a>`).join('')}</div>`;
}
const suggested=(lessons,completed)=>lessons.find(l=>!completed.has(l.id))||lessons[0];
function home(){
  const m=stat(), lessons=catalog[language].filter(l=>['A1','A2','B1','B2','C1'].includes(l.level)), next=plan()[0]?.lesson||suggested(lessons,m.completed), today=m.days.at(-1).seconds, goal=data.profile.goal;
  const first=catalog[language][0];
  return `<section class="hero"><div><p class="eyebrow">${languages[language].toUpperCase()} NYELVTANI AKADÉMIA</p><h1>Értsd a nyelvtant.<br>Használd magabiztosan.</h1><p>Tanulj magyar magyarázatokkal, gyakorolj példamondatokon, és haladj a saját tempódban.</p><div class="actions">${link(lessonURL(next.id),'Ajánlott lecke','primary')}${link(lessonURL(first.id),'A0 előkészítő')}${link('#handbook','Nyelvtani kézikönyv')}${link('#coach','Személyre szabott terv')}${link('#words','Szókincstár')}${link('#games','Minijátékok')}</div></div><div class="orbit" aria-hidden="true"><span class="orbit-core">Aa</span><i class="orb"></i></div></section>
  <div class="grid section"><section class="card stat">Mai tanulás<strong>${minutes(today)} / ${goal} perc</strong>${meter(today,goal*60)}</section><section class="card stat">Befejezett A1–C1 leckék<strong>${lessons.filter(l=>m.completed.has(l.id)).length} / ${lessons.length}</strong><a class="muted" href="#map">Tudástérkép</a></section><section class="card stat">Célszint<strong>${data.profile.target}</strong><a class="muted" href="#profile">Cél módosítása</a></section></div>
  <section class="section"><div class="row between"><h2>Javasolt következő leckék</h2><a href="#map">Összes lecke</a></div>${lessonCards([...lessons.filter(l=>!m.completed.has(l.id)),...lessons.filter(l=>m.completed.has(l.id))].slice(0,3),m.completed)}</section>`;
}
function mapView(){
  const m=stat(), lessons=catalog[language].filter(l=>l.level===selectedLevel), tool=tools[language], item=tool.items[currentTool]||tool.items[0];
  const lastCheck=latestLevelCheck(data.events,language,selectedLevel);
  const track=levels.map(level=>`<button class="btn" type="button" data-level="${level}" aria-pressed="${level===selectedLevel}">${level}</button>`).join('');
  return title('Tudástérkép','Válassz szintet és leckét. Az útvonal sorrendje ajánlás.')+`<div class="track" role="group" aria-label="Tanulási szintek">${track}</div>
  <section class="card"><h2>${selectedLevel} · ${lessons.length?languages[language]:'Előkészületben'}</h2>${lessons.length?`<ol class="lesson-list">${lessons.map(l=>`<li><a class="btn" href="${lessonURL(l.id)}"><span>${l.title}</span><span class="muted">${m.completed.has(l.id)?'Befejezve':l.topic}</span></a></li>`).join('')}</ol><div class="actions">${link('#placement/'+selectedLevel,selectedLevel+' szintzáró','primary')}</div>${lastCheck?`<p class="muted">Utolsó szintzáró: ${lastCheck.correct} / ${lastCheck.total} · ${dateLabel(lastCheck.at)}</p>`:''}`:'<p class="muted">Ehhez a szinthez még nincs közzétett lecke.</p>'}</section>
  <section class="card section"><h2>${tool.title}</h2><div class="track grammar-track" role="group" aria-label="${tool.title}">${tool.items.map(([label],i)=>`<button class="btn" data-tool="${i}" aria-pressed="${i===currentTool}">${label}</button>`).join('')}</div>
  <p class="question structure" lang="${language}">${item[2].split(' | ').map(part=>'<span>'+escape(part)+'</span>').join('')}</p><p>${item[3]}</p><div class="actions">${say(item[2])}${link(lessonURL(item[1]),'Kapcsolódó lecke')}</div></section>`;
}
function lessonView(l){
  return `<div class="prose"><p><a class="muted" href="#map">Tudástérkép</a> · ${l.level} · ${l.topic}</p><h1>${l.title}</h1><p>${l.why}</p>
  <section class="card section"><h2>Szabályok és kivételek</h2><ul>${l.rules.map(x=>`<li>${x}</li>`).join('')}</ul><div class="table-wrap"><table><thead><tr><th scope="col">Szerkezet</th><th scope="col">Példa vagy alak</th></tr></thead><tbody>${l.table.map(([key,value])=>`<tr><th scope="row">${key}</th><td>${value}</td></tr>`).join('')}</tbody></table></div></section>
  <section class="card section"><h2>Példamondatok</h2>${l.examples.map(([example,translation])=>`<div class="example row between"><div><strong lang="${language}">${example}</strong><br><span class="muted">${translation}</span></div>${say(example)}</div>`).join('')}</section>
  <section class="card section"><h2>Gyakori hiba</h2><p><s>${l.mistake[0]}</s></p><p><strong>${l.mistake[1]}</strong></p><p>${l.mistake[2]}</p></section>
  <div class="actions section">${link(exercisesURL(l.id,'practice'),'Gyakorlás','primary')}${link(exercisesURL(l.id,'adaptive'),'Adaptív gyakorlás')}${link(exercisesURL(l.id,'quiz'),'Leckezáró ellenőrzés')}${link('#cards/'+l.id,'Szókártyák')}</div></div>`;
}
function handbook(){
  return title('Nyelvtani kézikönyv','Keress szabályokra, példákra és nyelvtani fogalmakra. A táblázatok a leckéktől függetlenül is használhatók.')+
    `<section class="card"><div class="grid two"><label class="field"><span>Keresés a nyelvtanban</span><input id="grammar-search" type="search" placeholder="pl. ${language==='en'?'Present Perfect':'Dativ'}" autocomplete="off"></label><label class="field"><span>Szint</span><select id="grammar-level"><option value="all">Minden elérhető szint</option>${levels.filter(level=>catalog[language].some(l=>l.level===level)).map(l=>'<option>'+l+'</option>').join('')}</select></label></div><p id="grammar-count" class="muted" role="status"></p><div id="grammar-results"></div></section>
    <section class="section"><h2>Összehasonlító táblázatok</h2>${comparisons[language].map(item=>`<details class="card section"><summary><strong>${escape(item.title)}</strong></summary><div class="table-wrap section"><table><thead><tr>${item.headers.map(h=>'<th scope="col">'+escape(h)+'</th>').join('')}</tr></thead><tbody>${item.rows.map(row=>'<tr>'+row.map((v,i)=>i===0?'<th scope="row">'+escape(v)+'</th>':'<td>'+escape(v)+'</td>').join('')+'</tr>').join('')}</tbody></table></div><div class="actions section">${item.links.map(id=>link(lessonURL(id),escape(getLesson(id).title))).join('')}</div></details>`).join('')}</section>`;
}
function bindHandbook(){
  const input=$('grammar-search'),level=$('grammar-level');
  const update=()=>{
    const hits=searchLessons(catalog[language],input.value,level.value);
    $('grammar-count').textContent=hits.length+' találat';
    $('grammar-results').innerHTML=hits.length?hits.map(l=>`<details class="card section"><summary><strong>${escape(l.title)}</strong> · ${l.level}</summary><p>${escape(l.why)}</p><ul>${l.rules.map(r=>'<li>'+escape(r)+'</li>').join('')}</ul><div class="actions">${link(lessonURL(l.id),'Teljes lecke')}${link(exercisesURL(l.id,'practice'),'Gyakorlás','primary')}</div></details>`).join(''):'<p>Nincs találat. Próbálj rövidebb keresőkifejezést vagy másik szintet.</p>';
  };
  input.oninput=update;level.onchange=update;update();
}
function coach(){
  const stats=skills(), next=plan(), due=stats.filter(s=>s.due), weak=stats.filter(s=>s.weak), last=latestPlacement(data.events,language);
  const label=s=>s.weak?'Célzott hibajavítás':s.due?'Esedékes ismétlés':s.attempts?'Tudás megerősítése':'Új lecke';
  const actions=s=>link(lessonURL(s.lesson.id),'Magyarázat')+link(exercisesURL(s.lesson.id,'adaptive'),'Adaptív gyakorlás','primary');
  return title('Személyre szabott tanulási terv','A korábbi válaszaid alapján. Az ajánlások nyelvenként és fiókonként külön készülnek.')+
  `<div class="grid"><section class="card stat">Esedékes ismétlés<strong>${due.length}</strong></section><section class="card stat">Gyakorlandó témák<strong>${weak.length}</strong></section><section class="card stat">Megerősített témák<strong>${stats.filter(s=>s.mastered).length}</strong></section></div>
  <section class="card section"><h2>Szintfelmérés</h2><p>${last?'Utolsó felmérés: '+dateLabel(last.at)+' · Javaslat: '+escape(last.start):'Még nincs elvégzett felmérés.'}</p><p class="muted">50 kérdés, A1–C1 nyelvtan. Nem hivatalos nyelvvizsga-minősítés.</p>${link('#placement',last?'Új felmérés':'Szintfelmérő indítása','primary')}</section>
  <section class="section"><h2>Ajánlott következő lépések</h2><div class="grid">${next.map(s=>`<article class="card">${tag(s.lesson.level+' · '+label(s))}<h3>${escape(s.lesson.title)}</h3><p class="muted">${s.accuracy===null?'Még nincs mérés':Math.round(s.accuracy*100)+'% a legutóbbi válaszokból'} · ${difficultyLabel[s.difficulty]}</p><div class="actions">${actions(s)}</div></article>`).join('')}</div></section>
  <section class="card section"><h2>Ismétlési naptár</h2><p class="muted">A sikeres gyakorlások után 1, 3, 7, 14 vagy 30 napos időköz. Hibás kör után újra 1 nap.</p>${stats.filter(s=>s.dueAt!==null).sort((a,b)=>a.dueAt-b.dueAt).map(s=>`<p class="row between"><a href="${exercisesURL(s.lesson.id,'adaptive')}">${escape(s.lesson.title)}</a><strong>${s.due?'Esedékes':dateLabel(s.dueAt)}</strong></p>`).join('')||'<p>Még nincs ütemezett ismétlés.</p>'}</section>
  <section class="card section"><h2>Nyelvtani kompetenciák</h2><p class="muted">Legfeljebb 12 legutóbbi értékelhető válasz leckénként. A még nem mért tudás nem nulla százalék.</p>${stats.map(s=>`<div class="section"><div class="row between"><a href="${lessonURL(s.lesson.id)}">${escape(s.lesson.title)}</a><strong>${s.accuracy===null?'Nincs adat':Math.round(s.accuracy*100)+'% ('+s.attempts+' válasz)'}</strong></div>${s.accuracy===null?'':meter(Math.round(s.accuracy*100),100)}</div>`).join('')}</section>`;
}
function placement(){
  const selected=route()[1]||'all', isCheck=selected!=='all';
  const count=placementTasks(language,()=>.5,selected).length;
  if(!assessment||assessment.lang!==language||assessment.level!==selected)return title(isCheck?selected+' nyelvtani szintzáró':'Nyelvtani szintfelmérő',count+' kérdés · '+(isCheck?selected:'A1–C1'))+
    '<section class="card prose"><p>A felmérés során csak a végén kapsz visszajelzést. A szintjavaslat tájékoztató jellegű, nem vizsgálja a beszédet, hallásértést vagy a teljes CEFR-tananyagot.</p>'+(isCheck?'<p>A szintzáró a szintfelmérő szintenkénti kérdéseit használja (A0: 2, A1/A2: 8, B1/B2: 12, C1: 10 kérdés). Legalább 75% a cél; nem hivatalos vizsga, és nem zár le leckéket.</p>':'')+'<button class="btn primary" id="placement-start">Kezdés</button></section>';
  const a=assessment;
  if(a.index===a.tasks.length){
    const summary=placementSummary(a.answers);
    const results=isCheck?[{level:selected,total:a.answers.length,correct:a.answers.filter(r=>r.status==='correct').length}]:summary.levels;
    const passed=isCheck&&results[0].correct/results[0].total>=.75;
    return title(isCheck?'Szintzáró eredménye':'Szintfelmérő eredménye',isCheck?(passed?'Sikeres gyakorló szintzáró (legalább 75%).':'Még nem érte el a 75%-os célt.'):'Javasolt kiindulás: '+summary.start)+
      `<section class="card">${results.map(l=>`<p class="row between"><strong>${l.level}</strong><span>${l.total?l.correct+' / '+l.total:'Nincs mérés'}</span></p>${l.total?meter(l.correct,l.total):''}`).join('')}<p class="muted">A felmérés nem zár le leckéket automatikusan.</p><div class="actions">${link('#coach','Személyre szabott terv','primary')}<button class="btn" id="placement-start">Új felmérés</button></div></section><section class="card section"><h2>Válaszok és magyarázatok</h2>${a.answers.map(r=>`<div class="error-item"><strong>${escape(r.prompt)}</strong><p>${r.status==='correct'?'Helyes':'Javítandó'} · Válaszod: ${escape(r.input||'Kihagyva')}<br>Megoldás: ${escape(r.expected)}</p><p>${escape(r.why)}</p><a href="${lessonURL(r.lesson)}">Kapcsolódó lecke</a></div>`).join('')}</section>`;
  }
  const task=a.tasks[a.index];
  return title(isCheck?'Szintzáró':'Szintfelmérő',task.level+' · '+(a.index+1)+' / '+a.tasks.length)+`<section class="card prose">${meter(a.index,a.tasks.length)}<p class="question section">${escape(task.prompt)}</p><div class="choice-grid">${task.options.map((o,i)=>`<button class="btn choice" type="button" data-placement="${i}" aria-pressed="${a.selected===i}">${escape(o)}</button>`).join('')}</div><div class="actions section"><button class="btn primary" id="placement-next" ${a.selected===undefined?'disabled':''}>Tovább</button><button class="btn" id="placement-skip">Nem tudom</button></div></section>`;
}
function bindPlacement(){
  if($('placement-start'))$('placement-start').onclick=()=>{const level=route()[1]||'all';assessment={lang:language,level,tasks:placementTasks(language,Math.random,level),index:0,answers:[],start:performance.now()};render(true);};
  if(!$('placement-next'))return;
  const a=assessment,task=a.tasks[a.index];
  for(const control of main.querySelectorAll('[data-placement]'))control.onclick=()=>{
    a.selected=Number(control.dataset.placement);render();main.querySelector('[data-placement="'+a.selected+'"]').focus();
  };
  const advance=skip=>{
    if(a!==assessment||a.index>=a.tasks.length||(!skip&&a.selected===undefined))return;
    const input=skip?'':task.options[a.selected];
    a.answers.push({level:task.level,lesson:task.lesson,status:skip?'incorrect':evaluate(task,input).status,prompt:task.prompt,input,expected:task.answers.join(' / '),why:task.why});
    a.index++;a.selected=undefined;
    if(a.index===a.tasks.length){
      const at=Date.now(),runId=crypto.randomUUID(),seconds=Math.min(7200,Math.max(1,Math.round((performance.now()-a.start)/1000)));
      const events=a.answers.map((r,i)=>{
        const {level,lesson,...answer}=r;
        return {id:crypto.randomUUID(),lang:a.lang,lesson,level,mode:a.level==='all'?'placement':'levelcheck',runId,kind:'learning',at,day:dayKey(new Date(at)),seconds:Math.floor(seconds/a.answers.length)+(i<seconds%a.answers.length?1:0),completed:false,answers:[answer]};
      });
      data={...data,events:[...data.events,...events]};save();
    }
    render(true);
  };
  $('placement-next').onclick=()=>advance(false);$('placement-skip').onclick=()=>advance(true);
}
function verbs(){
  return title('Igeragozó','Keresd meg az igét vagy magyar jelentését. Ellenőrzött, előre megadott igealakok.')+
  '<section class="card"><label class="field"><span>Ige vagy jelentés</span><input id="verb-search" type="search" autocomplete="off"></label><label class="field"><span>Választott ige</span><select id="verb-select"></select></label><div id="verb-result" class="section"></div></section>';
}
function bindVerbs(){
  const search=$('verb-search'),select=$('verb-select'),result=$('verb-result');
  let matches=[];
  const table=(title,rows)=>`<h3>${title}</h3><div class="table-wrap"><table><tbody>${rows.map(([k,v])=>`<tr><th scope="row">${escape(k)}</th><td lang="${language}">${escape(v)}</td></tr>`).join('')}</tbody></table></div>`;
  const show=()=>{
    const row=matches[Number(select.value)];
    if(!row){result.textContent='Nincs találat a jelenlegi igetárban.';return;}
    const forms=verbForms(language,row);
    result.innerHTML=`<h2>${escape(row[0])} · ${escape(row[1])}</h2>${table('Jelen idő',forms.present)}${table('További igealakok',forms.other)}`;
  };
  const filter=()=>{matches=findVerbs(language,search.value);select.innerHTML=matches.map((r,i)=>`<option value="${i}">${escape(r[0])} – ${escape(r[1])}</option>`).join('');select.disabled=!matches.length;show();};
  search.oninput=filter;select.onchange=show;filter();
}
function practice(){
  return title('Gyakorlás','Minden leckénél választhatsz gyakorlást, leckezárót vagy felolvasható kártyákat.')+link('#coach','Személyre szabott gyakorlás','primary')+
    `<div class="grid">${catalog[language].map(l=>`<article class="card">${tag(l.level+' · '+l.topic)}<h3>${l.title}</h3><div class="actions">${link(exercisesURL(l.id,'practice'),'Feladatok')}${link(exercisesURL(l.id,'adaptive'),'Adaptív')}${link('#cards/'+l.id,'Kártyák')}</div></article>`).join('')}</div>`;
}
function exerciseView(l,stage){
  const key=language+'/'+l.id+'/'+stage;
  if(exercise?.key!==key)exercise={key,tasks:stage==='adaptive'?adaptiveTasks(l,skills().find(s=>s.lesson.id===l.id),data.events,language):generate(l,stage),index:0,answers:[],words:[],start:performance.now()};
  const e=exercise, total=e.tasks.length;
  if(e.index===total){
    const hits=e.answers.filter(a=>a.status==='correct').length, unknown=e.answers.filter(a=>a.status==='unknown').length;
    return title('Eredmény',l.title)+`<section class="card prose"><h2>${hits} / ${total} egyező megoldás</h2><p>${stage==='quiz'?(hits/total>=.75?'A leckét befejezted.':'A lecke lezárásához legalább 75% egyezés szükséges.'):'A gyakorlást elmentettük.'}</p>${unknown?`<p>${unknown} fordítást a program nem tudott automatikusan minősíteni.</p>`:''}<div class="actions">${link(lessonURL(l.id),'Vissza a leckéhez','primary')}<button class="btn" id="restart">Újrapróbálom</button></div></section>`;
  }
  const task=e.tasks[e.index], feedback=e.feedback, selected=e.selected, words=e.words;
  const controls=task.options?`<div class="choice-grid">${task.options.map((o,i)=>`<button class="btn choice" type="button" data-option="${i}" aria-pressed="${selected===i}" ${feedback?'disabled':''}>${escape(o)}</button>`).join('')}</div>`:
    task.words?`<div class="word-bank" aria-label="Választott szavak" id="picked">${words.map((i,p)=>`<button class="btn" type="button" data-remove="${p}" ${feedback?'disabled':''}>${escape(task.words[i])}</button>`).join('')}</div><div class="word-bank" aria-label="Választható szavak">${task.words.map((word,i)=>`<button class="btn" type="button" data-word="${i}" ${feedback||words.includes(i)?'disabled':''}>${escape(word)}</button>`).join('')}</div>`:
    `<label class="field"><span>Válaszod</span><input id="answer" autocomplete="off" spellcheck="false" maxlength="500" ${feedback?'readonly':''} value="${escape(e.input??'')}"></label>`;
  return title(stage==='quiz'?'Leckezáró ellenőrzés':stage==='adaptive'?'Adaptív gyakorlás':'Gyakorlás',l.title)+`<section class="card prose"><div class="row between">${tag(task.label+(task.difficulty?' · '+difficultyLabel[task.difficulty]:''))}<span>${e.index+1} / ${total}</span></div>${meter(e.index,total)}<p class="question section">${escape(task.prompt)}</p>
  ${task.hint&&!feedback?`<details class="section"><summary>Segítség</summary><p>${escape(task.hint)}</p></details>`:''}<form id="exercise-form">${controls}<div class="actions section">${feedback?'<button class="btn primary" id="next" type="button">Tovább</button>':'<button class="btn primary" type="submit">Ellenőrzés</button>'}${link(lessonURL(l.id),'Vissza a leckéhez')}</div></form>
  ${feedback?`<div role="status" id="feedback" tabindex="-1" class="feedback ${feedback.status==='unknown'?'unknown':feedback.status==='incorrect'?'bad':''}"><strong>${{correct:'Helyes válasz.',incorrect:'Javítandó válasz.',unknown:'Ezt a fordítást nem tudjuk automatikusan minősíteni. Ettől még helyes lehet.'}[feedback.status]}</strong><p>${escape(task.why)}</p><p>Elfogadott minta: <span lang="${language}">${task.answers.map(escape).join(' / ')}</span></p>${say(task.answers[0])}</div>`:''}</section>`;
}
function bindExercise(l,stage){
  const e=exercise, task=e.tasks[e.index];
  if(!task){$('restart').onclick=()=>{exercise=null;render(true);};return;}
  const focusControl=(query)=>main.querySelector(query)?.focus();
  for(const el of main.querySelectorAll('[data-option]'))el.onclick=()=>{
    e.selected=Number(el.dataset.option);render();focusControl('[data-option="'+e.selected+'"]');
  };
  for(const el of main.querySelectorAll('[data-word]'))el.onclick=()=>{
    e.words.push(Number(el.dataset.word));render();focusControl('#picked button:last-child');
  };
  for(const el of main.querySelectorAll('[data-remove]'))el.onclick=()=>{
    const [index]=e.words.splice(Number(el.dataset.remove),1);render();focusControl('[data-word="'+index+'"]');
  };
  $('exercise-form').onsubmit=event=>{
    event.preventDefault();if(e.feedback)return;
    const value=task.options?task.options[e.selected]:task.words?e.words.map(i=>task.words[i]).join(' '):$('answer').value;
    const result=evaluate(task,value||'');
    if(result.status==='empty'){notice('Adj meg egy választ.');return;}
    e.input=value;e.feedback=result;render();$('feedback').focus();
  };
  if($('next'))$('next').onclick=()=>{
    e.answers.push({status:e.feedback.status,prompt:task.prompt,input:e.input,expected:task.answers.join(' / '),why:task.why});
    e.index++;e.words=[];e.selected=undefined;e.input='';e.feedback=null;
    if(e.index===e.tasks.length)record(stage==='quiz'?'quiz':'learning',l.id,(performance.now()-e.start)/1000,e.answers,stage==='quiz'&&e.answers.filter(a=>a.status==='correct').length/e.tasks.length>=.75);
    render(true);
  };
}
function cards(l){
  if(flash?.key!==language+'/'+l.id)flash={key:language+'/'+l.id,i:0,flip:false,start:performance.now()};
  const [sentence,translation]=l.examples[flash.i];
  return title('Szókártyák',l.title)+`<section class="card prose"><p class="eyebrow">${flash.i+1} / ${l.examples.length}</p><h2 lang="${flash.flip?'hu':language}">${flash.flip?translation:sentence}</h2><div class="actions"><button class="btn" id="flip">Megfordítás</button>${say(sentence)}<button class="btn primary" id="card-next">${flash.i+1===l.examples.length?'Kártyakör lezárása':'Következő kártya'}</button></div></section>`;
}
function bindCards(l){
  $('flip').onclick=()=>{flash.flip=!flash.flip;render();$('flip').focus();};
  $('card-next').onclick=()=>{
    if(flash.i+1===l.examples.length){record('cards',l.id,(performance.now()-flash.start)/1000);notice('A kártyakört elmentettük.');location.hash=lessonURL(l.id);return;}
    flash.i++;flash.flip=false;render();$('card-next').focus();
  };
}
function progress(){
  const m=stat(), all=catalog[language], max=Math.max(1,...m.days.map(d=>d.seconds));
  const trend=m.days.map(d=>{
    const answers=m.events.filter(e=>e.day===d.key&&e.mode!=='vocabulary').flatMap(e=>e.answers).filter(a=>a.status!=='unknown');
    return {...d,total:answers.length,correct:answers.filter(a=>a.status==='correct').length};
  });
  const topics=[...new Set(all.map(l=>l.topic))];
  const topicStats=topics.map(topic=>{
    const ids=all.filter(l=>l.topic===topic).map(l=>l.id);
    const results=m.events.filter(e=>ids.includes(e.lesson)).flatMap(e=>e.answers).filter(a=>a.status!=='unknown');
    const correct=results.filter(a=>a.status==='correct').length;
    return {topic,results,correct};
  });
  const targets=topicStats.filter(x=>x.correct<x.results.length).sort((a,b)=>a.correct/a.results.length-b.correct/b.results.length).slice(0,3);
  return title('Fejlődés',languages[language]+' tanulási adatok')+link('#coach','Kompetenciák és ismétlési naptár','primary')+`<div class="grid"><section class="card stat">Befejezett leckék<strong>${m.completed.size}</strong></section><section class="card stat">Gyakorlási idő<strong>${minutes(m.seconds)} perc</strong></section><section class="card stat">Korábbi hibák<strong>${m.errors.length}</strong></section></div>
  <section class="card section"><h2>Haladás szintenként</h2>${levels.filter(level=>all.some(l=>l.level===level)).map(level=>{const ls=all.filter(l=>l.level===level),n=ls.filter(l=>m.completed.has(l.id)).length,last=latestLevelCheck(data.events,language,level);return `<p class="row between"><strong>${level}</strong><span>${n} / ${ls.length} lecke</span></p>${meter(n,ls.length)}<p class="muted">${last?`Utolsó szintzáró: ${last.correct} / ${last.total}`:"Még nincs szintzáró"} · <a href="#placement/${level}">Szintzáró indítása</a></p>`;}).join("")}</section>
  <section class="card section"><h2>Aktivitás az elmúlt hét napban</h2><div class="bars">${m.days.map(d=>`<div class="bar"><i style="height:${d.seconds/max*100}%" aria-hidden="true"></i><strong>${minutes(d.seconds)} p</strong><span>${d.key.slice(5).replace('-','.')}</span></div>`).join('')}</div></section>
  <section class="card section"><h2>Válaszpontosság az elmúlt hét napban</h2><p class="muted">Értékelhető válaszok aránya; a feladatok nehézsége eltérhet. Üres nap nem számít nullának.</p>${trend.map(d=>`<div class="section"><div class="row between"><span>${d.key.slice(5).replace('-','.')}</span><strong>${d.total?Math.round(d.correct/d.total*100)+'% · '+d.total+' válasz':'Nincs adat'}</strong></div>${d.total?meter(d.correct,d.total):''}</div>`).join('')}</section>
  <div class="grid two section"><section class="card"><h2>Témakörönkénti teljesítmény</h2>${topicStats.map(s=>`<p class="row between"><span>${s.topic}</span><strong>${s.results.length?s.correct+' / '+s.results.length:'Nincs adat'}</strong></p>`).join('')}</section>
  <section class="card"><h2>Ajánlott ismétlés</h2>${targets.length?targets.map(t=>`<p><a href="${exercisesURL(m.errors.find(error=>all.find(l=>l.id===error.lesson)?.topic===t.topic)?.lesson||all.find(l=>l.topic===t.topic).id,'practice')}">${t.topic} · Gyakorlás</a></p>`).join(''):'<p class="muted">A gyakorlatok után itt jelennek meg az ismétlendő témakörök.</p>'}
  <h2 class="section">Befejezett leckék</h2>${m.completed.size?all.filter(l=>m.completed.has(l.id)).map(l=>`<p><a href="${lessonURL(l.id)}">${l.title}</a></p>`).join(''):'<p class="muted">A sikeres leckezárók után itt jelennek meg a leckék.</p>'}</section></div>
  <section class="card section"><h2>Hibagyűjtemény</h2>${m.errors.length?`<details><summary>${m.errors.length} hiba megtekintése</summary>${m.errors.map(e=>`<div class="error-item"><strong>${escape(e.prompt)}</strong><p>Válasz: ${escape(e.input)}<br>Javítás: ${escape(e.expected)}</p><p class="muted">${escape(e.why)}</p></div>`).join('')}</details>`:'<p class="muted">Még nincs eltárolt hiba ehhez a nyelvhez.</p>'}</section>`;
}

function selectOptions(items,selected){return items.map(([value,label])=>`<option value="${value}" ${value===selected?'selected':''}>${label}</option>`).join('');}
function authPanel(){
  if(onlineProblem)return `<p class="muted">${escape(onlineProblem)}</p>`;
  if(!configured)return '<p class="muted">Vendégmódban az adatok ebben a böngészőben maradnak. Az online fiók a Supabase beállítása után érhető el.</p>';
  if(!client)return '<p>A fiókszolgáltatás betöltése…</p>';
  if(recoveryMode)return `<form id="password-form" class="form-grid"><label class="field"><span>Új jelszó</span><input name="password" type="password" minlength="8" autocomplete="new-password" required></label><div>${button('Mentés','primary').replace('type="button"','type="submit"')}</div></form>`;
  if(uid)return `<p>Bejelentkezve: <strong>${escape(session?.user?.email??'')}</strong></p><p id="sync-status" role="status">${escape(syncStatus)}</p><div class="actions"><button class="btn" id="sync-now">Szinkronizálás</button><button class="btn" id="import-guest">Vendégeredmények hozzáadása</button><button class="btn" id="logout">Kijelentkezés</button><button class="btn danger" id="delete-account">Online fiók törlése</button></div>`;
  return `<form id="auth-form" class="form-grid"><label class="field"><span>E-mail-cím</span><input name="email" type="email" autocomplete="username" required></label><label class="field"><span>Jelszó</span><input name="password" type="password" minlength="8" autocomplete="current-password"></label>${captchaConfigured?'<div data-captcha-widget></div><p class="muted" role="status" data-captcha-status>Biztonsági ellenőrzés betöltése…</p><div><button class="btn" type="button" data-captcha-retry hidden>Újrapróbálkozás</button></div>':''}<div class="actions"><button class="btn primary" type="submit" value="login" ${captchaConfigured?'disabled':''}>Bejelentkezés</button><button class="btn" type="submit" value="register" ${captchaConfigured?'disabled':''}>Regisztráció</button><button class="btn" type="submit" value="reset" ${captchaConfigured?'disabled':''}>Jelszó-visszaállítás</button></div></form>`;
}
function profile(){
  const p=data.profile;
  return title('Profil és mentés','Állítsd be a tanulási célodat és kezeld a mentéseidet.')+`
  <section class="card"><h2>Tanulási beállítások</h2><form class="form-grid" id="profile-form">
  <label class="field"><span>Megjelenített név</span><input name="name" maxlength="50" value="${escape(p.name)}" autocomplete="nickname"></label>
  <div class="grid two"><label class="field"><span>Célnyelv</span><select name="language">${selectOptions(Object.entries(languages),language)}</select></label><label class="field"><span>Célszint</span><select name="target">${selectOptions(levels.map(v=>[v,v]),p.target)}</select></label></div>
  <label class="field"><span>Napi cél percben</span><input name="goal" value="${p.goal}" type="number" min="1" max="180" required></label><div><button class="btn primary">Beállítások mentése</button></div></form></section>
  <section class="card section"><h2>Online fiók</h2>${authPanel()}</section>
  <section class="card section"><h2>Adatkezelés</h2>${local.error?`<p class="muted">${escape(local.error)}</p>`:''}
  <div class="actions"><button class="btn" id="export-data">JSON exportálása</button>${local.recovery!==undefined?'<button class="btn" id="export-raw">Eredeti mentés letöltése</button>':''}
  ${uid?'':'<button class="btn danger" id="clear-guest">Vendégadatok törlése</button>'}</div></section>`;
}
async function authAction(control,action){
  control.disabled=true;
  try{
    const message=await action();
    if(message)notice(message);
  }catch{notice('A fiókművelet sikertelen. Ellenőrizd a kapcsolatot és a megadott adatokat.');}
  finally{control.disabled=false;}
}
function bindProfile(){
  $('profile-form').onsubmit=event=>{
    event.preventDefault();
    const f=new FormData(event.currentTarget);
    language=f.get('language');selectedLevel='A1';currentTool=0;
    changeProfile({name:f.get('name').trim(),language,target:f.get('target'),goal:Number(f.get('goal'))});
    render();notice('A beállításokat elmentettük.');
  };
  $('export-data').onclick=()=>download('lingvoria-mentes.json',JSON.stringify(data,null,2));
  if($('export-raw'))$('export-raw').onclick=()=>download('lingvoria-eredeti.json',local.recovery);
  if($('clear-guest'))$('clear-guest').onclick=()=>{
    if(!confirm('Törlöd ennek a böngészőnek a vendégadatait?'))return;
    if(!driver.remove(null)){notice('A böngésző nem engedte törölni az adatokat.');return;}
    local=driver.read(null);data=local.state;language=data.profile.language;render();
  };
  const form=$('auth-form');
  if(form){
    const captcha=captchaConfigured?mountCaptcha(form):null;
    captchaController=captcha;
    let pending=false;
    form.onsubmit=async event=>{
      event.preventDefault();
      if(pending)return;
      const control=event.submitter||form.querySelector('button[value="login"]'), f=new FormData(form);
      const email=f.get('email').trim(),password=f.get('password'),action=control.value;
      if(action!=='reset'&&password.length<8){notice('Adj meg legalább nyolc karakteres jelszót.');return;}
      const token=captcha?.takeToken();
      if(captcha&&!token){notice('Előbb fejezd be a biztonsági ellenőrzést.');return;}
      pending=true;
      try{
        await authAction(control,async()=>{
          const result=await submitAuth(client.auth,action,email,password,redirectURL(),token);
          if(result.error?.code==='captcha_failed')return 'A biztonsági ellenőrzés nem sikerült. Próbáld újra!';
          if(result.error)throw result.error;
          if(action==='register'&&!result.data.session)return 'Ha a regisztráció fogadható, ellenőrizd az e-mail-fiókodat.';
          if(action==='reset')return 'Ha a címhez tartozik fiók, ellenőrizd a visszaállító e-mailt.';
          return 'Sikeres bejelentkezés.';
        });
      }finally{pending=false;captcha?.finish();}
    };
  }
  if($('password-form'))$('password-form').onsubmit=event=>{
    event.preventDefault();const password=new FormData(event.currentTarget).get('password');
    authAction(event.submitter,async()=>{
      const {error}=await client.auth.updateUser({password});
      if(error)throw error;
      recoveryMode=false;render();return 'A jelszó megváltozott.';
    });
  };
  if($('sync-now'))$('sync-now').onclick=sync;
  if($('import-guest'))$('import-guest').onclick=()=>{
    if(!confirm('Hozzáadod a böngésző vendégként rögzített eredményeit ehhez a fiókhoz?'))return;
    const guest=driver.read(null).state;
    data=merge(data,{...guest,profile:data.profile});save();notice('A vendégeredmények hozzáadva.');
  };
  if($('logout'))$('logout').onclick=event=>authAction(event.currentTarget,async()=>{
    const {error}=await client.auth.signOut({scope:'local'});if(error)throw error;return 'Kijelentkeztél.';
  });
  if($('delete-account'))$('delete-account').onclick=event=>{
    if(!confirm('Végleg törlöd az online fiókodat és a hozzá tartozó tanulási adatokat?'))return;
    authAction(event.currentTarget,async()=>{
      const owner=uid;
      const {error}=await client.rpc('delete_my_account');if(error)throw error;
      const removed=driver.remove(owner);
      await client.auth.signOut({scope:'local'}).catch(()=>{});
      onSession('SIGNED_OUT',null);
      return removed?'Az online fiók és a helyi fiókmentés törölve.':'Az online fiók törölve. A böngésző helyi másolatát nem sikerült eltávolítani.';
    });
  };
}
function render(focus=false){
  captchaController?.dispose();captchaController=null;
  const [page='home',id,stage]=route();
  const view=page||'home';
  const l=getLesson(id);
  const known=Object.hasOwn(pages,view)&&(!['lesson','cards','exercise'].includes(view)||l)&&
    (view!=='exercise'||['practice','quiz','adaptive'].includes(stage))&&
    (view!=='placement'||!id||id==='all'||catalog[language].some(l=>l.level===id));
  document.documentElement.lang='hu';
  $('section-label').textContent=known?pages[view]:'A lap nem található';
  $('mode-label').textContent=uid?'Online fiók':'Vendégmód';
  for(const el of document.querySelectorAll('nav a')){
    const current=view==='lesson'?'map':['exercise','cards'].includes(view)?'practice':view;
    if(el.hash==='#'+current)el.setAttribute('aria-current','page');else el.removeAttribute('aria-current');
  }
  for(const lang of Object.keys(languages))$(lang).setAttribute('aria-pressed',String(lang===language));
  if(!known){main.innerHTML=title('A lap nem található','A lecke ezen a nyelven nem érhető el.')+link('#map','Tudástérkép','primary');}
  else{
    const template={home,map:mapView,handbook,coach,placement,verbs,words:studio.words,games:studio.games,rewards:studio.rewards,exam:exam.view,lesson:()=>lessonView(l),practice,exercise:()=>exerciseView(l,stage),cards:()=>cards(l),progress,admin:admin.view,profile};
    main.innerHTML=template[view]();
    if(view==='profile')bindProfile();
    if(view==='admin')admin.bind(main);
    if(view==='handbook')bindHandbook();
    if(view==='placement')bindPlacement();
    if(view==='verbs')bindVerbs();
    if(view==='words')studio.bindWords(main);
    if(view==='games')studio.bindGames(main,speak);
    if(view==='exam')exam.bind(main);
    if(view==='exercise')bindExercise(l,stage);
    if(view==='cards')bindCards(l);
    if(view==='map'){
      for(const control of main.querySelectorAll('[data-level]'))control.onclick=()=>{
        selectedLevel=control.dataset.level;render();main.querySelector('[data-level="'+selectedLevel+'"]').focus();
      };
      for(const control of main.querySelectorAll('[data-tool]'))control.onclick=()=>{
        currentTool=Number(control.dataset.tool);render();main.querySelector('[data-tool="'+currentTool+'"]').focus();
      };
    }
  }
  bindAudio();
  if(focus){main.focus({preventScroll:true});window.scrollTo(0,0);}
}
function onSession(event,active){
  session=active;
  const owner=active?.user?.id??null;
  if(event==='PASSWORD_RECOVERY'){recoveryMode=true;location.hash='#profile';}
  if(owner===uid){if(recoveryMode){admin.reset();render();}return;}
  clearTimeout(syncTimer);pendingSync=false;syncStatus='';admin.reset();uid=owner;
  if(!owner)recoveryMode=false;
  local=driver.read(uid);data=local.state;language=data.profile.language;exercise=null;flash=null;assessment=null;studio.reset();exam.reset();selectedLevel='A1';currentTool=0;
  render();
  if(uid){pendingSync=true;sync();admin.checkAccess();}
}
for(const lang of Object.keys(languages))$(lang).onclick=()=>{
  if(language===lang)return;
  language=lang;exercise=null;flash=null;assessment=null;studio.reset();exam.reset();currentTool=0;selectedLevel='A1';changeProfile({language});render();
};
function setTheme(theme){
  document.documentElement.dataset.theme=theme;
  $('theme').setAttribute('aria-label',theme==='dark'?'Világos mód bekapcsolása':'Sötét mód bekapcsolása');
  $('theme').textContent=theme==='dark'?'☼':'☾';
  try{localStorage.setItem('lingvoria:theme',theme);}catch{}
}
try{if(localStorage.getItem('lingvoria:theme')==='light')setTheme('light');}catch{}
$('theme').onclick=()=>setTheme(document.documentElement.dataset.theme==='dark'?'light':'dark');
window.addEventListener('hashchange',()=>{if(location.hash==='#main'){main.focus();return;}exercise=null;flash=null;assessment=null;studio.reset();exam.reset();admin.clearPage();window.speechSynthesis?.cancel();if(route()[0]==='admin')admin.checkAccess();render(true);});
window.addEventListener('online',sync);
window.addEventListener('focus',()=>{if(uid){sync();if(route()[0]==='admin')admin.checkAccess();}});
render();
if(configured)connect(onSession).then(value=>{client=value;if(route()[0]==='profile')render();if(uid){sync();admin.checkAccess();}}).catch(()=>{
  onlineProblem='Az online fiókszolgáltatás nem töltődött be. A vendégmód továbbra is használható.';
  if(route()[0]==='profile')render();
});
