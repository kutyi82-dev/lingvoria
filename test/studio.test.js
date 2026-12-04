import test from 'node:test';
import assert from 'node:assert/strict';
import {catalog} from '../js/content/catalog.js';
import {topics,vocabulary,searchVocabulary,vocabularySchedule} from '../js/content/vocabulary.js';
import {modes,gameTasks,motivation} from '../js/games.js';
import {evaluate} from '../js/evaluation.js';
import {empty,validState,merge,metrics} from '../js/state.js';
import {createStudio} from '../js/studio.js';
const DAY=86400000,now=100*DAY;
const answer=(status)=>({status,prompt:'key',input:'Tudtam',expected:'kulcs',why:'example'});
const event=(id,at,status,lang='en',extra={})=>({id,at,lang,lesson:'vocab-key',kind:'cards',mode:'vocabulary',day:'2026-01-01',seconds:10,completed:false,answers:[answer(status)],...extra});
test('Mindkét nyelv 126 szócikket tartalmaz 7 témakörben, stabil azonosítókkal',()=>{
  for(const lang of ['en','de']){
    assert.equal(vocabulary[lang].length,126);
    assert.equal(new Set(vocabulary[lang].map(w=>w.id)).size,126);
    for(const topic of Object.keys(topics))assert.equal(searchVocabulary(lang,'',topic).length,18);
    for(const word of vocabulary[lang])for(const field of ['word','hu','example','translation'])assert.ok(word[field]);
  }
  assert.ok(searchVocabulary('de','kulcs').some(w=>w.word==='der Schlüssel'));
  assert.ok(searchVocabulary('de','schlussel').some(w=>w.id==='vocab-key'));
  assert.equal(searchVocabulary('en','zzzzzz').length,0);
});
test('Szókártyák: új, esedékes, sikeres intervallumok, azonnali ismétlés és nyelvi elkülönítés',()=>{
  const words=vocabulary.en.filter(w=>w.id==='vocab-key');
  const get=(events,at=now)=>vocabularySchedule(words,events,'en',at)[0];
  assert.equal(get([]).due,true);
  assert.equal(get([event('a',now,'correct','de')]).seen,false);
  const events=[];
  for(const [i,d] of [1,3,7,14,30,30].entries()){
    const at=now+i*DAY;events.push(event('e'+i,at,'correct'));
    assert.equal(get(events,at).dueAt,at+d*DAY);
    assert.equal(get(events,at).due,false);
    assert.equal(get(events,at+d*DAY).due,true);
  }
  events.push(event('bad',now+7*DAY,'incorrect'));
  assert.equal(get(events,now+7*DAY).due,true);
  assert.equal(get(events,now+7*DAY).streak,0);
});
test('Mind a hét játék mindkét nyelven használható, érvényes feladatokkal',()=>{
  for(const lang of ['en','de'])for(const mode of Object.keys(modes)){
    const tasks=gameTasks(mode,lang,catalog[lang],()=>.42);
    assert.ok(tasks.length>0&&tasks.length<=6,lang+'/'+mode);
    for(const t of tasks){
      assert.ok(t.lesson.startsWith('game-')||catalog[lang].some(l=>l.id===t.lesson));
      assert.ok(t.prompt&&t.why&&t.answers.length);
      assert.equal(evaluate(t,t.answers[0]).status,'correct');
      if(t.options)assert.equal(t.options.filter(o=>evaluate(t,o).status==='correct').length,1);
      if(t.words)assert.deepEqual([...t.words].sort(),t.answers[0].split(' ').sort());
      if(['listen','dictation'].includes(mode))assert.ok(t.audio);
    }
  }
  assert.deepEqual(gameTasks('bogus','en',catalog.en),[]);
});
test('Motiváció: önértékelésért nincs XP; játékkörök egyedi runId alapján; nyelvi elkülönítés',()=>{
  const now=new Date(2026,0,3,12);
  const events=[event('a',1,'correct','en',{day:'2026-01-01'}),event('b',2,'correct','en',{day:'2026-01-02',kind:'learning',mode:'game',runId:'g1'}),event('c',3,'correct','en',{day:'2026-01-03',kind:'learning',mode:'game',runId:'g1'}),event('d',4,'correct','de',{day:'2026-01-03',kind:'learning'})];
  const m=motivation(events,'en',now);
  assert.equal(m.xp,20);assert.equal(m.streak,3);assert.equal(m.gameRounds,1);assert.equal(m.todayCorrect,1);
  assert.ok(m.badges.includes('Háromnapos sorozat'));
});
test('Szókártya és játék esemény a v1 mentéssel kompatibilis, nem zár le leckét',()=>{
  const a=event('a',now,'incorrect');
  const b=event('b',now,'correct','en',{lesson:'be',kind:'learning',mode:'game',runId:'g1',game:'order'});
  const data={...empty(),events:[a,b]};
  assert.ok(validState(data));assert.equal(merge(empty(),data).events.length,2);
  assert.equal(metrics(data,'en').completed.size,0);
  assert.equal(metrics(data,'en').errors.length,0);
});
test('A három új felület üres profillal mindkét nyelven renderelhető',()=>{
  for(const lang of ['en','de']){
    const studio=createStudio({getContext:()=>({lang,events:[],entries:catalog[lang]}),render:()=>{},saveRound:()=>{},escape:String,link:(a,b)=>a+b,tag:String,meter:()=>'',title:(a,b)=>a+b,say:String,notice:()=>{},bindAudio:()=>{}});
    assert.match(studio.words(),/126 találat/);
    assert.match(studio.games(),/Mondatépítő/);
    assert.match(studio.rewards(),/0 XP/);
    studio.reset();
  }
});
