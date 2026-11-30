---
cím: Tesztautomatizálás MI-vel
alcím: Automatizált tesztek Playwrighttal és Claude Code-dal a tesztesettől az automatikus futtatásig, kézi kódolás nélkül
dátum: 2026-11-30
kategória: Üzlet
címkék: Üzleti elemzés, Ágensek és technológia
borító: tesztsor
bemutató: https://vimeo.com/1251217905
ízelítő: 05 | https://vimeo.com/1251218074
ízelítő: 08 | https://vimeo.com/1251218191
logó: logo.svg
logó felirat: Tesztautomatizálás MI-vel
modul: 1. rész · Alapok és indulás
lecke: 01 | Mi az a tesztautomatizálás? | 7:25
lecke: 02 | A munkakörnyezet | 6:48
lecke: 03 | Az első teszted Claude-dal | 8:01
modul: 2. rész · Hogyan látja a teszt az oldalt?
lecke: 04 | Lokátorok: hogyan találja meg a gombot? | 7:23
lecke: 05 | Ellenőrzések: mit állít a teszt? | 6:38
lecke: 06 | Várakozás és flaky tesztek | 6:54
modul: 3. rész · A webshop végig
lecke: 07 | Tesztterv emberi nyelven | 7:28
lecke: 08 | A teljes vásárlás tesztje | 6:42
lecke: 09 | Rendrakás: oldalobjektumok és egyszeri belépés | 7:13
modul: 4. rész · MI-ágensek a tesztelésben
lecke: 10 | Tervező és generáló ágens | 6:47
lecke: 11 | Javító ágens: mikor higgy neki? | 7:37
modul: 5. rész · Bizonyítékok, automatikus futtatás, zárás
lecke: 12 | Ha elbukik: bizonyítékok és hibajelentés | 6:36
lecke: 13 | Automatikus futtatás | 7:29
lecke: 14 | Ne higgy vakon az MI-nek | 6:28
---
Egy frissítés után minden működik még? Ezt sokszor valaki kézzel kattintgatja végig, újra és újra. Ez a tizennégy részes videósorozat megmutatja, hogyan lehet ezt a munkát automatizált tesztekre bízni, programozói tudás nélkül. A tesztet a Playwright futtatja, a kódját a Claude Code MI-ágens írja a VS Code-ban. Az emberé marad a lényeg: megmondani, mi a helyes működés, és ellenőrizni, hogy a teszt tényleg azt vizsgálja.

## Kinek szól?

- **Üzleti elemzőknek és termékgazdáknak**, akik ismerik az üzleti szabályokat és az elvárt eredményeket. A tanfolyam pontosan erre épít: tesztterv, elvárt eredmény, „kié a hiba?”.
- **Megrendelői oldali kulcsfelhasználóknak**, akik a felhasználói elfogadási tesztelés előtt szeretnék tudni, mit kérjenek, és hogyan ellenőrizzék az automatizált teszteket.
- **Manuális tesztelőknek**, akik automatizálnának, de nem akarnak programozni tanulni.
- **Projektvezetőknek és minőségért felelős vezetőknek**, akik szeretnék érteni, mit jelent egy zöld vagy piros teszt, és mennyire lehet bízni benne.
- **Kisvállalkozóknak, saját webshop vagy belső rendszer gazdáinak**, akik maguk ellenőriznék, hogy egy frissítés után minden működik-e.

Tapasztalt tesztautomatizálási mérnököknek túl alapszintű, a számítógéppel bizonytalanul bánóknak pedig előbb érdemes az alapokat megtanulniuk.

## Milyen előzetes ismeret kell hozzá?

- **Szükséges:** magabiztos gépkezelés (program telepítése, mappák, fájlok), alapvető webes tájékozottság, és annyi angol, hogy néhány felületi szó (Expected, Received, passed, failed) kibetűzhető legyen. Ezeket a sorozat el is magyarázza.
- **Kell hozzá:** fizetős Claude-előfizetés (Claude Code), Windows- vagy macOS-gép, valamint a Node.js és a VS Code (mindkettő ingyenes).
- **Hasznos előtte:** a terminál és a kódszerkesztő ismerete, a 13. leckéhez pedig a Git és a GitHub alapjai. Ezekhez jó kiindulás [A másik oldal: fejlesztés üzleti elemzőknek](/akademia/a-masik-oldal-fejlesztes) című szabad tanfolyam.
- **Nem szükséges:** programozás és tesztelési előképzettség.

## Mit tartalmaz?

A tanfolyam 14 leckéből és öt részből áll, összesen kb. 100 perc videóval. Végig ugyanaz a példa fut: a Gyakorló Kávébolt, egy saját gyakorló webshop kitalált adatokkal és bekapcsolható szándékos hibákkal.

- **Alapok és indulás:** teszteset, elvárt és aktuális eredmény, regresszió tesztelés, a munkakörnyezet beállítása, az első teszt, a tesztjelentés és a „rontsuk el” próba.
- **Hogyan látja a teszt az oldalt?** Lokátorok szerep és felirat alapján (és mi a teendő, ha hat egyforma gomb van), ellenőrzések (miért zöld állítás nélkül a hibás webshop is), várakozás és flaky tesztek (miért nem megoldás a fix várakozás).
- **A webshop végig:** tesztterv emberi nyelven (üzleti szabályok, forgatókönyvek, prioritás), végponttól végpontig tartó teszt, amely megtalálja a szándékos végösszeg-hibát, végül rendrakás oldalobjektumokkal és egyszeri belépéssel.
- **MI-ágensek a tesztelésben:** a Playwright tervező, generáló és javító ágense, egy valódi hiba, amelyet a terv alapján generált teszt talált meg, jogos javítás vagy eltakart hiba, fals pozitív és fals negatív eredmény.
- **Bizonyítékok, automatikus futtatás, zárás:** képernyőkép, Trace Viewer és hibajelentés, folyamatos integráció GitHub Actions-szel, ellenőrzőlista és záró feladat.

A 2. és a 14. leckénél letölthető a gyakorlóanyag (ZIP): a Gyakorló Kávébolt és a kész tesztprojekt, útmutatóval.

## Mit tud a végén?

Emberi nyelven leírja, mit kell ellenőrizni, Claude-dal Playwright-tesztet készíttet és futtat, és elolvassa a tesztjelentést. A „rontsuk el” próbával ellenőrzi, hogy a teszt tényleg vizsgál-e valamit. Piros tesztnél eldönti, hogy az alkalmazás vagy a teszt hibás, és beállítja, hogy a tesztek minden változtatás után maguktól fussanak.

## Mennyire valódi, amit lát?

A terminálkimenetek, a tesztjelentések, a Trace Viewer képei és a böngészős felvételek valódi futásból származnak. A VS Code és a Claude-panel jelenetei a valódi lépéseket bemutató utánzatok. A szakkifejezések magyarul és angolul is elhangzanak, az ISTQB magyar szójegyzéke szerint.

## Hogyan működik?

A tanfolyam fiókkal nyílik. A videókhoz magyar felirat tartozik. A megnézett leckék kipipálódnak, a haladás ebben a böngészőben megmarad. Ha minden leckét megnézett, a nevére kiállított oklevelet tölthet le.
