---
cím: Előfizetés vagy platform?
alcím: Mit kap egy cég egy MI-gyártó vállalati előfizetésével, és mit tesz hozzá egy saját MI-platform – döntéshozóknak és munkavállalóknak közérthetően.
dátum: 2026-10-08
kategória: MI
címkék: Vállalati bevezetés, Ágensek és technológia
téma: Vállalati MI
borító: retegek
kiemelés: 10,37%
kiemelés szöveg: a magyar 10+ fős vállalkozások ennyi százaléka használt MI-technológiát 2025-ben, az uniós átlag 19,95% (Eurostat).
szám: 10,37% | a magyar vállalatok MI-használati aránya 2025-ben (EU: 19,95%)
szám: 14,86% | a munkájukhoz generatív MI-t használó magyarok aránya 2025-ben (EU: 15,36%)
szám: 4 | vizsgált vállalati előfizetés
szám: 21 | hivatalos forrás
pdf: vallalati-ai-platform-v1.0.pdf | 94 oldal
hang: vallalati-ai-platform-hang.mp3 | 6:03
---

> **A lényeg röviden**
>
> - Egy vállalati előfizetésnél a gyártó szabja meg a felületet, a funkciókat és a frissítéseket. Egy saját MI-platformnál a cég épít köztes réteget a munkatársak és egy vagy több gyártó modellje közé. **A fő különbség az, hogy ki dönt.**
> - A négy vizsgált gyártó (OpenAI, Anthropic, Google, Microsoft) közlése szerint alapértelmezésben nem tanítja a modelljeit a céges adatokon. Ez a gyártók saját állítása, a 2026. október 8-i állapot szerint.
> - Az MI-eszköz a meglévő jogosultságokat örökli, a rosszul beállítottakat is. Ezért a bevezetés előtt mindkét megoldásnál érdemes átnézni, ki mihez fér hozzá.
> - A több modell közötti választás egy kutatásban a felénél is kevesebbre csökkentette a költséget, de ezt nyilvános teszteken mérték, nem valós céges használatban.
> - Sem az előfizetés, sem a platform nem tesz önmagában szabályossá egy céget. A jogi és adatvédelmi felelősség a cégé marad.
> - 2025-ben a legalább 10 fős magyar vállalkozások 10,37 százaléka használt valamilyen MI-technológiát, az uniós átlag 19,95 százalék volt.

## Miben más az előfizetés, az API és a platform?

A „bevezetjük a mesterséges intelligenciát” mondat legalább három különböző döntést takarhat.

- **Vállalati (Enterprise) előfizetés:** egy gyártó kész csevegőfelülete, amelyért a cég munkatársanként fizet. A mozgástere az adminisztrátori beállításokra korlátozódik.
- **API:** programozói hozzáférés a modellhez. Nem kész felület, hanem csatlakozási pont, amelyre saját alkalmazást lehet építeni. Jellemzően a használat mennyisége szerint számolják el.
- **Vállalati MI-platform:** a cég saját rétege, amely eldönti, melyik kérdés melyik modellhez kerüljön, milyen céges adat kapcsolódjon hozzá, és mi kerüljön a naplóba. A modelleket jellemzően API-n keresztül éri el.

| Szempont | Előfizetés | Saját platform |
|---|---|---|
| Ki adja a felületet? | A gyártó | A cég vagy a fejlesztője |
| Hány gyártó modellje? | Jellemzően egy | Akár több, cserélhetően |
| Ki szabja a szabályokat? | A cég, a gyártó keretei között | A cég |
| Ki üzemelteti? | A gyártó | A cég vagy a megbízottja |

![Két ábra egymás mellett. Az előfizetésnél a gyártó felülete áll a munkatársak és egy gyártó modelljei között. A platformnál a cég saját rétege áll középen, amelyből egy modellkapu több gyártó vagy egy saját telepítésű modell felé vezet.](/elemzesek/vallalati-ai-platform/elofizetes-vs-platform.webp)
*Előfizetésnél a gyártó rendszere, platformnál a cég saját rétege áll a munkatársak és a modell között.*

A három út nem zárja ki egymást. Egy cég használhat előfizetést a napi kérdésekre, és mellette saját, API-ra épülő alkalmazást egy-egy folyamatra. Ha ezeket közös belépési pont, jogosultságkezelés és naplózás fogja össze, az már platform.

## Mit ad ma a négy nagy vállalati csomag?

