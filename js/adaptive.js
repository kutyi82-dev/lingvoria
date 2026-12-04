import {generate} from './exercises.js';
const DAY=86400000;
export function lessonStats(entries,events,lang,now=Date.now()){
  const byId=new Map(entries.map(l=>[l.id,[]]));
  for(const e of events)if(e.lang===lang&&byId.has(e.lesson))byId.get(e.lesson).push(e);
  return entries.map(lesson=>{
    const rounds=byId.get(lesson.id).filter(e=>e.answers.some(a=>a.status!=='unknown')).sort((a,b)=>a.at-b.at||a.id.localeCompare(b.id));
    const recent=rounds.flatMap(e=>e.answers.filter(a=>a.status!=='unknown')).slice(-12);
    const correct=recent.filter(a=>a.status==='correct').length;
    const accuracy=recent.length?correct/recent.length:null;
    const last=rounds.at(-1);
    let streak=0;
    for(const e of rounds){
      const known=e.answers.filter(a=>a.status!=='unknown');
      if(['placement','levelcheck'].includes(e.mode))continue;
      streak=known.length>=2&&known.filter(a=>a.status==='correct').length/known.length>=.8?streak+1:0;
    }
    const interval=[1,3,7,14,30][Math.min(4,Math.max(0,streak-1))];
    const dueAt=last?last.at+interval*DAY:null;
    const mastered=recent.length>=4&&accuracy>=.85&&rounds.filter(e=>!['placement','levelcheck'].includes(e.mode)).length>=2;
    return {lesson,attempts:recent.length,accuracy,mastered,dueAt,due:dueAt!==null&&dueAt<=now,streak,lastAt:last?.at??null,
      weak:accuracy!==null&&accuracy<.75, difficulty:accuracy===null||accuracy<.6?'guided':accuracy>=.85&&recent.length>=3?'challenge':'standard'};
  });
}
export function learningPlan(stats,target='B2',limit=5,startLevel=null){
  const rank=['A0','A1','A2','B1','B2','C1'];
  const eligible=stats.filter(s=>rank.indexOf(s.lesson.level)<=rank.indexOf(target));
  const order=(a,b)=>(a.accuracy??1)-(b.accuracy??1)||((a.dueAt??Infinity)-(b.dueAt??Infinity));
  const urgent=eligible.filter(s=>s.weak||s.due).sort(order);
  const preferred=rank.indexOf(startLevel);
  const fresh=eligible.filter(s=>s.accuracy===null);
  if(preferred>=0&&preferred<=rank.indexOf(target))fresh.sort((a,b)=>Number(rank.indexOf(b.lesson.level)>=preferred)-Number(rank.indexOf(a.lesson.level)>=preferred));
  const consolidate=eligible.filter(s=>s.accuracy!==null&&!s.mastered&&!s.weak&&!s.due).sort(order);
  // Reserve space for a new lesson when possible; never silently mark a lesson complete.
  const selected=urgent.slice(0,fresh.length?Math.max(0,limit-1):limit);
  if(fresh.length&&selected.length<limit)selected.push(fresh[0]);
  for(const s of [...consolidate,...fresh,...urgent])if(selected.length<limit&&!selected.includes(s))selected.push(s);
  return selected;
}
const weight=t=>t.options?0:t.words?1:t.type==='translate'?3:2;
export function adaptiveTasks(lesson,stat,events,lang,random=Math.random){
  const all=[...generate(lesson,'practice',random),...generate(lesson,'quiz',random)];
  const unique=[...new Map(all.map(t=>[t.prompt,t])).values()];
  const last=new Map();
  for(const e of events.filter(e=>e.lang===lang&&e.lesson===lesson.id).sort((a,b)=>a.at-b.at||a.id.localeCompare(b.id)))for(const a of e.answers)if(a.status!=='unknown')last.set(a.prompt,a.status);
  const difficulty=stat?.difficulty??'guided';
  const score=t=> (last.get(t.prompt)==='incorrect'?-10:0)+(difficulty==='guided'?weight(t):difficulty==='challenge'?-weight(t):0);
  return unique.sort((a,b)=>score(a)-score(b)).slice(0,Math.min(5,unique.length)).map(t=>({...t,difficulty,
    hint:difficulty==='guided'?lesson.rules[0]:''}));
}
export function placementSummary(answers){
  const levels=['A1','A2','B1','B2','C1'].map(level=>{
    const group=answers.filter(a=>a.level===level);
    const correct=group.filter(a=>a.status==='correct').length;
    return {level,total:group.length,correct,rate:group.length?correct/group.length:null};
  });
  const first=levels.find(l=>l.rate===null||l.rate<.75);
  const start=first?(first.rate===null?first.level+' felmérése javasolt':first.level):'C1 ismétlés / továbblépés';
  return {levels,start,startLevel:first?.level??'C1'};
}
export function latestPlacement(events,lang){
  const runs=events.filter(e=>e.lang===lang&&e.mode==='placement'&&typeof e.runId==='string').sort((a,b)=>b.at-a.at||b.id.localeCompare(a.id));
  if(!runs.length)return null;
  const run=runs.filter(e=>e.runId===runs[0].runId);
  return {at:runs[0].at,...placementSummary(run.flatMap(e=>e.answers.map(a=>({...a,level:e.level}))))};
}

export function latestLevelCheck(events,lang,level){
  const runs=events.filter(e=>e.lang===lang&&e.mode==='levelcheck'&&e.level===level&&typeof e.runId==='string').sort((a,b)=>b.at-a.at||b.id.localeCompare(a.id));
  if(!runs.length)return null;
  const answers=runs.filter(e=>e.runId===runs[0].runId).flatMap(e=>e.answers);
  return {at:runs[0].at,total:answers.length,correct:answers.filter(a=>a.status==='correct').length};
}
