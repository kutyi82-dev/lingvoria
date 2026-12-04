import {fold} from '../handbook.js';
export const topics={daily:'Hétköznapok',work:'Munka',travel:'Utazás',family:'Család',shopping:'Vásárlás',health:'Egészség',business:'Üzleti kommunikáció'};
const rows={
daily:[
['breakfast','Frühstück','das Frühstück','reggeli','I have breakfast at seven.','Ich frühstücke um sieben.','Hétkor reggelizem.'],
['appointment','Termin','der Termin','időpont','I have an appointment today.','Ich habe heute einen Termin.','Ma van egy időpontom.'],
['key','Schlüssel','der Schlüssel','kulcs','Where is my key?','Wo ist mein Schlüssel?','Hol van a kulcsom?'],
['cook','kochen','kochen','főzni','I cook every day.','Ich koche jeden Tag.','Minden nap főzök.'],
['early','früh','früh','korán','I get up early.','Ich stehe früh auf.','Korán kelek.'],
['clean','putzen','putzen','takarítani','We clean the kitchen.','Wir putzen die Küche.','Kitakarítjuk a konyhát.']],
work:[
['meeting','Besprechung','die Besprechung','megbeszélés','The meeting starts at nine.','Die Besprechung beginnt um neun.','A megbeszélés kilenckor kezdődik.'],
['colleague','Kollege','der Kollege','munkatárs (férfi)','My colleague works here.','Mein Kollege arbeitet hier.','A munkatársam itt dolgozik.'],
['report','Bericht','der Bericht','jelentés','I am writing a report.','Ich schreibe einen Bericht.','Jelentést írok.'],
['deadline','Frist','die Frist','határidő','The deadline is tomorrow.','Die Frist endet morgen.','Holnap jár le a határidő.'],
['office','Büro','das Büro','iroda','She is in the office.','Sie ist im Büro.','Az irodában van.'],
['explain','erklären','erklären','elmagyarázni','Can you explain this?','Kannst du das erklären?','El tudod ezt magyarázni?']],
travel:[
['station','Bahnhof','der Bahnhof','vasútállomás','Where is the station?','Wo ist der Bahnhof?','Hol van a vasútállomás?'],
['ticket','Fahrkarte','die Fahrkarte','menetjegy','I need a ticket.','Ich brauche eine Fahrkarte.','Szükségem van egy menetjegyre.'],
['luggage','Gepäck','das Gepäck','poggyász','My luggage is here.','Mein Gepäck ist hier.','Itt van a poggyászom.'],
['reservation','Reservierung','die Reservierung','foglalás','I have a reservation.','Ich habe eine Reservierung.','Van foglalásom.'],
['arrive','ankommen','ankommen','megérkezni','We arrive at six.','Wir kommen um sechs an.','Hatkor érkezünk.'],
['platform','Bahnsteig','der Bahnsteig','peron','The train leaves from platform two.','Der Zug fährt von Bahnsteig zwei ab.','A vonat a kettes peronról indul.']],
family:[
['mother','Mutter','die Mutter','anya','My mother lives nearby.','Meine Mutter wohnt in der Nähe.','Anyukám a közelben lakik.'],
['father','Vater','der Vater','apa','My father likes music.','Mein Vater mag Musik.','Apukám szereti a zenét.'],
['child','Kind','das Kind','gyermek','The child is playing.','Das Kind spielt.','A gyermek játszik.'],
['sister','Schwester','die Schwester','lánytestvér','My sister is studying.','Meine Schwester lernt.','A lánytestvérem tanul.'],
['brother','Bruder','der Bruder','fiútestvér','My brother is tall.','Mein Bruder ist groß.','A fiútestvérem magas.'],
['parents','Eltern','die Eltern','szülők','My parents are at home.','Meine Eltern sind zu Hause.','A szüleim otthon vannak.']],
shopping:[
['price','Preis','der Preis','ár','The price is too high.','Der Preis ist zu hoch.','Az ár túl magas.'],
['receipt','Kassenbon','der Kassenbon','nyugta','Can I have the receipt?','Kann ich den Kassenbon haben?','Megkaphatom a nyugtát?'],
['size','Größe','die Größe','méret','What size do you need?','Welche Größe brauchen Sie?','Milyen méretre van szüksége?'],
['cash','Bargeld','das Bargeld','készpénz','I pay in cash.','Ich bezahle bar.','Készpénzzel fizetek.'],
['cheap','günstig','günstig','olcsó','This jacket is cheap.','Diese Jacke ist günstig.','Ez a kabát olcsó.'],
['buy','kaufen','kaufen','vásárolni','I want to buy a book.','Ich möchte ein Buch kaufen.','Szeretnék venni egy könyvet.']],
health:[
['pain','Schmerz','der Schmerz','fájdalom','The pain is getting worse.','Der Schmerz wird stärker.','A fájdalom erősödik.'],
['doctor','Arzt','der Arzt','orvos (férfi)','I need to see a doctor.','Ich muss zum Arzt.','Orvoshoz kell mennem.'],
['medicine','Medikament','das Medikament','gyógyszer','I need my medicine.','Ich brauche mein Medikament.','Szükségem van a gyógyszeremre.'],
['pharmacy','Apotheke','die Apotheke','gyógyszertár','The pharmacy is open.','Die Apotheke ist geöffnet.','A gyógyszertár nyitva van.'],
['tired','müde','müde','fáradt','I am very tired.','Ich bin sehr müde.','Nagyon fáradt vagyok.'],
['rest','sich ausruhen','sich ausruhen','pihenni','You should rest.','Du solltest dich ausruhen.','Pihenned kellene.']],
business:[
['customer','Kunde','der Kunde','ügyfél (férfi)','The customer has a question.','Der Kunde hat eine Frage.','Az ügyfélnek van egy kérdése.'],
['invoice','Rechnung','die Rechnung','számla','Please send me the invoice.','Bitte schicken Sie mir die Rechnung.','Kérem, küldje el a számlát.'],
['contract','Vertrag','der Vertrag','szerződés','We have signed the contract.','Wir haben den Vertrag unterschrieben.','Aláírtuk a szerződést.'],
['offer','Angebot','das Angebot','ajánlat','Thank you for your offer.','Vielen Dank für Ihr Angebot.','Köszönöm az ajánlatát.'],
['confirm','bestätigen','bestätigen','megerősíteni','Please confirm the date.','Bitte bestätigen Sie den Termin.','Kérem, erősítse meg az időpontot.'],
['available','verfügbar','verfügbar','elérhető','The product is available.','Das Produkt ist verfügbar.','A termék elérhető.']]
};
const additional={
daily:[
['habit','Gewohnheit','die Gewohnheit','szokás','Changing a habit takes time.','Eine Gewohnheit zu ändern braucht Zeit.','Egy szokás megváltoztatása időbe telik.'],
['avoid','vermeiden','vermeiden','elkerülni','We try to avoid unnecessary stress.','Wir versuchen, unnötigen Stress zu vermeiden.','Igyekszünk elkerülni a felesleges stresszt.'],
['responsibility','Verantwortung','die Verantwortung','felelősség','She takes responsibility for her decisions.','Sie übernimmt Verantwortung für ihre Entscheidungen.','Felelősséget vállal a döntéseiért.'],
['improve','verbessern','verbessern','javítani','I want to improve my English.','Ich möchte mein Englisch verbessern.','Szeretném fejleszteni az angoltudásomat.']],
work:[
['requirement','Anforderung','die Anforderung','követelmény','We meet all the requirements.','Wir erfüllen alle Anforderungen.','Minden követelménynek megfelelünk.'],
['experience','Erfahrung','die Erfahrung','tapasztalat','She has gained valuable experience.','Sie hat wertvolle Erfahrung gesammelt.','Értékes tapasztalatot szerzett.'],
['application','Bewerbung','die Bewerbung','álláspályázat','I submitted my application yesterday.','Ich habe gestern meine Bewerbung eingereicht.','Tegnap benyújtottam az álláspályázatomat.'],
['feedback','Rückmeldung','die Rückmeldung','visszajelzés','Thank you for your feedback.','Vielen Dank für Ihre Rückmeldung.','Köszönöm a visszajelzését.']],
travel:[
['delay','Verspätung','die Verspätung','késés','The train is delayed.','Der Zug hat Verspätung.','Késik a vonat.'],
['destination','Reiseziel','das Reiseziel','úti cél','We have reached our destination.','Wir haben unser Reiseziel erreicht.','Megérkeztünk az úti célunkhoz.'],
['cancel','stornieren','stornieren','lemondani','I would like to cancel my reservation.','Ich möchte meine Reservierung stornieren.','Szeretném lemondani a foglalásomat.'],
['accommodation','Unterkunft','die Unterkunft','szállás','We are looking for accommodation.','Wir suchen eine Unterkunft.','Szállást keresünk.']],
family:[
['relationship','Beziehung','die Beziehung','kapcsolat','They have a good relationship.','Sie haben eine gute Beziehung.','Jó a kapcsolatuk.'],
['support','Unterstützung','die Unterstützung','támogatás','We appreciate your support.','Wir schätzen Ihre Unterstützung.','Nagyra értékeljük a támogatását.'],
['upbringing','Erziehung','die Erziehung','nevelés','Upbringing influences behaviour.','Die Erziehung beeinflusst das Verhalten.','A nevelés befolyásolja a viselkedést.'],
['relative','Verwandte','der Verwandte','rokon (férfi)','He is a distant relative.','Er ist ein entfernter Verwandter.','Ő egy távoli rokon.']],
shopping:[
['refund','Rückerstattung','die Rückerstattung','visszatérítés','I would like to request a refund.','Ich möchte eine Rückerstattung beantragen.','Szeretnék visszatérítést kérni.'],
['discount','Rabatt','der Rabatt','kedvezmény','Is there a discount?','Gibt es einen Rabatt?','Van kedvezmény?'],
['quality','Qualität','die Qualität','minőség','The quality has improved.','Die Qualität hat sich verbessert.','A minőség javult.'],
['warranty','Garantie','die Garantie','garancia','How long is the warranty valid?','Wie lange gilt die Garantie?','Meddig érvényes a garancia?']],
health:[
['symptom','Symptom','das Symptom','tünet','When did the symptoms start?','Wann haben die Symptome begonnen?','Mikor kezdődtek a tünetek?'],
['treatment','Behandlung','die Behandlung','kezelés','The treatment begins tomorrow.','Die Behandlung beginnt morgen.','A kezelés holnap kezdődik.'],
['recovery','Genesung','die Genesung','felépülés','I wish you a speedy recovery.','Ich wünsche Ihnen eine schnelle Genesung.','Mielőbbi felépülést kívánok.'],
['prevention','Vorbeugung','die Vorbeugung','megelőzés','Prevention is important.','Vorbeugung ist wichtig.','A megelőzés fontos.']],
business:[
['revenue','Umsatz','der Umsatz','árbevétel','Revenue increased last year.','Der Umsatz ist letztes Jahr gestiegen.','Tavaly nőtt az árbevétel.'],
['profit','Gewinn','der Gewinn','nyereség','The company made a profit.','Das Unternehmen erzielte einen Gewinn.','A vállalat nyereséget ért el.'],
['negotiate','verhandeln','verhandeln','tárgyalni','We need to negotiate the terms.','Wir müssen die Bedingungen verhandeln.','Tárgyalnunk kell a feltételekről.'],
['agreement','Vereinbarung','die Vereinbarung','megállapodás','We reached an agreement.','Wir haben eine Vereinbarung getroffen.','Megállapodásra jutottunk.']]
};
for(const [topic,items] of Object.entries(additional))rows[topic].push(...items);
const examVocabulary=[["daily","manage","bewältigen","bewältigen","megbirkózni","We can manage the workload.","Wir können die Arbeitsbelastung bewältigen.","Meg tudunk birkózni a munkaterheléssel."],["daily","priority","Priorität","die Priorität","prioritás","Health is a priority.","Gesundheit hat Priorität.","Az egészség prioritás."],["daily","reliable","zuverlässig","zuverlässig","megbízható","She is very reliable.","Sie ist sehr zuverlässig.","Nagyon megbízható."],["work","workload","Arbeitsbelastung","die Arbeitsbelastung","munkaterhelés","The workload has increased.","Die Arbeitsbelastung ist gestiegen.","A munkaterhelés nőtt."],["work","qualification","Qualifikation","die Qualifikation","képesítés","This qualification is required.","Diese Qualifikation ist erforderlich.","Ez a képesítés szükséges."],["work","promote","befördern","befördern","előléptetni","They decided to promote her.","Sie beschlossen, sie zu befördern.","Úgy döntöttek, hogy előléptetik."],["travel","itinerary","Reiseplan","der Reiseplan","útiterv","We changed our itinerary.","Wir haben unseren Reiseplan geändert.","Megváltoztattuk az útitervünket."],["travel","departure","Abfahrt","die Abfahrt","indulás","The departure was postponed.","Die Abfahrt wurde verschoben.","Az indulást elhalasztották."],["travel","connection","Anschluss","der Anschluss","csatlakozás","We missed our connection.","Wir haben unseren Anschluss verpasst.","Lekéstük a csatlakozásunkat."],["family","generation","Generation","die Generation","generáció","Every generation faces new challenges.","Jede Generation steht vor neuen Herausforderungen.","Minden generáció új kihívásokkal néz szembe."],["family","trust","Vertrauen","das Vertrauen","bizalom","Trust is important in a relationship.","Vertrauen ist in einer Beziehung wichtig.","A bizalom fontos egy kapcsolatban."],["family","compromise","Kompromiss","der Kompromiss","kompromisszum","We found a compromise.","Wir haben einen Kompromiss gefunden.","Kompromisszumot találtunk."],["shopping","complaint","Beschwerde","die Beschwerde","panasz","I would like to make a complaint.","Ich möchte mich beschweren.","Panaszt szeretnék tenni."],["shopping","exchange","Umtausch","der Umtausch","csere","An exchange is possible.","Ein Umtausch ist möglich.","A csere lehetséges."],["shopping","purchase","Kauf","der Kauf","vásárlás (főnév)","Keep the receipt after your purchase.","Bewahren Sie den Kassenbon nach dem Kauf auf.","Őrizze meg a nyugtát a vásárlás után."],["health","appointment with a specialist","Facharzttermin","der Facharzttermin","szakorvosi időpont","I have an appointment with a specialist.","Ich habe einen Facharzttermin.","Szakorvosi időpontom van."],["health","side effect","Nebenwirkung","die Nebenwirkung","mellékhatás","Please report any side effects.","Bitte melden Sie alle Nebenwirkungen.","Kérem, jelezze az összes mellékhatást."],["health","well-being","Wohlbefinden","das Wohlbefinden","jóllét","Sleep affects our well-being.","Schlaf beeinflusst unser Wohlbefinden.","Az alvás befolyásolja a jóllétünket."],["business","expenses","Ausgaben","die Ausgaben","kiadások","We need to reduce expenses.","Wir müssen die Ausgaben senken.","Csökkentenünk kell a kiadásokat."],["business","supplier","Lieferant","der Lieferant","beszállító","The supplier confirmed the order.","Der Lieferant hat die Bestellung bestätigt.","A beszállító visszaigazolta a rendelést."],["business","competitive","wettbewerbsfähig","wettbewerbsfähig","versenyképes","Our prices are competitive.","Unsere Preise sind wettbewerbsfähig.","Az áraink versenyképesek."]];
for(const [topic,...entry] of examVocabulary)rows[topic].push(entry);
for(const [topic,...entry] of [["daily","make a decision","eine Entscheidung treffen","eine Entscheidung treffen","döntést hozni","We must make a decision today.","Wir müssen heute eine Entscheidung treffen.","Ma döntést kell hoznunk."],["daily","take into account","berücksichtigen","berücksichtigen","figyelembe venni","Take the weather into account.","Berücksichtige das Wetter.","Vedd figyelembe az időjárást."],["work","meet a deadline","eine Frist einhalten","eine Frist einhalten","határidőt betartani","We managed to meet the deadline.","Wir konnten die Frist einhalten.","Sikerült betartanunk a határidőt."],["work","be responsible for","zuständig sein für","zuständig sein für","felelős lenni valamiért","She is responsible for the project.","Sie ist für das Projekt zuständig.","Ő felelős a projektért."],["travel","in advance","im Voraus","im Voraus","előre","Book the tickets in advance.","Buchen Sie die Fahrkarten im Voraus.","Foglalja le előre a jegyeket."],["travel","miss a flight","einen Flug verpassen","einen Flug verpassen","lekésni egy repülőjáratot","We nearly missed our flight.","Wir haben beinahe unseren Flug verpasst.","Majdnem lekéstük a repülőjáratunkat."],["family","keep in touch","in Kontakt bleiben","in Kontakt bleiben","kapcsolatban maradni","We keep in touch with our relatives.","Wir bleiben mit unseren Verwandten in Kontakt.","Kapcsolatban maradunk a rokonainkkal."],["family","get along with","sich verstehen mit","sich verstehen mit","jól kijönni valakivel","I get along with my brother.","Ich verstehe mich gut mit meinem Bruder.","Jól kijövök a testvéremmel."],["shopping","make a complaint","sich beschweren","sich beschweren","panaszt tenni","She made a complaint about the service.","Sie beschwerte sich über den Service.","Panaszt tett a szolgáltatás miatt."],["shopping","value for money","Preis-Leistungs-Verhältnis","das Preis-Leistungs-Verhältnis","ár-érték arány","The product offers good value for money.","Das Produkt hat ein gutes Preis-Leistungs-Verhältnis.","A termék ár-érték aránya jó."],["health","suffer from","leiden unter","leiden unter","szenvedni valamitől","He suffers from stress.","Er leidet unter Stress.","Stressztől szenved."],["health","recover from","sich erholen von","sich erholen von","felépülni valamiből","She recovered from the illness.","Sie hat sich von der Krankheit erholt.","Felépült a betegségből."],["business","reach an agreement","eine Vereinbarung treffen","eine Vereinbarung treffen","megállapodásra jutni","We hope to reach an agreement soon.","Wir hoffen, bald eine Vereinbarung zu treffen.","Reméljük, hamarosan megállapodásra jutunk."],["business","take measures","Maßnahmen ergreifen","Maßnahmen ergreifen","intézkedéseket hozni","The company must take measures.","Das Unternehmen muss Maßnahmen ergreifen.","A vállalatnak intézkedéseket kell hoznia."]])rows[topic].push(entry);
export const vocabulary=Object.fromEntries(['en','de'].map(lang=>[lang,Object.entries(rows).flatMap(([topic,items])=>items.map(([id,de,display,hu,enExample,deExample,translation])=>({id:'vocab-'+id.replace(/ /g,'-'),topic,word:lang==='en'?id:display,search:lang==='en'?id:de,hu,example:lang==='en'?enExample:deExample,translation})))]));
export function searchVocabulary(lang,query='',topic='all'){
  const terms=fold(query).trim().split(/\s+/).filter(Boolean);
  return (vocabulary[lang]??[]).filter(v=>(topic==='all'||v.topic===topic)&&terms.every(t=>fold([v.word,v.search,v.hu,v.example,v.translation].join(' ')).includes(t)));
}
export function vocabularySchedule(words,events,lang,now=Date.now()){
  const byId=new Map(words.map(w=>[w.id,[]]));
  for(const e of events)if(e.lang===lang&&byId.has(e.lesson)&&e.kind==='cards'&&e.answers.length===1&&['correct','incorrect'].includes(e.answers[0].status))byId.get(e.lesson).push(e);
  return words.map(word=>{
    const rounds=byId.get(word.id).sort((a,b)=>a.at-b.at||a.id.localeCompare(b.id));
    let streak=0;for(const e of rounds)streak=e.answers[0].status==='correct'?streak+1:0;
    const interval=streak?[1,3,7,14,30][Math.min(4,streak-1)]:0;
    const dueAt=rounds.length?rounds.at(-1).at+interval*86400000:null;
    return {word,streak,dueAt,due:dueAt===null||dueAt<=now,seen:rounds.length>0};
  });
}
