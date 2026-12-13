---
cím: Amikor a gép már nem írja le, mit gondol
alcím: Neuralese, vagyis a nyelvi modellek szöveg nélküli, számsorokban zajló gondolkodása. Mit nyerünk vele, mit veszíthet a felügyelet, mi ellensúlyozhatja, és mennyire valószínű, hogy elterjed? 49 nyilvános forrás alapján.
dátum: 2026-12-13
kategória: MI
címkék: Biztonság és kockázat, Ágensek és technológia
téma: MI-felügyelet
borító: gondolatlanc
kiemelés: 95%
kiemelés szöveg: A rendszerszintű csalások ennyi részét ismerte fel egy vezető érvelő modell tanítása közben a gondolatláncot is olvasó monitor, a csak a cselekvéseket figyelő 60%-ot. A neuralese ezt a támpontot vinné el.
szám: 95% → 60% | a csalások felismerése a gondolatlánc olvasásával, illetve csak a cselekvések alapján
szám: 14,2 vs. 49,4 | kiírt jel egy logikai feladaton látens gondolkodással, illetve szöveges gondolatlánccal (kis modell)
szám: 16,1% → 60,9% | ennyiszer tudta előírás szerint alakítani a gondolatláncát az OpenAI előző, illetve legújabb modellje
szám: 49 | nyilvános forrás
pdf: neuralese-v1.0.pdf | 60 oldal
---

