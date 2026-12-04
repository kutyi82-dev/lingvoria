const ids=/^[A-Za-z0-9-]{1,80}$/;
const langs=['en','de'];
const levels=['A0','A1','A2','B1','B2','C1'];
const kinds=['learning','quiz','cards'];
const results=['correct','incorrect','unknown'];
const text=(value,max)=>typeof value==='string'&&value.length<=max;
export const defaults={name:'',language:'en',target:'B2',goal:15};
export const empty=()=>({version:1,profile:{...defaults,changed:0,stamp:''},events:[]});
export function validProfile(p) {
  return p && text(p.name,50)&&langs.includes(p.language)&&levels.includes(p.target)&&
    Number.isInteger(p.goal)&&p.goal>=1&&p.goal<=180&&Number.isSafeInteger(p.changed)&&p.changed>=0&&text(p.stamp,80);
}
const validEvent=e=>e&&typeof e.id==='string'&&ids.test(e.id)&&langs.includes(e.lang)&&
  typeof e.lesson==='string'&&ids.test(e.lesson)&&kinds.includes(e.kind)&&Number.isSafeInteger(e.at)&&e.at>=0&&
  /^(\d{4}-\d{2}-\d{2})$/.test(e.day)&&Number.isInteger(e.seconds)&&e.seconds>=0&&e.seconds<=7200&&
  typeof e.completed==='boolean'&&Array.isArray(e.answers)&&e.answers.length<=100&&e.answers.every(a=>
    a&&results.includes(a.status)&&text(a.prompt,500)&&text(a.input,500)&&text(a.expected,800)&&text(a.why,1000));
export function validState(value) {
  return value?.version===1&&validProfile(value.profile)&&Array.isArray(value.events)&&
    value.events.every(validEvent)&&new Set(value.events.map(e=>e.id)).size===value.events.length;
}
export function merge(a,b) {
  const pa=a.profile,pb=b.profile;
  const profile=pb.changed>pa.changed||(pb.changed===pa.changed&&pb.stamp>pa.stamp)?pb:pa;
  const events=[...new Map([...a.events,...b.events].map(e=>[e.id,e])).values()].sort((x,y)=>x.id.localeCompare(y.id));
  return {version:1,profile,events};
}
export function dayKey(date=new Date()) {
  return [date.getFullYear(),String(date.getMonth()+1).padStart(2,'0'),String(date.getDate()).padStart(2,'0')].join('-');
}
export function metrics(data,language,now=new Date()) {
  const events=data.events.filter(e=>e.lang===language);
  const completed=new Set(events.filter(e=>e.completed).map(e=>e.lesson));
  const days=Array.from({length:7},(_,i)=>{
    const date=new Date(now);date.setDate(date.getDate()-6+i);
    const key=dayKey(date);return {key,seconds:events.filter(e=>e.day===key).reduce((s,e)=>s+e.seconds,0)};
  });
  const errors=events.filter(e=>e.mode!=='vocabulary').sort((a,b)=>b.at-a.at).flatMap(e=>e.answers.filter(a=>a.status==='incorrect').map(a=>({...a,lesson:e.lesson})));
  return {events,completed,days,errors,seconds:events.reduce((sum,e)=>sum+e.seconds,0)};
}
const key=id=>'lingvoria:1:'+(id||'guest');
export function localDriver(storage) {
  return {
    read(id){
      let raw;
      try{raw=storage.getItem(key(id));if(raw===null)return {state:empty()};const value=JSON.parse(raw);
        if(validState(value))return {state:value};
      }catch{}
      return {state:empty(),recovery:raw,error:'A helyi mentés nem olvasható. Az eredeti adat letölthető, ha elérhető.'};
    },
    write(id,data){
      try{storage.setItem(key(id),JSON.stringify(data));return true;}catch{return false;}
    },
    remove(id){
      try{storage.removeItem(key(id));return true;}catch{return false;}
    }
  };
}
