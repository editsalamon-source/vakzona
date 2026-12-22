"""Az elemzések hallgatható változata: src/content/hang/<slug>.txt → public/elemzesek/<slug>/<slug>-hang.mp3

A szövegfájl első sora `hangok: Kore, Charon` (az A és a B hang, Google Chirp 3 HD), utána üres sorral
elválasztott bekezdések `A:` vagy `B:` kezdettel. A Chirp a helyes írásmódú magyar szöveget ejti a legszebben
(a Noémira hangolt átírást nem, 2026-12-22-i próba), ezért csak az idegen nevek kiejtése van átírva:
scripts/hang-kiejtes.json. A hangot a chirp-hang skill kéri le és naplózza (fizetős!).
A már kész bekezdések az Elemzés/_hang/ gyorsítótárból jönnek, újra nem kell fizetni értük.

  python scripts/hang.py --becsles [slug …]      karakterszám és ár, hangosítás nélkül
  python scripts/hang.py --mutat slug            az átírt szöveg eltérései
  python scripts/hang.py slug [slug …]           hangosítás (a .md fejlécébe a `hang:` sort is beírja)
"""
import hashlib, json, re, subprocess, sys
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

GYOKER = Path(__file__).resolve().parent.parent
SKILL = Path.home() / ".claude/skills"
sys.path.insert(0, str(SKILL / "chirp-hang/scripts"))
from chirp import szintezis, havi_felhasznalas, AR_PER_M, INGYENES  # noqa: E402

TEMPO = 0.95
GYORSITAS = 1.2  # utólag, ffmpeggel (ingyen, a hangmagasság marad), a felhasználó kérésére, 2026-12-22
SZUNET = 0.45  # mp két bekezdés között
CACHE = GYOKER / "Elemzés/_hang"
SZOTAR = json.loads((GYOKER / "scripts/hang-kiejtes.json").read_text(encoding="utf-8"))


def kiejtes(szoveg):
    for irva, mondva in SZOTAR.items():
        szoveg = re.sub(rf"(?<!\w){re.escape(irva)}(?!\w)", mondva, szoveg)
    return szoveg


def beolvas(slug):
    fej, *bek = [b.strip() for b in (GYOKER / f"src/content/hang/{slug}.txt").read_text(encoding="utf-8").split("\n\n") if b.strip()]
    hang = dict(zip("AB", [f"hu-HU-Chirp3-HD-{h.strip()}" for h in fej.split(":", 1)[1].split(",")]))
    return [(hang[b[0]], b[2:].strip()) for b in bek]


def fajl(hang, mondott):
    return CACHE / (hashlib.sha1(f"{hang}|{TEMPO}|{mondott}".encode()).hexdigest()[:16] + ".mp3")


def keszit(slug):
    reszek = [(h, kiejtes(t)) for h, t in beolvas(slug)]

    def egy(r):
        f = fajl(*r)
        if not f.exists():
            tmp = f.with_suffix(".tmp")
            szintezis(r[1], tmp, r[0], TEMPO, f"vakzona hang {slug}")
            tmp.replace(f)
        return f
    with ThreadPoolExecutor(6) as p:
        fajlok = list(p.map(egy, reszek))
    ki = GYOKER / f"public/elemzesek/{slug}/{slug}-hang.mp3"
    ki.parent.mkdir(parents=True, exist_ok=True)
    be = [x for f in fajlok for x in ("-i", str(f))]
    # a két hang egyforma hangerőre, bekezdésenként rövid szünettel
    szuro = "".join(f"[{i}:a]loudnorm=I=-17:TP=-2:LRA=11,aresample=24000,atempo={GYORSITAS},apad=pad_dur={SZUNET}[a{i}];" for i in range(len(fajlok)))
    szuro += "".join(f"[a{i}]" for i in range(len(fajlok))) + f"concat=n={len(fajlok)}:v=0:a=1[k]"
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", *be, "-filter_complex", szuro, "-map", "[k]", "-ac", "1",
                    "-b:a", "64k", "-metadata", "artist=Vakzóna", "-metadata", f"title={slug}", str(ki)], check=True)
    mp = float(subprocess.check_output(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(ki)]))
    ido = f"{int(mp // 60)}:{int(mp % 60):02d}"
    md = GYOKER / f"src/content/elemzesek/{slug}.md"
    t = md.read_text(encoding="utf-8")
    t = re.sub(r"^hang: .*\n", "", t, flags=re.M)
    md.write_text(t.replace("\n---\n", f"\nhang: {ki.name} | {ido}\n---\n", 1), encoding="utf-8", newline="\n")
    return f"{slug}: {ido}, {ki.stat().st_size / 1e6:.1f} MB"


def main():
    sys.stdout.reconfigure(encoding="utf-8")
    CACHE.mkdir(parents=True, exist_ok=True)
    kapcsolo = [a for a in sys.argv[1:] if a.startswith("--")]
    slugok = [a for a in sys.argv[1:] if not a.startswith("--")] or [f.stem for f in sorted((GYOKER / "src/content/hang").glob("*.txt"))]
    if "--mutat" in kapcsolo:
        for s in slugok:
            for _, t in beolvas(s):
                a, b = t.split(), kiejtes(t).split()
                print(s, "|", " ".join(x for x in b if x not in a))
        return
    if "--becsles" in kapcsolo:
        uj = 0
        for s in slugok:
            r = [(h, kiejtes(t)) for h, t in beolvas(s)]
            n = sum(len(m) for h, m in r if not fajl(h, m).exists())
            uj += n
            print(f"{s}: {sum(len(m) for _, m in r)} karakter, ebből új {n}")
        fizetos = max(0, uj - max(0, INGYENES - havi_felhasznalas()))
        print(f"Új összesen: {uj} karakter, fizetős: {fizetos}, kb. {fizetos / 1e6 * AR_PER_M:.2f} USD")
        return
    if not [a for a in sys.argv[1:] if not a.startswith("--")]:
        sys.exit(__doc__)
    for s in slugok:
        print(keszit(s), flush=True)


if __name__ == "__main__":
    main()
