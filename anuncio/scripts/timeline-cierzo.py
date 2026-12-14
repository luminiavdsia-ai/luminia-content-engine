# Coloca cada frase de la voz (scripts/vo/k*.json) en el tiempo del vídeo de Cierzo → src/timeline/cierzo.json
# 96 BPM: un compás = 2,5 s; el amanecer cae en 7,5 s (G).
import json, os
V = os.path.join(os.path.dirname(__file__), 'vo') + '/'
OUT = os.path.join(os.path.dirname(__file__), '..', 'src', 'timeline', 'cierzo.json')
tl = {"total": 23.0, "bpm": 96, "grid": 7.5, "clips": [
    {"id": "k1", "file": "k1", "at": 0.30},
    {"id": "k2", "file": "k2", "at": 2.00},
    {"id": "k3", "file": "k3", "at": 5.30},
    {"id": "k4", "file": "k4", "at": 8.30},
    {"id": "k5", "file": "k5", "at": 11.00},
    {"id": "k6", "file": "k6", "at": 13.50},
    {"id": "k7", "file": "k7", "at": 16.45},
    {"id": "k8", "file": "k8", "at": 17.95},
]}
for c in tl['clips']:
    d = json.load(open(V + c['file'] + '.json'))
    c['from'], c['to'] = 0, 99
    c['words'] = [{"w": w, "t": round(c['at'] + o, 3), "e": round(c['at'] + o + du, 3)} for w, o, du in d['words']]
    print(c['id'], c['at'], '→', c['words'][-1]['e'], ' '.join(w['w'] for w in c['words']))
json.dump(tl, open(OUT, 'w'), ensure_ascii=False, indent=1)
