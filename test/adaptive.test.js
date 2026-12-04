import test from 'node:test';
import assert from 'node:assert/strict';
import {catalog} from '../js/content/catalog.js';
import {lessonStats,learningPlan,adaptiveTasks,placementSummary,latestPlacement,latestLevelCheck} from '../js/adaptive.js';
import {placementTasks} from '../js/placement.js';
import {findVerbs,verbForms} from '../js/verbs.js';
import {evaluate} from '../js/evaluation.js';
import {empty,validState,merge} from '../js/state.js';
const DAY=86400000,now=100*DAY;
const lesson=catalog.en.find(l=>l.id==='be');
const answer=(status,prompt=lesson.practice[0].prompt)=>({status,prompt,input:'x',expected:'y',why:'rule'});
const event=(id,at,answers,lang='en',extra={})=>({id,at,lang,lesson:'be',kind:'learning',day:'2026-01-01',seconds:10,completed:false,answers,...extra});
const get=(events,at=now)=>lessonStats(catalog.en,events,'en',at).find(s=>s.lesson.id==='be');
test('Nincs adat, nyelvi elkülönítés és bizonytalan válasz',()=>{
  assert.equal(get([]).accuracy,null);
  assert.equal(get([event('a',now,[answer('correct')],'de')]).accuracy,null);
  assert.equal(get([event('a',now,[answer('unknown')])]).accuracy,null);
});
test('Ismétlési időközök és hibás kör utáni visszalépés',()=>{
  const good=[answer('correct'),answer('correct')];
  let events=[];
  for(const [i,days] of [1,3,7,14,30,30].entries()){
    const at=now+i*DAY;events.push(event('e'+i,at,good));
    assert.equal(get(events,at).dueAt,at+days*DAY);
    assert.equal(get(events,at+days*DAY).due,true);
  }
  events.push(event('bad',now+7*DAY,[answer('incorrect')]));
  assert.equal(get(events).dueAt,now+8*DAY);
});
test('Adaptív feladatkiválasztás a hibát előre veszi, segítség és nehézség változik',()=>{
  const bad=[event('a',now,[answer('incorrect')])];
  const guided=adaptiveTasks(lesson,get(bad),bad,'en',()=>.5);
  assert.equal(guided[0].prompt,lesson.practice[0].prompt);
  assert.ok(guided.every(t=>t.hint&&t.difficulty==='guided'));
  const good=[event('g',now,[answer('correct'),answer('correct'),answer('correct')])];
  const hard=adaptiveTasks(lesson,get(good),good,'en',()=>.5);
  assert.ok(hard.every(t=>!t.hint&&t.difficulty==='challenge'));
  assert.ok(new Set(hard.map(t=>t.prompt)).size===hard.length);
});
test('Tanulási terv a gyenge témát és új leckét ajánlja, figyelembe veszi a célszintet',()=>{
  const stats=lessonStats(catalog.en,[event('a',now,[answer('incorrect')])],'en',now);
  const plan=learningPlan(stats,'A1');
  assert.equal(plan[0].lesson.id,'be');
  assert.ok(plan.some(s=>s.accuracy===null));
  assert.ok(plan.every(s=>['A0','A1'].includes(s.lesson.level)));
  assert.equal(new Set(plan.map(s=>s.lesson.id)).size,plan.length);
});
test('Mindkét felmérő 50 egyértelmű kérdés, élő leckeazonosítókkal',()=>{
  for(const lang of ['en','de']){
    const tasks=placementTasks(lang,()=>.5);
    assert.equal(tasks.length,50);
    for(const level of ['A1','A2','B1','B2','C1'])assert.equal(tasks.filter(t=>t.level===level).length,level.startsWith('A')?8:level==='C1'?10:12);
    for(const t of tasks){
      assert.ok(catalog[lang].some(l=>l.id===t.lesson&&l.level===t.level));
      assert.equal(t.options.filter(o=>evaluate(t,o).status==='correct').length,1);
    }
    const correct=tasks.map(t=>({...t,status:'correct'}));
    assert.equal(placementSummary(correct).start,'C1 ismétlés / továbblépés');
    assert.equal(placementSummary(correct.map(t=>({...t,status:t.level==='A1'?'incorrect':'correct'}))).start,'A1');
  }
});
test('Felmérő esemény kompatibilis a korábbi mentési sémával és merge művelettel',()=>{
  const e=event('a',now,[answer('correct')],'en',{mode:'placement',runId:'run1',level:'A1'});
  const data={...empty(),events:[e]};
  assert.ok(validState(data));
  assert.equal(merge(empty(),data).events[0].runId,'run1');
  assert.equal(latestPlacement(data.events,'de'),null);
  assert.equal(latestPlacement(data.events,'en').levels[0].correct,1);
  assert.equal(get(data.events).mastered,false);
});
test('Igeragozó mindkét nyelven, ékezetfüggetlen kereséssel',()=>{
  assert.equal(findVerbs('en').length,16);
  assert.equal(findVerbs('de').length,16);
  assert.equal(findVerbs('de','zzzzz').length,0);
  assert.ok(findVerbs('en','dolgozni').some(r=>r[0]==='work'));
  const sein=findVerbs('de','sein').find(r=>r[0]==='sein');
  assert.deepEqual(verbForms('de',sein).present[1],['du','bist']);
  assert.equal(verbForms('en',findVerbs('en','be').find(r=>r[0]==='be')).present[0][1],'am');
});

