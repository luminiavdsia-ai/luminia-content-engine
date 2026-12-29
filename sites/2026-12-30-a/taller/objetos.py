# Maquetas de los pisos, canica, bolas del precio, llave y rotulo. blender -b -P objetos.py -- <que> <salida> <muestras> [escala%]
import sys, os, math
sys.path.insert(0,os.path.dirname(__file__))
from arcilla import *
Q,SAL,MU=sys.argv[sys.argv.index('--')+1:][:3]; MU=int(MU); PC=int((sys.argv+['100'])[-1]) if sys.argv[-1].isdigit() and sys.argv[-2].isdigit() else 100
os.makedirs(SAL,exist_ok=True)
TOMATE,TEJA,CREMA,VIDRIO,MOSTAZA,TINTA,RUBOR='#E8532F','#24563F','#F6EFDC','#8DBBE0','#F2B632','#1B2A17','#F5BDB8'
def ini(w,h,a=True): limpiar(); __import__('arcilla')._mats.clear(); luz(); motor(w,h,MU,a); bpy.context.scene.render.resolution_percentage=PC

def edificio(w,d,plantas,cols,base,marca,color,alto=1.0,balcon=(),dent=None,vh=.56):
    yf=-d/2; z0=.0
    for p in range(plantas):
        c=color if p==marca else base; z=z0+p*alto+alto/2; av=w/cols
        xs=[-w/2+av*(i+.5) for i in range(cols)]
        ys=[-d/2+d/2*(i+.5) for i in range(2)]
        vent=lambda b:[caja(b,(x,yf,z+.02),(av*.5,.4,vh)) for x in xs]+[caja(b,(-w/2,y,z+.02),(.4,d*.26,vh)) for y in ys]
        g=.05 if p==marca else 0
        ds=[((dent[0],yf-g,z+dent[1]),(0,-1,0),.17,.11)] if dent and p==marca else []
        pieza('pl%d'%p,lambda b:caja(b,(0,0,z),(w+2*g,d+2*g,alto-.035)),c,vox=.034,suave=4,bulto=.016,cortes=vent,dents=ds)
        pieza('vi%d'%p,lambda b:[caja(b,(x,yf+.09,z+.02),(av*.54,.05,vh+.04)) for x in xs]+[caja(b,(-w/2+.09,y,z+.02),(.05,d*.29,vh+.04)) for y in ys],VIDRIO,vox=.035,suave=2,bulto=.008,rug=.25)
        pieza('cr%d'%p,lambda b:[caja(b,(x,yf+.05,z+.02),(.05,.07,vh)) for x in xs]+[caja(b,(x,yf-.05-g,z-vh/2-.02),(av*.62,.16,.075)) for x in xs]+[caja(b,(-w/2-.05-g,y,z-vh/2-.02),(.16,d*.34,.075)) for y in ys],CREMA,vox=.024,suave=4,bulto=.008)
        if p in balcon:
            def bal(b):
                caja(b,(0,yf-.24,z-alto/2+.06),(w*.94,.5,.09)); caja(b,(0,yf-.46,z-.02),(w*.94,.05,.06))
                n=int(w*4.2)
                for i in range(n+1): x=-w*.45+w*.9*i/n; cil(b,(x,yf-.46,z-alto/2+.06),(x,yf-.46,z-.02),.026,seg=10)
            pieza('ba%d'%p,bal,TEJA,vox=.022,suave=2,bulto=.006)
    return z0+plantas*alto

def suelo(r,c='#9DBB45'): pieza('suelo',lambda b:cil(b,(0,-.15,-.12),(0,-.15,.05),r,seg=64),c,vox=.05,suave=8,bulto=.03)
def arbol(n,x,y,h,r,c):
    pieza(n+'t',lambda b:cil(b,(x,y,0),(x,y,h),.07,.06),'#8A5A3A',vox=.026,suave=3)
    pieza(n+'c',lambda b:[bola(b,(x,y,h+r*.5),r),bola(b,(x+r*.5,y-.1,h+r*.1),r*.7),bola(b,(x-r*.55,y,h+r*.25),r*.65)],c,vox=.035,suave=5,bulto=.03)

