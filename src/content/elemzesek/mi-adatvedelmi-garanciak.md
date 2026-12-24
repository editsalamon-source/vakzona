---
cím: Odaadjuk, de mi lesz vele?
alcím: Mit vállalnak az MI-szolgáltatók az átadott adatokról, hol szivároghat az adat, mit vár el a jog, és mit tehet egy szervezet, ha baj van – adatkörönkénti döntési javaslattal, tíz szolgáltató nyilvános feltételei alapján.
dátum: 2026-10-31
kategória: MI
címkék: Jog és adatvédelem, Vállalati bevezetés
téma: MI és adatvédelem
borító: pajzs
kiemelés: 48 óra
kiemelés szöveg: Ennyi időn belül ígér értesítést adatvédelmi incidensről az Anthropic, a tíz vizsgált MI-szolgáltató közül az egyetlen, amely órában vállal határidőt. A többiek szerződése csak annyit mond: „indokolatlan késedelem nélkül”.
szám: 0 | szolgáltató vállal kártalanítást adatvédelmi incidensre
szám: 12 hónap | díjáig felel az OpenAI, az Anthropic és a Mistral, ha baj van
szám: 96 a 190-ből | szolgáltatói vállalás csak súgóban vagy dokumentációban áll, nem szerződésben
szám: 10 | vizsgált szolgáltató
pdf: mi-adatvedelmi-garanciak-v1.0.pdf | 100 oldal
pdf védett: mi-adatvedelmi-garanciak-teljes-v1.0.pdf.enc | 515 oldal | Adatvédelmi garanciák és jogérvényesítés – teljes tanulmány
hang: mi-adatvedelmi-garanciak-hang.mp3 | 6:09
---

> **A lényeg röviden**
>
> - Üzleti szinten a nagy MI-szolgáltatók közös alapszintet vállalnak: az ügyféltartalommal nem tanítanak modellt, az ügyfél utasításai szerint járnak el, és titkosítanak. A fogyasztói és ingyenes változatra más feltételek vonatkoznak.
> - A 190 rögzített szolgáltatói vállalásból 96 nem szerződésben, hanem súgóban, termékdokumentációban vagy közleményben áll. Hogy ezek kötik-e a szolgáltatót, a konkrét szerződés nélkül nem állapítható meg.
> - Adatvédelmi incidensre a vizsgált feltételek egyike sem ígér kártalanítást. Az OpenAI, az Anthropic és a Mistral felelőssége főszabály szerint 12 havi díjra korlátozott.
> - Az érintettel szemben a szervezet felel, akkor is, ha a hiba a szolgáltatónál történt.
> - **Öt megoldás és négy adatkör húsz párosításából egy vállalható feltétel nélkül, tizenhárom feltételekkel, hat nem.**
> - Az elemzés a nyilvános, standard feltételek 2026. október 28-i állapotát mutatja. Szakértői értékelés, nem jogi tanács.

## Mit vizsgált az elemzés, és mit nem?

Tíz szolgáltató szerepel benne. Öt nagy: OpenAI, Anthropic, Google, Microsoft és AWS. Öt európai: Mistral, Aleph Alpha, OVHcloud, STACKIT és IONOS. A szolgáltatói rész 51 nyilvános forrásból 190 vállalást rögzít, a teljes vizsgálat a jogszabályokkal, bírósági ítéletekkel és biztonsági útmutatókkal együtt 147 forrásból dolgozik.

Amit a szolgáltató leír, az **vállalás, nem igazolt gyakorlat**. Az elemzés nem tesztelte a rendszereket, nem nézett árat és modellminőséget. Az egyedi ügyfélszerződések nem nyilvánosak, így a valóságban ennél több vagy más is szerepelhet bennük. Az OpenAI, az Anthropic és a Microsoft biztonsági portáljának tartalma sem volt elérhető.

Három fogalom végig fontos lesz:

- **Adatkezelő és adatfeldolgozó:** az adatkezelő az a szervezet, amely az MI-szolgáltatást igénybe veszi. A szolgáltató adatfeldolgozó, ha a személyes adatot az ő írásbeli utasításai szerint kezeli. Kettejük viszonyát az adatfeldolgozói szerződés rögzíti.
- **Alfeldolgozó:** a szolgáltató által bevont további cég, például tárhely- vagy elemzőszolgáltató.
- **Adatmegőrzés nélküli működés (zero data retention, ZDR):** a szolgáltató nem tárolja el a bemenetet és a kimenetet.