Az elemzés a ChatGPT Enterprise-t, a Claude Enterprise-t, a Google Workspace-be épített Geminit és a Microsoft 365 Copilotot nézte meg, a gyártók hivatalos oldalai alapján. **Ezek érdekelt felek saját közlései, nem független vizsgálatok, és a 2026. október 8-i állapotot mutatják.** Az elemzés árakat nem közöl, és a modelleket nem rangsorolja.

### Tanítanak a céges adatokon?

Mind a négy gyártó azt közli, hogy alapértelmezésben nem. Az „alapértelmezésben” szó fontos: a szövegek nem zárják ki, hogy egyedi szerződés ettől eltérjen, a feltételeket pedig nem részletezik.

Ez nem ugyanaz, mint hogy senki nem látja az adatot. Az OpenAI-nál és az Anthropicnál az adminisztrátor programozott felületen (Compliance API) hozzáférhet a beszélgetések naplójához. A Google naplót ad a Gemini-tevékenységről. A megőrzési idő is beállítás kérdése.

| Csomag | Adatmegőrzés | Belépés és ellenőrzés |
|---|---|---|
| ChatGPT Enterprise | A cég szabja meg, a törölt beszélgetés 30 napon belül kikerül | Egyszeri bejelentkezés, naplók a Compliance API-n |
| Claude Enterprise | Egyedi megőrzés, ügyfél által kezelt titkosítási kulcs | Egyszeri bejelentkezés, szerepkörök, auditnapló |
| Gemini a Workspace-ben | 90 naptól korlátlan ideig, az adminisztrátor állítja | Alkalmazásonként kapcsolható, auditnapló |
| Microsoft 365 Copilot | Az adminisztrátor állít be megőrzési szabályt | Az adminisztrátor engedélyezi az ágenseket |

A törölt ChatGPT-beszélgetéseket jogi kötelezettség esetén tovább is megőrizhetik. A különálló Gemini alkalmazásra más szabály él, ott a megőrzés legfeljebb 36 hónap. A források nem egyforma részletesek: ami itt nem szerepel, arról a vizsgált oldal nem írt, nem biztos, hogy hiányzik.

### Hol vannak a határok?

Egy csomag egyetlen gyártó rendszerében él. A felépített asszisztenseket, beállításokat és naplózási kapcsolatokat váltáskor jellemzően újra kellene építeni. Ez az elemzés következtetése, nem a gyártók állítása.

A háttérben más cég modellje is dolgozhat, eltérő garanciákkal. A Microsoft közlése szerint az uniós forgalom az EU adathatárán belül marad, de az alfeldolgozóként bevont Anthropic modelljeire ez a vizsgált időpontban nem vonatkozott.

## Miből áll egy vállalati MI-platform?

Az elemzés nem egy konkrét terméket ír le, hanem azokat az egységeket, amelyek egy ilyen rendszerben jellemzően előfordulnak.

![Egy vállalati MI-platform egységei négy rétegben: belépés, tudás és szabályok, munka és folyamatok, modellek elérése. Mindegyiken átnyúlik a naplózás, a költségkontroll, a minőségmérés és a telepítési mód.](/elemzesek/vallalati-ai-platform/platform-egysegei.webp)
*A platform tipikus egységei. Egy részüket ma már az előfizetések is megadják, egy gyártó rendszerén belül. Az ábrán a zárójeles számok a teljes elemzés fejezeteit jelölik.*

- **Közös tudásréteg:** a modell a válasz előtt megkeresi a kapcsolódó részeket a cég dokumentumtárában. A módszer (RAG, visszakereséssel kiegészített generálás) 2020-as leírása szerint a tudás így a modell újratanítása nélkül frissíthető, a válasz pedig forráshoz köthető. A bent felejtett régi szabályzat viszont könnyen téves válaszhoz vezet.
- **Modellkapu:** eldönti, melyik modell kapja a kérdést. A modell mögötte cserélhető, a felület és a folyamat marad.
- **Egységes szabályok és napló:** ugyanaz a rend érvényes minden modellre és belépési pontra.
- **Költségkeretek és minőségmérés:** a fogyasztás korlátozható, a válaszok minősége rendszeresen ellenőrizhető.

### Tényleg olcsóbb a több modell?

Lehet, de nem magától. Egy 2025-ös, lektorált konferenciacikk szerint egy erősebb és egy gyengébb modell közötti automatikus választás több mint kétszeres megtakarítást hozhat a minőség romlása nélkül, az egyik teszten 3,66-szorosat. **A szerzők maguk figyelmeztetnek, hogy a valós használat jelentősen eltérhet a nyilvános tesztektől.** A választó rendszerek teljesítménye is erősen ingadozott, ezért folyamatos mérésre van szükség.

