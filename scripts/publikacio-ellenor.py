"""Egy vagy több publikáció formai és számellenőrzése az elemzés fejezeteivel szemben.
Használat: python scripts/publikacio-ellenor.py <slug> [<slug> …] | --mind"""
import glob, os, re, subprocess, sys

sys.stdout.reconfigure(encoding="utf-8")
os.chdir(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
TILTOTT = r"helykitöltő|ellenőrizendő|jóváhagyás|munkaverzió|\btervezet\b|nem ellenőriz|MEG-\d|\[[A-ZÁÉÍÓÖŐÚÜŰ0-9]{2,}-[^\]]*\]|\d+\. fejezet"


def olvas(ut):
    return open(ut, encoding="utf-8").read().replace("\r\n", "\n")


slugs = sys.argv[1:]
if slugs == ["--mind"]:
    slugs = [os.path.basename(p)[:-3] for p in sorted(glob.glob("src/content/elemzesek/*.md"))]
for slug in slugs:
    ut = f"src/content/elemzesek/{slug}.md"
    s = olvas(ut)
    fej, test = s[4:].split("\n---\n", 1)
    cikk, _, forras = test.partition("\n## Forrásanyagok")
    print(f"\n== {slug}: {len(cikk.split())} szó, {len(re.findall(r'^## ', cikk, re.M))} szakasz, "
          f"{len(re.findall(r'^[|][-: |]+[|]$', cikk, re.M))} táblázat, {forras.count('](http')} forrás")
    if not re.match(r"\s*> \*\*A lényeg röviden\*\*", cikk):
        print("  ! nincs „A lényeg röviden” doboz az elején")
    if not forras:
        print("  ! nincs Forrásanyagok szakasz")
    for nev, minta in (("pontosvessző", ";"), ("hosszú gondolatjel", "—"), ("tiltott szöveg", TILTOTT)):
        for m in re.finditer(minta, cikk, re.I if nev == "tiltott szöveg" else 0):
            print(f"  ! {nev}: …{cikk[max(0, m.start() - 40):m.end() + 30]!r}")
    for m in re.findall(r"\]\((/[^)#]+)", cikk):
        if m.startswith("/elemzesek/") and "." in m:
            if not os.path.exists("public" + m):
                print("  ! hiányzó kép vagy fájl:", m)
        elif m.startswith("/elemzesek/") and not os.path.exists("src/content" + m + ".md"):
            print("  ! hibás belső link:", m)
    try:
        regi = subprocess.run(["git", "show", f"HEAD:{ut}"], capture_output=True, check=True).stdout.decode("utf-8")
        elveszett = set(re.findall(r"\]\((http\S+)\)", regi)) - set(re.findall(r"\]\((http\S+)\)", s))
        for e in sorted(elveszett):
            print("  ! kimaradt korábbi forrás:", e)
    except subprocess.CalledProcessError:
        pass
    alap = " ".join(olvas(p) for p in glob.glob(f"Elemzés/{slug}/fejezetek/*.md"))
    alap = re.sub(r"(?<=\d)[ \u00a0\u202f](?=\d{3}\b)", "", alap)
    c = re.sub(r"(?<=\d)[ \u00a0\u202f](?=\d{3}\b)", "", re.sub(r"\]\([^)]*\)", "]", cikk))
    hiany = [t for t in sorted(set(re.findall(r"\d+(?:[,.–×]\d+)*", c)))
             if not re.search(r"(?<![\d,])" + re.escape(t) + r"(?!\d|,\d)", alap)]
    if hiany:
        print("  ? nincs a fejezetekben:", ", ".join(hiany))
