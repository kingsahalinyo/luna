"""Checks the episode data before it is imported into Unreal DataTables.

Run: python3 Tools/validate_content.py
Exits non-zero on any problem, so it can gate CI.
"""
import json, pathlib, re, sys

DATA = pathlib.Path(__file__).resolve().parent.parent / "Content" / "Data"
TRUSTED = ("science.nasa.gov", "spaceplace.nasa.gov", "www.esa.int", "www.iau.org", "iauarchive.eso.org")
SPEAKERS = {"Luna", "Nova", "Orbit", "Cosmo"}
errors = []

def load(name):
    return json.loads((DATA / name).read_text(encoding="utf-8"))

objectives, discoveries, questions = load("DT_Objectives.json"), load("DT_Discoveries.json"), load("DT_ReportQuestions.json")
disc_ids = {d["Name"] for d in discoveries}

for table in (objectives, discoveries, questions):
    names = [r["Name"] for r in table]
    if len(names) != len(set(names)):
        errors.append(f"duplicate row names: {sorted(n for n in names if names.count(n) > 1)}")

for ep in range(1, 6):
    rows = sorted((o for o in objectives if o["EpisodeId"] == f"E{ep}"), key=lambda o: o["Order"])
    if [o["Order"] for o in rows] != [1, 2, 3, 4, 5]:
        errors.append(f"E{ep}: expected objectives ordered 1..5, got {[o['Order'] for o in rows]}")

for o in objectives:
    for field in ("Title", "Task", "StoryLine", "Hint"):
        if not o[field].strip():
            errors.append(f"{o['Name']}: empty {field}")
    if o["Speaker"] not in SPEAKERS:
        errors.append(f"{o['Name']}: unknown speaker {o['Speaker']}")
    if o["UnlocksDiscovery"] not in disc_ids:
        errors.append(f"{o['Name']}: discovery {o['UnlocksDiscovery']} missing")

for d in discoveries:
    url = d["SourceUrl"]
    if not url.startswith("https://") or not any(f"//{h}/" in url for h in TRUSTED):
        errors.append(f"{d['Name']}: source is not a trusted astronomy body: {url}")
    if len(d["Fact"]) > 260:
        errors.append(f"{d['Name']}: fact is {len(d['Fact'])} characters; keep under 260 for young readers")

for q in questions:
    if not 0 <= q["CorrectIndex"] < len(q["Options"]):
        errors.append(f"{q['Name']}: CorrectIndex out of range")
    if len(q["Options"]) < 2:
        errors.append(f"{q['Name']}: needs at least two options")

# Safety rule from the brief: the telescope episode must keep its Sun warning.
if not any(re.search(r"never aim a telescope at the Sun", d["Fact"], re.I) for d in discoveries if d["EpisodeId"] == "E5"):
    errors.append("E5: the never-aim-at-the-Sun safety fact is missing")

print(f"{len(objectives)} objectives, {len(discoveries)} discoveries, {len(questions)} report questions")
if errors:
    print("\n".join("FAIL " + e for e in errors))
    sys.exit(1)
print("All content checks passed")