## Miben egyeznek a szolgáltatók?

Az üzleti ajánlatoknál van közös alapszint. Az OpenAI, az Anthropic és a Google szerződésben, a Microsoft és az AWS termékdokumentációban vállalja, hogy az ügyféltartalmat nem használja modelltanításra. Mind az öten adatfeldolgozóként határozzák meg magukat, és van független tanúsítványuk vagy auditjelentésük. Új alfeldolgozóról előre értesítenek, és az ügyfél kifogást emelhet. Erre a Mistralnál 10, az Anthropicnál 15, az OpenAI-nál 30, a Google-nél 90 nap van, a kifogás következménye azonban többnyire a szerződés felmondása.

A Mistral a tanításnál kivétel. Az adatfeldolgozói szerződése szerint önálló adatkezelőként taníthat a személyes adaton, ha az ügyfél nem lépett ki ebből. A kereskedelmi feltételei ezzel szemben főszabály szerint kizárják a tanítást, kivételekkel.

### Ugyanaz a márka, két szabályrendszer

A feltételek az ajánlati szinthez kötődnek, nem a márkához. Az OpenAI fogyasztói feltételei szerint a tartalom fejlesztésre is felhasználható, amíg a felhasználó ki nem kapcsolja, és emberi felülvizsgálatot is említenek. Az Anthropic európai fogyasztói feltételeiben a tanítás a kilépésig alapértelmezett. A Google ingyenes Gemini API-ja termékfejlesztésre használja a tartalmat, és emberek is olvashatják, az Európai Gazdasági Térségben, Svájcban és az Egyesült Királyságban viszont a fizetős szint adathasználati szabályai érvényesek az ingyenesre is.

## Miben térnek el?

Négy kérdésben nagy a szórás: meddig marad meg az adat, elérhető-e a megőrzés nélküli működés, hol dolgozzák fel, és mennyiért felel a szolgáltató.

| Szolgáltató | Megőrzés, törlés a szerződés végén | Felelősség, incidens |
|---|---|---|
| OpenAI | API-napló 30 nap, törlés 30 napon belül | 12 havi díj, órában mért határidő nincs |
| Anthropic | API-adat 30 nap, törlés 30 napon belül | 12 havi díj, értesítés 48 órán belül |
| Google | törlés legfeljebb 180 nap alatt | plafon nem ismert, órában mért határidő nincs |
| Microsoft | törlés 90 + 90 nap alatt | törlésért nem felel, órában mért határidő nincs |
| AWS | egyes modelleknél legfeljebb 30 nap, törlés 90 nap | plafon nem ismert, órában mért határidő nincs |
| Mistral | API-adat 30 nap | 12 havi díj, órában mért határidő nincs |

(Alapértelmezések a nyilvános üzleti feltételek és súgóoldalak szerint. A „nem ismert” azt jelenti, hogy a vizsgált források nem közlik.)

A szabálysértőnek jelölt tartalom tovább marad. Az Anthropic a jelölt beszélgetéseket legfeljebb két évig, a besorolási pontszámokat legfeljebb hét évig őrzi. Az OpenAI-nál a jelölt tartalom megőrizhető, és ember is átnézheti.

| Szolgáltató | Megőrzés nélküli működés (ZDR) | Feldolgozás helye |
|---|---|---|
| OpenAI | előzetes engedéllyel | API: USA vagy Európa választható, a rendszeradatra nem |
| Anthropic | engedéllyel, egyes API- és Claude Code Enterprise ügyfeleknek | földrajzi vállalás nincs |
| Google | az ügyfél állítja be, nem minden funkciónál | a listázott szolgáltatásoknál választható régió |
| Microsoft | nincs ilyen vállalás | EU-adathatár, kivételekkel |
| AWS | beállítható, egy külön programban 2026. december 31-ig | az ügyfél által megadott régió, kivétellel |
| Mistral | fizetős csomagon, engedéllyel, csak állapotmentes hívásokra | alapból az EU, egyes funkcióknál azon kívül is |

A ZDR-ígéretek mind súgóoldalakon állnak, nem szerződésben. A helynél a kivételek számítanak. A Microsoft 365 Copilot csúcsidőszakban az uniós adathatáron kívül is futtathatja a modellt, és ez a 2026. március 25. után létrehozott, jogosult ügyfélkörnyezetekben alapértelmezés szerint be van kapcsolva. Az AWS-nél a több régiót használó működés vihet át adatot másik régióba.