### Ágensek és skillek

Az MI-ágens (angolul agent) nemcsak válaszol, hanem több lépésben cselekszik is, például belép egy céges rendszerbe. A működéséről [külön elemzésünk szól](/elemzesek/mi-agensek). A külső rendszerekhez kapcsolódást egy nyílt szabvány, a Model Context Protocol egységesíti, de a biztonsági elveit önmagában nem tudja kikényszeríteni. Ez az alkalmazáson múlik.

A skill egy mappa, amelyben le van írva, hogyan kell egy feladatot elvégezni, akár sablonokkal együtt. Nyílt formátum, ezért a benne rögzített tudás elvileg átvihető más, a formátumot támogató eszközbe. Hogy ki ellenőrzi és tartja karban a tartalmát, azt a cégnek kell eldöntenie.

## Mi a legfontosabb kockázat?

### A jogosultságok öröklése

Mind a négy gyártó azt állítja, hogy az MI-eszköz a meglévő jogosultságokat követi. Az OpenAI és az Anthropic ezt a csatlakoztatott rendszerekről írja, a Google és a Microsoft általános elvként.

A Microsoft az árnyoldalra is figyelmeztet: a SharePoint alapértelmezésben a legengedékenyebb megosztási beállítást használja, ezért fennáll a véletlen túlosztás kockázata. **Az öröklés nem biztonsági garancia, csak annyit jelent, hogy az eszköz nem ad több hozzáférést a meglévőnél.** Amit korábban csak az talált meg, aki tudta, hol keresse, azt az MI gyorsan előkeresi.

Az OWASP, egy nemzetközi biztonsági szakmai szervezet 2026-os listája független forrásból erősíti meg ezt. Eszerint a legtöbb adatkiszivárgási eset mögött két szerkezeti hiba áll, és az egyik éppen a túlosztás. A javítást az adatoknál kell elvégezni, nem a modellnél.

### További veszélyek

- **Rejtett utasítás:** a modell nem választja el megbízhatóan az utasítást az adattól, ezért egy dokumentumba rejtett mondat is befolyásolhatja.
- **Magabiztos tévedés:** a modell hibás tartalmat is tényként adhat elő. Az amerikai szabványügyi hivatal (NIST) szerint nehéz megbecsülni, ez mennyire hat a felhasználókra.
- **Elszálló költség:** ellenőrzés nélküli használatnál kis erőfeszítés is aránytalanul nagy kiadást okozhat.
- **Túl sok jog az ágensnél:** ha egy ágens szűk feladatra túl széles hozzáférést kap, a hiba minden elért rendszerre kiterjedhet.

A források hasonló védekezést ajánlanak: a legkisebb szükséges jogosultságot, a be- és kimenet szűrését, emberi megerősítést a nagy hatású lépéseknél, naplózást és kiadási plafont. Ezek csökkentik a kockázatot, de nem szüntetik meg.

## Ki felel a szabályokért?

Az uniós MI-rendelet szerint a gyártó jellemzően szolgáltató, az eszközt használó cég pedig alkalmazó. Ha a cég saját néven helyez üzembe rendszert, felmerülhet, hogy maga is szolgáltatóvá válik. Ezt esetenként, jogásznak kell megvizsgálnia.

- **Nagy kockázatú rendszerek:** az alkalmazók részletes kötelezettségei (emberi felügyelet, legalább hat hónapos naplómegőrzés, a munkavállalók tájékoztatása) csak ezekre vonatkoznak, 2027. december 2-től. Egy általános irodai csevegő önmagában nem tartozik ide, egy automatizált felvételi szűrő igen lehet.
- **MI-jártasság:** a cégnek támogatnia kell a munkatársai ismereteinek fejlesztését, de a 2026-os módosítás óta nem kell konkrét szintet garantálnia.
- **Adatvédelem:** a GDPR szerint a cég jellemzően adatkezelő, a gyártó a szerződéstől függően adatfeldolgozó. Magas kockázatnál hatásvizsgálat is kell.
- **Adattovábbítás az Egyesült Államokba:** az EU–USA adatvédelmi keretben részt vevő cégekhez továbbítható személyes adat. Az Európai Unió Törvényszéke 2025. szeptember 3-án elutasította a keret elleni keresetet. Egy esetleges fellebbezés kimenetét az elemzés nem ismeri.
- **Kiberbiztonság:** a 2024. évi LXIX. törvény hatálya alá eső szervezet vezetőjének a bevont partnerekkel szerződésben kell rögzítenie a szükséges követelményeket.

