const types={choice:'Feleletválasztás',fill:'Hiányzó szó',order:'Szórend',conjugate:'Igeragozás',article:'Névelő',fix:'Hibajavítás',transform:'Mondatátalakítás',translate:'Fordítás'};
function shuffled(list,random) {
  const result=[...list];
  for(let i=result.length-1;i>0;i--){
    const j=Math.floor(random()*(i+1));
    [result[i],result[j]]=[result[j],result[i]];
  }
  return result;
}
export function generate(lesson,stage='practice',random=Math.random) {
  return shuffled(lesson[stage],random).map(task=>({
    ...task,label:types[task.type],
    ...(task.options?{options:shuffled(task.options,random)}:{}),
    ...(task.words?{words:shuffled(task.words,random)}:{})
  }));
}
