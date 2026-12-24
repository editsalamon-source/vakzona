---
cím: Válaszol vagy cselekszik?
alcím: Mi az MI-ágens, miben más, mint a csevegőrobot, mire képes ma, milyen kockázatokkal jár, ki felel érte, és hol tart Magyarország – közérthetően, ellenőrizhető források alapján.
dátum: 2026-10-13
kategória: MI
címkék: Alapok, Ágensek és technológia, Biztonság és kockázat
téma: MI-ágensek
borító: hurok
kiemelés: 89 nap
kiemelés szöveg: a 2024 óta megjelent modelleknél ennyi idő alatt duplázódott az önállóan megoldható feladat hossza (50%-os küszöb) – rövid időszakra és kevés modellre illesztett érték (METR).
szám: 10,37% | a legalább 10 fős magyar vállalkozások MI-használata 2025-ben, pénzügyi szervezetek nélkül (EU: 19,95%)
szám: 66,3% | a legjobb modell eredménye az OSWorld számítógép-kezelési tesztben (emberi alapvonal: kb. 72%, számítástechnikai hallgatók)
szám: 5 | autonómiaszint
szám: 16 | ellenőrzött forrás
pdf: mi-agensek-v1.2.pdf | 60 oldal
pdf védett: llm-agensek-tanulmany-v2.0.pdf.enc | 190 oldal | LLM-alapú ágensek – megvalósíthatósági tanulmány
hang: mi-agensek-hang.mp3 | 5:59
---

> **A lényeg röviden**
>
> - Az MI-ágens célt kap, eszközöket használ, és lépésről lépésre maga dönti el, mit tegyen. A csevegőrobot válaszol, az ágens cselekszik.
> - A képességek gyorsan nőnek: az ágensek által fele-fele eséllyel megoldott feladatok hossza 2019 és 2025 között nagyjából héthavonta duplázódott. **A megbízhatóság viszont egyenetlen**, a vezető rendszerek látszólag egyszerű feladatokon is elbuknak.
> - Az önállóság mértéke tervezési döntés, nem a modell okosságából következik.
> - A kockázat abból fakad, hogy az ágens hibája vagy egy elrejtett utasítás kárt okozhat, mielőtt ember közbeléphetne.
> - Az uniós szabályok a felhasználás kockázatához igazodnak. Arra nincs egységes válasz, ki felel, ha az ágens termékhiba nélkül cselekszik rosszul valaki nevében.
> - Magyarországon a legalább 10 fős vállalkozások 10,37 százaléka használt MI-t 2025-ben, az uniós átlag 19,95 százalék. Arról, hogy hányan használnak ágenst, nincs hivatalos adat.

## Mi számít MI-ágensnek?

Egységes meghatározás nincs. Az OECD 2026. februári áttekintése a szakirodalom alapján olyan rendszernek írja le, amely bizonyos fokú önállósággal érzékeli és befolyásolja a környezetét, a céljához szükség szerint eszközöket használ, és alkalmazkodik a változó körülményekhez.

A nagy nyelvi modell, vagyis a szöveget értő és előállító program, ennek csak az egyik alkotóeleme. Ugyanaz a modell működhet csevegőrobotként, előre megírt munkafolyamat részeként vagy ágensként. **A megkülönböztető kérdés az, hogy ki dönt a következő lépésről.**

| Rendszer | Ki dönt a következő lépésről? | Mi történik váratlan helyzetben? |
|---|---|---|
| Csevegőrobot | Nincs következő lépés, egy kérdésre egy válasz jön | Az ember dönt a folytatásról |
| Munkafolyamat | Az ember által előre megírt sorrend | Csak az fut le, amit megírtak |
| MI-ágens | A nyelvi modell, menet közben | Az ágens alkalmazkodhat |

A munkafolyamat és az ágens szétválasztása egy MI-fejlesztő cég, az Anthropic 2024-es mérnöki írásából származik. Ez a cég saját tapasztalata, nem független vizsgálat. Ugyanez az írás azt is javasolja, hogy mindig a legegyszerűbb megoldással kezdjünk, mert sok feladathoz nem kell ágens.

Az „ágensalapú MI” kifejezés az OECD szóhasználatában ennél többet jelent: több, összehangolt ágensből álló rendszert, amely hosszabb ideig, kevés emberi felügyelettel követ összetett célokat.

