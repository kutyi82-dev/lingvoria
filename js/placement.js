import {advancedAssessment} from './content/catalog.js';
// Önálló, a leckék gyakorlóbankjától különálló felmérőminták.
const rows={
en:[
['A1','be','My parents ___ at home.','are',['is','am'],'Többes szám: are.'],
['A1','articles','She is ___ engineer.','an',['a','the'],'Magánhangzóhang előtt an.'],
['A1','plural','Three ___ are on the bus. (child)','children',['childs','childes'],'Rendhagyó többes szám.'],
['A1','present','Tom ___ breakfast at seven every day.','has',['have','having'],'Harmadik személy: has.'],
['A1','do','___ your sister live here?','Does',['Do','Is'],'Does + alapalak.'],
['A1','continuous','Be quiet! The baby ___ now.','is sleeping',['sleeps','sleep'],'Most zajló folyamat.'],
['A1','past','We ___ to the cinema last night.','went',['go','have gone'],'Lezárt múlt, go → went.'],
['A1','can','She can ___ very well.','sing',['sings','to sing'],'Can után alapalak.'],
['A2','a2-present-contrast','I ___ what you mean. (értem)','understand',['am understanding','understands'],'Állapotige.'],
['A2','a2-past-continuous','At midnight they ___ still ___. (dolgoztak éppen)','were / working',['was / working','did / worked'],'Múltbeli folyamat: were + -ing.'],
['A2','a2-present-perfect','I have not seen her ___ Monday.','since',['for','ago'],'Kezdőpont: since.'],
['A2','a2-future','He will ___ us tomorrow.','visit',['visits','to visit'],'Will után alapalak.'],
['A2','a2-comparison','This is ___ than the old version. (jobb)','better',['more good','best'],'Rendhagyó középfok.'],
['A2','a2-modals','Nem szükséges fizetned: You ___ pay.','do not have to',['must not','must'],'A szükségtelenség nem tilalom.'],
['A2','a2-first-conditional','If she ___ the answer, she will tell us.','knows',['will know','know'],'A feltételben egyszerű jelen.'],
['A2','a2-gerund-infinitive','He finished ___ the report.','writing',['to write','write'],'Finish után -ing.']
],
de:[
['A1','personal','___ kommen aus Budapest. (mi)','Wir',['Ihr','Ich'],'Wir = mi.'],
['A1','sein','Du ___ heute sehr ruhig.','bist',['bin','ist'],'Du + bist.'],
['A1','haben','Ihr ___ morgen frei.','habt',['haben','hast'],'Ihr + habt.'],
['A1','present','Er ___ jeden Tag. (lernen)','lernt',['lernst','lernen'],'Er + -t.'],
['A1','acc','Ich kaufe ___ Apfel. (der Apfel)','einen',['ein','einem'],'Hímnem tárgyeset.'],
['A1','dat','Sie hilft ___ Kind. (das Kind)','dem',['das','den'],'Helfen + Dativ.'],
['A1','v2','Melyik a helyes kijelentés?','Morgen fahre ich nach Wien.',['Morgen ich fahre nach Wien.','Morgen nach Wien ich fahre.'],'Ragozott ige a második mondatrészi helyen.'],
['A1','perfect','Wir ___ gestern gekocht.','haben',['sind','hat'],'Kochen + haben.'],
['A2','a2-two-way','Die Tasche liegt neben ___ Sofa. (das Sofa)','dem',['das','den'],'Hely: Dativ.'],
['A2','a2-prepositions','Er geht ohne ___ Bruder. (der Bruder)','den',['dem','der'],'Ohne + Akkusativ.'],
['A2','a2-pronouns','Kannst du ___ helfen? (nekem)','mir',['mich','ich'],'Helfen + Dativ.'],
['A2','a2-adjective','Ich trage einen ___ Pullover. (blau)','blauen',['blauer','blaue'],'Hímnem tárgyeset: -en.'],
['A2','a2-subordinate','Melyik a helyes mellékmondat?','weil sie heute arbeitet',['weil sie arbeitet heute','weil arbeitet sie heute'],'Ragozott ige a végén.'],
['A2','a2-praeteritum','Wir ___ gestern keine Zeit. (haben)','hatten',['hatte','hattet'],'Wir + hatten.'],
['A2','a2-reflexive','Ihr freut ___ auf die Reise.','euch',['sich','uns'],'Ihr + euch.'],
['A2','a2-comparison','Er ist so alt ___ ich.','wie',['als','wenn'],'Egyenlőség: wie.']
]};
const basics={
en:[['A0','basics','Melyik mondat helyes?','I am Sam.',['i am Sam.','I am sam.'],'Az I és a személynév nagybetűs.'],['A0','basics','Melyik eldöntendő kérdés?','Are you Eva?',['You are Eva.','I am Eva.'],'Kérdő szórend és kérdőjel.']],
de:[['A0','basics','Melyik köszönés helyes?','Guten Morgen!',['Guten morgen!','guten Morgen!'],'A főnév és a mondatkezdés nagybetűs.'],['A0','basics','Melyik udvarias megszólítás?','Sie',['du','ihr'],'A Sie udvarias megszólítás.']]
};
export function placementTasks(lang,random=Math.random,level='all'){
  if(!Object.hasOwn(rows,lang))return [];
  const bank=level==='A0'?basics[lang]:[...rows[lang],...advancedAssessment[lang]];
  return bank.filter(row=>level==='all'||row[0]===level).map(([level,lesson,prompt,answer,wrong,why])=>{
    const options=[answer,...wrong];
    for(let i=options.length-1;i>0;i--){const j=Math.floor(random()*(i+1));[options[i],options[j]]=[options[j],options[i]];}
    return {level,lesson,prompt,answers:[answer],options,why,type:'choice',label:level==='all'?'Szintfelmérő':'Szintzáró',caseSensitive:level==='A0'};
  });
}
