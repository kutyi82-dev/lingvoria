// A kézikönyv a ténylegesen elérhető leckéket indexeli.
export const fold=value=>String(value??'').normalize('NFD').replace(/\p{M}/gu,'').toLowerCase().replace(/ß/g,'ss');
export function searchLessons(entries,query='',level='all'){
  const terms=fold(query).trim().split(/\s+/).filter(Boolean);
  return entries.filter(l=>(level==='all'||l.level===level)&&terms.every(term=>fold([l.id,l.title,l.topic,l.why,...l.rules,...l.table.flat(),...l.examples.flat(),...l.mistake].join(' ')).includes(term)));
}
export const comparisons={
en:[
{title:'Igeidők – mikor melyiket?',headers:['Szerkezet','Használat','Példa'],rows:[
['Present Simple','Szokás, tény, állapot','I work every day.'],
['Present Continuous','Most zajló vagy átmeneti helyzet','I am working now.'],
['Past Simple','Lezárt múlt','I worked yesterday.'],
['Past Continuous','Múltbeli folyamat','I was working at six.'],
['Present Perfect','Kapcsolat a jelennel','I have worked here since 2020.'],
['Will','Ígéret, spontán döntés, jóslat','I will help you.'],
['Going to','Előzetes terv, látható jel','I am going to study.']],links:['present','continuous','past','a2-past-continuous','a2-present-perfect','a2-future']},
{title:'Kijelentés, tagadás, kérdés',headers:['Igeidő','Kijelentés','Tagadás','Kérdés'],rows:[
['Present Simple','She works.','She does not work.','Does she work?'],
['Present Continuous','She is working.','She is not working.','Is she working?'],
['Past Simple','She worked.','She did not work.','Did she work?'],
['Present Perfect','She has worked.','She has not worked.','Has she worked?']],links:['do','continuous','past','a2-present-perfect']},
{title:'Gyakori rendhagyó igék',headers:['Alapalak','Múlt','Harmadik alak','Jelentés'],rows:[
['be','was / were','been','lenni'],['go','went','gone','menni'],['see','saw','seen','látni'],['do','did','done','tenni'],['have','had','had','birtokolni'],['take','took','taken','vinni'],['write','wrote','written','írni'],['speak','spoke','spoken','beszélni'],['eat','ate','eaten','enni'],['read','read','read','olvasni'],['buy','bought','bought','venni'],['make','made','made','készíteni']],links:['past','a2-present-perfect']}
],
de:[
{title:'Határozott és határozatlan névelők',headers:['Eset','Hímnem','Nőnem','Semleges','Többes (határozott)'],rows:[
['Nominativ','der / ein','die / eine','das / ein','die'],
['Akkusativ','den / einen','die / eine','das / ein','die'],
['Dativ','dem / einem','der / einer','dem / einem','den']],links:['articles','acc','dat','a2-two-way']},
{title:'Személyes névmások',headers:['Alanyeset','Tárgyeset','Részes eset'],rows:[
['ich','mich','mir'],['du','dich','dir'],['er','ihn','ihm'],['sie','sie','ihr'],['es','es','ihm'],['wir','uns','uns'],['ihr','euch','euch'],['sie','sie','ihnen'],['Sie','Sie','Ihnen']],links:['personal','a2-pronouns']},
{title:'Melléknévragozás – határozott névelő után',headers:['Eset','Hímnem','Nőnem','Semleges','Többes'],rows:[
['Nominativ','-e','-e','-e','-en'],['Akkusativ','-en','-e','-e','-en'],['Dativ','-en','-en','-en','-en']],links:['a2-adjective']},
{title:'Szórend és mondatkeret',headers:['Szerkezet','Példamondat','Szabály'],rows:[
['Kijelentés','Heute lerne ich Deutsch.','Ragozott ige a második mondatrészi helyen.'],
['Eldöntendő kérdés','Lernst du Deutsch?','Ragozott ige az első helyen.'],
['Elváló ige','Ich stehe früh auf.','Igekötő a mondat végén.'],
['Segédige','Ich muss heute arbeiten.','Főige a mondat végén.'],
['Perfekt','Ich habe gestern gelernt.','Partizip II a mondat végén.'],
['Mellékmondat','weil ich Deutsch lerne','Ragozott ige a végén.']],links:['v2','separable','modal','perfect','a2-subordinate']}
]};