**A technika segíthet betartani és bizonyítani a szabályokat, de a döntést és a kockázatértékelést a cégnek kell elvégeznie.**

## Hol tart Magyarország?

Az Eurostat vállalati felmérése azt kérdezi, használ-e a cég legalább egy MI-technológiát. Magyarország 2021 óta az uniós átlag alatt van, 2025-ben nagyjából a felénél.

| Vállalati méret (2025) | Magyarország | EU |
|---|--:|--:|
| Kis (10–49 fő) | 8,70% | 17,00% |
| Közepes (50–249 fő) | 15,34% | 30,36% |
| Nagy (legalább 250 fő) | 39,99% | 55,03% |
| Összes, legalább 10 fős | 10,37% | 19,95% |

A mutató tág, mert egyetlen beszédfelismerő rendszer is elég az igenhez. Azt nem mutatja meg, hogy a cég előfizetést vagy platformot használ, a 10 fősnél kisebb vállalkozásokat pedig nem méri.

Egy másik felmérés a 16–74 éves lakosságot kérdezte. Itt a különbség kicsi: 2025-ben a magyarok 14,86, az uniós lakosok 15,36 százaléka használt generatív MI-t munkára az előző három hónapban. **A két számot nem lehet egymásból kivonni, mert az egyik cégeket, a másik embereket mér.** Együtt csak egy kérdést vetnek fel: a dolgozók egy része használ-e saját fiókot munkára? Ezt egyik felmérés sem vizsgálta. Ha igen, arra a vállalati csomagok garanciái nem vonatkoznak.

A kormány MI-stratégiája 2030-ra 40 százalékos MI-használatot céloz a kis- és középvállalkozásoknál. Ez célkitűzés, és a dokumentum nem adja meg, milyen kiinduló értékhez képest és milyen meghatározással mérik majd.

## Melyik cégnek mi való?

Az alábbi az elemzés saját értékelése, nem termékajánlás.

- **Kis cég, kevés érzékeny adattal:** egy előfizetés gyors belépési pont lehet. Egy saját platform üzemeltetése itt jellemzően aránytalan teher.
- **Közepes cég, sok belső dokumentummal:** érdemes megvizsgálni a közös tudásréteget, előbb egy szűk, jól karbantartott dokumentumkörön.
- **Szabályozott ágazat vagy közszféra:** a jogi minősítés megelőzi a technikai választást.
- **Nagyvállalat saját fejlesztőkkel:** több gyártó és részlegenként eltérő szabályok mellett adhat a platform a legtöbbet, ha van kapacitás az üzemeltetésére.

![Döntési fa öt kérdéssel: hány gyártó modelljére van szükség, mennyire érzékeny az adat, van-e üzemeltetői kapacitás, kellenek-e folyamatba épített ágensek, és fontos-e a finom költségkontroll és minőségmérés.](/elemzesek/vallalati-ai-platform/dontesi-fa.webp)
*Öt kérdés az első tájékozódáshoz. A fa sorrendet javasol, nem döntést. A fejezetszámok a teljes elemzésre utalnak.*

Két ellenpont is van. Egy gépi tanulási rendszernek egy 2015-ös kutatás szerint csak kis része maga a modell, a körülötte lévő infrastruktúra nagy és összetett, tehát a platform tartós üzemeltetési feladat. Közben az előfizetések is egyre több platformszerű funkciót kapnak, ezért a döntést időről időre érdemes újragondolni.

## Mennyire biztos mindez?

| Állítás | Mire támaszkodik? |
|---|---|
| A gyártók alapértelmezésben nem tanítanak a céges adatokon | A gyártók saját közlése, független ellenőrzés nélkül |
| Az MI-eszköz továbbviszi a hibás jogosultságokat | A Microsoft figyelmeztetése és az OWASP listája |
| A modellek közötti választás csökkenti a költséget | Lektorált kutatás, nyilvános teszteken |
| A magyar cégek MI-használata az uniós átlag fele körül van | Hivatalos statisztika, tág meghatározással |
| A platform egységes szabályt és naplót adhat több gyártó fölött | Az elemzés értékelése, nem mért eredmény |

Nem tudjuk, hogy a magyar cégek milyen formában használják az MI-t, és hányan dolgoznak saját fiókkal. A gyártói csomagok gyorsan változnak, ezért döntés előtt az aktuális feltételeket kell megnézni.

