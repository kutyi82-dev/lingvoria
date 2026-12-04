import assert from 'node:assert/strict';
import test from 'node:test';
import {catalog} from '../js/content/catalog.js';
import {searchLessons,comparisons} from '../js/handbook.js';
import {generate} from '../js/exercises.js';
import {evaluate,normalize} from '../js/evaluation.js';
import {empty,localDriver,dayKey,metrics,validState,merge} from '../js/state.js';
import {synchronize} from '../js/sync.js';
import {publicConfig,remoteDriver} from '../js/online.js';

for(const [lang,entries] of Object.entries(catalog)){
  test(lang+' A0–C1 katalógus és feladatbank',()=>{
    assert.equal(entries.filter(x=>x.level==='A0').length,1);
    assert.equal(entries.filter(x=>x.level==='A1').length,12);
    assert.equal(entries.filter(x=>x.level==='A2').length,12);
    for(const level of ['B1','B2']){
      const advanced=entries.filter(x=>x.level===level);
      assert.equal(advanced.length,12);
      assert.equal(advanced.reduce((n,x)=>n+x.practice.length+x.quiz.length,0),72);
      assert.ok(advanced.every(x=>x.rules.length>=3));
    }
    assert.equal(entries.length,59);
    assert.equal(entries.filter(x=>x.level==='C1').length,10);
    assert.equal(entries.filter(x=>x.level==='C1').reduce((n,x)=>n+x.practice.length+x.quiz.length,0),60);
    assert.ok(entries.filter(x=>x.level==='A1').every(x=>x.rules.length>=4));
    assert.equal(entries.filter(x=>x.level==='A2').reduce((n,x)=>n+x.practice.length+x.quiz.length,0),84);
    assert.equal(new Set(entries.map(x=>x.id)).size,entries.length);
    for(const entry of entries){
      assert.ok(entry.why&&entry.rules.length>=2&&entry.table.length>=2&&entry.examples.length>=2&&entry.mistake.length===3);
      for(const stage of ['practice','quiz']){
        const tasks=generate(entry,stage,()=>.42);
        assert.ok(tasks.length>0);
        for(const task of tasks){
          assert.ok(task.label&&task.prompt&&task.why&&task.answers.length>0);
          for(const answer of task.answers)assert.equal(evaluate(task,answer).status,'correct');
          if(task.type==='translate')assert.ok(new Set(task.answers.map(a=>normalize(a))).size>=2);
          if(task.options){
            assert.equal(task.options.filter(a=>evaluate(task,a).status==='correct').length,1);
            assert.equal(new Set(task.options).size,task.options.length);
          }
          if(task.words){
            const tokens=words=>words.map(a=>normalize(a)).sort();
            assert.deepEqual(tokens(task.words.flatMap(x=>x.split(' '))),tokens(task.answers[0].split(' ')));
          }
        }
      }
    }
  });
}
test('Értékelés és bizonytalan fordítás',()=>{
  const question={type:'translate',answers:['I am fine.','I’m fine.'],why:'Létige.'};
  assert.equal(evaluate(question,"I'm fine!").status,'correct');
  assert.equal(evaluate(question,'I feel good.').status,'unknown');
  assert.equal(evaluate({...question,type:'fill'},'I feel good.').status,'incorrect');
  assert.equal(evaluate(question,'   ').status,'empty');
  assert.equal(evaluate({type:'fill',answers:['Sie'],caseSensitive:true},'sie').status,'incorrect');
  assert.equal(normalize('  Ä  Ö!  '),'ä ö');
});
const event=(id,lang='en')=>({id,lang,lesson:'be',kind:'quiz',at:10,day:dayKey(),seconds:45,completed:true,answers:[
  {status:'incorrect',prompt:'Q',input:'S',expected:'C',why:'E'},
  {status:'unknown',prompt:'Q',input:'S',expected:'C',why:'E'}]});