## Hogyan működik?

A modell mellé eszközök kellenek, például webböngésző, számítógépes felület vagy memória, és egy program, amely ezeket összeköti vele. Az ágens körökben dolgozik: gondol, cselekszik, megfigyeli az eredményt, majd ehhez igazítja a következő lépést. Akkor áll meg, ha kész a feladat, vagy ha elér egy megállási feltételt, például a megengedett lépésszámot.

![Az MI-ágens működési ciklusa. Az ember megadja a célt, a nyelvi modell gondol, az ágens eszközt hív, megfigyeli az eredményt, majd újra gondol. A kör addig ismétlődik, amíg kész a feladat vagy teljesül egy megállási feltétel. Alul egy kitalált utazásszervezési példa négy lépése.](/elemzesek/mi-agensek/mukodesi-ciklus.webp)
*A működési ciklus. Az alsó sorban szereplő utazásszervezés kitalált, szemléltető példa.*

### Miért számít, hogy utánanéz?

A működés egyik alapötletét a ReAct nevű, 2023-as konferencián közölt kutatás írta le. A szerzők 200 választ vizsgáltak meg kézzel. A csak gondolkodó módszer hibás válaszainak 56 százalékában kitalált tény volt. Annál a módszernél, amely közben a Wikipédiában is keresett, ez az arány 0 százalék.

Utóbbi hibáinak viszont 47 százaléka rossz következtetés volt, és előfordult, hogy a modell ugyanazt a lépést ismételte. **Az eszköz tehát a kitalált tényeket szorította vissza, a rossz következtetést nem.** A minta kicsi, a modellek régiek, ezért a számok nem a mai ágensekről szólnak.

### Szabványos csatlakozó

A Model Context Protocol nevű nyílt szabvány egységesíti, hogyan ér el egy MI-alkalmazás külső adatot és eszközt. A leírása szerint az alkalmazásnak a felhasználó hozzájárulását kell kérnie, mielőtt eszközt hív. Ezt azonban a szabvány önmagában nem tudja kikényszeríteni, az alkalmazáson múlik, hogy betartja-e.

## Mire képes ma, és hol hibázik?

A Stanford Egyetem 2026-os MI-jelentése három, ágenseknek szánt tesztet emel ki.

| Teszt | Legjobb eredmény | Emberi eredmény |
|---|--:|--:|
| OSWorld (számítógép kezelése) | 66,3% | kb. 72% |
| WebArena (feladatok weboldalakon) | 74,3% | 78,2% |
| Terminal-Bench 2.0 (parancssoros feladatok) | 77,3% | nincs közölve |

A javulás gyors: a WebArena sikeraránya 2023-ban még körülbelül 15 százalék volt, a Terminal-Benché 2025 februárjában 20 százalék. A 74,3 százalék ugyanakkor azt is jelenti, hogy a feladatok nagyjából negyede nem sikerül. Az OSWorldnél az emberi mérce számítástechnikai hallgatók csoportja, nem az átlagos felhasználó.

### Egyre hosszabb feladatok

A METR kutatószervezet azt méri, hány emberi munkaórának megfelelő feladatot old meg egy modell adott valószínűséggel. Ez nem azt mutatja, mennyi ideig fut a gép.

- 50 százalékos sikernél a feladat hossza a 2019-es néhány másodpercről 2025-re 2,5 órára nőtt.
- 80 százalékos sikernél csak 20–30 perc.
- A duplázódási idő 2019 és 2025 között nagyjából hét hónap (196 nap), a 2023 utáni szakaszon 131 nap, a 2024 utánin 89 nap.

A három duplázódási idő nem mond ellent egymásnak, csak más időszakra vonatkozik. A 89 nap kevés modellre és rövid időre épül, ezért óvatosan kezelendő. A mérés főleg kutatási és szoftverfejlesztési feladatokat használ, a leghosszabb feladatok emberi idejének nagy részét pedig becsülték.

### Képes rá, de megbízható-e?

A 2026-os Nemzetközi MI-biztonsági Jelentés szerint az ágensek hosszabb feladatoknál rendszeresen elbuknak, elveszítik a fonalat, és gyakran nem tudnak alkalmazkodni a váratlan akadályokhoz. A kitalált tartalom általában ritkább lett, de összetett feladatoknál a rendszerek még gyakran hibáznak.

