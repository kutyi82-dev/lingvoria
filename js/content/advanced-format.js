import {lesson,t} from './format.js';
// A szintbesorolás oktatási ajánlás. Minden példa és feladat szerzői minta.
export function advanced(level,rows){
  const lessons=[],assessment=[];
  for(const [id,title,topic,why,rules,examples,mistake,questions,check] of rows){
    const fill=([prompt,answer,explanation])=>t('fill',prompt,Array.isArray(answer)?answer:[answer],explanation);
    const [wrong,right,reason]=mistake;
    lessons.push(lesson([id,title,topic,why,rules,examples.map(([s,h])=>[h,s]),examples,mistake,
      [fill(questions[0]),t('fix','Javítsd: '+wrong,[right],reason),fill(questions[1])],
      [fill(questions[2]),fill(questions[3]),fill(questions[4])]],level));
    const [prompt,answer,distractors,explanation]=check;
    assessment.push([level,id,prompt,answer,distractors,explanation]);
  }
  return {lessons,assessment};
}