if Q in ('bloque','atico','bajo'):
    ini(900,900); sombra(); c=cama(98 if Q!='bajo' else 88)
    if Q=='bloque':
        h=edificio(2.6,1.9,6,3,CREMA,3,TOMATE,alto=.82,balcon=(1,2,4,5),dent=(-.45,.12),vh=.48); suelo(2.1)
        pieza('cub',lambda b:[caja(b,(0,0,h+.04),(2.8,2.1,.14)),caja(b,(.5,.2,h+.3),(.8,.7,.5))],TEJA,vox=.035,suave=5)
        arbol('a',-1.75,-.7,.5,.34,'#3C7A4C'); mirar(c,(-9.4,-16,6.6),(0,0,2.55))
    if Q=='atico':
        h=edificio(2.0,1.8,4,2,MOSTAZA,3,'#7FB2DC',alto=1.0,balcon=(1,2),dent=(0,.05)); suelo(1.95)
        def tj(b):
            for sg in(-1,1):
                for i in range(8):
                    x=-1.15+2.3*i/7; cil(b,(x,0,h+.62),(x,sg*1.18,h+.0),.17,.19)
            caja(b,(0,0,h+.12),(2.1,1.8,.2))
        pieza('tej',tj,TOMATE,vox=.034,suave=4,bulto=.02)
        pieza('chi',lambda b:[caja(b,(.5,.3,h+.75),(.3,.3,.8)),caja(b,(.5,.3,h+1.15),(.4,.4,.1))],CREMA,vox=.028,suave=4)
        arbol('a',1.55,-.75,.45,.3,'#7FA436'); mirar(c,(-9.4,-16,6.4),(0,0,2.4))
    if Q=='bajo':
        suelo(3.0)
        h=edificio(3.6,1.7,2,4,RUBOR,0,TEJA,alto=1.1,dent=(-.45,.1),vh=.62)
        pieza('cub',lambda b:caja(b,(0,0,h+.05),(3.85,1.95,.16)),CREMA,vox=.035,suave=5)
        pieza('tapia',lambda b:[caja(b,(-1.75,-1.5,.3),(.13,1.4,.62)),caja(b,(1.75,-1.5,.3),(.13,1.4,.62)),caja(b,(-1.15,-2.2,.3),(1.3,.13,.62)),caja(b,(1.15,-2.2,.3),(1.3,.13,.62))],CREMA,vox=.034,suave=5,bulto=.02)
        arbol('a',.95,-1.5,.75,.42,'#7FA436')
        pieza('mesa',lambda b:[cil(b,(-.6,-1.5,.05),(-.6,-1.5,.36),.06),cil(b,(-.6,-1.5,.34),(-.6,-1.5,.42),.3)],MOSTAZA,vox=.024,suave=3)
        for i,x in enumerate((-1.1,-.12)): pieza('sil%d'%i,lambda b:cil(b,(x,-1.5,.05),(x,-1.5,.28),.14),TOMATE,vox=.024,suave=3)
        mirar(c,(-8.4,-15,7.6),(0,-.45,1.0))
    foto(os.path.join(SAL,Q+'.png'))