**A jelentés szerint nincs olyan módszer-együttes, amely a kritikus területeken szükséges megbízhatóságot biztosítaná.** A tesztek ráadásul mesterséges környezetben zajlanak, és eltúlozhatják a haladást, mert hiányoznak belőlük a valódi munka zavarai, például a hiányos információ.

## Mennyi önállóságot kapjon?

Három kutató, K. J. Kevin Feng, David W. McDonald és Amy X. Zhang 2025-ös tanulmánya öt szintet különböztet meg aszerint, milyen szerepe marad az embernek. Ez javasolt fogalmi keret, nem szabvány és nem kísérleti eredmény.

![Az öt autonómiaszint a felhasználó szerepe szerint: irányító, munkatárs, tanácsadó, jóváhagyó, megfigyelő. Balról jobbra nő az ágens önállósága, és csökken az ember bevonása. Minden szintnél egy kitalált e-mailes példa áll.](/elemzesek/mi-agensek/autonomiaszintek.webp)
*Az öt szint a felhasználó szerepét írja le, nem a modell képességét. Az e-mailes példák kitaláltak.*

Az első szinten az ember végig irányít. A negyediken csak akkor lép közbe, ha az ágens elakad, vagy jelentős lépés következik. Az ötödiken egyetlen eszköze a vészleállító. **Egy nagyon jó ágens is működhet alacsony önállósággal, ha minden lépés előtt kérdez.**

Az emberi ellenőrzés sem véd automatikusan. Az elemzés saját értékelése szerint, ha valaki gépiesen elfogad minden javaslatot, a felügyelet csak papíron létezik. Az uniós MI-rendelet ezt a hajlamot automatizálási torzításnak nevezi.

## Milyen kockázatokkal jár?

Egy csevegőrobot hibája rossz válasz a képernyőn, amelyet az ember még elolvas. Az ágensnél ez a közbeeső lépés gyakran hiányzik. Az OWASP biztonsági szakmai szervezet 2025 decemberében tíz fő kockázatot sorolt fel. A legérthetőbb hat:

- **Elrejtett utasítás:** az ágens nem tudja megbízhatóan szétválasztani az utasítást és a feldolgozott tartalmat, ezért egy levélbe vagy weboldalba rejtett mondat eltérítheti a céljától.
- **Rosszul használt eszköz:** az ágens a jogosultságán belül marad, mégis kárt okoz, például értékes adatot töröl.
- **Túl tág jogosultság:** ha többhöz fér hozzá, mint ami a feladathoz kell, a hiba is nagyobb kárt okoz.
- **Megmérgezett memória:** a becsempészett hamis adat később, más feladatnál torzítja a döntéseket.
- **Továbbgyűrűző hiba:** több együttműködő ágensnél egyetlen tévedés végigterjedhet a rendszeren.
- **Túlzott bizalom:** a gördülékeny szöveg szakértelemnek látszik, és az ember ellenőrzés nélkül elfogadja.

A kockázat másik oldala a rosszindulatú felhasználás. A Nemzetközi MI-biztonsági Jelentés szerint bűnözői és államhoz köthető csoportok is használnak általános célú MI-t. Az MI a támadások egyre több részét automatizálja, de teljesen önállóan még nem tudja végrehajtani őket. Bizonytalan, hogy ettől nőtt-e a támadások összmérete és súlyossága.

A védekezés alapelvei az OWASP szerint: a legkisebb szükséges jogosultság, emberi megerősítés a nagy hatású lépések előtt, teljes körű naplózás, valamint a munkamenetek és a memória elkülönítése.

## Ki felel, ha baj van?

### A rendelet a felhasználást nézi

Az uniós MI-rendelet nem használja az „ágens” szót, de a tág MI-rendszer fogalmába az ágens is beletartozhat. A kötelezettségek attól függnek, mire használják. **Az emberi felügyelet részletes szabályai csak a nagy kockázatú rendszerekre vonatkoznak**, a rendelet III. mellékletében felsoroltakra 2027. december 2-től. Az ilyen rendszer kimenetét az embernek felül kell tudnia bírálni, a működését pedig meg kell tudnia szakítani.

