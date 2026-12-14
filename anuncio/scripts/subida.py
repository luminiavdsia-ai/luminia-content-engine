# Mide si una frase sube al final (pregunta): imprime final/medio. Uso: python3 subida.py fichero.wav
import wave, array, statistics, sys
w=wave.open(sys.argv[1]); sr=w.getframerate(); a=array.array('h',w.readframes(w.getnframes()))
x=[(a[i]+a[i+1])/65536 for i in range(0,len(a),8)]; sr//=4; N=512; v=[]
for s in range(0,len(x)-N,int(sr*0.03)):
    fr=x[s:s+N]; e=sum(q*q for q in fr)
    if e/N<0.0006: continue
    best,bk=0,0
    for k in range(sr//340, sr//70):
        c=sum(fr[i]*fr[i+k] for i in range(N-k))
        if c>best: best,bk=c,k
    if best>0.35*e: v.append(sr/bk)
n=len(v); med=statistics.median(v[n//3:2*n//3]); fin=statistics.median(v[-max(1,n//5):])
print(round(fin/med,2))