if Q=='canica':
    ini(320,320); c=cama(148); mirar(c,(0,-9,0),(0,0,0))
    o=pieza('canica',lambda b:bola(b,(0,0,0),1),TOMATE,vox=.05,suave=3,bulto=.02,frec=1.2)
    m=o.active_material; nt=m.node_tree; b=next(x for x in nt.nodes if x.type=='BSDF_PRINCIPLED')
    w=nt.nodes.new('ShaderNodeTexWave'); w.inputs['Scale'].default_value=.55; w.inputs['Distortion'].default_value=5; w.inputs['Detail'].default_value=0; w.inputs['Detail Scale'].default_value=.6; w.bands_direction='DIAGONAL'
    tc=nt.nodes.new('ShaderNodeTexCoord'); nt.links.new(tc.outputs['Object'],w.inputs['Vector'])
    r=nt.nodes.new('ShaderNodeValToRGB'); r.color_ramp.interpolation='CONSTANT'; e=r.color_ramp.elements; e[0].color=lin(TOMATE); e[1].position=.52; e[1].color=lin(CREMA); x=e.new(.8); x.color=lin(MOSTAZA)
    nt.links.new(w.outputs['Fac'],r.inputs[0]); nt.links.new(r.outputs[0],b.inputs['Base Color'])
    for f in range(36):
        o.rotation_euler=(.25,math.radians(f*10),0); foto(os.path.join(SAL,'c%02d.png'%f))

if Q=='bolas':
    for n,col,px,ds in (('precio',TOMATE,900,[((-.45,-.8,.35),(-.45,-.8,.35),.34,.13)]),('impuestos',TEJA,460,[((.4,-.85,.3),(.4,-.85,.3),.36,.13)]),('arreglos',MOSTAZA,320,[((-.2,-.9,.3),(-.2,-.9,.3),.4,.15)]),('notaria','#7FB2DC',320,[((.3,-.9,-.1),(.3,-.9,-.1),.4,.15)])):
        ini(px,px); c=cama(142); mirar(c,(0,-9,.6),(0,0,0))
        pieza(n,lambda b:bola(b,(0,0,0),1),col,vox=.04,suave=4,bulto=.04,frec=1.1,dents=ds); foto(os.path.join(SAL,'bola-%s.png'%n))

if Q=='llave':
    ini(900,700); sombra(); bpy.context.object.location.z=-.2; c=cama(64); mirar(c,(-2.4,-5.2,11),(-.45,-.15,0))
    def f(b):
        for i in range(40):
            a=i*math.pi/20; bola(b,(-1.55+.68*math.cos(a),.68*math.sin(a),0),.24)
        cil(b,(-.75,0,0),(2.1,0,0),.19); caja(b,(1.9,-.33,0),(.26,.6,.28)); caja(b,(1.42,-.27,0),(.24,.46,.28)); cil(b,(-.62,0,0),(-.42,0,0),.29)
    pieza('llave',f,MOSTAZA,vox=.035,suave=5,bulto=.03,dents=[((-1.55,-.68,.24),(0,0,1),.24,.09)])
    pieza('etq',lambda b:[caja(b,(-2.75,-.95,-.06),(1.25,.72,.12),Matrix.Rotation(.55,3,'Z'))],TOMATE,vox=.03,suave=6,bulto=.02)
    pieza('cuerda',lambda b:[bola(b,(-2.15-.12*math.sin(k/14*3)-.0*k,-.62+.62*k/14,.02+.24*math.sin(k/14*math.pi)),.05) for k in range(15)],CREMA,vox=.018,suave=3,bulto=.004)
    foto(os.path.join(SAL,'llave.png'))

if Q=='rotulo':
    ini(2000,760); sombra(); bpy.context.object.location.z=0; c=cama(85)
    fu=bpy.data.fonts.load('/tmp/bl/f/bagel.ttf'); x=0
    for i,l in enumerate('Abolla'):
        cu=bpy.data.curves.new(l,'FONT'); cu.font=fu; cu.body=l; cu.size=3; cu.extrude=.2; o=bpy.data.objects.new(l,cu); bpy.context.collection.objects.link(o); bpy.context.view_layer.update()
        me=bpy.data.meshes.new_from_object(o.evaluated_get(bpy.context.evaluated_depsgraph_get())); bpy.data.objects.remove(o)
        xs=[v.co.x for v in me.vertices]; a,b_=min(xs),max(xs); me.transform(Matrix.Translation((x-a,0,.22)))
        ds={2:[((x+.95,.28,.45),(0,0,1),.24,.22)],4:[((x+.3,.42,.45),(0,0,1),.3,.24)],0:[((x+.5,.35,.45),(0,0,1),.3,.2)]}.get(i,[])
        pieza('L%d'%i,lambda b:b.from_mesh(me),TOMATE,vox=.034,suave=5,bulto=.028,dents=ds); x+=b_-a+.09
    mirar(c,(x/2,-7.5,17),(x/2,.95,0)); c.data.lens=36*math.hypot(8.45,17)/(x*1.16)
    foto(os.path.join(SAL,'rotulo.png'))

