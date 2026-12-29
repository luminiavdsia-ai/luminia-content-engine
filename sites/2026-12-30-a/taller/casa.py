# Secuencia del hero. blender -b -P casa.py -- <escritorio|movil> <salida> [fotogramas a,b,c] [muestras] [porcentaje]
import sys, os, json, math
sys.path.insert(0,os.path.dirname(__file__))
from arcilla import *
from bpy_extras.object_utils import world_to_camera_view
A=sys.argv[sys.argv.index('--')+1:]; MODO,SAL=A[0],A[1]
os.makedirs(SAL,exist_ok=True)
TOMATE,TEJA,CREMA,VIDRIO,PUERTA,TINTA,PERA,RUBOR='#E8532F','#24563F','#F6EFDC','#8DBBE0','#F2B632','#1B2A17','#CBD65A','#F5BDB8'
limpiar(); luz()
s=bpy.context.scene
# ciclorama
def fondo():
    bm=bmesh.new(); perfil=[(-60,0),(16,0)]+[(16+10*math.sin(a),10-10*math.cos(a)) for a in [i*math.pi/2/14 for i in range(1,15)]]+[(26,60)]
    f=[[bm.verts.new((x,y,z)) for y,z in perfil] for x in (-90,90)]
    for i in range(len(perfil)-1): bm.faces.new((f[0][i],f[1][i],f[1][i+1],f[0][i+1]))
    me=bpy.data.meshes.new('f'); bm.to_mesh(me); bm.free()
    for p in me.polygons: p.use_smooth=True
    o=bpy.data.objects.new('fondo',me); bpy.context.collection.objects.link(o)
    m=bpy.data.materials.new('fondo'); m.use_nodes=True; b=next(x for x in m.node_tree.nodes if x.type=='BSDF_PRINCIPLED'); b.inputs['Base Color'].default_value=lin('#C3CB62'); b.inputs['Roughness'].default_value=1; b.inputs['Specular IOR Level'].default_value=0; me.materials.append(m)
fondo()
pieza('cesped',lambda b:cil(b,(0,-.25,-.12),(0,-.25,.12),3.35,seg=64),'#9DBB45',vox=.07,suave=8,bulto=.04)
Z=.12; H1,H2=1.5,1.4; HT=H1+H2; W=4.0; D=2.3; YF=-D/2
# caja exterior: laterales y trasera
def casco(b):
    caja(b,(-W/2+.06,0,Z+HT/2),(.16,D,HT)); caja(b,(W/2-.06,0,Z+HT/2),(.16,D,HT)); caja(b,(0,D/2-.06,Z+HT/2),(W,.16,HT)); caja(b,(0,0,Z+.05),(W,D,.14))
pieza('casco',casco,TOMATE,vox=.045,suave=5,bulto=.009)
# habitaciones: forros de color
def forro(x0,x1,z0,z1):
    y0,y1=YF+.1,D/2-.22; t=.07; cx,cz,cy=(x0+x1)/2,(z0+z1)/2,(y0+y1)/2
    def f(b):
        caja(b,(cx,y1,cz),(x1-x0,t,z1-z0)); caja(b,(x0,cy,cz),(t,y1-y0,z1-z0)); caja(b,(x1,cy,cz),(t,y1-y0,z1-z0)); caja(b,(cx,cy,z1),(x1-x0,y1-y0,t))
    return f
def suelo(x0,x1,z):
    return lambda b:caja(b,((x0+x1)/2,0,z),(x1-x0,D-.24,.08))
xi=W/2-.14
pieza('salon',forro(-xi,xi,Z+.08,Z+H1-.04),RUBOR,vox=.035,suave=4,bulto=.008,huellas=.5)
pieza('dorm',forro(-xi,-.04,Z+H1+.05,Z+HT-.04),'#7FB2DC',vox=.035,suave=4,bulto=.008,huellas=.5)
pieza('estudio',forro(.04,xi,Z+H1+.05,Z+HT-.04),'#F2B632',vox=.035,suave=4,bulto=.008,huellas=.5)
pieza('s1',suelo(-xi,xi,Z+.13),'#C98A55',vox=.03,suave=4); pieza('s2',suelo(-xi,xi,Z+H1+.06),CREMA,vox=.03,suave=4)
# fachada en dos hojas
def P(x,z): return (x,YF-.08,z)
hojas=[]; T=.17
DENTS={'humedad':(.37,Z+.44,.27,.13)}
GR=[(.2,2.5),(.33,2.3),(.24,2.12),(.42,1.92),(.34,1.72),(.52,1.5)]
GRIETA=[]
for (a,b),(c,d) in zip(GR,GR[1:]):
    for k in range(7): GRIETA.append((a+(c-a)*k/7,Z+b+(d-b)*k/7,.034,.075))
