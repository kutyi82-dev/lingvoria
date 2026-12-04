import test from 'node:test';
import assert from 'node:assert/strict';
import {examBank} from '../js/content/exam-bank.js';
import {examTasks,examScore,examSummary,remaining,examAdvice,examMinutes} from '../js/exam.js';
import {createExam} from '../js/exam-ui.js';
import {evaluate} from '../js/evaluation.js';
import {empty,validState,merge} from '../js/state.js';
test('Mindkét nyelv és szint: teljes próbavizsga, egyértelmű opciók',()=>{
 for(const lang of ['en','de'])for(const level of ['B1','B2']){
  const tasks=examTasks(lang,level,'mock',()=>.5);
  assert.equal(tasks.length,18);
  assert.equal(new Set(tasks.map(t=>t.id)).size,18);
  for(const t of tasks){if(t.options)assert.equal(t.options.filter(o=>evaluate(t,o).status==='correct').length,1);else assert.equal(evaluate(t,t.answers[0]).status,'correct');assert.ok(t.prompt.length<=500&&t.why.length<=1000);}
  assert.equal(examScore(tasks,tasks.map(t=>t.answers[0])).filter(a=>a.status==='correct').length,18);
  assert.equal(examScore(tasks,[]).filter(a=>a.status==='incorrect').length,18);
  for(const s of ['writing','speaking'])assert.equal(examBank[lang][level][s].points.length,4);
 }
 assert.deepEqual(examTasks('en','C2','mock'),[]);
});
test('Határidő abszolút időből, nem negatív',()=>{assert.equal(remaining(10000,3001),7);assert.equal(remaining(10000,20000),0);});
test('Vizsgaeredmény és önértékelés elkülönítve, v1 kompatibilis',()=>{
 const a={id:'a',lang:'en',lesson:'exam-b2-grammar',kind:'learning',mode:'exam',examLevel:'B2',examSkill:'grammar',at:10,day:'2026-01-01',seconds:10,completed:false,answers:[{status:'correct',prompt:'p',input:'a',expected:'a',why:'r'}]};
 const b={...a,id:'b',lesson:'exam-b2-writing',examSkill:'writing',selfDone:3,selfTotal:4,answers:[]};
 const data={...empty(),events:[a,b]};
 assert.ok(validState(data));assert.equal(merge(empty(),data).events.length,2);
 const s=examSummary(data.events,'en','B2');assert.equal(s.grammar.correct,1);assert.equal(s.writing.done,3);assert.equal(s.writing.self,true);assert.equal(s.speaking,null);
 assert.equal(examSummary(data.events,'de','B2').grammar,null);assert.equal(examSummary(data.events,'en','B1').grammar,null);
});
test('Vizsgafelkészítő kezdőképernyő renderelhető mindkét nyelven',()=>{
 for(const lang of ['en','de']){
 const ui=createExam({getContext:()=>({lang,events:[]}),render:()=>{},saveRound:()=>{},escape:String,title:(a,b)=>a+b,meter:()=>'',notice:()=>{},speak:()=>{}});
 assert.match(ui.view(),/Próbavizsga/);assert.match(ui.view(),/Még nincs adat/);ui.reset();
 }
});

test('Vegyes nyelvtan: 6 választós és 4 beírandó, üres szöveg nulla pont',()=>{
 for(const lang of ['en','de'])for(const level of ['B1','B2']){const ts=examTasks(lang,level,'grammar',()=>.5);assert.equal(ts.length,10);assert.equal(ts.filter(t=>!t.options).length,4);assert.ok(examScore(ts,Array(10).fill('   ')).every(a=>a.status==='incorrect'));}
});
test('Ajánlás hiányzó mérés és gyenge készség alapján',()=>{const summary={reading:{correct:4,total:4},listening:{correct:2,total:4},grammar:{correct:10,total:10},writing:null,speaking:null};assert.equal(examAdvice(summary).skill,'listening');assert.equal(examAdvice({...summary,reading:null}).skill,'reading');assert.equal(examAdvice({...summary,listening:{correct:4,total:4}}).skill,'writing');});

test('C1 mindkét nyelven: 24 kérdés, 45 perc, 6 beírandó nyelvtani feladat',()=>{for(const lang of ['en','de']){const ts=examTasks(lang,'C1','mock',()=>.5);assert.equal(ts.length,24);assert.equal(new Set(ts.map(t=>t.id)).size,24);assert.equal(ts.filter(t=>!t.options).length,6);for(const t of ts){assert.ok(t.prompt.length<=500&&t.why.length<=1000);if(t.options)assert.equal(t.options.filter(o=>evaluate(t,o).status==='correct').length,1);}assert.equal(examScore(ts,ts.map(t=>t.answers[0])).filter(a=>a.status==='correct').length,24);assert.equal(examBank[lang].C1.writing.points.length,4);assert.equal(examBank[lang].C1.speaking.points.length,4);}assert.equal(examMinutes('C1'),45);assert.equal(examMinutes('B2'),30);});
