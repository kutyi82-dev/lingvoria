# Lingvoria 1.0

A Lingvoria magyar nyelvű angol és német nyelvtani akadémia. A felület felnőttek önálló tanulásához készült, a leckék és gyakorlók gyermekekkel is használhatók. Mindkét nyelven egy A0 előkészítő és 12 A1 lecke található. Az A2, B1, B2 és C1 útvonal előkészületben van.

## Indítás és közzététel

Node.js 22 vagy újabb verzióval:

```sh
npm start
npm test
```

A helyi felület a `http://127.0.0.1:4173/` címen érhető el. A vendégmódhoz nincs szükség csomagtelepítésre, Supabase-re vagy külső hálózati kapcsolatra. Az ES-modulok miatt böngészőben HTTP-n keresztül nyisd meg a projektet.

GitHub Pageshez a repository **Settings → Pages** lapján válaszd a **Deploy from a branch**, majd a **main / (root)** beállítást. Az oldalt az egyesítés után a Pages építi közzé. Az útvonalak hash-alapúak, a fájlhivatkozások relatívak, így a repo nevével kezdődő elérési út is működik.

## Tanulás és értékelés

- A Tudástérképen szabadon választható a lecke és a szint. A kezdőoldal a következő befejezetlen A1 leckét ajánlja.
- A leckék szabályokat, kivételeket, magyarra fordított példákat, nyelvtani táblázatot és javított hibát mutatnak. Az angol idővonal, valamint a német eset- és szórendi szemléltető a Tudástérképen nyitható meg.
- A gyakorló a leckéhez írt feladatokat és válaszlehetőségeket keveri. A készlet 1.0-ban véges. A leckezáró legalább 75%-os egyezésnél jelöli befejezettnek a leckét.
- A fordításokat előre ellenőrzött mintákkal veti össze. Ismeretlen alak esetén bizonytalan eredményt ad, és az ilyen választ kihagyja a hibagyűjteményből és a témaköri helyességi arányból.
- A Leckék és a Szókártyák felolvasása a böngésző beszédszolgáltatását használja. Az elérhető nyelvi hangok készülékenként eltérhetnek.
- A napi cél és az aktivitás percei a lezárt feladat- és kártyakörök eltelt idejéből számolódnak. A nyelvi teljesítmény elkülönül. A napi bontás a mentést rögzítő eszköz helyi dátumát használja.

## Vendégadatok, export és törlés

A vendégmentés böngészőnként és webhelyenként külön él a `localStorage`-ban. A Profil oldalon exportálható JSON-ba és törölhető. A fiókadatok külön helyi kulcsot használnak. Az online fiókba a vendégeredmények csak a **Vendégeredmények hozzáadása** művelettel kerülnek. A JSON-export megjelenített nevet és tanulási adatokat tartalmazhat. A fióktörlés az Auth-felhasználót, az adatbázisbeli mentést és az adott böngésző fiókmásolatát törli; más eszközök helyi másolatát azokon az eszközökön kell eltávolítani.

## Supabase beállítása