### Az európai felhők: nem kevesebb, hanem kevésbé látható

Az Aleph Alpha, az OVHcloud, a STACKIT és az IONOS európai infrastruktúrán működik, és több közülük megőrzés nélküli vagy szűk megőrzésű működést hirdet. A szerződésszövegük azonban nem volt a vizsgált nyilvános források között. A négy cégre jutó 72 értékelési szempontból 50 ezért nem ítélhető meg. Ez forráshiány, nem annak a jele, hogy kevesebbet vállalnának.

## Mi ellen véd a szerződés, és mi ellen nem?

Az elemzés 19 szivárgási kockázatot azonosított, és hetet emelt ki a legsúlyosabbként. A valószínűség és a hatás szakértői besorolás, nem mérés.

| Kockázat | Valószínűség, hatás | Véd-e a szerződés? |
|---|---|---|
| Fogyasztói vagy ingyenes szint használata | magas, magas | nem |
| Feldolgozás az EU-n kívül | magas, magas | részben |
| Rejtett utasítással végzett támadás (prompt injection) | magas, magas | nem |
| Elkülönítési hiba az ügyfelek között | magas, közepes | nem, csak értesítést ír elő |
| Alfeldolgozói lánc | magas, közepes | részben |
| Külföldi hatósági hozzáférés | közepes, magas | nem |
| Nem engedélyezett eszközök a munkahelyen | közepes, magas | nem, ez szervezeti feladat |

**A szerződés a szolgáltató tervezett adathasználata ellen véd a legjobban, a hibák, a támadások és a joghatósági kockázatok ellen alig vagy egyáltalán nem.**

### Négy dokumentált eset

- **OpenAI, 2023:** egy nyílt forráskódú programkönyvtár hibája miatt egyes felhasználók mások csevegéseinek címét látták. A ChatGPT Plus előfizetők 1,2 százalékánál fizetési adat is látható lehetett.
- **OpenAI és Mixpanel, 2025:** egy külső elemzőszolgáltatónál történt behatolás ügyfélazonosítókat és elemzési adatokat érintett, tartalmat nem. A Mixpanel november 9-én szerzett tudomást a támadásról, az érintett adatokat november 25-én osztotta meg az OpenAI-jal.
- **Microsoft 365 Copilot, 2025:** egy sérülékenység lehetővé tette, hogy jogosulatlan támadó információt szerezzen. A Microsoft közlése szerint a hibát elhárították, és kihasználását nem jelezték.
- **DeepSeek:** egy nyitva hagyott adatbázisban csevegési előzmények és kulcsok voltak. Ezt egyetlen biztonsági cég, a Wiz jelentése rögzíti, a szolgáltató és a hatóság nem erősítette meg. A DeepSeek nincs a tíz vizsgált szolgáltató között.

## Mit vár el a jog?

A közös alap a GDPR. Az adatfeldolgozói szerződésnek ki kell térnie az utasítás szerinti kezelésre, az alfeldolgozókra, az ellenőrzésre és a megszűnéskori törlésre. Az incidensről a szolgáltatónak „indokolatlan késedelem nélkül” kell szólnia, a 72 órás hatósági bejelentési határidő viszont a szervezetet terheli.

Egyes adatkörökben szigorúbb a mérce:

- **Közszféra és kiberbiztonság:** a hazai szabály szerint a kiberbiztonsági incidenst 24 órán belül be kell jelenteni, ehhez az Anthropic 48 órája is kevés. Külföldi adatkezelés és nem privát felhő előtt adatosztályozás kell.
- **Banktitok:** kiszervezésnél a szerződésnek biztosítania kell a Felügyelet ellenőrzési jogát, ezt egyik vizsgált szolgáltató sem vállalja. Hogy az MI-szolgáltatás kiszervezésnek számít-e, nyitott jogi kérdés.
- **Ügyvédi titok:** a Magyar Ügyvédi Kamara 2026-os álláspontja szerint a szolgáltató lehet adatfeldolgozó, de a szerződésnek ki kell zárnia a modelltanítást. Ez ajánlás, nem jogszabály.
- **Orvosi titok:** az adatfeldolgozót is köti.
- **Minősített adat:** csak a Nemzeti Biztonsági Felügyelet engedélyével kezelhető.

