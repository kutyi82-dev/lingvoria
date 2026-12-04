import {empty,merge,validState} from './state.js';
function canonical(value) {
  if(Array.isArray(value))return value.map(canonical);
  if(value&&typeof value==='object')return Object.fromEntries(Object.keys(value).sort().map(key=>[key,canonical(value[key])]));
  return value;
}
const equal=(a,b)=>JSON.stringify(canonical(a))===JSON.stringify(canonical(b));
export async function synchronize(adapter,readLocal,writeLocal,retries=4) {
  for(let attempt=0;attempt<retries;attempt++){
    const remote=await adapter.read();
    if(remote&&(!validState(remote.state)||!Number.isSafeInteger(remote.revision)))throw Error('Érvénytelen szerveroldali mentés.');
    const merged=merge(readLocal(),remote?.state??empty());
    if(!remote&&!merged.events.length&&!merged.profile.changed)return merged;
    if(remote&&equal(merged,remote.state))return writeLocal(merged);
    if(await adapter.compareAndSet(remote?.revision??0,merged))return writeLocal(merged);
  }
  throw Error('A mentés többször ütközött. A helyi állapotból újra megpróbálható.');
}