const data=(...events)=>({...empty(),events});
test('Vendég és fiók helyi elkülönítése, újratöltés és mentési hiba',()=>{
  const values=new Map();
  const storage={getItem:k=>values.get(k)??null,setItem:(k,v)=>values.set(k,v),removeItem:k=>values.delete(k)};
  const driver=localDriver(storage);
  assert.ok(driver.write(null,data(event('guest'))));
  assert.ok(driver.write('account-A',data(event('a','de'))));
  assert.deepEqual(localDriver(storage).read('account-A').state,data(event('a','de')));
  assert.deepEqual(driver.read('account-B').state,empty());
  assert.deepEqual(driver.read(null).state,data(event('guest')));
  assert.ok(driver.remove('account-A'));
  assert.deepEqual(driver.read('account-A').state,empty());
  assert.equal(localDriver({...storage,setItem(){throw Error('quota');}}).write(null,empty()),false);
  values.set('lingvoria:1:guest','broken');
  assert.equal(driver.read(null).recovery,'broken');
});
test('Statisztika és nyelvi szétválasztás',()=>{
  const state=data(event('one'),event('two','de'),event('three','de'));
  assert.ok(validState(state));
  assert.equal(validState(data(event('one'),event('one'))),false);
  assert.equal(metrics(state,'de').errors.length,2);
  assert.equal(metrics(state,'en').completed.size,1);
  assert.equal(metrics(state,'de').days.at(-1).seconds,90);
});
test('A felhőmentés feloldja a revíziós ütközést és megőrzi az ezalatti helyi eseményt',async()=>{
  let local=data(event('local')), remote={revision:1,state:data(event('remote'))}, writes=0;
  const adapter={read:async()=>remote,compareAndSet:async(revision,state)=>{
    writes++;
    if(writes===1){remote={revision:2,state:data(event('remote'),event('other-device'))};return false;}
    assert.equal(revision,2);
    remote={revision:3,state};
    local=merge(local,data(event('during-sync')));
    return true;
  }};
  await synchronize(adapter,()=>local,state=>local=merge(local,state));
  assert.equal(writes,2);
  assert.deepEqual(local.events.map(e=>e.id),['during-sync','local','other-device','remote']);
});
test('Hálózati hiba és tartós ütközés esetén a helyi adat megmarad',async()=>{
  const local=data(event('local'));
  const fail=()=>assert.fail('Local writes on failure');
  await assert.rejects(synchronize({read:async()=>{throw Error('offline');}},()=>local,fail),/offline/);
  await assert.rejects(synchronize({read:async()=>null,compareAndSet:async()=>false},()=>local,fail,2),/ütközött/);
  assert.equal(local.events[0].id,'local');
});
test('A jsonb eltérő kulcssorrendje nem generál új szerverrevíziót',async()=>{
  const state=data(event('a'));
  const reverse=JSON.stringify(state,undefined,2);
  const remote={events:JSON.parse(reverse).events,profile:state.profile,version:1};
  await synchronize({read:async()=>({state:remote,revision:1}),compareAndSet:async()=>assert.fail()},()=>state,x=>x);
});
test('Kizárólag publishable kulcs és HTTPS, a mentési hiba továbbadódik',async()=>{
  assert.equal(publicConfig('https://example.supabase.co','sb_publishable_demo'),true);
  assert.equal(publicConfig('https://example.supabase.co','sb_secret_demo'),false);
  assert.equal(publicConfig('http://example.supabase.co','sb_publishable_demo'),false);
  const driver=remoteDriver({rpc:async()=>({error:Error('500')})},'A');
  await assert.rejects(driver.compareAndSet(1,empty()),/500/);
});

test('Kézikönyv: ékezetfüggetlen keresés, szintszűrés és üres találat',()=>{
  assert.equal(searchLessons(catalog.en).length,59);
  assert.equal(searchLessons(catalog.de,'','A2').length,12);
  assert.ok(searchLessons(catalog.en,'present perfect','A2').some(l=>l.id==='a2-present-perfect'));
  assert.ok(searchLessons(catalog.de,'mellekmondat','A2').some(l=>l.id==='a2-subordinate'));
  assert.deepEqual(searchLessons(catalog.en,'zzzzzzzz'),[]);
  assert.equal(searchLessons(catalog.de,'','C1').length,10);
});
test('Minden összehasonlító táblázat érvényes leckére hivatkozik',()=>{
  for(const [lang,tables] of Object.entries(comparisons)){
    for(const table of tables){
      assert.ok(table.rows.every(r=>r.length===table.headers.length));
      for(const id of table.links)assert.ok(catalog[lang].some(l=>l.id===id),id);
    }
  }
});