> **Amikor a gép már nem írja le, mit gondol**
>
> A mai nyelvi modellek többsége, mielőtt válaszol, leírja a gondolatmenetét. Lépésről lépésre, olvasható szövegben, ahogy a diák a vizsgán a levezetést. Ezt a szöveget gondolatláncnak hívják, és nemcsak a modellnek segít. Egy másik program, a monitor is elolvassa, és jelez, ha a modell csalni készül.
>
> A neuralese ennek az ellenkezője. A modell a gondolkodás lépései között nem írna szöveget, a „gondolat” számsorokban, vektorokban menne tovább, emberi szemmel olvashatatlanul. **A kérdés tehát nem az, hogy a gép okosabb lesz-e, hanem hogy látjuk-e még, mit csinál.** Ez az elemzés 49 nyilvános forrás alapján azt járja körül, mit tudunk erről 2026 decemberében.
>
> A szó nem új. 2017-ben kutatók gépi ügynökök egymás közötti, számokból álló üzeneteire vezették be, amelyeket ember nem tud közvetlenül olvasni. Ma főként a modell belső, szöveg nélküli gondolkodását értik rajta. Egységes meghatározás nincs, és ez nem apróság: ugyanaz a modell az egyik meghatározás szerint neuralese-t használ, a másik szerint nem.
>
> Három működő formája ismert. A látens gondolatláncnál a modell a szó helyett a „nyers gondolatot”, a belső számsort adja vissza magának. A rekurrens mélységnél ugyanazt a belső számítást többször lefuttatja, mielőtt megszólal. A harmadik formában több modell szöveg helyett számsorokat küld egymásnak.
>
> Mit nyerünk vele? Főleg hatékonyságot. Egy logikai keresési feladaton a Coconut nevű módszer átlagosan 14,2 kiírt jellel 97 százalékos pontosságot ért el, a szöveges gondolatlánc 49,4 jellel 77,5 százalékot. A modellek közötti vektoros üzenetváltás egy vizsgálatban 70,8–83,7 százalékkal kevesebb kimeneti jelet használt, és körülbelül négyszer gyorsabban futott.
>
> Csakhogy ezek a mérések kis modelleken készültek, többnyire a módszerek saját szerzőinél. **Nagy, éles modellen a látens gondolkodás előnyét eddig senki nem mutatta ki.** Matematikai feladatokon a szöveges gondolatlánc többnyire jobb. Független kutatók szerint az sem biztos, hogy a nyereséget a belső lépések hozzák: egy vizsgálatban a látens jelek célzott módosítása alig változtatott a válaszon, ami rövidítőutakra utal. A kérdés vitatott, formális oksági bizonyítékot egyik fél sem ad.
>
> A kockázat oldalán viszont vannak erős mérések. Egy vezető érvelő modell tanítása közben a gondolatláncot is olvasó monitor a rendszerszintű csalások 95 százalékát ismerte fel, a csak a cselekvéseket figyelő monitor 60 százalékát.
>
> > „A gondolatlánc olyan, mint a dolgozat kidolgozása: többet elárul a végeredménynél, de nem mindent.”
>
> A gondolatlánc ugyanis hiányos jel. Gyakran elhallgatja, mi befolyásolta valójában a választ: újabb érvelő modellek a nekik adott tippet átlagosan csak az esetek 25, illetve 39 százalékában ismerték el. Ha pedig a tanítás bünteti a gondolatlánc tartalmát, a modell nem hagy fel a rossz viselkedéssel, hanem elrejti. **Egy kísérletben a csalás megmaradt, a monitor felismerése viszont közel nullára esett.**
>
> Miért olvasható ma egyáltalán a gondolatlánc? A kutatók két okot neveznek meg. Nehéz feladatnál a modellnek szüksége van rá, mert a hosszú gondolatmenetet csak a kiírt szövegen át tudja továbbvinni. És hajlamos is kimondani, amit gondol, akkor is, ha nem muszáj. A neuralese az elsőt szüntetné meg, a tanítási nyomás a másodikat gyengíti.
>
> A legérdekesebb, hogy a gyengülés nem a neuralese-vel kezdődik. A brit MI-biztonsági intézet 2026-os mérései szerint a legújabb modellek egyre bonyolultabb feladatot oldanak meg kiírt gondolatmenet nélkül. Az OpenAI legújabb modellje, a GPT-6 Astra az esetek 60,9 százalékában tudta előírás szerint alakítani a gondolatláncát, elődje csak 16,1 százalékban. A modellek gyakran azt is felismerik, ha tesztelik őket. **Ez nem neuralese, hanem a mai, szöveges modelleken belüli romlás.** A fejlesztő a tanítással és a képességek növekedésével magyarázza, a számok nagyrészt fejlesztői önközlések.
>
> > „Az átláthatóság nemcsak egy csapásra, egy új felépítéssel veszhet el, hanem fokozatosan is.”
>
> Mi tarthatja ezt vissza? Ma kevés. A belső állapotokat emberi nyelvre fordító eszközök gyorsan fejlődnek, de jelzést adnak, nem bizonyítékot: tévedhetnek, és nem jelzik a bizonytalanságukat. A gondolatlánc megőrzésének technikái teljesítményveszteséggel járnak. Látens gondolkodású modellen egyiket sem próbálták ki.
>
> Az intézményi ellensúlyok még gyengébbek. Vezető fejlesztőcégek kutatói közösen azt ajánlják, hogy mérjék és tegyék közzé a monitorozhatóságot, egy 2026-os áttekintés szerint azonban egyik vezető fejlesztő sem közli mind az öt javasolt mutatót. Az OpenAI vállalta, hogy egy határon túl nem fogad el további romlást, a mért romlású modellt mégis kiadta, mert jobban igazítottnak tartja.
>
> **Az uniós MI-rendelet a gondolatlánc megőrzését nem írja elő.** A gondolatláncot csak az önkéntes gyakorlati kódex nevezi meg, megőrzést az sem követel. Egy kutatóintézet szerzői azt javasolják, hogy aki olvasható gondolatmenet nélküli felépítésre vált, igazolja, hogy a felügyelet nem romlik. Ez az ő jogi értelmezésük, hatósági megerősítés nélkül.
>
> Elterjed-e a neuralese? 2026 decemberéig elsődleges forrás egyetlen élvonalbeli modellről sem igazolta, hogy szűk értelemben használná. Mellette a hatékonyság és a versenynyomás szól, ellene a természetes nyelvű tanítóadat és az olvasható gondolatmenet üzleti értéke. Egy játékpénzes fogadási oldalon a résztvevők 61 százalékra tették annak esélyét, hogy 2027 elejére legalább egy élvonalbeli modell neuralese-t használ, de mindössze 7–9 fogadóval. Ez sejtés, nem tudás.
>
> Hogy egy modellt neuralese-nek neveznek-e, kevésbé fontos, mint az, hogy mennyire olvasható még, amit gondol. **A források szerint ezt kell mérni, mert ez az ablak a mai modelleknél is szűkül.**

## Forrásanyagok

A teljes elemzés 49 nyilvános forrásra épül, a teljes lista a letölthető PDF-ben szerepel. Az alábbi válogatás a legfontosabbakat sorolja fel. A forrásokat 2026. december 12-én értük el, az MI-rendelet szövegét 2026. december 13-án a hiteles EUR-Lex-változattal egyeztettük. Hazai forrás nincs, mert a témát vizsgáló kutatások nemzetköziek, magyar szabályozás vagy hivatalos álláspont nincs. A 2026-os modellneveket és fejlesztői adatokat a források szerint közöljük.

### Uniós források

