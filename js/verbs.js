import {fold} from './handbook.js';
// Explicitly curated forms; no guessed conjugation for unknown verbs.
const english=[
['be','lenni','am','are','is','are','was / were','been','being'],
['have','birtokolni','have','have','has','have','had','had','having'],
['do','tenni','do','do','does','do','did','done','doing'],
['go','menni','go','go','goes','go','went','gone','going'],
['work','dolgozni','work','work','works','work','worked','worked','working'],
['study','tanulni','study','study','studies','study','studied','studied','studying'],
['make','készíteni','make','make','makes','make','made','made','making'],
['take','vinni','take','take','takes','take','took','taken','taking'],
['see','látni','see','see','sees','see','saw','seen','seeing'],
['write','írni','write','write','writes','write','wrote','written','writing'],
['read','olvasni','read','read','reads','read','read','read','reading'],
['speak','beszélni','speak','speak','speaks','speak','spoke','spoken','speaking'],
['eat','enni','eat','eat','eats','eat','ate','eaten','eating'],
['run','futni','run','run','runs','run','ran','run','running'],
['buy','venni','buy','buy','buys','buy','bought','bought','buying'],
['learn','tanulni','learn','learn','learns','learn','learned / learnt','learned / learnt','learning']
];
const german=[
['sein','lenni','bin','bist','ist','sind','seid','sind','war','gewesen','sein'],
['haben','birtokolni','habe','hast','hat','haben','habt','haben','hatte','gehabt','haben'],
['werden','válni valamivé','werde','wirst','wird','werden','werdet','werden','wurde','geworden','sein'],
['lernen','tanulni','lerne','lernst','lernt','lernen','lernt','lernen','lernte','gelernt','haben'],
['arbeiten','dolgozni','arbeite','arbeitest','arbeitet','arbeiten','arbeitet','arbeiten','arbeitete','gearbeitet','haben'],
['gehen','menni','gehe','gehst','geht','gehen','geht','gehen','ging','gegangen','sein'],
['kommen','jönni','komme','kommst','kommt','kommen','kommt','kommen','kam','gekommen','sein'],
['fahren','utazni, vezetni','fahre','fährst','fährt','fahren','fahrt','fahren','fuhr','gefahren','sein / haben (használattól függ)'],
['lesen','olvasni','lese','liest','liest','lesen','lest','lesen','las','gelesen','haben'],
['sprechen','beszélni','spreche','sprichst','spricht','sprechen','sprecht','sprechen','sprach','gesprochen','haben'],
['essen','enni','esse','isst','isst','essen','esst','essen','aß','gegessen','haben'],
['nehmen','venni, elvenni','nehme','nimmst','nimmt','nehmen','nehmt','nehmen','nahm','genommen','haben'],
['schreiben','írni','schreibe','schreibst','schreibt','schreiben','schreibt','schreiben','schrieb','geschrieben','haben'],
['sehen','látni','sehe','siehst','sieht','sehen','seht','sehen','sah','gesehen','haben'],
['aufstehen','felkelni','stehe auf','stehst auf','steht auf','stehen auf','steht auf','stehen auf','stand auf','aufgestanden','sein'],
['studieren','egyetemen tanulni','studiere','studierst','studiert','studieren','studiert','studieren','studierte','studiert','haben']
];
export const verbBank={en:english,de:german};
export function findVerbs(lang,query=''){
  const q=fold(query).trim();return (verbBank[lang]??[]).filter(row=>fold(row.join(' ')).includes(q));
}
export function verbForms(lang,row){
  if(lang==='en'){
    const [base,meaning,i,you,he,plural,past,part,ing]=row;
    return {present:[['I',i],['you',you],['he / she / it',he],['we / you / they',plural]],other:[['Past Simple (be: személyfüggő)',past],['Past Participle',part],['-ing alak',ing]]};
  }
  const [base,meaning,i,you,he,we,pl,they,past,part,aux]=row;
  return {present:[['ich',i],['du',you],['er / sie / es',he],['wir',we],['ihr',pl],['sie / Sie',they]],other:[['Präteritum (ich / er)',past],['Partizip II',part],['Perfekt segédigéje',aux]]};
}
