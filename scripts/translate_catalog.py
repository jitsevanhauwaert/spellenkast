"""Maak vertaalvoorstellen voor uitsluitend openbare spelteksten.
Handmatig nagekeken vertalingen en bronvingerafdrukken worden nooit gewijzigd.
Geen Firebase-schrijfrechten of betalende vertaal-API nodig.
"""
import argparse
import hashlib
import json
import os
import re
import urllib.parse
import urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
FIELDS = ("beschrijving", "thema", "soort", "mechanismen", "regels")
LANGS = ("nl", "en", "fr")
MAX_LENGTH = {"beschrijving": 1000, "thema": 80, "soort": 60, "mechanismen": 200}

def read(name):
    return json.loads((ROOT / "data" / name).read_text(encoding="utf-8"))

def fingerprint(value):
    return hashlib.sha256(json.dumps(value, ensure_ascii=False, separators=(",", ":")).encode()).hexdigest()

def extract(g):
    """Alleen verwachte velden, nooit gebruikers-id, foto's of uitleengegevens."""
    nr = g.get("nr")
    if type(nr) is not int or nr <= 0 or nr > 2**53-1 or g.get("drink"):
        return None
    clean = {"nr": nr}
    for k in FIELDS:
        v = g.get(k)
        if k == "regels":
            if isinstance(v, list) and len(v) <= 12 and all(isinstance(t, str) and 0 < len(t) <= 400 for t in v):
                clean[k] = v
        elif isinstance(v, str) and v.strip() and len(v) <= MAX_LENGTH[k]:
            clean[k] = v
    return clean

def public_games():
    """De gedocumenteerde publieke collectie games, nooit kasten of gebruikersdata."""
    endpoint = "https://firestore.googleapis.com/v1/projects/spellenkast-e8fe4/databases/(default)/documents/games"
    token = ""
    for _ in range(20):
        params = [("pageSize", "200")]
        if token:
            params.append(("pageToken", token))
        with urllib.request.urlopen(endpoint + "?" + urllib.parse.urlencode(params), timeout=30) as resp:
            page = json.load(resp)
        for doc in page.get("documents", []):
            f = doc.get("fields", {})
            game = {}
            try:
                game["nr"] = int(f["nr"]["integerValue"])
            except (KeyError, ValueError, TypeError):
                continue
            if doc.get("name", "").split("/")[-1] != "g" + str(game["nr"]):
                continue
            game["drink"] = f.get("drink", {}).get("booleanValue", False)
            for k in FIELDS:
                if k == "regels":
                    vals = f.get(k, {}).get("arrayValue", {}).get("values", [])
                    if all(isinstance(v.get("stringValue"), str) for v in vals):
                        game[k] = [v["stringValue"] for v in vals]
                elif "stringValue" in f.get(k, {}):
                    game[k] = f[k]["stringValue"]
            yield game
        token = page.get("nextPageToken")
        if not token:
            return
    raise RuntimeError("Meer dan 4000 records: paginalimiet bereikt. Verhoog bewust na controle.")

def detect_source(text):
    from langdetect import detect_langs, DetectorFactory
    DetectorFactory.seed = 0
    if sum(c.isalpha() for c in text) < 40:
        return None
    try:
        lang = detect_langs(text)[0]
        return lang.lang if lang.lang in LANGS and lang.prob >= .90 else None
    except Exception:
        return None

class EngineError(RuntimeError):
    pass

class Argos:
    def __init__(self):
        # Oudere Nederlandse pakketten bevatten Stanza-modellen die niet met alle
        # recente Torch-versies laden. Gebruik de ingebouwde MiniSBD-alternatief.
        os.environ.setdefault("ARGOS_CHUNK_TYPE", "MINISBD")
        import argostranslate.package as packages
        import argostranslate.translate as translator
        self.translator = translator
        packages.update_package_index()
        options = packages.get_available_packages()
        # Via Engels waar geen rechtstreeks model beschikbaar is.
        for pair in (("nl","en"), ("en","nl"), ("fr","en"), ("en","fr")):
            pkg = next((p for p in options if (p.from_code,p.to_code)==pair),None)
            if pkg is None:
                raise RuntimeError("Vertaalmodel ontbreekt: "+str(pair))
            if not any((p.from_code,p.to_code)==pair for p in packages.get_installed_packages()):
                packages.install_from_path(pkg.download())
    def __call__(self, value, src, dest):
        try:
            return self.translator.translate(value, src, dest)
        except Exception as exc:
            raise EngineError("Vertaalmotor kon geen tekst verwerken") from exc