VENT=[(-1.12,Z+2.2,.74,.86),(1.12,Z+2.2,.74,.86),(1.2,Z+.86,.78,.72)]
PU=(-1.0,Z+.6,.72,1.16)
for lado in (-1,1):
    bis=vacio('bisagra%d'%lado,(lado*W/2,YF,Z)); hojas.append(bis)
    x0,x1=(-W/2,-.012) if lado<0 else (.012,W/2)
    huecos=[v for v in VENT if v[0]*lado>0]+([PU] if lado<0 else [])
    ds=[(P(x,z),(0,-1,0),r,p) for (x,z,r,p) in list(DENTS.values())+GRIETA if x*lado>0]
    pieza('hoja%d'%lado,lambda b:caja(b,((x0+x1)/2,YF,Z+HT/2+.0),(x1-x0,T,HT)),TOMATE,vox=.026,suave=5,bulto=.016,dents=ds,padre=bis,
      cortes=lambda b:[caja(b,(x,YF,z),(w,1,h)) for x,z,w,h in huecos])
    for i,(x,z,w,h) in enumerate(huecos):
        if (x,z,w,h)==PU:
            pieza('puerta',lambda b:[caja(b,(x,YF,z),(w-.03,.12,h-.03)),caja(b,(x,YF-.06,z+.27),(w*.56,.06,.34)),caja(b,(x,YF-.06,z-.24),(w*.56,.06,.42))],PUERTA,vox=.022,suave=4,padre=bis)
            pieza('pomo',lambda b:bola(b,(x+.24,YF-.13,z),.055),TINTA,vox=.015,suave=2,bulto=.004,padre=bis)
            pieza('marcop',lambda b:[caja(b,(x-w/2,YF-.07,z),(.1,.14,h+.1)),caja(b,(x+w/2,YF-.07,z),(.1,.14,h+.1)),caja(b,(x,YF-.07,z+h/2+.02),(w+.1,.14,.11))],CREMA,vox=.022,suave=4,padre=bis)
            pieza('alero',lambda b:caja(b,(x,YF-.24,z+h/2+.2),(w+.42,.46,.1)),TEJA,vox=.026,suave=5,padre=bis)
            continue
        torc=Matrix.Rotation(math.radians(-7 if x<0 else 0),3,'Y')
        pieza('vidrio%d%d'%(lado,i),lambda b:caja(b,(x,YF+.02,z),(w,.06,h)),VIDRIO,vox=.025,suave=2,bulto=.008,padre=bis,rug=.22)
        def marco(b):
            for cc,tt in [((-w/2,0,0),(.1,.13,h+.1)),((w/2,0,0),(.1,.13,h+.1)),((0,0,h/2),(w+.1,.13,.1)),((0,0,-h/2),(w+.1,.13,.1)),((0,0,0),(.055,.09,h)),((0,0,.04),(w,.09,.055))]:
                caja(b,Vector((x,YF-.08,z))+torc@Vector(cc),tt,torc)
        pieza('marco%d%d'%(lado,i),marco,CREMA,vox=.02,suave=4,padre=bis)
        pieza('repisa%d%d'%(lado,i),lambda b:caja(b,(x,YF-.17,z-h/2-.09),(w+.26,.26,.1)),CREMA,vox=.024,suave=5,padre=bis)
        if x>0 and z>1.5:
            for k in range(3): 
                pieza('flor%d'%k,lambda b:[bola(b,(x-.24+k*.24,YF-.2,z-h/2+.06),.11),bola(b,(x-.2+k*.24,YF-.26,z-h/2+.14),.06)],['#24563F','#F5BDB8','#24563F'][k],vox=.02,suave=2,padre=bis)
