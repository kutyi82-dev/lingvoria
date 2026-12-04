export function normalize(value,caseSensitive=false) {
  const clean=String(value).normalize('NFC').trim().replace(/[‘’]/g,"'").replace(/\s+/gu,' ').replace(/[.!?]+$/u,'');
  return caseSensitive?clean:clean.toLowerCase();
}
export function evaluate(task, input) {
  if(!String(input).trim())return {status:'empty'};
  const matches=task.answers.some(answer=>normalize(answer,task.caseSensitive)===normalize(input,task.caseSensitive));
  return {status:matches?'correct':task.type==='translate'?'unknown':'incorrect',expected:task.answers,why:task.why};
}