1. Hozz létre egy Supabase projektet. A SQL Editorban futtasd a `supabase/migrations/202612040001_learning_state.sql` fájlt egyszer, a projekt adatbázisának tulajdonosi/migrációs szerepkörével. CLI-alapú kiadás esetén alkalmazható meglévő, összekapcsolt Supabase projekt migrációjaként is.
2. Kapcsold be az e-mailes bejelentkezést. Az **Authentication → URL Configuration** alatt a Site URL legyen a GitHub Pages mappa teljes URL-je záró perjellel. Add hozzá ugyanezt a címet és a helyi tesztcímhez a `http://127.0.0.1:4173/` címet a megengedett átirányításokhoz. A PKCE-helyreállítást ugyanabban a böngészőben fejezd be, amelyikben a visszaállítást kérted. Éles e-mailekhez állíts be megfelelő SMTP-t.
3. A `js/config.js` fájlban add meg a projekt HTTPS URL-jét és az `sb_publishable_` kezdetű publishable kulcsot. A beállítás nyilvános, jogosultságát az RLS és az Auth munkamenet korlátozza. Service role, secret kulcs, jelszó és személyes tesztadat ne kerüljön a frontendbe vagy a repositoryba. Az SDK-t csak online konfiguráció mellett tölti le a kliens.
4. A kiadási környezetben regisztrálj két elkülönített tesztfiókot. Ellenőrizd az e-mail-megerősítést, a be- és kijelentkezést, a helyreállító e-mailt, a fióktörlést, valamint két ablakból a szinkront. Nyisd meg ugyanazt a fiókot két eszközön vagy böngészőprofilban, végezz külön gyakorlatot mindkettőn, majd szinkronizálj.
5. Ellenőrizd az alkalmazásból, hogy a két tesztfiók csupán a saját eredményeit látja. A CI PostgreSQL-felhasználókkal külön futtatja ugyanehhez az SQL-szintű hozzáférés-ellenőrzést. A `tests/db/bootstrap.sql` kizárólag üres tesztadatbázisra való.

### Adatbázis és ütközéskezelés

A `learning_state` táblában fiókonként egy, revíziószámos mentés található. Az Auth-azonosító idegen kulcs, fióktörléskor az adatbázis kaszkáddal töröl. Az RLS olvasáskor `auth.uid()` alapján szűr. Közvetlen táblamódosításhoz az alkalmazási szerepköröknek nincs joga. A két jogosultságemelt függvény saját felhasználói rekordot kezel, az azonosítót a kérés Auth-kontextusából veszi, és az anonim szerep nem futtathatja őket.

A kliens előbb helyben ment, majd revízióegyezés mellett ír a szerverre. Ütközésnél újraolvas és egyedi azonosító alapján egyesíti a két eszköz tanulási eseményeit. Profilbeállításoknál a legutóbbi módosítás nyer; közel egyidejű, eltérő eszközórák ezt befolyásolhatják. Tartós hiba esetén a Profil oldalon újrapróbálható a felhőmentés. A szerver mentésenként 4 MB JSON-keretet alkalmaz. A vendég- és fiókmentés külön marad.