# grieta: linea hundida que sale de la abolladura
# tejado
tej=vacio('tejado',(0,0,Z+HT)); ang=math.radians(33); L=(D/2+.34)/math.cos(ang); hr=(D/2+.34)*math.tan(ang)
def cubierta(b):
    for sg in (-1,1):
        n=12
        for i in range(n+1):
            x=-W/2-.16+(W+.32)*i/n
            cil(b,(x,0,Z+HT+hr-.12),(x,sg*(D/2+.34),Z+HT-.12+.06),.175,.2)
        R=Matrix.Rotation(-sg*ang,3,'X'); caja(b,(0,sg*(D/4+.17),Z+HT+hr/2-.1),(W+.3,L,.14),R)
    cil(b,(-W/2-.3,0,Z+HT+hr),(W/2+.3,0,Z+HT+hr),.19)
nrm=(0,-math.sin(ang),math.cos(ang)); GOT=Vector((.75,-.78,Z+HT+hr-.78*math.tan(ang)+.1))
pieza('cubierta',cubierta,TEJA,vox=.036,suave=4,bulto=.02,padre=tej,dents=[(tuple(GOT),nrm,.4,.17)])
pieza('fronton',lambda b:[caja(b,(0,0,Z+HT+.02),(W-.1,D-.1,.12))]+[caja(b,(0,0,Z+HT+hr*k/7*.92),(W-.12,max(.05,(D-.5)*(1-k/7)-.1),.13)) for k in range(7)],TOMATE,vox=.045,suave=6,padre=tej)
pieza('chimenea',lambda b:[caja(b,(-1.15,.35,Z+HT+.95),(.42,.42,1.0)),caja(b,(-1.15,.35,Z+HT+1.45),(.56,.56,.14))],CREMA,vox=.03,suave=5,padre=tej,bulto=.02)
# jardin
def arbol(n,x,y,h,r,c):
    pieza(n+'t',lambda b:cil(b,(x,y,0),(x,y,h),.09,.07),'#8A5A3A',vox=.03,suave=3)
    pieza(n+'c',lambda b:[bola(b,(x,y,h+r*.5),r),bola(b,(x+r*.5,y-.1,h+r*.1),r*.7),bola(b,(x-r*.55,y,h+r*.25),r*.65)],c,vox=.04,suave=5,bulto=.035)
arbol('a1',-2.75,.35,.75,.52,'#3C7A4C'); arbol('a2',2.8,.5,1.15,.46,'#7FA436')
for i,(x,y) in enumerate([(-1.0,-1.75),(-.92,-2.25),(-1.02,-2.75)]): pieza('losa%d'%i,lambda b:cil(b,(x,y,.08),(x,y,.17),.3,seg=32),CREMA,vox=.03,suave=5,bulto=.02)
pieza('tiesto',lambda b:cil(b,(-1.85,-1.6,.12),(-1.85,-1.6,.42),.15,.2),'#F5BDB8',vox=.022,suave=3)
pieza('mata',lambda b:[bola(b,(-1.85,-1.6,.56),.2),bola(b,(-1.76,-1.66,.7),.13),bola(b,(-1.95,-1.6,.7),.12)],'#24563F',vox=.022,suave=2,bulto=.02)
# muebles (crecen al abrir)
MU=[]
def mueble(n,o,partes):
    e=vacio(n,o); MU.append(e)
    for i,(f,c,v) in enumerate(partes): pieza(n+str(i),f,c,vox=v,suave=4,bulto=.01,padre=e)
