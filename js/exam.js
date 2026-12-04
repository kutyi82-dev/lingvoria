import {examBank} from './content/exam-bank.js';
import {evaluate} from './evaluation.js';
import {examExtra} from './content/exam-extra.js';
export const examSkills={reading:'Olvasott szövegértés',listening:'Hallásértés',grammar:'Nyelvtani feladatsor',writing:'Íráskészség',speaking:'Szóbeli felkészülés'};
export const objective=['reading','listening','grammar'];
export function examTasks(lang,level,mode,random=Math.random){
 const bank=examBank[lang]?.[level];if(!bank)return [];
 const sections=mode==='mock'?objective:objective.includes(mode)?[mode]:[];
 return sections.flatMap(skill=>{
  const section=bank[skill],rows=skill==='grammar'?section:section.questions;
  const tasks=rows.map((q,i)=>{
   const options=[q.answer,...q.wrong];for(let j=options.length-1;j>0;j--){const k=Math.floor(random()*(j+1));[options[j],options[k]]=[options[k],options[j]];}
   return {id:skill+'-'+i,skill,prompt:q.prompt,answers:[q.answer],options,why:q.why,source:skill==='grammar'?'':section.text,type:'choice'};
  });
  if(skill==='grammar')tasks.push(...examExtra[lang][level].map(([prompt,answers,why],i)=>({id:'grammar-written-'+i,skill,prompt,answers,why,source:'',type:'fill'})));
  return tasks;
 });
}
export function examScore(tasks,responses){
 return tasks.map((t,i)=>{const input=String(responses[i]??'').slice(0,500);return {skill:t.skill,prompt:t.prompt,input,expected:t.answers[0],why:t.why,status:input.trim()?evaluate(t,input).status:'incorrect'};});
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

export function examAdvice(summary){
 const missing=objective.find(s=>!summary[s]);if(missing)return {skill:missing,text:examSkills[missing]+' – még nincs mérés, kezdd ezzel.'};
 const weakest=[...objective].sort((a,b)=>summary[a].correct/summary[a].total-summary[b].correct/summary[b].total)[0];
 if(summary[weakest].correct/summary[weakest].total<.75)return {skill:weakest,text:examSkills[weakest]+' – ezt érdemes először újragyakorolni.'};
 const self=['writing','speaking'].find(s=>!summary[s]||summary[s].done<summary[s].total);
 if(self)return {skill:self,text:examSkills[self]+' – gyakorold a produktív készségeket is.'};
 return {skill:'mock',text:'Gyakorolj időkorláttal is, majd válassz új tananyagot. A rögzített minták nem független vizsgák.'};
}

export const examMinutes=level=>level==='C1'?45:30;
