# Coloca las frases de la voz (scripts/vo/<id>.json) en el tiempo del vídeo → src/timeline/<nombre>.json
# Uso: python3 scripts/timeline.py <nombre> <total> <bpm> <musica> <inicio_musica> id@segundo id@segundo ...
import json, os, sys
V = os.path.join(os.path.dirname(__file__), 'vo') + '/'
nombre, total, bpm, musica, ini = sys.argv[1], float(sys.argv[2]), float(sys.argv[3]), sys.argv[4], float(sys.argv[5])
tl = {"total": total, "bpm": bpm, "bar": 240 / bpm, "music": musica, "musicFrom": ini, "clips": []}
for par in sys.argv[6:]:
    i, at = par.split('@'); at = float(at)
    d = json.load(open(V + i + '.json'))
    tl['clips'].append({"id": i, "file": i, "at": at, "from": 0, "to": 99,
        "words": [{"w": w, "t": round(at + o, 3), "e": round(at + o + du, 3)} for w, o, du in d['words']]})
    print(i, at, '→', tl['clips'][-1]['words'][-1]['e'], ' '.join(w['w'] for w in tl['clips'][-1]['words']))
json.dump(tl, open(os.path.join(os.path.dirname(__file__), '..', 'src', 'timeline', nombre + '.json'), 'w'), ensure_ascii=False, indent=1)