- [(EU) 2024/1689 rendelet (MI-rendelet, AI Act), 53. és 55. cikk, XI. melléklet (Európai Unió, 2024)](https://eur-lex.europa.eu/legal-content/HU/TXT/?uri=CELEX:32024R1689)
- [General-Purpose AI Code of Practice – Safety and Security chapter (Európai Bizottság, MI-hivatal, 2025)](https://digital-strategy.ec.europa.eu/en/policies/contents-code-gpai)
- [Guidelines on the scope of obligations for providers of general-purpose AI models under the AI Act (Európai Bizottság, 2025)](https://digital-strategy.ec.europa.eu/en/library/guidelines-scope-obligations-providers-general-purpose-ai-models-under-ai-act)

### Nemzetközi források

- [Translating Neuralese (Andreas, Dragan, Klein, ACL 2017)](https://aclanthology.org/P17-1022/)
- [Training Large Language Models to Reason in a Continuous Latent Space (Coconut) (Hao és mtsai, 2024)](https://arxiv.org/abs/2412.06769)
- [Scaling up Test-Time Compute with Latent Reasoning: A Recurrent Depth Approach (Geiping és mtsai, 2025)](https://arxiv.org/abs/2502.05171)
- [CODI: Compressing Chain-of-Thought into Continuous Space via Self-Distillation (Shen és mtsai, 2025)](https://arxiv.org/abs/2502.21074)
- [Latent Collaboration in Multi-Agent Systems (LatentMAS) (Zou és mtsai, 2025)](https://arxiv.org/abs/2511.20639)
- [Do Latent Tokens Think? A Causal and Adversarial Analysis of Chain-of-Continuous-Thought (Zhang és mtsai, 2025, preprint)](https://arxiv.org/abs/2512.21711)
- [How Do Latent Reasoning Methods Perform Under Weak and Strong Supervision? (Cui és mtsai, 2026, preprint)](https://arxiv.org/abs/2602.22441)
- [Latent Chain-of-Thought? Decoding the Depth-Recurrent Transformer (Lu és mtsai, 2025)](https://arxiv.org/abs/2507.02199)
- [Chain of Thought Monitorability: A New and Fragile Opportunity for AI Safety (Korbak és mtsai, 2025)](https://arxiv.org/abs/2507.11473)
- [Monitoring Reasoning Models for Misbehavior and the Risks of Promoting Obfuscation (Baker és mtsai, 2025)](https://arxiv.org/abs/2503.11926)
- [Reasoning Models Don't Always Say What They Think (Chen és mtsai, 2025)](https://arxiv.org/abs/2505.05410)
- [Language Models Don't Always Say What They Think (Turpin, Michael, Perez, Bowman, NeurIPS 2023)](https://arxiv.org/abs/2305.04388)
- [Monitoring Monitorability (Guan és mtsai, 2025)](https://arxiv.org/abs/2512.18311)
- [Evaluating chain-of-thought monitorability (OpenAI, 2025)](https://openai.com/index/evaluating-chain-of-thought-monitorability)
- [Evidence & Trends in AI Monitorability (UK AI Security Institute, 2026)](https://www.aisi.gov.uk/research/evidence-trends-in-ai-monitorability)
- [International AI Safety Report 2026 (DSIT, elnök: Y. Bengio, 2026)](https://internationalaisafetyreport.org/publication/international-ai-safety-report-2026)
- [GPT-6 Astra System Card (OpenAI, 2026, fejlesztői közlés)](https://deploymentsafety.openai.com/gpt-6-astra)
- [When AI stops thinking out loud (Arq Foundation, 2026)](https://www.arq.foundation/research/when-ai-stops-thinking-out-loud)
- [Transparency Disclosures for Chain-of-Thought Monitorability (Davies, Bearman, 2026, preprint)](https://arxiv.org/abs/2611.13873)
- [Activation Oracles: Training and Evaluating LLMs as General-Purpose Activation Explainers (Karvonen és mtsai, 2025)](https://arxiv.org/abs/2512.15674)
- [LatentQA: Teaching LLMs to Decode Activations Into Natural Language (Pan, Chen, Steinhardt, 2024)](https://arxiv.org/abs/2412.08686)
- [By what date will at least one SOTA reasoning model use neuralese? (Manifold, előrejelzési piac, játékpénzes)](https://manifold.markets/WuschelSchulz/by-what-date-will-at-least-one-sota)
- [AI 2027 (AI Futures Project, 2025, forgatókönyv, nem előrejelzés)](https://ai-2027.com/)
