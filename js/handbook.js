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

comparisons.en.push(
{title:'A 12 hagyományos angol igeidő – azonos igével',headers:['Időviszony','Egyszerű','Folyamatos','Perfect','Perfect Continuous'],rows:[
['Jelen','I work','I am working','I have worked','I have been working'],
['Múlt','I worked','I was working','I had worked','I had been working'],
['Jövő','I will work','I will be working','I will have worked','I will have been working']],links:['b1-ppc','b1-past-perfect','b1-past-contrast','b2-future-perfect','b2-future-perfect-cont']},
{title:'Feltételes mondatok és időviszonyok',headers:['Típus','Feltétel','Következmény'],rows:[
['0 – általános igazság','If water reaches 100°C at standard atmospheric pressure,','it boils.'],
['1 – valós jövő','If I study,','I will pass.'],
['2 – elképzelt jelen/jövő','If I studied,','I would pass.'],
['3 – meg nem történt múlt','If I had studied,','I would have passed.'],
['Vegyes: múlt → jelen','If I had studied,','I would know the answer now.'],
['Vegyes: jelen → múlt','If I were more careful,','I would not have made that mistake.']],links:['a2-first-conditional','b1-second-conditional','b1-third-conditional','b2-mixed-conditionals']},
{title:'Szenvedő szerkezetek',headers:['Idő / mód','Aktív példa','Passzív példa'],rows:[
['Present Simple','They repair it.','It is repaired.'],
['Past Simple','They repaired it.','It was repaired.'],
['Present Continuous','They are repairing it.','It is being repaired.'],
['Present Perfect','They have repaired it.','It has been repaired.'],
['Modal','They must repair it.','It must be repaired.'],
['Modal Perfect','They should have repaired it.','It should have been repaired.']],links:['a2-passive','b1-passive','b2-passive']},
{title:'Módbeli segédigék – bizonyosság és múlt',headers:['Jelentés','Jelen','Múlt'],rows:[
['Erős következtetés','He must be home.','He must have been home.'],
['Erős kizárás','He can’t be there.','He can’t have been there.'],
['Lehetőség','She might know.','She might have known.'],
['Tanács / utólagos kritika','You should call.','You should have called.']],links:['b1-modals','b2-modal-perfect']},
{title:'Gerund vagy infinitive – jelentésváltozás',headers:['Ige','-ing','to + ige'],rows:[
['stop','stop smoking – leszokni','stop to smoke – megállni dohányozni'],
['remember','remember meeting – emlékezni','remember to meet – nem elfelejteni a találkozót'],
['try','try restarting – kipróbálni','try to restart – megpróbálni újraindítani']],links:['a2-gerund-infinitive','b1-gerund']}
);
comparisons.de.push(
{title:'Névelők mind a négy esetben',headers:['Eset','Hímnem','Nőnem','Semleges','Többes (határozott)'],rows:[
['Nominativ','der / ein','die / eine','das / ein','die'],
['Akkusativ','den / einen','die / eine','das / ein','die'],
['Dativ','dem / einem','der / einer','dem / einem','den'],
['Genitiv','des / eines','der / einer','des / eines','der']],links:['articles','acc','dat','b1-genitiv']},
{title:'Melléknévragozás – gyenge, vegyes (többes: kein/birtokos) és erős',headers:['Eset','Minta','Hímnem','Nőnem','Semleges','Többes'],rows:[
['Nominativ','határozott','-e','-e','-e','-en'],['Akkusativ','határozott','-en','-e','-e','-en'],['Dativ','határozott','-en','-en','-en','-en'],['Genitiv','határozott','-en','-en','-en','-en'],
['Nominativ','ein-típus','-er','-e','-es','-en'],['Akkusativ','ein-típus','-en','-e','-es','-en'],['Dativ','ein-típus','-en','-en','-en','-en'],['Genitiv','ein-típus','-en','-en','-en','-en'],
['Nominativ','névelő nélkül','-er','-e','-es','-e'],['Akkusativ','névelő nélkül','-en','-e','-es','-e'],['Dativ','névelő nélkül','-em','-er','-em','-en'],['Genitiv','névelő nélkül','-en','-er','-en','-er']],links:['a2-adjective','b1-adjective','b1-genitiv']},
{title:'Vonatkozó névmások',headers:['Eset','Hímnem','Nőnem','Semleges','Többes'],rows:[
['Nominativ','der','die','das','die'],['Akkusativ','den','die','das','die'],['Dativ','dem','der','dem','denen'],['Genitiv','dessen','deren','dessen','deren']],links:['b1-relative']},
{title:'Konjunktiv I és II – szerep és idő',headers:['Funkció','Példa','Magyar jelentés'],rows:[
['Közvetett beszéd','Er sagt, er sei müde.','Azt mondja, hogy fáradt.'],
['Közvetett, korábbi esemény','Er sagt, er habe gelernt.','Azt mondja, hogy tanult.'],
['Jelenbeli feltétel','Wenn ich Zeit hätte, käme ich.','Ha lenne időm, eljönnék.'],
['Múltbeli feltétel','Wenn ich Zeit gehabt hätte, wäre ich gekommen.','Ha lett volna időm, eljöttem volna.']],links:['b1-konjunktiv2','b2-konjunktiv1','b2-konjunktiv2-past','b2-reported']},
{title:'Passiv – folyamat vagy állapot',headers:['Idő / típus','Folyamat','Állapot'],rows:[
['Jelen','Die Tür wird geöffnet.','Die Tür ist geöffnet.'],
['Präteritum','Die Tür wurde geöffnet.','Die Tür war geöffnet.'],
['Perfekt','Die Tür ist geöffnet worden.','Die Tür ist geöffnet gewesen.']],links:['b1-passiv','b2-passive-contrast']},
{title:'Kötőszavak és mondatkeretek',headers:['Kötőelem','Példa','Szórend'],rows:[
['denn','denn ich bin müde','főmondati'],['deshalb','deshalb gehe ich nach Hause','V2'],['obwohl','obwohl ich müde bin','ige a végén'],['nachdem','nachdem ich gegessen hatte','ige a végén'],['weil + kettős infinitivus','weil ich habe arbeiten müssen','ragozott segédige az infinitivusok előtt']],links:['a2-obwohl-deshalb','b1-temporal','b2-connectors','b2-sentence-frame']}
);