Az EU és az USA közötti adattovábbítás egyik jogalapját, az adatvédelmi keretet az uniós Törvényszék 2025 szeptemberében fenntartotta, de a fellebbezés folyamatban van. A források között nincs olyan hatályos vagy közelgő kötelező szabály, amely a felelősségi plafont vagy a kártalanítás hiányát közvetlenül megszüntetné.

## Kitől kérhető számon, ha baj van?

A szervezet két szerepben van egyszerre. Az érintett ügyféllel vagy munkatárssal szemben felel, a szolgáltatóval szemben megrendelő. Az Európai Unió Bírósága szerint az adatkezelő a nevében eljáró adatfeldolgozó adatkezeléséért is felel. Neki kell bizonyítania, hogy megfelelő biztonsági intézkedéseket tett, és egy külső támadás önmagában nem menti fel.

Az érintettnek is van bizonyítanivalója. A puszta jogsértés nem elég, kár és okozati kapcsolat is kell, és a kárt neki kell igazolnia.

A szolgáltatóval szemben a szerződés szab határt. Kártalanítást harmadik felek szellemi tulajdoni igényeire vállal az öt nagy és a Mistral, adatvédelmi incidensre egyik sem. A Google és az AWS felelősségi plafonja a vizsgált forrásokból nem derül ki.

A hatósági út mást szolgál. Az olasz adatvédelmi hatóság 15 millió eurós bírságot szabott ki az OpenAI-ra, ezt egy római bíróság 2026. március 18-án hatásköri okból megsemmisítette, az érdemi kérdésekről nem döntött. A bírság egyébként sem kártérítés, az érintettnek vagy a megrendelőnek közvetlenül nem jár. Olyan ítéletet, amely MI-szolgáltatóval szembeni kártérítési igényről döntött volna, az elemzés nem talált a feldolgozott források között.

## Milyen adatot melyik megoldásra lehet bízni?

Az elemzés öt megoldást vetett össze az adatkörökkel. A **GO** azt jelenti, hogy vállalható. A **feltételes GO** azt, hogy ma még nem vállalható, csak ha a hiányzó követelmények teljesülnek. A **NO-GO** azt, hogy nem vállalható.

| Adatkör | Üzleti MI-szolgáltatás vagy nagy felhő EU-régióval | Helyben futtatott, nyílt súlyú modell |
|---|---|---|
| Személyes adat | feltételes GO | feltételes GO |
| Üzleti titok | feltételes GO | **GO** saját szerveren, bérelten feltételes |
| Banktitok | **NO-GO** | feltételes GO |
| Ügyvédi és orvosi titok | feltételes GO | feltételes GO |
| Közszféra, nem minősített | feltételes GO | feltételes GO |
| Minősített adat | **NO-GO** | feltételes GO, hatósági engedéllyel, forráshiánnyal |

A másik két megoldás képe egyszerűbb. A **fogyasztói szolgáltatás** minden adatkörben NO-GO. Az **uniós szuverén felhő** minden adatkörben feltételes GO, de forráshiánnyal, a minősített adat kivételével, amelyre NO-GO. A húsz párosításban a három hivatásbeli titok egy adatkörnek számít, a legszigorúbb, a banktitok szerint, a minősített adat pedig külön szerepel.

A minősített adat kizárása következtetés, kifejezett tilalom nincs. A helyben futtatott modell azért áll jobban, mert nincs külső szolgáltató, cserébe a biztonság, a titkosítás és a licenc is a szervezet dolga. A rejtett utasítással végzett támadás itt is fennállhat. Hogy ez mekkora kapacitást és költséget jelent, arról a források nem szólnak.

## Mit javasol az elemzés az aláírás előtt?

Az elemzés 30 minimumkövetelményt fogalmaz meg, 22-t a szolgáltatóval, 8-at a szervezettel szemben. A 22-ből ma hatot teljesít teljesen legalább egy szolgáltató. A többit tárgyalni kell. A javasolt sorrend:

