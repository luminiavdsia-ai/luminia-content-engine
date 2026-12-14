# Single source of truth for VO placement → src/timeline/{calma,intenso}.json (with absolute word times).
import json, os
V = os.path.join(os.path.dirname(__file__), 'vo') + '/'
OUT = os.path.join(os.path.dirname(__file__), '..', 'src', 'timeline') + '/'

def words(k, at, frm=0.0, to=99):
    d = json.load(open(V + k + '.json'))
    return [{"w": w, "t": round(at + o - frm, 3), "e": round(at + o + du - frm, 3)} for w, o, du in d['words'] if o >= frm - 0.01 and o < to]

calma = {"total": 36.0, "bpm": 90, "grid": 6.0, "clips": [
    {"id": "a1", "file": "a1_0", "at": 0.00, "from": 0, "to": 99},
    {"id": "a2", "file": "a2_1", "at": 3.55, "from": 0, "to": 99},
    {"id": "a3", "file": "a3_0", "at": 6.45, "from": 0, "to": 99},
    {"id": "a4a", "file": "a4_0", "at": 13.95, "from": 0.0, "to": 2.40},
    {"id": "a4b", "file": "a4_0", "at": 16.717 - 3.02 + 2.85, "from": 2.85, "to": 4.15},
    {"id": "a4c", "file": "a4_0", "at": 19.383 - 4.76 + 4.60, "from": 4.60, "to": 6.10},
    {"id": "a5", "file": "a5_0", "at": 22.15, "from": 0, "to": 99},
    {"id": "a6", "file": "a6r_3", "at": 27.45, "from": 0, "to": 99},
    {"id": "a7", "file": "a7r_2", "at": 31.55, "from": 0, "to": 99},
]}
intenso = {"total": 29.5, "bpm": 120, "grid": 0.5, "clips": [
    {"id": "b1", "file": "b1_1", "at": 0.00, "from": 0, "to": 99},
    {"id": "b2", "file": "b2_3", "at": 1.80, "from": 0, "to": 99},
    {"id": "b3", "file": "b3r_0", "at": 4.5 - 0.29, "from": 0, "to": 99},
    {"id": "b4", "file": "b4r_0", "at": 6.5 - 0.31, "from": 0, "to": 99},
    {"id": "b5", "file": "b5r_0", "at": 8.5 - 0.35, "from": 0, "to": 99},
    {"id": "b6", "file": "b6r_0", "at": 10.5 - 0.35, "from": 0, "to": 99},
    {"id": "b7", "file": "b7_1", "at": 12.55, "from": 0, "to": 99},
    {"id": "b8", "file": "b8_2", "at": 15.55, "from": 0, "to": 99},
    {"id": "b9", "file": "b9_1", "at": 22.85, "from": 0, "to": 99},
    {"id": "b10", "file": "b10r_0", "at": 26.45, "from": 0, "to": 99},
]}

BAR_N = 2.5  # 96 BPM
noche = {"total": 34.5, "bpm": 96, "grid": 7.5, "clips": [
    {"id": "c1", "file": "c1_2", "at": 0.30, "from": 0, "to": 99},
    {"id": "c2", "file": "c2_0", "at": 2.50, "from": 0, "to": 99},
    {"id": "c3", "file": "c3_0", "at": 5.15, "from": 0, "to": 99},
    {"id": "c4", "file": "c4_0", "at": 7.60, "from": 0, "to": 99},
    {"id": "c5a", "file": "c5_1", "at": 12.60, "from": 0.0, "to": 1.70},
    {"id": "c5b", "file": "c5_1", "at": 15.10 - 2.44 + 2.30, "from": 2.30, "to": 3.75},
    {"id": "c5c", "file": "c5_1", "at": 17.60 - 4.47 + 4.35, "from": 4.35, "to": 5.95},
    {"id": "c6", "file": "c6_0", "at": 20.10, "from": 0, "to": 99},
    {"id": "c7", "file": "c7_0", "at": 25.15, "from": 0, "to": 99},
    {"id": "c8", "file": "a7r_2", "at": 29.10, "from": 0, "to": 99},
]}
BAR_C = 240 / 130  # 130 BPM
D = 4.75
copia = {"total": 28.5, "bpm": 130, "grid": D, "clips": [
    {"id": "d1", "file": "d1_1", "at": 0.00, "from": 0, "to": 99},
    {"id": "d2", "file": "d2_1", "at": 2.35, "from": 0, "to": 99},
    {"id": "d3", "file": "d3_2", "at": D - 0.10, "from": 0, "to": 99},
    {"id": "d4", "file": "d4_0", "at": D + BAR_C - 0.39, "from": 0, "to": 99},
    {"id": "d5", "file": "d5_0", "at": D + 2 * BAR_C - 0.10, "from": 0, "to": 99},
    {"id": "d6", "file": "d6_0", "at": D + 3 * BAR_C - 0.10, "from": 0, "to": 99},
    {"id": "d7a", "file": "d7_1", "at": D + 4 * BAR_C - 0.05, "from": 0.0, "to": 1.75},
    {"id": "d7b", "file": "d7_1", "at": D + 5 * BAR_C + 0.05 - 2.18 + 2.0, "from": 2.0, "to": 3.8},
    {"id": "d7c", "file": "d7_1", "at": D + 6 * BAR_C + 0.05 - 4.22 + 4.05, "from": 4.05, "to": 5.6},
    {"id": "d9", "file": "d9_0", "at": D + 7 * BAR_C - 0.07, "from": 0, "to": 99},
    {"id": "d8", "file": "d8_2", "at": D + 9 * BAR_C + 0.14, "from": 0, "to": 99},
    {"id": "d10", "file": "b10r_0", "at": 25.25, "from": 0, "to": 99},
]}

for tl, name in ((calma, 'calma'), (intenso, 'intenso'), (noche, 'noche'), (copia, 'copia')):
    for c in tl['clips']:
        c['at'] = round(c['at'], 3)
        c['words'] = words(c['file'], c['at'], c['from'], c['to'])
    json.dump(tl, open(OUT + name + '.json', 'w'), ensure_ascii=False, indent=1)
print('timelines written')