def valid(original, translated):
    # Getallen en aantallen in spelregels mogen niet veranderen. Verdachte resultaten overslaan.
    if isinstance(original, list):
        return isinstance(translated, list) and len(original)==len(translated) and all(valid(a,b) for a,b in zip(original, translated))
    return (isinstance(translated, str) and bool(translated.strip()) and len(translated) <= max(100, len(original)*4)
            and sorted(re.findall(r"\d+",original))==sorted(re.findall(r"\d+",translated)))

def suggestions(games, manual, sources, existing, detect, translator, limit=70):
    """Alleen nieuwe of gewijzigde afzonderlijke velden; laat gecontroleerde versies intact."""
    changed = 0
    uncertain = 0
    # Hergebruik gecontroleerde Nederlandse labels, ook voor nieuwe spellen.
    dictionary = {}
    for nr, langs in manual.items():
        for dest, vals in langs.items():
            for field in ("thema","soort","mechanismen"):
                h = sources.get(nr,{}).get(field)
                v = vals.get(field)
                if h and isinstance(v,str) and v.strip():
                    dictionary.setdefault((dest,field,h),v)
    for raw in games:
        g = extract(raw)
        if not g:
            continue
        nr = str(g["nr"])
        todo = []
        for field in FIELDS:
            value = g.get(field)
            if not value:
                continue
            h = fingerprint(value)
            for dest in LANGS:
                if sources.get(nr,{}).get(field)==h and manual.get(nr,{}).get(dest,{}).get(field):
                    continue
                old = existing.get(nr,{}).get(dest,{}).get(field,{})
                if old.get("bron")==h and valid(value,old.get("tekst")):
                    continue
                todo.append((field,value,h,dest))
        if not todo:
            continue
        sample = " ".join([g.get("beschrijving",""),*g.get("regels",[])])
        # Exact dezelfde gecontroleerde Nederlandse brontekst: die taal kennen we al.
        known_nl = any(sources.get(nr,{}).get(k)==fingerprint(g[k]) for k in ("beschrijving","regels") if g.get(k))
        src = "nl" if known_nl else detect(sample)
        if not src:
            uncertain += 1
            continue
        for field,value,h,dest in todo:
            if changed>=limit:
                return changed,uncertain
            if dest==src:
                continue
            try:
                checked = dictionary.get((dest,field,h)) if src=="nl" else None
                result = checked if checked is not None else ([translator(t,src,dest) for t in value] if isinstance(value,list) else translator(value,src,dest))
                if not valid(value,result):
                    continue
            except EngineError:
                raise
            except Exception:
                # Geen onbetrouwbare tekst of persoonsgegevens in de joblog.
                continue
            existing.setdefault(nr,{}).setdefault(dest,{})[field]={"bron":h,"tekst":result}
            changed += 1
    return changed,uncertain

def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--fixture",type=Path,help="Lokale JSON-testcatalogus i.p.v. Firebase")
    parser.add_argument("--limit",type=int,default=70)
    args = parser.parse_args()
    manual,sources,existing = (read(n) for n in ("vertalingen.json","vertaling-bronnen.json","auto-vertalingen.json"))
    games = json.loads(args.fixture.read_text()) if args.fixture else list(public_games())
    # Modellen pas installeren wanneer het eerste voorstel de vertaalmotor nodig heeft.
    engine = None
    def translate(s,a,b):
        nonlocal engine
        if engine is None:
            try:
                engine = Argos()
            except Exception as exc:
                raise EngineError("Vertaalmodel kon niet worden geïnstalleerd") from exc
        return engine(s,a,b)
    changed,uncertain=suggestions(games,manual,sources,existing,detect_source,translate,args.limit)
    print(f"{changed} nieuwe vertaalvoorstellen; {uncertain} spellen met onzekere brontaal overgeslagen.")
    if changed:
        (ROOT/"data"/"auto-vertalingen.json").write_text(json.dumps(existing,ensure_ascii=False,indent=2)+"\n",encoding="utf-8")
if __name__ == "__main__":
    main()
