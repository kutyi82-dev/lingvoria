import {examBank} from './content/exam-bank.js';
import {examSkills,objective,examTasks,examScore,remaining,examSummary,examAdvice,examMinutes} from './exam.js';
export function createExam({getContext,render,saveRound,escape,title,meter,notice,speak}){
 let level='B2',run=null,work=null,timer=null;
 const stop=()=>{if(timer!==null)clearInterval(timer);timer=null;};
 const reset=()=>{stop();run=null;work=null;level='B2';};
 const ctx=()=>getContext();
 const btn=(id,label,primary=false)=>'<button type="button" class="btn '+(primary?'primary':'')+'" id="'+id+'">'+label+'</button>';
 function finish(){
  if(!run||run.results)return;stop();
  const r=run;r.results=examScore(r.tasks,r.responses);
  const groups=objective.filter(s=>r.results.some(a=>a.skill===s)).map(skill=>({lesson:'exam-'+r.level.toLowerCase()+'-'+skill,kind:'learning',mode:'exam',examLevel:r.level,examSkill:skill,examMode:r.mode,answers:r.results.filter(a=>a.skill===skill).map(({skill,...a})=>a)}));
  saveRound(groups,(Date.now()-r.started)/1000);render(true);
 }
 function view(){
  const {lang,events}=ctx();
  if(run){
   const r=run;
   if(r.results){const count=r.results.filter(a=>a.status==='correct').length;
    return title('Eredmény',count+' / '+r.tasks.length+' helyes válasz · '+r.level)+
    '<section class="card"><h2>Részletes eredmények</h2>'+objective.filter(s=>r.results.some(a=>a.skill===s)).map(s=>{const a=r.results.filter(a=>a.skill===s);return '<p>'+examSkills[s]+': '+a.filter(x=>x.status==='correct').length+' / '+a.length+'</p>'+meter(a.filter(x=>x.status==='correct').length,a.length);}).join('')+'<p class="muted">Nem hivatalos nyelvvizsgapontszám. A kihagyott kérdés nulla pont.</p>'+btn('exam-back','Vissza','primary')+'</section><section class="card section"><h2>Megoldások</h2>'+r.results.map(a=>'<div class="section"><strong>'+escape(a.prompt)+'</strong><p>Válaszod: '+escape(a.input||'Kihagyva')+' · '+(a.status==='correct'?'Helyes':'Javítandó')+'</p><p>Megoldás: '+escape(a.expected)+'</p><p>'+escape(a.why)+'</p></div>').join('')+(r.tasks.some(t=>t.skill==='listening')?'<details><summary>Hallásértési leirat</summary><p>'+escape(r.tasks.find(t=>t.skill==='listening').source)+'</p></details>':'')+'</section>';
   }
   const t=r.tasks[r.index];
   const controls=t.options?'<fieldset class="exam-options"><legend>Válaszd ki a helyes választ</legend>'+t.options.map((o,i)=>'<label class="exam-option"><input type="radio" name="exam-option" value="'+i+'" '+(r.responses[r.index]===o?'checked':'')+'> <span>'+escape(o)+'</span></label>').join('')+'</fieldset>':'<label class="field"><span>Írd be a hiányzó vagy javított alakot!</span><input id="exam-input" maxlength="500" autocomplete="off" spellcheck="false" value="'+escape(r.responses[r.index]??'')+'"></label>';
   return title(r.mode==='mock'?'Időkorlátos próbavizsga':examSkills[r.mode],r.level+' · '+(r.index+1)+' / '+r.tasks.length)+
   '<section class="card">'+(r.deadline?'<p role="timer" id="exam-clock" aria-live="off"></p>':'')+meter(r.index,r.tasks.length)+'<p class="muted">'+examSkills[t.skill]+'</p>'+
   (t.skill==='reading'?'<details open><summary>Olvasandó szöveg</summary><p lang="'+lang+'">'+escape(t.source)+'</p></details>':t.skill==='listening'?btn('exam-play','🔊 Szöveg meghallgatása')+'<p class="muted">A leirat a befejezés után érhető el. A felolvasás eszközfüggő; hanghiba esetén ne tekintsd mérésnek az eredményt.</p>':'')+
   '<h2 class="section">'+escape(t.prompt)+'</h2>'+controls+'<div class="actions section">'+btn('exam-prev','Előző')+btn('exam-next',r.index===r.tasks.length-1?'Befejezés':'Tovább',true)+btn('exam-exit','Megszakítás')+'</div><p class="muted">A befejezésig szabadon visszaléphetsz. A megoldások csak a végén láthatók.</p></section>';
  }
  if(work){
   const w=work,p=examBank[lang][level][w.skill];
   return title(examSkills[w.skill],level+' · Önálló készségfejlesztés')+'<section class="card prose"><h2>Feladat</h2><p>'+escape(p.prompt)+'</p>'+(w.skill==='writing'?'<label class="field"><span>Saját szöveged (nem kerül a szerverre)</span><textarea id="exam-draft" rows="10" maxlength="8000">'+escape(w.draft)+'</textarea></label><p class="muted" id="exam-wordcount"></p>':'<p>Beszélj hangosan, lehetőleg időre. Nincs hangrögzítés vagy automatikus beszédértékelés.</p>')+
   (w.reveal?'<h2>Mintamegoldás</h2><p lang="'+lang+'">'+escape(p.model)+'</p>'+btn('exam-model-audio','Mintamegoldás felolvasása')+'<h2 class="section">Önértékelés</h2>'+p.points.map((point,i)=>'<label class="field"><span><input type="checkbox" data-exam-check="'+i+'" '+(w.checked.has(i)?'checked':'')+'> '+escape(point)+'</span></label>').join('')+'<p class="muted">Csak a saját értékelésed darabszáma mentődik; a szöveg nem. Ez nem vizsgapontszám.</p>'+btn('exam-self-save','Önértékelés mentése',true):btn('exam-reveal','Mintamegoldás és értékelés',true))+'<div class="actions section">'+btn('exam-exit','Vissza')+'</div></section>';
  }
  const scores=examSummary(events,lang,level),advice=examAdvice(scores);
  return title('Nyelvvizsgafelkészítő','B1–C1 készségfejlesztés · önálló, nem hivatalos vizsgaminták')+
  '<section class="card"><label class="field"><span>Szint</span><select id="exam-level"><option '+(level==='B1'?'selected':'')+'>B1</option><option '+(level==='B2'?'selected':'')+'>B2</option><option '+(level==='C1'?'selected':'')+'>C1</option></select></label><h2 class="section">Készségenkénti eredmények</h2><p class="muted">Legutóbbi mérés. Az önértékelés elkülönül a gépi pontszámtól.</p>'+Object.entries(scores).map(([skill,s])=>'<p><strong>'+examSkills[skill]+'</strong> · '+(!s?'Még nincs adat':s.self?'Önértékelés: '+s.done+' / '+s.total:s.correct+' / '+s.total+' helyes')+'</p>').join('')+'<div class="section"><h3>Ajánlott következő lépés</h3><p>'+escape(advice.text)+'</p><button class="btn primary" data-exam-mode="'+advice.skill+'">Ajánlott gyakorlás indítása</button> <a class="btn" href="#coach">Nyelvtani tanulási terv</a></div></section>'+
  '<div class="grid section">'+Object.entries(examSkills).map(([skill,label])=>'<article class="card"><h2>'+label+'</h2><p>'+({reading:'Szöveg és '+examTasks(lang,level,'reading',()=>.5).length+' kérdés.',listening:'Felolvasott szöveg és '+examTasks(lang,level,'listening',()=>.5).length+' kérdés.',grammar:examTasks(lang,level,'grammar',()=>.5).length+' vegyes nyelvtani kérdés: választás, mondatátalakítás, hibajavítás, szövegkiegészítés.',writing:'Írásfeladat, minta és önértékelés.',speaking:'Szóbeli témakör, minta és önértékelés.'}[skill])+'</p><button class="btn primary" data-exam-mode="'+skill+'">Indítás</button></article>').join('')+'<article class="card"><h2>Próbavizsga</h2><p>'+examTasks(lang,level,'mock',()=>.5).length+' kérdés · '+examMinutes(level)+' perc. Olvasás, hallásértés és nyelvtan. Nem tartalmaz géppel pontozott írást vagy beszédet.</p><button class="btn primary" data-exam-mode="mock">Indítás</button></article></div>';
 }
 function bind(main){
  const $=id=>main.querySelector('#'+id);
  if($('exam-level'))$('exam-level').onchange=e=>{level=e.target.value;render();};
  for(const b of main.querySelectorAll('[data-exam-mode]'))b.onclick=()=>{
   const mode=b.dataset.examMode;const started=Date.now();
   if(objective.includes(mode)||mode==='mock'){run={level,mode,started,deadline:mode==='mock'?started+examMinutes(level)*60000:null,tasks:examTasks(ctx().lang,level,mode),index:0,responses:[]};}
   else work={skill:mode,started,draft:'',reveal:false,checked:new Set()};
   render(true);
  };
  if($('exam-back'))$('exam-back').onclick=()=>{stop();run=null;render(true);};
  if($('exam-exit'))$('exam-exit').onclick=()=>{if((run&&!run.results||work)&&!window.confirm('Kilépsz? A befejezetlen feladat nem lesz mentve.'))return;stop();run=null;work=null;window.speechSynthesis?.cancel();render(true);};
  if(run&&!run.results){
   const r=run,t=r.tasks[r.index];
   for(const b of main.querySelectorAll('[name="exam-option"]'))b.onchange=()=>{r.responses[r.index]=t.options[Number(b.value)];};
   if($('exam-input'))$('exam-input').oninput=e=>{r.responses[r.index]=e.target.value;};
   if($('exam-play'))$('exam-play').onclick=()=>speak(t.source);
   $('exam-prev').disabled=r.index===0;$('exam-prev').onclick=()=>{if(r.index>0){r.index--;window.speechSynthesis?.cancel();render(true);}};
   $('exam-next').onclick=()=>{window.speechSynthesis?.cancel();if(r.index===r.tasks.length-1){if(r.responses.filter(value=>String(value??'').trim()).length<r.tasks.length&&!window.confirm('Maradt kihagyott kérdés. Befejezed?'))return;finish();}else{r.index++;render(true);}};
   stop();
   if(r.deadline){const tick=()=>{if(run!==r||r.results)return;const n=remaining(r.deadline);if(!n){window.speechSynthesis?.cancel();finish();return;}const clock=$('exam-clock');if(clock)clock.textContent='Hátralévő idő: '+Math.floor(n/60)+':'+String(n%60).padStart(2,'0');};timer=setInterval(tick,250);tick();}
  }
  if(work){
   const w=work,p=examBank[ctx().lang][level][w.skill];
   if($('exam-draft')){const count=()=>{w.draft=$('exam-draft').value;$('exam-wordcount').textContent=(w.draft.trim()?w.draft.trim().split(/\s+/).length:0)+' szó (közelítő számlálás)';};$('exam-draft').oninput=count;count();}
   if($('exam-reveal'))$('exam-reveal').onclick=()=>{w.reveal=true;render(true);};
   if($('exam-model-audio'))$('exam-model-audio').onclick=()=>speak(p.model);
   for(const c of main.querySelectorAll('[data-exam-check]'))c.onchange=()=>{const i=Number(c.dataset.examCheck);if(c.checked)w.checked.add(i);else w.checked.delete(i);};
   if($('exam-self-save'))$('exam-self-save').onclick=()=>{saveRound([{lesson:'exam-'+level.toLowerCase()+'-'+w.skill,kind:'learning',mode:'exam',examLevel:level,examSkill:w.skill,selfDone:w.checked.size,selfTotal:p.points.length,answers:[]}],(Date.now()-w.started)/1000);work=null;notice('Önértékelés mentve.');render(true);};
  }
 }
 return {view,bind,reset};
}