if Q in ('grifo','enchufe','luna','actas'):
    ini(640,640); c=cama(108); mirar(c,(-2.6,-9,2.6),(0,0,0))
    if Q=='grifo':
        pieza('g',lambda b:[cil(b,(-1.1,0,.2),(.55,0,.2),.27)]+[bola(b,(.55+.45*math.sin(a),0,-.25+.45*math.cos(a)),.27) for a in [i*math.pi/2/8 for i in range(9)]]+[cil(b,(1.0,0,-.2),(1.0,0,-.55),.27,.33),cil(b,(-.35,0,.2),(-.35,0,.85),.16),cil(b,(-1.2,0,.2),(-1.0,0,.2),.5)],'#7FB2DC',vox=.035,suave=5,bulto=.025,dents=[((-.2,-.26,.2),(0,-1,.2),.2,.07)])
        pieza('m',lambda b:[bola(b,(-.35+.45*math.cos(a),.45*math.sin(a),.95),.2) for a in [i*math.pi/2 for i in range(4)]]+[bola(b,(-.35,0,.95),.27)],TOMATE,vox=.03,suave=6)
        pieza('d',lambda b:[bola(b,(1.0,0,-1.12),.17),cil(b,(1.0,0,-1.08),(1.0,0,-.8),.15,.02)],CREMA,vox=.02,suave=4)
    if Q=='enchufe':
        pieza('p',lambda b:[cil(b,(-.1,0,0),(.55,0,0),.62,.5,40),cil(b,(-.4,0,0),(-.1,0,0),.7,.7,40)],MOSTAZA,vox=.035,suave=6,bulto=.025,dents=[((.2,-.58,.1),(0,-1,.1),.26,.1)])
        pieza('c',lambda b:[cil(b,(-1.0,0,.27),(-.4,0,.27),.1),cil(b,(-1.0,0,-.27),(-.4,0,-.27),.1)],CREMA,vox=.022,suave=3)
        pieza('w',lambda b:[bola(b,(.55+i*.028,.0,.22*math.sin(i*.16)*(i/40)-0),.13) for i in range(40)],TOMATE,vox=.028,suave=4,bulto=.01)
    if Q=='luna':
        pieza('l',lambda b:bola(b,(0,0,0),1.05,(1,.5,1)),MOSTAZA,vox=.035,suave=8,bulto=.03,cortes=lambda b:bola(b,(.55,0,.25),.88,(1,1.6,1)),dents=[((-.62,-.4,-.3),(-.3,-1,0),.24,.1)])
        pieza('e',lambda b:[bola(b,(.62,0,.55),.16),bola(b,(.95,0,-.15),.11)],CREMA,vox=.02,suave=3)
    if Q=='actas':
        for i,(cc,a) in enumerate([(CREMA,-6),('#7FB2DC',4),(CREMA,-2),(TOMATE,7),(CREMA,1)]):
            R=Matrix.Rotation(math.radians(a),3,'Z'); pieza('h%d'%i,lambda b:caja(b,(0,0,-.75+i*.31),(1.9,1.4,.25),R),cc,vox=.035,suave=6,bulto=.025)
        pieza('clip',lambda b:[bola(b,(.5+.16*math.cos(t),-.45+.42*math.sin(t),.66),.06) for t in [k*math.pi/16 for k in range(32)]],TINTA,vox=.02,suave=3,bulto=.004)
    foto(os.path.join(SAL,Q+'.png'))