Szélesebb kört érint az átláthatósági szabály, amely 2026. augusztus 2-től alkalmazandó. Eszerint az embereket tájékoztatni kell arról, ha közvetlenül egy MI-rendszerrel kommunikálnak. Magyarországon a 2025. évi LXXV. törvény a végrehajtás intézményi kereteit adja meg.

### Ki téríti meg a kárt?

A hibás termékekért való felelősség új uniós irányelve a szoftvert is terméknek tekinti, így egy ágensre is vonatkozhat. A 2026. december 9. után forgalomba hozott termékekre alkalmazandó, és a felelősség elsősorban a gyártót terheli.

Van azonban fontos korlátja: a kizárólag szakmai célra használt javak és a szakmai célú adatok kárát nem téríti. Ha tehát egy vállalati ágens a cég üzleti adataiban okoz kárt, az irányelv nem ad automatikus alapot a kártérítésre.

Nyitott kérdés, ki felel, ha az ágens termékhiba nélkül, valaki nevében cselekszik hibásan, például szerződést köt. Ezt más jogterületek rendezik, amelyeket az elemzés nem vizsgált, ahogy az irányelv magyar átültetését sem.

## Hol tart a használat?

A hivatalos statisztika az MI-használatot méri, az ágensekét külön nem. Ágensekről csak felmérések szólnak, más-más körben.

| Mit mértek? | Kik között? | Arány (2025) |
|---|---|--:|
| Egyáltalán nem használ ágenst az informatikai területen | A McKinsey vállalati felmérésének válaszadói | 69% |
| Használ vagy tervez használni ágenst | Szoftverfejlesztők (Stack Overflow) | kb. fele |
| Használ legalább egy MI-technológiát | Uniós vállalkozások, legalább 10 fő | 19,95% |
| Használ legalább egy MI-technológiát | Magyar vállalkozások, legalább 10 fő | 10,37% |

**A táblázat sorai nem vethetők össze egymással, mert más kört és mást mérnek.** Az első két adat önbevalláson alapuló felmérésből származik, és nem hivatalos statisztika. A McKinsey-felmérést a Stanford jelentése közli, amely szerint az ágensek elterjedése még korai szakaszban van: a legtöbb üzleti területen a válaszadók többsége egyáltalán nem használ ágenst.

A KSH úgy fogalmaz, hogy a vállalkozások tizede használt MI-t. Ez ugyanaz a mérés, mint az Eurostat 10,37 százaléka, csak kerekítve, a pénzügyi szervezetek nélkül. 2024-ben az arány még 7,41 százalék volt. A nagyvállalatoknál 2025-ben 39,99, a 10–49 fős cégeknél 8,70 százalékot mértek.

A KSH szerint az MI-t használó cégek 38 százaléka „szoftverrobotot” is üzemeltet. Ez hagyományos automatizálási fogalom, nem az ágensek aránya. Az MI bevezetését tervező, de meg nem valósító cégek leggyakoribb akadálya a szakértelem hiánya volt (65,5 százalék). Az összes vállalkozásra vetítve ez 4,8 százalék.

## Mire figyeljünk?

Az alábbiak az elemzés gyakorlati összegzései, nem szakpolitikai javaslatok.

- **A működést nézzük, ne a nevet:** ki dönt a következő lépésről, és használ-e valóban eszközt a rendszer?
- **Kevés hozzáférést adjunk:** csak azt, ami a feladathoz kell, lehetőleg ne a mindenre kiterjedő saját fiókunkat.
- **A fontos lépésről mi döntsünk:** pénzmozgás, törlés vagy külső üzenet előtt kérjen megerősítést, és azt valóban nézzük is meg.
- **Gyanakodjunk az idegen tartalomra:** egy weboldal vagy levél rejtett utasítást is hordozhat.
- **Olyan feladatot adjunk, amelynek hibája olcsón javítható,** és ellenőrizzük a végeredményt meg a naplót.
- **Munkahelyen a felhasználás célját tisztázzuk:** ettől függ, milyen jogi kötelezettség él.

## Mennyire biztos mindez?

