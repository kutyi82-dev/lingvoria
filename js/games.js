import {generate} from './exercises.js';
import {vocabulary} from './content/vocabulary.js';
import {dayKey} from './state.js';
export const modes={
  order:['Mondatépítő','Rakd helyes sorrendbe a szavakat!'],
  detective:['Nyelvtani detektív','Ismerd fel és javítsd a hibás mondatot!'],
  tense:['Időutazó','Válaszd ki az időviszonyhoz illő igealakot!'],
  translate:['Fordítási kihívás','Fordítsd le a mondatot; a szabad válaszokat mintákhoz hasonlítjuk.'],
  listen:['Hallásértés','Hallgasd meg a szót, majd válaszd ki a magyar jelentését!'],
  dictation:['Diktálás','Írd le a felolvasott kifejezést!'],
  dialogue:['Élethelyzetek','Válaszd ki a helyzethez illő választ!']
};
export function shuffle(list,random=Math.random){
  const copy=[...list];for(let i=copy.length-1;i>0;i--){const j=Math.floor(random()*(i+1));[copy[i],copy[j]]=[copy[j],copy[i]];}return copy;
}
const situations={
en:[
['Étterem','Are you ready to order?','Yes, I would like the soup, please.',['The train leaves at six.','My sister is a teacher.'],'Udvarias rendelés: I would like.'],
['Utazás','Where would you like to go?','To London, please.',['I am thirty years old.','It is very expensive.'],'Úti cél megadása.'],
['Munkahely','Could you send me the report?','Of course. I will send it this afternoon.',['I live near the station.','Two coffees, please.'],'Udvarias kérésre ígérettel válaszolunk.'],
['Szállás','Do you have a reservation?','Yes, I booked a room for two nights.',['I usually walk to work.','It is on platform two.'],'Foglalás megerősítése.'],
['Vásárlás','Can I help you?','Yes, I am looking for a blue shirt.',['I have a headache.','I am waiting for the bus.'],'Az I am looking for keresett árucikket jelöl.'],
['Egészség','How are you feeling?','I have a headache.',['The invoice is ready.','I would like a ticket.'],'A have a headache fejfájást jelent.']
],
de:[
['Étterem','Was möchten Sie bestellen?','Ich hätte gern die Suppe.',['Der Zug fährt um sechs.','Meine Schwester ist Lehrerin.'],'Udvarias rendelés: ich hätte gern.'],
['Utazás','Wohin möchten Sie fahren?','Nach Berlin, bitte.',['Ich bin dreißig Jahre alt.','Das ist sehr teuer.'],'Város elé irányként nach kerül.'],
['Munkahely','Können Sie mir den Bericht schicken?','Ja, ich schicke ihn Ihnen heute.',['Ich wohne am Bahnhof.','Zwei Kaffee, bitte.'],'A mir és Ihnen részes esetű névmás.'],
['Szállás','Haben Sie reserviert?','Ja, ich habe ein Zimmer gebucht.',['Ich gehe jeden Tag zu Fuß.','Der Zug fährt von Gleis zwei.'],'Perfekt: habe gebucht.'],
['Vásárlás','Kann ich Ihnen helfen?','Ja, ich suche ein blaues Hemd.',['Ich habe Kopfschmerzen.','Ich warte auf den Bus.'],'Az ich suche jelentése keresek.'],
['Egészség','Wie fühlen Sie sich?','Ich habe Kopfschmerzen.',['Die Rechnung ist fertig.','Ich brauche eine Fahrkarte.'],'Kopfschmerzen: fejfájás.']
]};
const tenseRows={
en:[
['present','Every Monday she ___ from home.','works',['is working','worked'],'Rendszeres szokás: Present Simple.'],
['continuous','Look! The dog ___ in the garden.','is running',['runs yesterday','ran tomorrow'],'Éppen zajló cselekvés.'],
['past','Yesterday we ___ the museum.','visited',['visit','will visit'],'Lezárt múlt.'],
['a2-past-continuous','At six I ___ dinner when the phone rang.','was cooking',['am cooking','will cook'],'Múltbeli folyamat.'],
['a2-present-perfect','I have ___ this book twice.','read',['reading','reads'],'Have + harmadik igealak.'],
['a2-future','I promise I ___ you tomorrow.','will call',['called','have called yesterday'],'Jövőbeli ígéret.']
],
de:[
['present','Jeden Montag ___ sie hier. (arbeiten, egyes szám)','arbeitet',['arbeitest','arbeiten'],'Egyes szám harmadik személy.'],
['perfect','Gestern habe ich einen Film ___.','gesehen',['sehe','sehen'],'Perfekt: Partizip II.'],
['perfect','Wir ___ gestern nach Berlin gefahren.','sind',['haben','seid'],'Helyváltoztatás: sein.'],
['a2-praeteritum','Als Kind ___ ich oft krank. (sein)','war',['bin','warst'],'Präteritum, ich war.'],
['a2-praeteritum','Gestern ___ wir keine Zeit. (haben)','hatten',['habt','hatte'],'Wir hatten.'],
['a2-subordinate','Ich weiß, dass er gestern gearbeitet ___.','hat',['haben','hast'],'Perfekt mellékmondat: ragozott segédige a végén.']
]};
const choice=(prompt,answer,wrong,why,lesson,random)=>({type:'choice',prompt,answers:[answer],options:shuffle([answer,...wrong],random),why,lesson});
export function gameTasks(mode,lang,entries,random=Math.random){
  if(!Object.hasOwn(modes,mode)||!vocabulary[lang])return [];
  let pool=[];
  if(mode==='dialogue')pool=situations[lang].map(([scene,q,a,w,why])=>choice(scene+' · '+q,a,w,why,'game-dialogue',random));
  else if(mode==='tense')pool=tenseRows[lang].map(([lesson,q,a,w,why])=>choice(q,a,w,why,lesson,random));
  else if(['listen','dictation'].includes(mode))pool=vocabulary[lang].map(v=>mode==='listen'?{
    ...choice('Hallgasd meg, majd válaszd ki a jelentést!',v.hu,shuffle(vocabulary[lang].filter(x=>x.topic===v.topic&&x.id!==v.id&&x.hu!==v.hu),random).slice(0,3).map(x=>x.hu),v.word+' = '+v.hu,'game-listen',random),audio:v.word
  }:{type:'fill',prompt:'Írd le a hallott kifejezést!',answers:[v.word],why:v.word+' = '+v.hu,lesson:'game-dictation',audio:v.word,caseSensitive:lang==='de'});
  else {
    for(const l of entries){
      if(mode==='translate'){
        for(const [sentence,hu] of l.examples){
          pool.push({type:'translate',prompt:'Fordítsd magyarra: '+sentence,answers:[hu],why:'A lecke egyik elfogadott mintafordítása.',lesson:l.id});
          pool.push({type:'translate',prompt:'Fordítsd '+(lang==='en'?'angolra: ':'németre: ')+hu,answers:[sentence],why:'A lecke egyik elfogadott mintafordítása.',lesson:l.id});
        }
      }else for(const stage of ['practice','quiz']){
        for(const t of generate(l,stage,random).filter(t=>t.type===(mode==='order'?'order':'fix')))pool.push({...t,lesson:l.id});
      }
    }
  }
  return shuffle(pool,random).slice(0,Math.min(6,pool.length));
}
export function motivation(events,lang,now=new Date()){
  const relevant=events.filter(e=>e.lang===lang);
  const xp=relevant.reduce((n,e)=>n+(e.kind==='cards'?0:e.answers.filter(a=>a.status==='correct').length*10)+(e.completed?20:0),0);
  const days=new Set(relevant.filter(e=>e.seconds>0).map(e=>e.day));
  const date=new Date(now);if(!days.has(dayKey(date)))date.setDate(date.getDate()-1);
  let streak=0;while(days.has(dayKey(date))){streak++;date.setDate(date.getDate()-1);}
  const gameRounds=new Set(relevant.filter(e=>e.mode==='game'&&typeof e.runId==='string').map(e=>e.runId)).size;
  const today=dayKey(now),todayCorrect=relevant.filter(e=>e.day===today&&e.kind!=='cards').flatMap(e=>e.answers).filter(a=>a.status==='correct').length;
  return {xp,streak,gameRounds,todayCorrect,badges:[...(xp>=100?['Első 100 XP']:[]),...(streak>=3?['Háromnapos sorozat']:[]),...(gameRounds>=5?['Nyelvi játékos']:[]),...(todayCorrect>=10?['Napi kihívás teljesítve']:[])]};
}