comparisons.en.push({title:'C1 – formális feltétel és kiemelés',headers:['Funkció','Alapminta','Kiemelt / formális minta'],rows:[['Múltbeli feltétel','If I had known','Had I known'],['Hipotézis','If she were to resign','Were she to resign'],['Feltételes lehetőség','If you should need help','Should you need help'],['Kiemelés','Anna found the error','It was Anna who found the error']],links:['c1-inversion','c1-cleft']},{title:'C1 – árnyalt állítások',headers:['Funkció','Példa'],rows:[['Erős állítás','The data show a change.'],['Óvatos állítás','The data appear to show a change.'],['Lehetőség','This may be due to bias.'],['Ajánlás','We recommend that she apply.']],links:['c1-hedging','c1-subjunctive','c1-discourse']});
comparisons.de.push({title:'C1 – modalitás és passzív alternatívák',headers:['Funkció','Példa'],rows:[['Következtetés','Er muss gegangen sein.'],['Más forrás közlése','Er soll krank sein.'],['Lehetőség','Das lässt sich lösen.'],['Kötelezettség','Der Antrag ist einzureichen.']],links:['c1-modal-subjective','c1-passive-alternatives']},{title:'C1 – igei és névszói megfogalmazás',headers:['Viszony','Tagmondat','Névszói alak'],rows:[['Ok','weil die Kosten steigen','wegen der steigenden Kosten'],['Engedmény','obwohl es regnet','trotz des Regens'],['Idő','nachdem die Sitzung beendet ist','nach dem Ende der Sitzung']],links:['c1-nominal-verbal','c1-concessive']});