| Állítás | Mire támaszkodik? |
|---|---|
| A képességek gyorsan nőnek | Több mérés, mesterséges tesztkörnyezetben |
| A duplázódás 89 napra gyorsult | Rövid időszak, kevés modell, óvatosan kezelendő |
| A megbízhatóság egyenetlen | Nemzetközi szakértői jelentés |
| Az önállóság tervezési döntés | Kutatói fogalmi keret, nem mérés |
| A magyar cégek MI-használata az uniós átlag fele körül van | Hivatalos statisztika, nem ágensekről szól |
| Az ágensek vállalati használata korai szakaszban van | Önbevallásos nemzetközi felmérés |

A legfontosabb hiányzó adat a magyar ágenshasználat. Ez mérési rés, nem annak a jele, hogy nincsenek használók. Bizonytalan az is, meddig folytatódik a mostani fejlődési ütem. A teszteredmények gyorsan avulnak, a források lezárása 2026. október 13.

A teljes elemzés részletesen tárgyalja mind a tíz biztonsági kockázatot, a mérések módszertani korlátait, a felelősségi szabályokat és a statisztikai adatokat, fogalomtárral kiegészítve.

## Forrásanyagok

A források lezárásának dátuma: 2026. október 13. Minden hivatkozás az eredeti, hivatalos lelőhelyre mutat.

### Hazai

- [Helyzetkép 2025 – Digitális gazdaság (Központi Statisztikai Hivatal, 2026)](https://www.ksh.hu/kiadvanyok/helyzetkep/2025/#/kiadvany/digitalis-gazdasag)
- [Magyarország Mesterséges Intelligencia Stratégiája (2025–2030) (Magyar Kormány, 2025)](https://cdn.kormany.hu/uploads/document/c/c0/c0d/c0dfdbd37cfa520ae37361a168d244c85e7295af.pdf)
- [2025. évi LXXV. törvény az Európai Unió mesterséges intelligenciáról szóló rendeletének magyarországi végrehajtásáról (Nemzeti Jogszabálytár, 2025)](https://njt.hu/jogszabaly/2025-75-00-00)

### Uniós

- [(EU) 2024/1689 rendelet (MI-rendelet) (Európai Parlament és Tanács, 2024)](https://eur-lex.europa.eu/legal-content/HU/TXT/?uri=CELEX:32024R1689)
- [(EU) 2026/1744 rendelet, az MI-rendeletet módosító digitális omnibusz (Európai Parlament és Tanács, 2026)](https://eur-lex.europa.eu/legal-content/HU/TXT/?uri=CELEX:32026R1744)
- [(EU) 2024/2853 irányelv a hibás termékekért való felelősségről (Európai Parlament és Tanács, 2024)](https://eur-lex.europa.eu/legal-content/HU/TXT/?uri=CELEX:32024L2853)
- [Use of artificial intelligence in enterprises – isoc_eb_ai (Eurostat, 2025)](https://ec.europa.eu/eurostat/databrowser/view/isoc_eb_ai)

### Nemzetközi

- [Building Effective Agents (Anthropic, 2024)](https://www.anthropic.com/engineering/building-effective-agents)
- [Levels of Autonomy for AI Agents (Knight First Amendment Institute – K. J. K. Feng, D. W. McDonald, A. X. Zhang, 2025)](https://knightcolumbia.org/content/levels-of-autonomy-for-ai-agents-1)
- [International AI Safety Report 2026 (International AI Safety Report, 2026)](https://internationalaisafetyreport.org/sites/default/files/2026-02/international-ai-safety-report-2026.pdf)
- [ReAct: Synergizing Reasoning and Acting in Language Models (ICLR, 2023)](https://arxiv.org/abs/2210.03629)
- [Model Context Protocol specifikáció (Model Context Protocol, 2025)](https://modelcontextprotocol.io/specification/2025-11-25)
- [Time Horizon 1.1 (METR, 2026)](https://metr.org/blog/2026-1-29-time-horizon-1-1/)
- [The agentic AI landscape and its conceptual foundations (OECD, 2026)](https://www.oecd.org/content/dam/oecd/en/publications/reports/2026/02/the-agentic-ai-landscape-and-its-conceptual-foundations_a9d4b451/396cf758-en.pdf)
- [OWASP Top 10 for Agentic Applications, 2026 (OWASP GenAI Security Project, 2025)](https://genai.owasp.org/resource/owasp-top-10-for-agentic-applications-for-2026/)
- [Artificial Intelligence Index Report 2026 (Stanford HAI, 2026)](https://hai.stanford.edu/ai-index/2026-ai-index-report)