1. **Adatosztályozás:** mely adatok kerülhetnek egyáltalán MI-szolgáltatásba.
2. **Átvilágítás:** a teljes adatfeldolgozói szerződés, az alfeldolgozói lista, a tanúsítványok hatóköre, az auditjelentés, a ZDR és a régióbeállítás bekérése.
3. **Szerződéses feltételek:** az emberi hozzáférés szűk, felsorolt esetei, a külföldi hatósági kérelmek jelentése, a tájékoztatás és az ellenőrzés joga. Személyes adatnál a továbbítás tartalék jogalapja is.
4. **A súgóban álló ígéretek szerződéses mellékletbe emelése,** valamint a felelősségi plafon és az adatvédelmi kártalanítás megtárgyalása.
5. **Belső szabályok:** a fogyasztói szint tiltása, személyes adatnál hatásvizsgálat, a közszférában kilépési terv is.
6. **Évenkénti felülvizsgálat,** mert a feltételek változnak.

**A jogérvényesítés esélye a szerződés megkötésekor dől el, nem az incidens után.**

## Mennyire biztos mindez?

- **Erős alapú:** a jogszabályok, a bírósági ítéletek és a szerződésszövegek tartalma, mert ezek elsődleges források.
- **Korlátozott:** a súgóban és termékoldalakon közölt vállalások. Ezek az érdekelt cég saját közlései, bármikor változhatnak.
- **Szakértői besorolás:** a kockázatok súlya, a vállalások elégségessége és a döntési mátrix. Más szervezet más helyzetben eltérő eredményre juthat.
- **Hiányos:** a négy európai felhő képe, a szerződésszövegek nélkül.

Nyitott, hogy mely ország bírósága előtt és milyen jog szerint perelhető a szolgáltató, visszakövetelheti-e tőle a szervezet a kifizetett kártérítést, és mennyi ideig, mekkora költséggel járna egy ilyen eljárás.

A teljes elemzés ennél is tovább megy: tételesen tartalmazza a 19 kockázatot, a 18 vállalási hiány értékelését szolgáltatónként, a 30 minimumkövetelményt és a döntési mátrix minden cellájának feltételeit.

## Forrásanyagok

A források lezárásának dátuma: 2026. október 29. Az alábbiak a legfontosabb források, a teljes jegyzéket a letölthető PDF tartalmazza. A szolgáltatói dokumentumok az érdekelt cégek saját közlései, a 2026. október 28-i állapot szerint.

### Hazai