Hivatalos leírások: [API-kulcsok](https://supabase.com/docs/guides/api/api-keys), [RLS](https://supabase.com/docs/guides/database/postgres/row-level-security), [jelszókezelés](https://supabase.com/docs/guides/auth/passwords).

## Forrás és ellenőrzések

- `js/content/` – nyelvenkénti tananyag, szintek, interaktív szemléltetők.
- `js/exercises.js` és `js/evaluation.js` – feladatkiválasztás, sorrendkeverés és értékelés.
- `js/state.js`, `js/sync.js`, `js/online.js` – helyi mentés, ütközéskezelés és Supabase adapter.
- `test/core.test.js` – tartalom- és regressziós tesztek, hibás és párhuzamos mentési esetek.
- `tests/db/` – két felhasználós PostgreSQL hozzáférési, revíziós és törlési teszt.
- `.github/workflows/test.yml` – automatikus Node.js és PostgreSQL ellenőrzés.

A vendégmódot és az SQL-védelmet az automatikus tesztek élő Supabase projekt nélkül is ellenőrzik. A valódi e-mail-kézbesítés és a teljes online bejelentkezési folyamat a projekt konfigurálása után ellenőrizhető. Az 1.0 tananyaga nem teljes nyelvvizsga-felkészítő.

## CAPTCHA (Cloudflare Turnstile)

A `js/config.js` fájlban szereplő TURNSTILE_SITE_KEY nyilvános, a Cloudflare titkos kulcsát kizárólag a Supabase Authentication Bot and Abuse Protection beállításában szabad tárolni. A widget az online fiók bejelentkezési, regisztrációs és jelszó-visszaállítási űrlapján jelenik meg; a vendégmódhoz és a meglévő munkamenethez nem kell CAPTCHA. Az ellenőrzés sikertelenségekor a fiókműveletek blokkolva maradnak, újrapróbálkozás lehetséges. Minden kérés után új ellenőrzés szükséges.

Élesítési sorrend:
1. A GitHub Pages közzététele után ellenőrizd az éles Profil oldalon a widget sikeres megjelenését és egy fiókműveletet, még kikapcsolt szerveroldali CAPTCHA mellett.
2. A Supabase Authentication beállításaiban válaszd a Turnstile szolgáltatót, add meg a titkos kulcsot, majd engedélyezd és mentsd a CAPTCHA-védelmet.
3. Friss böngészőablakból ellenőrizd a bejelentkezést, regisztrációt és jelszó-visszaállítást. A meglévő profiladatokat ne töröld. Ha a hitelesítés hibás, ellenőrizd a kulcspárt és a hostname beállítását; szükség esetén ideiglenesen kapcsold ki a szerveroldali CAPTCHA-védelmet a hiba javításáig.
4. A produkciós Site Key csak az engedélyezett hostname-en használható. Helyi fejlesztéshez külön tesztprojektet és a Cloudflare dokumentált tesztkulcsait használj; éles Supabase-ben ne állíts be tesztkulcsot.

A `test/captcha.test.js` szimulált widgettel és Auth adapterrel ellenőrzi a kliens viselkedését, nem helyettesíti a valódi Cloudflare–Supabase integrációs tesztet.

## 1.1 – Nyelvtani Akadémia

A 24 meglévő A1 lecke két további magyar nyelvű magyarázatot kapott. Mindkét nyelvnél 8 új A2 lecke érhető el, leckénként 3 gyakorló- és 4 leckezáró feladattal. A teljes katalógus nyelvenként 21 leckéből áll (1 A0, 12 A1, 8 A2). A kézikönyv az aktuális nyelv összes közzétett leckéjében keres, ékezetfüggetlenül és szintszűréssel; a 7 összehasonlító táblázat közvetlenül a kapcsolódó leckékhez vezet.

Az A2 tananyag első bővítése nem teljes CEFR-tanmenet, a B1–C1 szintek továbbra is előkészületben vannak. A szintfelmérés és az időzített adaptív ismétlés későbbi fejlesztési fázis. A korábbi leckeazonosítók, eseményformátum, adatbázis, hitelesítés és CAPTCHA változatlanok, új SQL-migráció nem szükséges.

Ellenőrzés: npm test, majd az éles felületen a Kézikönyv keresője, szintszűrője, táblázatai, mindkét nyelv A2 leckéi és egy korábbi profil mentett eredményei. Mobilon is ellenőrizd a táblázatok vízszintes görgetését.

## 1.2 – Intelligens nyelvtanulás

- Nyelvenként 16 önálló, A1–A2 nyelvtani szintfelmérő kérdés (8–8), a végén magyarázatok és kapcsolódó leckék. A felmérés tájékoztató jellegű, nem CEFR-minősítés. Nem zár le leckéket. A kihagyott kérdés a felmérésben hibásnak számít.
- A Tanulási terv a fiók és a kiválasztott nyelv utolsó legfeljebb 12 értékelhető válaszát használja leckénként. A még nem mért tudás külön jelölést kap. A korábbi hibák, esedékes ismétlések, nem megerősített és új leckék alapján ajánl legfeljebb öt következő lépést, a célszint figyelembevételével.
- Adaptív gyakorlás: legfeljebb öt különböző feladat körönként, a korábbi hibák előresorolásával; a segített, normál, haladó mód a korábbi válaszok alapján változik a körök között. A segített mód lenyitható szabályt ad. A feladatok a szerzői bankból származnak.
- Ismétlés: 1, 3, 7, 14, 30 nap az egymást követő, legalább két értékelhető választ és 80% helyességet tartalmazó sikeres körök alapján. Egy hibás kör visszaállítja az intervallumot. Nincs automatikus e-mailes értesítés.
- Kereshető igeragozó: 16 angol és 16 német ige, előre megadott alakokkal. Fejlődés: leckénkénti kompetenciák, esedékesség és hét napos válaszpontossági trend.
- Négy új A2 lecke és 28 feladat; a teljes katalógus 46 lecke. A B1–C1 és a teljes nyelvvizsga-felkészítés későbbi bővítés.

A felmérő egy-egy meglévő tanulási eseménybe menti a válaszokat, opcionális mode/runId/level mezőkkel, így a v1 állapotformátum, a meglévő események és a Supabase táblák változatlanok. A többi ajánlás az eseményekből számítódik. Az új tananyag és felmérő még nem esett át független nyelvtanári lektoráláson.

Ellenőrzés: npm test, node --check js/app.js, majd mindkét nyelven a felmérés végigjátszása, az ajánlások és az igeragozó ellenőrzése, adaptív körök és szinkronizálás két böngészőből.

## 1.3 – Szókincs és nyelvi minijátékok

A Szókincstár nyelvenként 42 szócikket tartalmaz 7 témakörben, német főneveknél névelővel, példamondattal, magyar jelentéssel és felolvasással. Keresés, témaszűrés, kétirányú önértékelt kártyák, 10 kártyás körök és 1/3/7/14/30 napos ismétlés; a nem ismert szó azonnal ismételhető. A kártyaválaszok egyenként mentődnek. Az önértékelés nem automatikus tudásmérés és nem ad XP-t.

A Minijátékok hét módja: Mondatépítő, Nyelvtani detektív, Időutazó (németül jelen/múlt és szórend), Fordítási kihívás, Hallásértés, Diktálás, Élethelyzetek. Legfeljebb 6 kérdés körönként. A fordítási eltérés nem automatikusan hiba, hanem nem értékelt válasz. A hallásértés és diktálás a böngésző beszédszintézisét használja, mikrofont vagy külső hangszolgáltatást nem igényel; az elérhető hangok eszközfüggők. A játékok végén a leckeazonosítóhoz kapcsolható válaszok a tanulási eseményekhez kerülnek, de nem zárnak le leckét.

Motiváció: 10 XP helyes automatikus válaszonként, 20 XP lezárt leckénként (ismételt lezárás is számít), napok sorozata, játékkörök, négy feltételes jelvény és napi 10 helyes válasz kihívás. Az értékek a fiók eseményeiből számítódnak nyelvenként, nem versenyranglista. A jelvények aktuális feltételeket mutatnak, nem állandó trófeák. Nincs új adatbázismigráció; a v1 mentési struktúrát használjuk opcionális mode/runId/game mezőkkel.

Négy új A2 lecke és 28 feladat; összesen 50 lecke. A tananyag továbbra sem teljes CEFR-kurzus, és nem esett át független tanári lektoráláson. Éles teszt: mindkét nyelven keress szót, fordíts meg kártyát, értékeld és ellenőrizd a következő ismétlést, játssz végig egy-egy kört mind a hét módban, ellenőrizd a felolvasást, az XP-t és a két böngészős szinkronizálást. A bejelentkezési és CAPTCHA-kód nem változott.

## 2.0 – Középfokú Nyelvtani Akadémia

A teljes katalógus 98 leckét tartalmaz: nyelvenként 1 A0, 12 A1, 12 A2, 12 B1 és 12 B2 lecke. A 48 új lecke magyar magyarázatot, három szabályt, két fordított példát, egy hibajavítási mintát, két gyakorlófeladatot és négy leckezáró feladatot tartalmaz (összesen 288 feladat). A leckezáró küszöbe 75%, azaz négyből három helyes válasz. A kézikönyvben 18 összehasonlító táblázat és A0–B2 szintszűrés érhető el. A szókincstár 70–70 szócikkre bővült (56 új).

A nyelvtani szintfelmérő 40 kérdés nyelvenként: A1/A2 8–8, B1/B2 12–12. A B1/B2 kérdések különböznek a leckefeladatoktól. 75% alatti első szint vagy a következő még nem mért szint alapján készül a kiindulási javaslat. A korábbi A1–A2 felmérések továbbra is olvashatók; a B1/B2 ilyenkor nincs mérve. A tanulási terv a javasolt szint új leckéit előre sorolhatja, miközben a korábbi gyenge témákat továbbra is ajánlja, és tiszteletben tartja a célszintet.

A Tudástérképről és a Fejlődés oldalról A0–B2 szintzárók indíthatók. A0: két kérdés; A1/A2: nyolc; B1/B2: tizenkettő. A szintzárók a felmérő szintenkénti kérdéseit használják (A0 külön két kérdés), így ismétlésük gyakorlás, nem független vizsga. Az eredmény külön mode=levelcheck eseményekkel mentődik; a 75%-os eredmény nem zárja le a leckéket és nem igazol CEFR-szintet. A Fejlődés oldal szintenként mutatja a befejezett leckéket és a legutóbbi szintzárót.

A meglévő mentések, azonosítók, v1 séma, Supabase és CAPTCHA változatlanok. Nem szükséges SQL-migráció. A tananyag önálló szerzői nyelvtani gyűjtemény, nem teljes akkreditált B2-tanfolyam; független nyelvtanári lektorálás még szükséges. A beszéd, hallásértés, írás és olvasás vizsgaszerű mérése a következő fejlesztés része. A C1 szint továbbra is előkészületben.

Éles teszt: mindkét nyelven nyisd meg a B1/B2 leckéket és a kézikönyvet, végezz el egy leckezárót, szintfelmérőt és szintzárót, ellenőrizd az adaptív tervet, a szókincstárat és a két böngésző közötti mentést.

## 2.1 – Középfokú nyelvvizsgafelkészítő

A Nyelvvizsga menüpont B1 és B2 szinten mindkét nyelven egy-egy saját szerzői olvasott és hallott szöveget (4–4 kérdés), 10 vegyes nyelvtani kérdést (6 választós, 4 beírandó mondatátalakítás, hibajavítás és szövegkiegészítés), egy írás- és egy beszédtémát ad. A próbavizsga az adott szint 18 objektív kérdését használja 30 perces időkorláttal, a teljesítésig nem mutat megoldást; a kihagyott válasz nulla pont. Az időkorlát abszolút időbélyeg alapján működik, lap bezárása vagy navigáció megszakítja a nem mentett kört. A böngésző felolvasása eszközfüggő, a leirat a befejezés után látható.

Az írás és a beszéd mintamegoldást és négy önértékelési szempontot ad; csak a kipipált szempontok száma mentődik, az írott szöveg és a beszéd nem. Nincs AI-pontozás vagy hangrögzítés. A készségmutatók a legutóbbi adott szintű eredményt jelenítik meg, és a hiányzó vagy 75% alatti készségek alapján ajánlanak gyakorlást, nem hivatalos vizsgaminősítést. Az egyéni gyakorlat és a próbavizsga közös kérdésbankot használ, így a megismételt eredmény nem független mérés.

A szókincstár 105–105 szócikkre nőtt (70 új), több állandó szókapcsolattal és vonzattal. Meglévő szókincsazonosítók, v1 mentési struktúra, Supabase és CAPTCHA változatlanok. Új opcionális eseménymezők: examLevel, examSkill, examMode, selfDone, selfTotal. A tananyag nem akkreditált vizsgasor és még nem lektorált. Éles ellenőrzés: mindkét nyelv mindkét szintjén próbavizsga, hang, visszalépés, lejárat, önértékelés és profilváltás.

## 3.0 – Felsőfokú Nyelvtani Akadémia

Nyelvenként tíz C1 lecke, 60 új gyakorló és leckezáró feladat, tíz külön szintfelmérő kérdés. Összesen 118 lecke, 50 szintfelmérő kérdés nyelvenként, 22 kézikönyvi táblázat. A C1 szintzáró 10 kérdés, a 75%-os küszöbhöz 8 helyes válasz szükséges. A korábbi felmérések eredményei megmaradnak, a még nem mért C1 szint nem kap automatikus minősítést. Az adaptív terv a beállított célszintet továbbra is figyelembe veszi.

A Nyelvvizsga menüpont C1 szintjén nyelvenként 5 olvasási, 5 hallásértési és 14 nyelvtani kérdés, 220–260 szavas esszéfeladat és 4–5 perces érvelő monológ érhető el. A 24 kérdéses, 45 perces próbavizsga az objektíven értékelhető kérdéseket használja. Az írás és beszéd önértékelés, nem automatikus pontozás; a monológ mintája rövid vázlat. A szövegek és kérdések saját szerzői minták, nem hivatalos vizsgafeladatok, a próba és a gyakorlás ugyanazt a bankot használja. A szókincstár 126–126 szócikket tartalmaz (42 új). A v1 mentési struktúra és a Supabase/CAPTCHA konfiguráció változatlan. Független tanári lektorálás és éles böngészős teszt szükséges. Nem teljes C1 képzés, és nem igazol CEFR-szintet.

## 3.1 – Adminisztráció

Az adminisztráció csak olvasási jogosultságot ad az összesített és felhasználónkénti statisztikákra. A felület nem jelenít meg jelszót, tokent, nyers válaszokat, privát szöveget vagy IP-címet. A meglévő learning_state RLS nem változik. A jogosultsági táblát csak az adatbázis tulajdonosa módosíthatja; minden admin RPC szerveroldalon ellenőrzi a bejelentkezett felhasználó azonosítóját. A normál fiók saját eredményei továbbra is hozzáférhetők.

Élesítés: futtasd kizárólag a supabase/migrations/202612040002_admin_dashboard.sql fájlt a Supabase SQL Editorban, a projekt tulajdonosaként. A korábbi migrációt ne futtasd újra. Az Authentication → Users felületen másold ki a saját, már regisztrált fiókod UUID-ját. A SQL Editorban futtasd az alábbi parancsot a helyőrző helyett a saját UUID-val:

```sql
insert into public.lingvoria_admins(user_id)
values ('SAJAT-FELHASZNALO-UUID'::uuid)
on conflict (user_id) do nothing;
```

Visszavonás: delete from public.lingvoria_admins where user_id = 'SAJAT-FELHASZNALO-UUID'::uuid; A jogosultság visszavonása a következő RPC-nél azonnal érvényesül. A már megjelenített információ nem vonható vissza a felhasználó eszközéről. A menüpont csak szerveroldali ellenőrzés után jelenik meg. Az adatbázisban nincs automatikusan kijelölt admin.

A 7/30/90 napos vagy teljes időszak szűrő a mentett események napját használja, a mai napot Budapest szerint számítja. A regisztrációs fiókmutatók teljes állományra, a többi mutató a választott időszakra vonatkozik. A napi grafikon az utolsó legfeljebb 30 aktivitásnapot mutatja az időszakból; a lista 50 fiókonként lapozható. A lezárt leckék száma felhasználónként és nyelvenként különböző sikeres leckezárókat számol. A pontosság nem tartalmaz szókártyás önértékelést és ismeretlen minősítésű választ. A forrás kliens által jelentett, szinkronizált tanulási adat, nem hiteles jelenléti vagy vizsgarendszer; vendég- és még nem szinkronizált aktivitás nem látható. A felület nem végez folyamatos oldalmegtekintés-követést. A jogosult adminnak az adatkezelési tájékoztatót és a szükséges adatkezelési alapot rendeznie kell a felhasználók, különösen gyermekek adatainak megtekintése előtt. A kezdeti lekérdezés kisebb felhasználói körre készült; nagyobb állománynál aggregált szerveroldali táblákat érdemes kialakítani.

Teszt: saját adminfiók, normál második fiók, vendég, közvetlen #admin URL, jogosultság visszavonása, keresés, időszak, részletek, kijelentkezés. Az SQL-teszt szimulált Auth sémát használ, az éles Supabase konfiguráció külön ellenőrzendő.

## 3.2 – Admin Analytics

Az Adminisztráció alatt a Felhasználók mellett Elemzések fül található. Az egyéni időszak legfeljebb 366 naptári nap, Budapest szerinti mai napig; 7/30/90/365 napos gyorsválasztók. A DAU/WAU/MAU az adott napig tartó 1/7/30 naptári nap egyedi aktív fiókjait számolja, a kezdőnap előtt is visszatekintve. A regisztrációk csak a jelenleg létező fiókokból számolhatók. A megtartás a regisztrációt követő 1–7/1–30. napban legalább egy tanulási eseménnyel visszatérő fiókok aránya, csak a zárónapig teljes megfigyelési ablakkal rendelkezők között; nulla nevezőnél nincs mérés. Nem exact-day retention. A régi, törölt fiókok, vendégmód és szinkronizálatlan adatok nem rekonstruálhatók.

A nyelvi és tevékenységi összehasonlítás, top 15 lecke (egyedi tanulók, majd események), top 15 nehéz téma (legalább 10 értékelt válasz, súlyozott helyességi arány) a kliens által mentett tanulási eseményekre épül. A lecke/téma szűrés nyelv és szint szerint működik; a rangsor nem tartalmaz szókártyákat, szintfelmérőket, szintzárókat és vizsgákat. Az export az egész választott időszak összesített adatait adja, a rangsor képernyőszűrőjétől függetlenül. Excel (.xlsx) hat munkalappal, CSV választható adatlappal, UTF-8 BOM és pontosvessző; személyes adatok és nyers válaszok nélkül. CSV képlet-injekció elleni védelem, XLSX inline szövegcellák. Nincs új külső szolgáltatás vagy követőkód.

Élesítés előtt vagy után a Supabase SQL Editorban futtasd csak a supabase/migrations/202612040003_admin_analytics.sql új migrációt. A 3.1 admin jogosultság és a korábbi adatok változatlanok. A régi Felhasználók fül migráció nélkül is működik, az új Elemzések fül addig hibaüzenetet ad. Az RPC minden hívásnál ellenőrzi az admin jogot. A lekérdezés kis felhasználói körre készült; nagy állománynál előaggregálás szükséges lehet. Éles teszt: jogosultság, dátumhatárok, nulla aktivitású napok, Excel megnyitása, CSV importálás, fiókváltás és visszavonás. A CI PostgreSQL szimulált Auth sémát használ.

## 3.2.1 – Felolvasás kompatibilitás

A közös felolvasási vezérlő az iPad/Safari kompatibilitás érdekében a felhasználó közvetlen koppintásában hívja a Web Speech API-t, nem szakít meg üres sort minden indítás előtt, és a megfelelő nyelvű helyi beszédhangot részesíti előnyben. A hanglista újra lekérdeződik minden indításkor; üres listánál a rendszer választ hangot a nyelvkód alapján. Újabb koppintás aktív felolvasásnál leállít, a következő koppintás indít. Ha hét másodpercig nincs start esemény, a felület hibaelhárítási üzenetet ad. Az iPad valódi hangkimenetét az automatizált teszt nem képes ellenőrizni. Éles teszt: Safari iPaden angol és német szókincs, példamondat, hallásértés, ismétlés; asztali böngészőn ugyanezek. Nincs fizetős TTS vagy adatbázismódosítás.