zs=Z+.17; zp=Z+H1+.1
mueble('alfombra',(0,-.25,zs),[(lambda b:cil(b,(0,-.25,zs),(0,-.25,zs+.05),.72,seg=48),'#CBD65A',.025)])
mueble('sofa',(0,.62,zs),[(lambda b:[caja(b,(0,.62,zs+.17),(1.5,.58,.26)),caja(b,(0,.84,zs+.33),(1.5,.2,.46)),caja(b,(-.76,.62,zs+.26),(.2,.6,.4)),caja(b,(.76,.62,zs+.26),(.2,.6,.4))],'#24563F',.026),(lambda b:[bola(b,(-.42,.62,zs+.42),.17,(1.1,.5,1)),],'#F2B632',.02),(lambda b:bola(b,(.45,.62,zs+.42),.16,(1.1,.5,1)),TOMATE,.02)])
mueble('mesa',(.1,-.2,zs),[(lambda b:[cil(b,(.1,-.2,zs+.05),(.1,-.2,zs+.2),.07),cil(b,(.1,-.2,zs+.2),(.1,-.2,zs+.26),.3,seg=40)],CREMA,.02),(lambda b:cil(b,(.0,-.22,zs+.26),(.0,-.22,zs+.36),.05),TOMATE,.013)])
mueble('lampara',(-1.35,.55,zs),[(lambda b:[cil(b,(-1.35,.55,zs),(-1.35,.55,zs+.05),.15),cil(b,(-1.35,.55,zs),(-1.35,.55,zs+.85),.03)],TINTA,.016),(lambda b:cil(b,(-1.35,.55,zs+.78),(-1.35,.55,zs+1.08),.24,.14),'#F2B632',.02)])
mueble('planta',(1.4,.5,zs),[(lambda b:cil(b,(1.4,.5,zs),(1.4,.5,zs+.28),.14,.19),TOMATE,.02),(lambda b:[bola(b,(1.4+.17*math.cos(a),.5+.1*math.sin(a),zs+.5+.13*(k%3)),.13,(.75,.7,1.5)) for k,a in enumerate([0,1.3,2.5,3.8,5])],'#3C7A4C',.02)])
mueble('cama',(-1.0,.35,zp),[(lambda b:[caja(b,(-1.0,.3,zp+.13),(1.15,1.2,.18)),caja(b,(-1.0,.9,zp+.35),(1.25,.12,.66))],CREMA,.026),(lambda b:caja(b,(-1.0,.05,zp+.23),(1.2,.75,.14)),TOMATE,.024),(lambda b:[bola(b,(-1.27,.68,zp+.3),.2,(1.1,.8,.5)),bola(b,(-.73,.68,zp+.3),.2,(1.1,.8,.5))],'#FBF6EA',.02)])
mueble('mesaest',(1.0,.55,zp),[(lambda b:[caja(b,(1.0,.55,zp+.5),(1.2,.5,.08)),caja(b,(.48,.55,zp+.25),(.08,.42,.5)),caja(b,(1.52,.55,zp+.25),(.08,.42,.5))],'#C98A55',.022),(lambda b:[caja(b,(1.0,.66,zp+.75),(.5,.06,.34)),cil(b,(1,.66,zp+.52),(1,.66,zp+.6),.05)],TINTA,.018),(lambda b:[cil(b,(1.0,-.02,zp),(1.0,-.02,zp+.3),.06),cil(b,(1.0,-.02,zp+.28),(1.0,-.02,zp+.36),.22),],'#24563F',.02)])
mueble('cuadro',(-1.0,.98,zp+.95),[(lambda b:caja(b,(-1.0,.97,zp+.98),(.42,.05,.3)),'#F2B632',.018)])
LU=[]
def lampara(x,y,z,w,d,pot,rot=(0,0,0)):
    l=bpy.data.lights.new('l','AREA'); l.shape='RECTANGLE'; l.size=w; l.size_y=d; l.color=(1,.97,.94); o=bpy.data.objects.new('l',l); o.location=(x,y,z); o.rotation_euler=[math.radians(a) for a in rot]; o.visible_camera=False; o.visible_glossy=False; bpy.context.collection.objects.link(o); LU.append((l,pot))
lampara(0,-.2,Z+H1-.12,2.8,1.4,36); lampara(-1,-.2,Z+HT-.12,1.4,1.4,15); lampara(1,-.2,Z+HT-.12,1.4,1.4,15)
# animacion
MOV=MODO=='movil'; N=72 if MOV else 112
def e(x): x=max(0,min(1,x)); return x*x*x*(x*(6*x-15)+10)
def tramo(t,a,b): return e((t-a)/(b-a))
def rebote(x):
    x=max(0,min(1,x)); return 0.001 if x<=0 else 1+2.2*(x-1)**3+1.2*(x-1)**2
cam=cama(50)
if MODO=='ficha':
    bpy.data.objects.remove(bpy.data.objects['fondo']); sombra()
    motor(900,900,24,True); mirar(cam,(-7.6,-13,4.6),(.0,-.2,1.95)); cam.data.lens=74; bpy.context.view_layer.update()
    for l,_ in LU: l.energy=0
    foto(os.path.join(SAL,'casa.png')); sys.exit()
