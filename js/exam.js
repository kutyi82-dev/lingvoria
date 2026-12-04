import {examBank} from './content/exam-bank.js';
import {evaluate} from './evaluation.js';
export const examSkills={reading:'Olvasott szövegértés',listening:'Hallásértés',grammar:'Nyelvtani feladatsor',writing:'Íráskészség',speaking:'Szóbeli felkészülés'};
export const objective=['reading','listening','grammar'];
export function examTasks(lang,level,mode,random=Math.random){
 const bank=examBank[lang]?.[level];if(!bank)return [];
 const sections=mode==='mock'?objective:objective.includes(mode)?[mode]:[];
 return sections.flatMap(skill=>{
  const section=bank[skill],rows=skill==='grammar'?section:section.questions;
  return rows.map((q,i)=>{
   const options=[q.answer,...q.wrong];for(let j=options.length-1;j>0;j--){const k=Math.floor(random()*(j+1));[options[j],options[k]]=[options[k],options[j]];}
   return {id:skill+'-'+i,skill,prompt:q.prompt,answers:[q.answer],options,why:q.why,source:skill==='grammar'?'':section.text,type:'choice'};
  });
 });
}
export function examScore(tasks,responses){
 return tasks.map((t,i)=>{const input=responses[i]??'';return {skill:t.skill,prompt:t.prompt,input,expected:t.answers[0],why:t.why,status:input?evaluate(t,input).status:'incorrect'};});
}
export function remaining(deadline,now=Date.now()){return Math.max(0,Math.ceil((deadline-now)/1000));}
export function examSummary(events,lang,level){
 return Object.fromEntries(Object.keys(examSkills).map(skill=>{
  const rounds=events.filter(e=>e.lang===lang&&e.mode==='exam'&&e.examLevel===level&&e.examSkill===skill).sort((a,b)=>b.at-a.at||b.id.localeCompare(a.id));
  const e=rounds[0];if(!e)return [skill,null];
  if(!objective.includes(skill))return [skill,{self:true,at:e.at,done:e.selfDone,total:e.selfTotal}];
  return [skill,{self:false,at:e.at,correct:e.answers.filter(a=>a.status==='correct').length,total:e.answers.length}];
 }));
}
