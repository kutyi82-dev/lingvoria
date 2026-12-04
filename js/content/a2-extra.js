import {lesson as L,t} from './format.js';
const f=(prompt,answer,why)=>t('fill',prompt,[answer],why);
const c=(prompt,answer,options,why)=>t('choice',prompt,[answer],why,{options});
const o=(prompt,answer,words,why)=>t('order',prompt,[answer],why,{words});
const x=(prompt,answer,why)=>t('fix',prompt,[answer],why);
const a=entry=>L(entry,'A2');
export const enExtra=[
a(['a2-relative','Vonatkozó mellékmondatok: who, which, that','Mondatszerkezet','A vonatkozó mellékmondat egy főnévről ad további információt. A meghatározó típus segít azonosítani, kiről vagy miről beszélünk.',
['Személyhez who vagy that, dologhoz which vagy that használható meghatározó mellékmondatban.','Ha a vonatkozó névmás a mellékmondat alanya, nem hagyható el: The man who lives here.','Ha a névmás a mellékmondat tárgya, meghatározó mellékmondatban elhagyható: The book (that) I read.'],
[['Személy','The woman who teaches us'],['Dolog','The phone that I bought'],['Elhagyható tárgy','The film I watched']],
[['I know a man who speaks German.','Ismerek egy férfit, aki beszél németül.'],['This is the book that I bought.','Ez az a könyv, amelyet megvettem.']],
['The man lives here is my uncle.','The man who lives here is my uncle.','A mellékmondat alanyaként álló who nem hagyható el.'],
[c('The woman ___ works here is my aunt.','who',['who','where','when'],'Személyhez who.'),f('The book ___ you lent me is excellent. (which/where/when)','which','Dologhoz which.'),o('Rakd sorrendbe.','I know a man who sings.',['who','man','sings.','I','know','a'],'A who a man főnévre utal.')],
[c('The laptop ___ is on the table is mine.','which',['who','which','when'],'Dologhoz which.'),c('Melyik helyes?','The book I read was good.',['The book I read was good.','The book was good I read.','The book read I was good.'],'Tárgyként a névmás elhagyható.'),x('Javítsd: The woman which lives here is kind.','The woman who lives here is kind.','Személyhez who.'),f('A person ___ repairs cars is a mechanic. (who/where/when)','who','A who az alany.')]]),
a(['a2-countable','Megszámlálható és megszámlálhatatlan főnevek','Mennyiség','Az angolban a főnév megszámlálhatósága meghatározza a névelőt, többes számot és mennyiségjelzőt. A magyar jelentés nem mindig ad biztos támpontot.',
['A megszámlálható főnévnek van egyes és többes száma: an apple, two apples.','Az information, advice, furniture és water alapjelentésében megszámlálhatatlan; nem kap a/an névelőt vagy többes -s-t.','Many/few megszámlálható többeshez, much/little megszámlálhatatlanhoz áll. A lot of mindkettővel használható.'],
[['Megszámlálható','many apples'],['Megszámlálhatatlan','much water'],['Egység','a piece of advice']],
[['We need some information.','Szükségünk van némi információra.'],['How many chairs do you need?','Hány székre van szükséged?']],
['an advice','a piece of advice','Az advice megszámlálhatatlan.'],
[f('How ___ milk do we need? (much/many)','much','Milk megszámlálhatatlan.'),f('How ___ books do you have? (much/many)','many','Books megszámlálható többes.'),c('Melyik helyes?','some information',['an information','some information','two informations'],'Information megszámlálhatatlan.')],
[f('There is very ___ water left. (little/few)','little','Water megszámlálhatatlan.'),f('There are very ___ chairs left. (little/few)','few','Chairs megszámlálható többes.'),c('Két jó tanács:','two pieces of advice',['two advices','two pieces of advice','two advice'],'Egység: piece.'),f('How ___ furniture is in the room? (much/many)','much','Furniture megszámlálhatatlan.')]])
];
export const deExtra=[
a(['a2-imperative','Felszólító mód: du, ihr, Sie','Igeragozás','A felszólító mód kérést, utasítást vagy tanácsot fejez ki. A forma a megszólított személytől függ.',
['Du: gyakran igető, esetenként -e: Komm! Arbeite! Tőhangváltó igéknél például Lies!, Gib!','Ihr: a jelen idejű többes második személy alakja, alany nélkül: Kommt!','Sie: ige + Sie: Kommen Sie bitte! A sein rendhagyó: Sei!, Seid!, Seien Sie!'],
[['du','Komm bitte!'],['ihr','Kommt bitte!'],['Sie','Kommen Sie bitte!']],
[['Lies den Text!','Olvasd el a szöveget!'],['Warten Sie bitte hier!','Kérem, várjon itt!']],
['Komm Sie bitte!','Kommen Sie bitte!','Udvarias alaknál az alapalak és a Sie szerepel.'],
[f('___ bitte! (kommen, ihr)','Kommt','Ihr jelen idejű alak.'),f('___ Sie bitte hier! (warten)','Warten','Udvarias felszólítás.'),c('Melyik a du felszólítása?','Lies!',['Lesen!','Lies!','Lest!'],'Lesen rendhagyó du alakja.')],
[f('___ bitte ruhig! (sein, du)','Sei','Rendhagyó sei.'),f('___ bitte hier! (bleiben, ihr)','Bleibt','Ihr + bleibt.'),x('Javítsd: Kommt Sie bitte!','Kommen Sie bitte!','Udvarias alak.'),o('Rakd sorrendbe az udvarias kérést.','Warten Sie bitte hier!',['bitte','Sie','hier!','Warten'],'Ige + Sie.')]]),
a(['a2-possessive','Birtokos névelők','Névelők','A mein, dein, sein, ihr, unser, euer, ihr és Ihr a birtokos személyére utal, de a végződés a birtokolt főnév neméhez, számához és esetéhez igazodik.',
['Alanyesetben a mein mintája: mein Vater, meine Mutter, mein Kind, meine Freunde.','Hímnem tárgyesetben -en: meinen Vater. Dativban -em/-er/-em/-en: meinem Vater, meiner Mutter.','Az euer ragozásakor gyakran kiesik a második e: eure Mutter, euren Vater. Az udvarias Ihr nagybetűs.'],
[['Alanyeset','mein Bruder'],['Tárgyeset','meinen Bruder'],['Részes eset','meinem Bruder']],
[['Ich besuche meine Eltern.','Meglátogatom a szüleimet.'],['Sie fährt mit ihrem Auto.','Az autójával megy.']],
['Ich sehe mein Bruder.','Ich sehe meinen Bruder.','Hímnem tárgyesetben -en kell.'],
[f('Das ist ___ Mutter. (mein)','meine','Nőnem alanyeset.'),f('Ich sehe ___ Vater. (dein)','deinen','Hímnem tárgyeset.'),f('Mit ___ Schwester. (mein)','meiner','Nőnem Dativ.')],
[f('Das ist ___ Kind. (unser)','unser','Semleges alanyeset.'),f('Wir besuchen ___ Eltern. (euer)','eure','Többes tárgyeset.'),f('Er fährt mit ___ Auto. (sein)','seinem','Semleges Dativ.'),x('Javítsd: Ich helfe mein Bruder.','Ich helfe meinem Bruder.','Helfen + Dativ.')]])
];
