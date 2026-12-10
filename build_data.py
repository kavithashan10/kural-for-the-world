"""Build kurals.json for Kural for the World from the tk120404 dataset (via @crrajaguru/thirukkural, MIT)."""
import json, sys
src = sys.argv[1]
k = json.load(open(f"{src}/thirukkural.json"))["kural"]
det = json.load(open(f"{src}/detail.json"))
books, chapters = [], []
for b in det[0]["section"]["detail"]:
    books.append({"n": b["number"], "ta": b["name"], "tr": b["transliteration"], "en": b["translation"]})
    for g in b["chapterGroup"]["detail"]:
        for c in g["chapters"]["detail"]:
            chapters.append({"n": c["number"], "ta": c["name"], "tr": c["transliteration"], "en": c["translation"],
                             "s": c["start"], "e": c["end"], "b": b["number"],
                             "g": {"ta": g["name"], "en": g["translation"]}})
kur = [{"n": x["Number"], "l1": x["Line1"], "l2": x["Line2"],
        "t1": x["transliteration1"], "t2": x["transliteration2"],
        "c": x["couplet"].replace(";", ";\n", 1), "x": x["explanation"], "mv": x["mv"]} for x in k]
assert len(kur) == 1330 and len(chapters) == 133, (len(kur), len(chapters))
json.dump({"books": books, "chapters": chapters, "kurals": kur}, open(sys.argv[2], "w"), ensure_ascii=False, separators=(",", ":"))
print("ok", len(kur), len(chapters))