test('Korábbi A1–A2 felmérést megőrizzük, a B1/B2 nem mért szint',()=>{
  const answers=placementTasks('en',()=>.5).filter(t=>['A1','A2'].includes(t.level)).map(t=>({...t,status:'correct'}));
  const summary=placementSummary(answers);
  assert.equal(summary.startLevel,'B1');
  assert.equal(summary.levels[2].rate,null);
  assert.equal(summary.levels[3].rate,null);
  const old=answers.map((a,i)=>event('old'+i,now,[answer('correct')],'en',{lesson:a.lesson,mode:'placement',runId:'old',level:a.level}));
  assert.equal(latestPlacement(old,'en').startLevel,'B1');
});
test('Szintzárók A0–C1, egyértelmű opciók, elkülönített eredmények',()=>{
  for(const lang of ['en','de'])for(const [level,count] of [['A0',2],['A1',8],['A2',8],['B1',12],['B2',12],['C1',10]]){
    const tasks=placementTasks(lang,()=>.5,level);
    assert.equal(tasks.length,count);
    assert.ok(tasks.every(t=>t.level===level&&catalog[lang].some(l=>l.id===t.lesson&&l.level===level)));
    for(const t of tasks)assert.equal(t.options.filter(o=>evaluate(t,o).status==='correct').length,1,t.prompt);
  }
  assert.deepEqual(placementTasks('en',()=>.5,'C2'),[]);
  const e=event('a',now,[answer('correct')],'en',{mode:'levelcheck',runId:'check1',level:'A1'});
  const data={...empty(),events:[e]};
  assert.ok(validState(data));
  assert.equal(latestPlacement(data.events,'en'),null);
  assert.deepEqual(latestLevelCheck(data.events,'en','A1'),{at:now,correct:1,total:1});
  assert.equal(latestLevelCheck(data.events,'de','A1'),null);
  assert.equal(latestLevelCheck(data.events,'en','B1'),null);
  assert.equal(get(data.events).streak,0);
});
test('A felmérő szintjavaslata előre sorolja az új haladó leckéket, a gyenge alapokat nem rejti el',()=>{
  const stats=lessonStats(catalog.en,[event('a',now,[answer('incorrect')])],'en',now);
  const plan=learningPlan(stats,'B2',5,'B1');
  assert.equal(plan[0].lesson.id,'be');
  assert.equal(plan[1].lesson.level,'B1');
  assert.ok(learningPlan(stats,'A2',5,'B1').every(s=>['A0','A1','A2'].includes(s.lesson.level)));
});

test('Régi B2 felmérő nem minősül C1 mérésnek',()=>{const a=placementTasks('en',()=>.5).filter(t=>t.level!=='C1').map(t=>({...t,status:'correct'}));const s=placementSummary(a);assert.equal(s.startLevel,'C1');assert.equal(s.levels.at(-1).rate,null);});
