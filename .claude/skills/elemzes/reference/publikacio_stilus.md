# A publikáció (webes cikk) stílusa

Jóváhagyva 2026-12-24-én. Minta: `src/content/elemzesek/tuldolgoztatas.md` (előbb ezt olvasd el végig).

## Hol a helye?

Egy elemzés három mélységben jelenik meg, és a három nem ugyanazt mondja el:

1. **Hang** (`src/content/hang/<slug>.txt`): kedvcsináló, laikusnak egyszerű, elgondolkodtató, mesélő.
2. **Publikáció** (`src/content/elemzesek/<slug>.md`): tényszerű, tagolt, az elemzés fő adataival és érveivel.
3. **Teljes elemzés** (PDF, `Elemzés/<slug>/fejezetek/`): minden részlet, módszertan, összes megállapítás és forrás.

A publikáció az elemzés fejezeteiből készül, nem a hangból és nem a régi cikkből.

## Felépítés

- `> **A lényeg röviden**` doboz, benne 4–6 pontos felsorolás a fő eredményekkel, számokkal, a megszorítással együtt.
- 6–9 `##` szakasz, beszédes (gyakran kérdő) címmel, szükség szerint `###` alcímekkel. Az elemzés logikáját követik, nem a fejezetszámozást.
- Az elején, ahol kell, a fogalmak egy-két mondatos magyarázata. Szakszó csak magyarázattal.
- 2–4 táblázat ott, ahol összehasonlítás vagy számsor van (telefonon is férjen el: legfeljebb 3 oszlop, rövid cellák). Számoszlop: `--:`.
- Az elemzés meglévő ábrái a megfelelő helyen: `![leírás](/elemzesek/<slug>/kep.webp)`, a következő sorban `*ábrafelirat*`.
- A végén „Mennyire biztos mindez?” jellegű szakasz (az állítások és a bizonyíték ereje táblázatban, ha az elemzés ezt megadja), a nyitott kérdések, majd egy mondat arról, mit ad ehhez képest a teljes elemzés. Ha nincs letölthető PDF (nincs `pdf:` sor), ez a mondat kimarad.
- Utána `## Forrásanyagok`, a három kör szerint. A meglévő lista marad, és kiegészül minden olyan forrással, amelyet a szöveg újonnan használ (cím, kiadó, év, eredeti URL az elemzés forrásmellékletéből).

## Hangnem és nyelv

- Kb. 1600–2200 szó a Forrásanyagok nélkül. Rövid, 2–5 mondatos bekezdések.
- Tárgyilagos és világos. Nincs jelenetező nyitás, költői kérdéssor, kiemelt idézet, csattanó, kitalált példa. Ettől még érthető, érdekes szöveg, nem hivatali.
- Minden fontos állításnál kiderül, ki mérte, mikor, mekkora mintán, és mi korlátozza. Preprint, munkaanyag, sajtóközlés, önbevallás, céges közlés: a szövegben jelölve.
- Együttjárást nem írunk oknak. Az elemzés saját következtetését és javaslatát annak jelöljük.
- Félkövér csak a legfontosabb mondatokon, szakaszonként legfeljebb egy.
- Nincs pontosvessző, nincs gondolatjelhalmozás, nincs forráskód ([ESTAT-…]), MEG-szám vagy fejezetszám.
- Kész írás: nem szerepelhet benne tervezet, munkaverzió, ellenőrizendő, jóváhagyás, `[helykitöltő]`.
- Független: pártpolitikai állásfoglalás nincs.

## Tények

Csak az elemzésben szereplő tény, szám és név kerülhet bele, új kutatás nélkül. A számot a mértékegységével, évével és viszonyítási alapjával együtt vedd át. Kész szöveg után mondatonként vesd össze a fejezetekkel, majd:

`python scripts/publikacio-ellenor.py <slug>`

A „nincs a fejezetekben” szám lehet kerekítés vagy hiba: mindet nézd meg.

A fejléc sorai (`---` között) maradnak, kivéve, ha hibásak.