# claves de camara: t, azimut, altura, distancia, objetivo, desplazamiento
if MOV: K=[(0,-27,3.5,18.6,(0,0,2.05),0,.0),(.09,-27,3.5,18.6,(0,0,2.05),0,.0),(.20,8,6.6,12.6,(.55,0,3.0),0,0),(.31,-16,3.2,10.2,(-.6,0,2.2),0,0),(.42,14,2.6,10.2,(1.1,0,1.2),0,0),(.50,6,2.8,10.2,(.4,0,1.8),0,0),(.61,0,2.8,23,(0,0,2.3),0,0),(.76,0,2.4,22,(0,0,2.2),0,0)]
else: K=[(0,-30,3.5,15.0,(0,0,2.05),-.185,0),(.09,-30,3.5,15.0,(0,0,2.05),-.185,0),(.20,8,6.0,10.4,(.3,0,2.45),-.05,0),(.31,-15,2.9,8.6,(-.2,0,2.1),-.06,0),(.42,17,2.4,8.6,(.7,0,1.5),.04,0),(.50,8,2.6,8.8,(.3,0,1.9),0,0),(.61,0,2.6,15.2,(0,0,2.45),0,0),(.76,0,2.3,14.6,(0,0,2.4),0,0)]
FIN=(0,0,Z+(1.06 if MOV else 1.0))
def camara(t):
    if t>=.76:
        k=tramo(t,.76,1.0); a=K[-1]; d=a[3]*(1-k)+(.02)*k
        y0=-a[3]; pos=Vector((0,y0*(1-k)+(.4 if MOV else .02)*k,a[2]*(1-k)+FIN[2]*k)); ob=Vector((0,0,a[4][2]*(1-min(1,k*1.25))+FIN[2]*min(1,k*1.25))); ob.y=1.2; ob.z=pos.z+(a[4][2]-a[2])*(1-k)
        mirar(cam,pos,ob); cam.data.shift_x=0; return
    for a,b in zip(K,K[1:]):
        if t<=b[0]:
            k=e((t-a[0])/(b[0]-a[0])); L=lambda x,y:x+(y-x)*k
            az=math.radians(L(a[1],b[1])); d=L(a[3],b[3]); ob=[L(p,q) for p,q in zip(a[4],b[4])]
            mirar(cam,(ob[0]*.6+d*math.sin(az),-d*math.cos(az),L(a[2],b[2])),ob); cam.data.shift_x=L(a[5],b[5]); return
def poner(f):
    t=f/(N-1); ab=tramo(t,.56,.74)
    hojas[0].rotation_euler.z=-math.radians(122)*ab; hojas[1].rotation_euler.z=math.radians(122)*ab
    tj=tramo(t,.52,.68); tej.location.z=Z+HT+tj*(.95 if not MOV else 1.0); tej.rotation_euler.x=math.radians(-7)*math.sin(tj*math.pi)
    for i,m in enumerate(MU):
        q=rebote((t-.60-i*.010)/.09); m.scale=(max(.001,q),)*3; m.hide_render=False
    for l,pot in LU: l.energy=pot*tramo(t,.56,.7)+.0001
    camara(t); bpy.context.view_layer.update()
w,h=(660,1320) if MOV else (1440,900)
motor(w,h,int(A[3]) if len(A)>3 else 32); s.render.resolution_percentage=int(A[4]) if len(A)>4 else 100
fs=[int(x) for x in A[2].split(',')] if len(A)>2 and A[2]!='todo' else None
puntos=dict(gotera=GOT+Vector(nrm)*0,**{k:Vector((x,YF-.02,z)) for k,(x,z,_,_) in DENTS.items()},ventana=Vector((-1.12,YF-.1,Z+2.2)),grieta=Vector((.38,YF-.02,Z+1.95)))
tr={k:[] for k in puntos}
for f in range(N):
    poner(f)
    for k,p in puntos.items():
        q=world_to_camera_view(s,cam,p); tr[k].append([round(q.x,4),round(1-q.y,4)])
json.dump({'n':N,'puntos':tr},open(os.path.join(SAL,'puntos.json'),'w'))
for f in (fs or range(N)):
    r=os.path.join(SAL,'%03d.png'%f)
    if fs is None and os.path.exists(r): continue
    if fs is None and 0<f<=.09*(N-1):
        import shutil; shutil.copy(os.path.join(SAL,'000.png'),r); continue  # la camara aun no se mueve
    poner(f); foto(r)