- [2011. évi CXII. törvény az információs önrendelkezési jogról és az információszabadságról (Nemzeti Jogszabálytár)](https://njt.hu/jogszabaly/2011-112-00-00)
- [2013. évi CCXXXVII. törvény a hitelintézetekről és a pénzügyi vállalkozásokról (Nemzeti Jogszabálytár)](https://njt.hu/jogszabaly/2013-237-00-00)
- [2017. évi LXXVIII. törvény az ügyvédi tevékenységről (Nemzeti Jogszabálytár)](https://njt.hu/jogszabaly/2017-78-00-00)
- [2024. évi LXIX. törvény Magyarország kiberbiztonságáról (Nemzeti Jogszabálytár)](https://njt.hu/jogszabaly/2024-69-00-00)
- [418/2024. (XII. 23.) Korm. rendelet a kiberbiztonsági törvény végrehajtásáról (Nemzeti Jogszabálytár, 2024)](https://njt.jog.gov.hu/jogszabaly/2024-418-20-22)
- [1997. évi XLVII. törvény az egészségügyi adatokról (Nemzeti Jogszabálytár)](https://njt.hu/jogszabaly/1997-47-00-00)
- [2009. évi CLV. törvény a minősített adat védelméről (Nemzeti Jogszabálytár)](https://njt.hu/jogszabaly/2009-155-00-00)
- [Az MNB 2/2025. (I. 13.) számú ajánlása a felhőszolgáltatások igénybevételéről (Magyar Nemzeti Bank, 2025)](https://www.mnb.hu/letoltes/2-2025-felho-ajanlas.pdf)
- [Jelentés a magyarországi bankok MI-használatáról (NAIH, 2025)](https://naih.hu/adatvedelmi-jelentesek?download=1358:jelentes-magyarorszagi-bankok-mi-hasznalatarol)
- [A MÜK Elnökségének 4/2026. (VII. 13.) szakmai álláspontja (Magyar Ügyvédi Kamara, 2026)](https://www.xn--mk-xka.hu/_files/ugd/1ea598_37d4b4b16ba14985ae27a27aa604b424.pdf)

### Uniós

- [(EU) 2016/679 rendelet, általános adatvédelmi rendelet (GDPR) (Európai Parlament és Tanács, 2016)](https://eur-lex.europa.eu/eli/reg/2016/679/oj)
- [(EU) 2024/1689 rendelet, mesterséges intelligenciáról szóló rendelet (Európai Parlament és Tanács, 2024)](https://eur-lex.europa.eu/eli/reg/2024/1689/oj)
- [(EU) 2023/2854 rendelet, Data Act (Európai Parlament és Tanács, 2023)](https://eur-lex.europa.eu/eli/reg/2023/2854/oj)
- [(EU) 2022/2555 irányelv, NIS2 (Európai Parlament és Tanács, 2022)](https://eur-lex.europa.eu/eli/dir/2022/2555/oj)
- [(EU) 2021/914 végrehajtási határozat, általános szerződési feltételek (SCC) (Európai Bizottság, 2021)](https://eur-lex.europa.eu/eli/dec_impl/2021/914/oj)
- [(EU) 2023/1795 végrehajtási határozat, EU–USA adatvédelmi keret (Európai Bizottság, 2023)](https://eur-lex.europa.eu/eli/dec_impl/2023/1795/oj)
- [C-300/21. sz. ügy, Österreichische Post (Európai Unió Bírósága)](https://eur-lex.europa.eu/legal-content/HU/TXT/?uri=CELEX:62021CJ0300)
- [C-340/21. sz. ügy, Natsionalna agentsia za prihodite (Európai Unió Bírósága)](https://eur-lex.europa.eu/legal-content/HU/TXT/?uri=CELEX:62021CJ0340)
- [C-667/21. sz. ügy, Krankenversicherung Nordrhein (Európai Unió Bírósága)](https://eur-lex.europa.eu/legal-content/HU/TXT/?uri=CELEX:62021CJ0667)
- [C-683/21. sz. ügy, Nacionalinis visuomenės sveikatos centras (Európai Unió Bírósága)](https://eur-lex.europa.eu/legal-content/HU/TXT/?uri=CELEX:62021CJ0683)
- [C-687/21. sz. ügy, MediaMarktSaturn (Európai Unió Bírósága)](https://eur-lex.europa.eu/legal-content/HU/TXT/?uri=CELEX:62021CJ0687)
- [C-703/25 P. sz. ügy, Latombe kontra Bizottság, fellebbezés (Hivatalos Lap, 2025)](https://eur-lex.europa.eu/eli/C/2025/6610/oj/eng)
- [EDPB 28/2024. sz. vélemény a mesterségesintelligencia-modellek egyes adatvédelmi kérdéseiről (Európai Adatvédelmi Testület, 2024)](https://www.edpb.europa.eu/our-work-tools/our-documents/opinion-board-art-64/opinion-282024-certain-data-protection-aspects_en)

### Nemzetközi

- [OpenAI Data Processing Addendum (OpenAI, 2025)](https://openai.com/policies/data-processing-addendum/)
- [OpenAI Services Agreement (OpenAI)](https://openai.com/policies/services-agreement/)
- [OpenAI Terms of Use (OpenAI)](https://openai.com/policies/terms-of-use/)
- [Data controls in the OpenAI platform (OpenAI)](https://developers.openai.com/api/docs/guides/your-data)
- [Business data privacy (OpenAI)](https://openai.com/business-data/)
- [Anthropic Data Processing Addendum (Anthropic, 2025)](https://www.anthropic.com/legal/data-processing-addendum)
- [Commercial Terms (Anthropic, 2025)](https://www.anthropic.com/legal/commercial-terms)
- [Consumer Terms (Anthropic)](https://www.anthropic.com/legal/consumer-terms)
- [Privacy Center: megőrzési idők (Anthropic, 2026)](https://privacy.claude.com/en/articles/7996866-how-long-do-you-store-my-organization-s-data)
- [Privacy Center: a ZDR hatóköre (Anthropic)](https://privacy.claude.com/en/articles/8956058-i-have-a-zero-data-retention-agreement-with-anthropic-what-products-does-it-apply-to)
- [Google Cloud Data Processing Addendum (Google)](https://cloud.google.com/terms/data-processing-addendum)
- [Google Cloud Service Specific Terms (Google)](https://cloud.google.com/terms/service-terms)
- [Vertex AI, generative AI data governance (Google)](https://cloud.google.com/vertex-ai/generative-ai/docs/data-governance)
- [Gemini API Additional Terms (Google)](https://ai.google.dev/gemini-api/terms)
- [Products and Services Data Protection Addendum (Microsoft)](https://aka.ms/DPA)
- [Foundry és Azure OpenAI, data privacy (Microsoft, 2026)](https://learn.microsoft.com/en-us/azure/ai-foundry/responsible-ai/openai/data-privacy)
- [EU Data Boundary (Microsoft)](https://learn.microsoft.com/en-us/privacy/eudb/eu-data-boundary-learn)
- [Flex routing a Microsoft 365 Copilotban (Microsoft, 2026)](https://learn.microsoft.com/en-us/microsoft-365/copilot/copilot-flex-routing)
- [Customer Copyright Commitment (Microsoft)](https://learn.microsoft.com/en-us/azure/ai-foundry/responsible-ai/openai/customer-copyright-commitment)
- [CVE-2025-32711, M365 Copilot Information Disclosure (Microsoft Security Response Center, 2025)](https://msrc.microsoft.com/update-guide/vulnerability/CVE-2025-32711)
- [GDPR Data Processing Addendum (AWS)](https://d1.awsstatic.com/legal/aws-gdpr/AWS_GDPR_DPA.pdf)
- [AWS Service Terms (AWS)](https://aws.amazon.com/service-terms/)
- [Data Privacy FAQ (AWS)](https://aws.amazon.com/compliance/data-privacy-faq/)
- [Amazon Bedrock abuse detection (AWS)](https://docs.aws.amazon.com/bedrock/latest/userguide/abuse-detection.html)
- [Amazon Bedrock data retention (AWS)](https://docs.aws.amazon.com/bedrock/latest/userguide/data-retention.html)
- [Mistral AI Data Processing Addendum (Mistral AI, 2026)](https://legal.mistral.ai/terms/data-processing-addendum)
- [Commercial Terms of Service (Mistral AI, 2026)](https://legal.mistral.ai/terms/commercial-terms-of-service/)
- [Privacy Policy (Mistral AI)](https://legal.mistral.ai/terms/privacy-policy/)
- [Zero data retention (Mistral AI)](https://docs.mistral.ai/admin/monitor-comply/zero-data-retention)
- [Data Governance súgó (Mistral AI)](https://help.mistral.ai/en/collections/789667-data-governance)
- [Pharia Government Assistant (Aleph Alpha)](https://docs.aleph-alpha.com/verticals/pga.html)
- [AI Endpoints (OVHcloud)](https://www.ovhcloud.com/en/public-cloud/ai-endpoints/)
- [Tanúsítványok (STACKIT)](https://stackit.com/en/why-stackit/benefits/certificates)
- [AI Model Hub, Data Handling (IONOS)](https://docs.ionos.com/cloud/ai/ai-model-hub/governance-and-compliance/data-handling)
- [March 20 ChatGPT outage: Here's what happened (OpenAI, 2023)](https://openai.com/index/march-20-chatgpt-outage/)
- [Mixpanel incident (OpenAI, 2025)](https://openai.com/index/mixpanel-incident/)
- [DeepSeek nyilvános adatbázis (Wiz Research, biztonsági cég jelentése)](https://www.wiz.io/blog/wiz-research-uncovers-exposed-deepseek-database-leak)
- [Recommendations on hosting sensitive information systems in the cloud (ANSSI)](https://messervices.cyber.gouv.fr/documents-guides/anssi_Recommendations%20on%20hosting%20sensitive%20IS%20in%20the%20cloud.pdf)
- [OWASP Top 10 for LLM Applications 2025 (OWASP, 2025)](https://genai.owasp.org/resource/owasp-top-10-for-llm-applications-2025/)
- [CCBE guide on the use of generative AI by lawyers (CCBE, 2025)](https://www.ccbe.eu/fileadmin/speciality_distribution/public/documents/IT_LAW/ITL_Guides_recommendations/EN_ITL_20251002_CCBE-guide-on-the-use-of-the-use-of-generative-AI-for-lawyers.pdf)
- [A Garante 755/2024. sz. határozata az OpenAI ügyében (Garante per la protezione dei dati personali, 2024)](https://www.garanteprivacy.it/home/docweb/-/docweb-display/docweb/10085432)
- [A római bíróság 4153/2026. sz. ítélete a határozat megsemmisítéséről (Tribunale di Roma, 2026, egyetemi tárhelyen)](https://dei.web.uniroma1.it/sites/default/files/allegati/2026-05/Trib_Roma_OpenAI_Garante_2026.pdf)
