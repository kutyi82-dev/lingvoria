import {lesson as L,t} from './format.js';
const f=(q,a,why)=>t('fill',q,[a],why);
const c=(q,a,options,why)=>t('choice',q,[a],why,{options});
const o=(q,a,words,why)=>t('order',q,[a],why,{words});
const x=(q,a,why)=>t('fix',q,[a],why);
const a=entry=>L(entry,'A2');
export const enStudio=[
a(['a2-passive','A szenvedő szerkezet alapjai','Igei szerkezetek','A passzív mondatban a cselekvés elszenvedője kerül az alany helyére. Akkor hasznos, ha a cselekvő nem ismert vagy nem fontos.',
['Be + past participle: az időt a be alakja jelzi.','Egyszerű jelen: am/is/are + harmadik igealak; egyszerű múlt: was/were + harmadik igealak.','A cselekvőt szükség esetén by vezeti be. Csak megfelelő tárgyas igéből képezhető ilyen passzív mondat.'],
[['Aktív','They clean the office every day.'],['Passzív jelen','The office is cleaned every day.'],['Passzív múlt','The office was cleaned yesterday.']],
[['English is spoken here.','Itt angolul beszélnek.'],['The bridge was built in 1990.','A hidat 1990-ben építették.']],
['The window was break.','The window was broken.','A break harmadik alakja broken.'],
[f('The letters ___ delivered every day. (be)','are','Többes szám, jelen idő.'),f('The report was ___. (write)','written','Harmadik igealak.'),c('Melyik passzív?','The door is closed every evening.',['They close the door.','The door is closed every evening.','He closes it.'],'Be + harmadik igealak.')],
[f('The car ___ repaired yesterday. (be)','was','Egyes számú múlt.'),f('The books are ___ in English. (write)','written','Write → written.'),x('Javítsd: The house was build in 1990.','The house was built in 1990.','Build → built.'),o('Rakd sorrendbe.','The letter was sent yesterday.',['sent','letter','yesterday.','The','was'],'Alany + was + sent.')]]),
a(['a2-adverbs','Gyakoriság és mód: határozószók','Mondatszerkezet','A határozószó megmutathatja, milyen gyakran vagy milyen módon történik egy cselekvés. A mondatban elfoglalt helye a típusától függ.',
['Always, usually, often, sometimes, never általában a főige előtt, a be után áll.','A módhatározó sokszor -ly végű: slow → slowly. Kivételek: good → well; fast → fast; hard → hard.','A módhatározó általában a tárgy után áll, ha a főigének van tárgya: She speaks English well.'],
[['Gyakoriság','I often read.'],['Létige után','She is always ready.'],['Mód','He drives carefully.']],
[['I never drink coffee at night.','Soha nem iszom kávét este.'],['She speaks German well.','Jól beszél németül.']],
['He speaks English good.','He speaks English well.','Módhatározóként a well kell.'],
[f('She sings very ___. (good → határozószó)','well','Good → well.'),o('Rakd sorrendbe a semleges mondatot.','He often reads books.',['books.','often','He','reads'],'Often a főige előtt.'),c('Melyik a szokásos semleges szórend?','She is always busy.',['She is always busy.','She always busy is.','She busy always is.'],'A be után áll a gyakoriság.')],
[f('He drives ___. (careful → határozószó)','carefully','-ly végződés.'),f('They work very ___. (hard → határozószó)','hard','A hard alakja változatlan.'),x('Javítsd: She speaks English good.','She speaks English well.','Well a módhatározó.'),o('Rakd sorrendbe.','I never drink tea.',['tea.','drink','I','never'],'Never a főige előtt.')]])
];
export const deStudio=[
a(['a2-infinitive','Zu + Infinitiv','Igei szerkezetek','Bizonyos igék és melléknevek után a második cselekvés zu + főnévi igenév alakban jelenik meg. A szerkezet rendszerint a mondat végén áll.',
['Versuchen, hoffen, vergessen után gyakori a zu + Infinitiv.','Elváló igekötő esetén a zu az igekötő és az igető közé kerül: aufzustehen.','Módbeli segédige után nincs zu: Ich muss arbeiten.'],
[['Egyszerű','Ich versuche zu lernen.'],['Elváló','Ich versuche aufzustehen.'],['Segédige','Ich muss lernen.']],
[['Ich hoffe, dich bald zu sehen.','Remélem, hamarosan látlak.'],['Es ist wichtig, regelmäßig zu lernen.','Fontos rendszeresen tanulni.']],
['Ich muss zu arbeiten.','Ich muss arbeiten.','Módbeli segédige után nincs zu.'],
[f('Ich versuche, Deutsch ___ lernen.','zu','Versuchen + zu.'),f('Ich versuche früh ___. (aufstehen + zu)','aufzustehen','A zu az igekötő után.'),c('Melyik helyes?','Ich kann schwimmen.',['Ich kann zu schwimmen.','Ich kann schwimmen.','Ich schwimmen kann zu.'],'Kann után nincs zu.')],
[f('Ich hoffe, dich bald ___ sehen.','zu','Hoffen + zu.'),f('Er versucht, früher ___. (ankommen + zu)','anzukommen','Elváló igekötő.'),x('Javítsd: Wir müssen zu lernen.','Wir müssen lernen.','Müssen után nincs zu.'),o('Rakd sorrendbe.','Ich versuche zu lernen.',['lernen.','versuche','zu','Ich'],'A zu + Infinitiv a végén.')]]),
a(['a2-obwohl-deshalb','Obwohl, deshalb és denn','Szórend','Az okot, következményt és ellentétet különböző kötőelemekkel fejezhetjük ki. A jelentés mellett a szórendi hatásukat is meg kell tanulni.',
['Obwohl (bár): alárendelő kötőszó, a ragozott ige a végére kerül.','Deshalb (ezért): mondatrész, ha elöl áll, utána a ragozott ige következik.','Denn (mert): mellérendelő kötőszó, a következő tagmondat normál főmondati szórendű.'],
[['Ellentét','obwohl ich müde bin'],['Következmény','Deshalb bleibe ich zu Hause.'],['Ok','denn ich bin krank.']],
[['Obwohl es regnet, gehen wir spazieren.','Bár esik, sétálni megyünk.'],['Ich bin müde, deshalb gehe ich ins Bett.','Fáradt vagyok, ezért lefekszem.']],
['Deshalb ich bleibe hier.','Deshalb bleibe ich hier.','Deshalb után a ragozott ige áll.'],
[o('Rakd sorrendbe.','obwohl ich müde bin',['bin','müde','ich','obwohl'],'Mellékmondat végén az ige.'),o('Rakd sorrendbe.','Deshalb bleibe ich hier.',['hier.','ich','bleibe','Deshalb'],'V2 szórend.'),c('Melyik helyes?','denn ich bin krank',['denn ich krank bin','denn ich bin krank','denn bin ich krank'],'Denn után főmondati szórend.')],
[f('Obwohl er krank ___, arbeitet er. (sein)','ist','Mellékmondat végén az ige.'),x('Javítsd: Deshalb ich lerne Deutsch.','Deshalb lerne ich Deutsch.','V2 szórend.'),o('Rakd sorrendbe.','denn ich habe Zeit',['Zeit','denn','habe','ich'],'Denn után főmondat.'),f('Ich bin müde, deshalb ___ ich ins Bett. (gehen)','gehe','Deshalb után ragozott ige.')]])
];