A teljes elemzés mindezt részletesebben tárgyalja: tizenkét platformegységenként veti össze a két megoldást, tíz kérdésből álló döntési útmutatót ad, és külön foglalkozik a munkatársak szempontjaival.

## Forrásanyagok

### Hazai

- [2024. évi LXIX. törvény Magyarország kiberbiztonságáról (Nemzeti Jogszabálytár, 2024)](https://njt.jog.gov.hu/jogszabaly/2024-69-00-00)
- [Magyarország Mesterséges Intelligencia Stratégiája (2025–2030) (Magyar Kormány, 2025)](https://cdn.kormany.hu/uploads/document/c/c0/c0d/c0dfdbd37cfa520ae37361a168d244c85e7295af.pdf)
- [2025. évi LXXV. törvény az Európai Unió mesterséges intelligenciáról szóló rendeletének magyarországi végrehajtásáról (Nemzeti Jogszabálytár, 2025)](https://njt.hu/jogszabaly/2025-75-00-00)

### Uniós

- [(EU) 2024/1689 rendelet (MI-rendelet) (Európai Parlament és Tanács, 2024)](https://eur-lex.europa.eu/legal-content/HU/TXT/?uri=CELEX:32024R1689)
- [(EU) 2026/1744 rendelet (az MI-rendeletet módosító digitális omnibusz) (Európai Parlament és Tanács, 2026)](https://eur-lex.europa.eu/legal-content/HU/TXT/?uri=CELEX:32026R1744)
- [(EU) 2023/1795 bizottsági végrehajtási határozat (EU–USA adatvédelmi keret) (Európai Bizottság, 2023)](https://eur-lex.europa.eu/legal-content/HU/TXT/?uri=CELEX:32023D1795)
- [(EU) 2016/679 rendelet (GDPR) (Európai Parlament és Tanács, 2016)](https://eur-lex.europa.eu/legal-content/HU/TXT/?uri=CELEX:32016R0679)
- [Use of artificial intelligence in enterprises (Eurostat, 2025)](https://ec.europa.eu/eurostat/databrowser/view/isoc_eb_ai)
- [Individuals' use of generative AI tools (Eurostat, 2025)](https://ec.europa.eu/eurostat/databrowser/view/isoc_ai_iaiu/default/table)

### Nemzetközi

- [Claude Enterprise (Anthropic, letöltve 2026)](https://claude.com/solutions/enterprise)
- [Generative AI in Google Workspace Privacy Hub (Google, 2026)](https://knowledge.workspace.google.com/admin/generative-ai/generative-ai-in-google-workspace-privacy-hub)
- [RouteLLM: Learning to Route LLMs with Preference Data (Ong et al., ICLR 2025)](https://proceedings.iclr.cc/paper_files/paper/2025/file/5503a7c69d48a2f86fc00b3dc09de686-Paper-Conference.pdf)
- [Model Context Protocol specifikáció (Model Context Protocol, 2025)](https://modelcontextprotocol.io/specification/2025-11-25)
- [Data, Privacy, and Security for Microsoft 365 Copilot (Microsoft, letöltve 2026)](https://learn.microsoft.com/en-us/microsoft-365/copilot/microsoft-365-copilot-privacy)
- [Hidden Technical Debt in Machine Learning Systems (Sculley et al., NeurIPS 2015)](https://proceedings.neurips.cc/paper/2015/file/86df7dcfd896fcaf2674f757a2463eba-Paper.pdf)
- [Retrieval-Augmented Generation for Knowledge-Intensive NLP Tasks (Lewis et al., NeurIPS 2020)](https://proceedings.neurips.cc/paper/2020/file/6b493230205f780e1bc26945df7481e5-Paper.pdf)
- [NIST AI 600-1: Artificial Intelligence Risk Management Framework – Generative Artificial Intelligence Profile (NIST, 2024)](https://nvlpubs.nist.gov/nistpubs/ai/NIST.AI.600-1.pdf)
- [Enterprise privacy at OpenAI (OpenAI, 2026)](https://openai.com/enterprise-privacy/)
- [OWASP Top 10 for Agentic Applications (Version 2026) (OWASP GenAI Security Project, 2025)](https://genai.owasp.org/resource/owasp-top-10-for-agentic-applications-for-2026/)
- [OWASP Top 10 for LLM Applications 2026 (OWASP GenAI Security Project, 2026)](https://genai.owasp.org/resource/owasp-genai-llm-top-10-2026/)
- [Agent Skills – Overview (Agent Skills, letöltve 2026)](https://agentskills.io)
