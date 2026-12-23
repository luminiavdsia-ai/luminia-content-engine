O=tmp/bl/f; R="sh tmp/bl/r.sh"
for p in butaca sofa mesa aparador; do $R pieza=$p out=$O/$p- t=0.16,-1,0.72,1 nom=manana,nublado,tarde,noche w=1400 h=875 s=16; done
$R pieza=medidor out=$O/medidor- t=0.35 nom=dia w=1400 h=1050 s=20
D1=$(python3 -c "print(','.join(f'{i/39*.98+.02:.4f}' for i in range(0,40)))"); N1=$(python3 -c "print(','.join(f'{i:02d}' for i in range(40)))")
$R pieza=hero out=$O/d- t=$D1 nom=$N1 w=1600 h=1000 s=14
D2=$(python3 -c "print(','.join(f'{i/23*.98+.02:.4f}' for i in range(24)))"); N2=$(python3 -c "print(','.join(f'{i:02d}' for i in range(24)))")
$R pieza=hero out=$O/m- t=$D2 nom=$N2 w=780 h=1560 s=12
for c in bruma pizarra toxo avena; do $R pieza=butaca tela=$c out=$O/tela-$c- t=0.35 nom=dia w=1000 h=625 s=14; done
$R pieza=butaca out=$O/tela-mandarina- t=0.35 nom=dia w=1000 h=625 s=14
echo LOTE-FIN
