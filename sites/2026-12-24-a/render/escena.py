import bpy, math, sys, os, random
from mathutils import Vector, Euler
from math import sin, cos, pi, radians
A=sys.argv[sys.argv.index('--')+1:]
opt=dict(a.split('=',1) for a in A)
PIEZA=opt.get('pieza','hero'); W=int(opt.get('w',960)); H=int(opt.get('h',600)); S=int(opt.get('s',48)); OUT=opt['out']
TS=[float(x) for x in opt.get('t','0.3').split(',')]; NOM=opt.get('nom','').split(',') if 'nom' in opt else None
VERT=H>W; TELA=opt.get('tela','mandarina')
bpy.ops.wm.read_factory_settings(use_empty=True)
sc=bpy.context.scene
def lin(h):
    h=h.lstrip('#'); f=lambda c:(c/12.92 if c<=.04045 else ((c+.055)/1.055)**2.4)
    return tuple(f(int(h[i:i+2],16)/255) for i in(0,2,4))+(1,)
def mezcla(a,b,k): return tuple(x+(y-x)*k for x,y in zip(a,b))
def mat(nombre):
    m=bpy.data.materials.new(nombre); m.use_nodes=True; n=m.node_tree; return m,n,n.nodes['Principled BSDF']
def coord(n,esc=(1,1,1),tipo='Object',rot=(0,0,0)):
    c=n.nodes.new('ShaderNodeTexCoord'); mp=n.nodes.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value=esc; mp.inputs['Rotation'].default_value=rot
    n.links.new(c.outputs[tipo],mp.inputs[0]); return mp.outputs[0]
def bucle(col1,col2,esc=135):
    m,n,b=mat('bucle'); v=coord(n)
    r=n.nodes.new('ShaderNodeTexNoise'); r.inputs['Scale'].default_value=esc*.55; r.inputs['Detail'].default_value=2; n.links.new(v,r.inputs['Vector'])
    mx=n.nodes.new('ShaderNodeMix'); mx.data_type='VECTOR'; mx.inputs['Factor'].default_value=.02
    n.links.new(v,mx.inputs[4]); n.links.new(r.outputs['Color'],mx.inputs[5])
    vo=n.nodes.new('ShaderNodeTexVoronoi'); vo.inputs['Scale'].default_value=esc; n.links.new(mx.outputs[1],vo.inputs['Vector'])
    cr=n.nodes.new('ShaderNodeValToRGB'); cr.color_ramp.elements[0].color=lin(col1); cr.color_ramp.elements[1].color=lin(col2); cr.color_ramp.elements[1].position=.75
    n.links.new(vo.outputs['Distance'],cr.inputs[0]); n.links.new(cr.outputs[0],b.inputs['Base Color'])
    inv=n.nodes.new('ShaderNodeMath'); inv.operation='SUBTRACT'; inv.inputs[0].default_value=1; n.links.new(vo.outputs['Distance'],inv.inputs[1])
    bu=n.nodes.new('ShaderNodeBump'); bu.inputs['Strength'].default_value=.75; bu.inputs['Distance'].default_value=.006; n.links.new(inv.outputs[0],bu.inputs['Height']); n.links.new(bu.outputs[0],b.inputs['Normal'])
    b.inputs['Roughness'].default_value=.95; b.inputs['Sheen Weight'].default_value=.35; b.inputs['Sheen Roughness'].default_value=.5; b.inputs['Specular IOR Level'].default_value=.15
    return m
def roble(claro='#C49A6C',osc='#8F6440',eje=0,rug=.42):
    m,n,b=mat('roble'); e=[14,14,14]; e[eje]=.9; v=coord(n,tuple(e))
    r=n.nodes.new('ShaderNodeTexNoise'); r.inputs['Scale'].default_value=2.2; r.inputs['Detail'].default_value=9; r.inputs['Distortion'].default_value=.6; n.links.new(v,r.inputs['Vector'])
    e2=[90,90,90]; e2[eje]=3; r2=n.nodes.new('ShaderNodeTexNoise'); r2.inputs['Detail'].default_value=3; n.links.new(coord(n,tuple(e2)),r2.inputs['Vector']); r2.inputs['Scale'].default_value=1.5
    ad=n.nodes.new('ShaderNodeMath'); ad.operation='MULTIPLY_ADD'; ad.inputs[1].default_value=.35; n.links.new(r2.outputs['Fac'],ad.inputs[0]); 
    s=n.nodes.new('ShaderNodeMath'); s.operation='MULTIPLY'; s.inputs[1].default_value=.72; n.links.new(r.outputs['Fac'],s.inputs[0]); n.links.new(s.outputs[0],ad.inputs[2])
    cr=n.nodes.new('ShaderNodeValToRGB'); cr.color_ramp.elements[0].position=.34; cr.color_ramp.elements[1].position=.68; cr.color_ramp.elements[0].color=lin(osc); cr.color_ramp.elements[1].color=lin(claro)
    n.links.new(ad.outputs[0],cr.inputs[0]); n.links.new(cr.outputs[0],b.inputs['Base Color'])
    bu=n.nodes.new('ShaderNodeBump'); bu.inputs['Strength'].default_value=.12; bu.inputs['Distance'].default_value=.002; n.links.new(r2.outputs['Fac'],bu.inputs['Height']); n.links.new(bu.outputs[0],b.inputs['Normal'])
    b.inputs['Roughness'].default_value=rug; return m
def liso(c,rug=.5,met=0):
    m,n,b=mat('liso'); b.inputs['Base Color'].default_value=lin(c); b.inputs['Roughness'].default_value=rug; b.inputs['Metallic'].default_value=met; return m
def malla(nombre,vs,fs,m,sub=0,suave=True):
    me=bpy.data.meshes.new(nombre); me.from_pydata(vs,[],fs); me.update(); o=bpy.data.objects.new(nombre,me); sc.collection.objects.link(o); me.materials.append(m)
    if suave:
        for p in me.polygons: p.use_smooth=True
    if sub: s=o.modifiers.new('s','SUBSURF'); s.levels=sub; s.render_levels=sub
    return o
def rejilla(nombre,nu,nv,f,m,cu=False,cv=False,**k):
    vs=[f(i/(nu if cu else nu-1),j/(nv if cv else nv-1)) for i in range(nu) for j in range(nv)]
    fs=[(i*nv+j,((i+1)%nu)*nv+j,((i+1)%nu)*nv+(j+1)%nv,i*nv+(j+1)%nv) for i in range(nu if cu else nu-1) for j in range(nv if cv else nv-1)]
    return malla(nombre,vs,fs,m,**k)
def torno(nombre,perfil,m,seg=96,pos=(0,0,0),mod=None):
    np=len(perfil)
    def f(u,v):
        r,z=perfil[round(v*(np-1))]; a=u*2*pi
        if mod: r=mod(r,a,z)
        return(pos[0]+r*cos(a),pos[1]+r*sin(a),pos[2]+z)
    return rejilla(nombre,seg,np,f,m,cu=True)
def caja(nombre,dim,pos,m,bis=.004,seg=3,rot=(0,0,0)):
    x,y,z=[d/2 for d in dim]; vs=[(a*x,b*y,c*z) for a in(-1,1) for b in(-1,1) for c in(-1,1)]
    o=malla(nombre,vs,[(0,1,3,2),(4,6,7,5),(0,4,5,1),(2,3,7,6),(0,2,6,4),(1,5,7,3)],m,suave=False); o.location=pos; o.rotation_euler=rot
    if bis: b=o.modifiers.new('b','BEVEL'); b.width=bis; b.segments=seg
    return o
def junta(objs,pos,rot=0,esc=1):
    e=bpy.data.objects.new('g',None); sc.collection.objects.link(e)
    for o in objs: o.parent=e
    e.location=pos; e.rotation_euler=(0,0,rot); e.scale=(esc,)*3; return e
def camino_U(L,R,prof):
    # U abierta hacia -y: brazo derecho, esquina, respaldo, esquina, brazo izquierdo
    seg=[('l',prof),('a',R*pi/2),('l',L),('a',R*pi/2),('l',prof)]; tot=sum(s[1] for s in seg)
    def p(u):
        d=u*tot; x=L/2+R; y=-prof
        if d<=prof: return (x,y+d),(1,0),d,tot
        d-=prof
        if d<=R*pi/2: a=d/R; return (L/2+R*cos(a),R*sin(a)),(cos(a),sin(a)),d,tot
        d-=R*pi/2
        if d<=L: return (L/2-d,R),(0,1),d,tot
        d-=L
        if d<=R*pi/2: a=pi/2+d/R; return (-L/2+R*cos(a),R*sin(a)),(cos(a),sin(a)),d,tot
        d-=R*pi/2; return (-L/2-R,-d),(-1,0),d,tot
    return p,tot
def asiento_canales(m,mpata,L=0.0,R=.36,prof=.26,hresp=.46,hbrazo=.27,zb=.13,gros=.15,canal=.078,alto_as=.30,patas=True):
    """Cuerpo tapizado: respaldo envolvente en canales + asiento mullido."""
    objs=[]; p,tot=camino_U(L,R,prof); n=max(8,round(tot/canal)); nu=n*14; nv=44
    def f(u,v):
        (x,y),(nx,ny),_,_=p(min(max(u,0),1)); k=u*n; c=abs(sin(pi*k))**.55
        e=min(u,1-u)*tot; fin=min(1,e/.075); fin=math.sqrt(max(0,1-(1-fin)**2))
        s=(ny+1)/2 if True else 0; med=max(0,min(1,(y+.02)/(R)));med=med*med*(3-2*med)
        h=hbrazo+(hresp-hbrazo)*med
        a=v*2*pi; ex=2/3.6
        cx=math.copysign(abs(cos(a))**ex,cos(a)); cz=math.copysign(abs(sin(a))**ex,sin(a))
        g=gros*(.5)*(.80+.20*c)*(.35+.65*fin); inc=.10*med*((cz+1)/2)
        hh=h/2+.0; z=zb+hh+hh*cz*(.975+.025*c)*(.80+.20*fin)
        r=cx*g+inc
        return(x+nx*r,y+ny*r,z)
    objs.append(rejilla('resp',nu,nv,f,m,cv=True))
    for u in(0.0,1.0):  # tapas
        cen=[f(u,j/nv) for j in range(nv)]; c0=tuple(sum(q[i] for q in cen)/nv for i in range(3)); objs.append(malla('tapa',cen+[c0],[(j,(j+1)%nv,nv) for j in range(nv)],m))
    # asiento: superelipsoide
    sx=L/2+R-gros*.42; y0=-prof-.10; y1=R-gros*.35; sy=(y1-y0)/2; cy=(y0+y1)/2
    piezas=1 if L<.6 else 2
    for q in range(piezas):
        ax=sx/piezas; cx0=-sx+ax*(2*q+1)
        def g(u,v,ax=ax,cx0=cx0):
            a=u*2*pi; b=(v-.5)*pi; e1=2/5.; e2=2/4.2
            sg=lambda t,e: math.copysign(abs(t)**e,t)
            x=sg(cos(b),e2)*sg(cos(a),e1); y=sg(cos(b),e2)*sg(sin(a),e1); z=sg(sin(b),e2)
            dome=.022*(1-x*x)*(1-y*y)*(1 if z>0 else 0)
            return(cx0+x*(ax-.004),cy+y*sy,zb+.0+alto_as/2+z*alto_as/2+dome)
        objs.append(rejilla('as',160,60,g,m,cu=True))
    if patas:
        for sxp in(-1,1):
            for yp in(-prof+.02,R-.09):
                objs.append(torno('pata',[(0,0),(.016,0),(.024,zb+.02),(0,zb+.02)],mpata,32,(sxp*(L/2+R-.13),yp,0)))
    return objs
def lampara(pos,mpapel,mmet,h=1.32,r=.21,hp=.62):
    n=26; per=[]
    for i in range(n*8+1):
        v=i/(n*8); z=h-hp/2+hp*(v); rr=r*(1-abs(2*v-1)**3.4)**.5 if 0<v<1 else .0; rr=max(rr,.045); rr*=1+.022*abs(sin(pi*v*n)); per.append((rr,z))
    o=torno('papel',per,mpapel,96,pos)
    b=torno('base',[(0,0),(.15,0),(.15,.018),(.144,.024),(.012,.026),(.0095,.05),(.0095,h-hp/2),(0,h-hp/2)],mmet,64,pos)
    return [o,b]
# ---- materiales
pal={'mandarina':('#E9733B','#B9461A'),'bruma':('#D9DEDB','#A9B1AF'),'pizarra':('#4A5F67','#2B3B42'),'toxo':('#D9B23C','#A67F1E'),'avena':('#E3D6C0','#B8A78B')}
tela=bucle(*pal[TELA]); avena=bucle(*pal['avena']); pizarra=bucle(*pal['pizarra']); madera=roble(); maderaz=roble(eje=2); negro=liso('#1B2224',.38,.6)
# suelo de lamas
def suelo_mat():
    m=roble('#CBB59A','#A08667',eje=0,rug=.36); n=m.node_tree; b=n.nodes['Principled BSDF']
    ob=n.nodes.new('ShaderNodeObjectInfo'); hs=n.nodes.new('ShaderNodeHueSaturation'); mr=n.nodes.new('ShaderNodeMapRange'); mr.inputs['To Min'].default_value=.84; mr.inputs['To Max'].default_value=1.10
    l=b.inputs['Base Color'].links[0]; src=l.from_socket; n.links.new(src,hs.inputs['Color']); n.links.new(ob.outputs['Random'],mr.inputs[0]); n.links.new(mr.outputs[0],hs.inputs['Value']); n.links.new(hs.outputs[0],b.inputs['Base Color'])
    return m
ms=suelo_mat(); random.seed(4); an=.155; y=-4.2
while y<2.4:
    x=-6.5-random.random()*1.8
    while x<6.5:
        l=1.9+random.random()*.5; o=caja('lama',(l-.0022,an-.0022,.02),(x+l/2,y+an/2,-.01),ms,.0012,1); x+=l
    y+=an
# pared con enlucido
mp,n,b=mat('pared'); b.inputs['Base Color'].default_value=lin(opt.get('pared','#C6D0D1')); b.inputs['Roughness'].default_value=.9
r=n.nodes.new('ShaderNodeTexNoise'); r.inputs['Scale'].default_value=2.3; r.inputs['Detail'].default_value=8; r.inputs['Distortion'].default_value=.2; n.links.new(coord(n),r.inputs['Vector'])
bu=n.nodes.new('ShaderNodeBump'); bu.inputs['Strength'].default_value=.14; bu.inputs['Distance'].default_value=.03; n.links.new(r.outputs['Fac'],bu.inputs['Height']); n.links.new(bu.outputs[0],b.inputs['Normal'])
YP=1.15
caja('pared',(16,.2,7),(0,YP+.1,3.5),mp,0); caja('rodapie',(16,.018,.09),(0,YP-.009,.045),mp,.003)
papel,n,bp=mat('papel'); bp.inputs['Base Color'].default_value=lin('#F3EEE2'); bp.inputs['Roughness'].default_value=.85; bp.inputs['Emission Color'].default_value=(1,.62,.30,1)
# ---- piezas
def silla(pos,rot,mt):
    return junta(asiento_canales(mt,maderaz,L=0,R=.235,prof=.10,hresp=.37,hbrazo=.23,zb=.42,gros=.075,canal=.062,alto_as=.085),pos,rot)
cx=0
if PIEZA=='hero':
    cx=.86
    junta(asiento_canales(tela,maderaz,L=.14,R=.37,prof=.24,hresp=.60,hbrazo=.36,zb=.11,gros=.17,canal=.085,alto_as=.27),(cx,.12,0),radians(-26))
    LAMP=(1.62,.62,0); lampara(LAMP,papel,negro)
    # mesita
    M=(.12,-.28,0); torno('mesita',[(0,.40),(.21,.40),(.218,.408),(.218,.424),(.21,.432),(0,.432)],madera,128,M); torno('pie',[(0,0),(.085,0),(.085,.40),(0,.40)],maderaz,220,M,lambda r,a,z:r*(1-.07*abs(sin(a*11))) if r>0 else 0)
    ce=liso('#E9E6DF',.35); torno('taza',[(0,.433),(.026,.433),(.038,.45),(.041,.497),(.037,.497),(.034,.452),(0,.445)],ce,64,(M[0]+.06,M[1]-.04,0))
elif PIEZA=='butaca': junta(asiento_canales(tela,maderaz,L=.14,R=.37,prof=.24,hresp=.60,hbrazo=.36,zb=.11,gros=.17,canal=.085,alto_as=.27),(0,.1,0),radians(-28)); LAMP=(.95,.62,0); lampara(LAMP,papel,negro)
elif PIEZA=='sofa':
    junta(asiento_canales(pizarra if TELA=='mandarina' else tela,maderaz,L=1.42,R=.38,prof=.26,hresp=.60,hbrazo=.38,zb=.11,gros=.18,canal=.092,alto_as=.28),(0,.25,0),radians(-7)); LAMP=(1.55,.75,0); lampara(LAMP,papel,negro)
elif PIEZA=='mesa':
    torno('tapa',[(0,.71),(.60,.71),(.628,.722),(.63,.735),(.622,.745),(0,.745)],madera,160,(0,.0,0)); torno('pie',[(0,0),(.20,0),(.20,.71),(0,.71)],maderaz,360,(0,0,0),lambda r,a,z:r*(1-.05*abs(sin(a*14))) if r>0 else 0)
    silla((-.80,-.16,0),radians(100),avena); silla((.70,.36,0),radians(-62),avena); silla((.52,-.62,0),radians(-146),tela)
    LAMP=(-1.35,.75,0); lampara(LAMP,papel,negro)
elif PIEZA=='aparador':
    LL,D,HH=1.70,.44,.62; z0=.17; R=.20
    def cont(u,ex=0):  # planta con esquinas redondas
        sg=[('l',LL-2*R),('a',),('l',D-2*R),('a',),('l',LL-2*R),('a',),('l',D-2*R),('a',)]; ar=R*pi/2; T=2*(LL-2*R)+2*(D-2*R)+4*ar; d=u*T
        x,y=-(LL/2-R),-D/2; a=-pi/2; hx,hy=1,0
        for s in sg:
            l=s[1] if s[0]=='l' else ar
            if d<=l+1e-9:
                if s[0]=='l': return(x+hx*d,y+hy*d,hy,-hx)
                k=a+d/R; c=(x-R*cos(a),y-R*sin(a)); return(c[0]+R*cos(k),c[1]+R*sin(k),cos(k),sin(k))
            d-=l
            if s[0]=='l': x+=hx*l; y+=hy*l
            else: c=(x-R*cos(a),y-R*sin(a)); a+=pi/2; x,y=c[0]+R*cos(a),c[1]+R*sin(a); hx,hy=-hy,hx
        return(x,y,cos(a),sin(a))
    T=2*(LL-2*R)+2*(D-2*R)+2*pi*R; nl=round(T/.026)
    def lam(u,v): x,y,nx,ny=cont(u%1); k=.007*abs(sin(pi*u*nl))**.6; return(x+nx*(k-.007),y+ny*(k-.007),z0+.02+v*(HH-.04))
    ob=[rejilla('tambor',nl*8,2,lam,maderaz,cu=True)]
    for zz in(z0,z0+HH-.022):
        N=200; e=.010; bo=[cont(i/N) for i in range(N)]; vs=[(x+nx*e,y+ny*e,z) for z in(zz,zz+.022) for x,y,nx,ny in bo]
        o=malla('tapa',vs,[tuple(range(N))[::-1],tuple(range(N,2*N))]+[(i,(i+1)%N,N+(i+1)%N,N+i) for i in range(N)],madera,suave=False); bb=o.modifiers.new('b','BEVEL'); bb.width=.004; bb.segments=2; bb.limit_method='ANGLE'; ob.append(o)
    for a in(-1,1):
        for bq in(-1,1): ob.append(torno('pt',[(0,0),(.013,0),(.018,z0+.01),(0,z0+.01)],negro,32,(a*(LL/2-.26),bq*.13,0)))
    junta(ob,(0,.55,0),0)
    ce=liso('#E9733B',.3); ct=z0+HH
    per=[(0,0),(.05,0),(.085,.04),(.10,.10),(.085,.17),(.04,.215),(.032,.25),(.04,.27),(.034,.27),(.026,.25),(0,.2)]
    o=torno('jarron',per,ce,96,(.42,.52,ct)); o.modifiers.new('s','SUBSURF').render_levels=2
    torno('cuenco',[(0,0),(.05,0),(.13,.05),(.145,.075),(.137,.075),(.12,.05),(0,.012)],liso('#E9E6DF',.4),96,(-.38,.5,ct)).modifiers.new('s','SUBSURF').render_levels=2
    LAMP=(1.35,.72,0); lampara(LAMP,papel,negro)
elif PIEZA=='medidor':
    # medidor de luz sobre un alféizar
    caja('alf',(3,.7,.05),(0,.2,.60),madera,.006); mb=liso('#EFEDE6',.45); r0=.062
    torno('cuerpo',[(0,0),(.056,0),(.062,.006),(.062,.030),(.056,.037),(.040,.038),(0,.038)],mb,128,(.0,.08,.626)); 
    md,n,bq=mat('dom'); bq.inputs['Base Color'].default_value=(.95,.95,.93,1); bq.inputs['Roughness'].default_value=.25; bq.inputs['Subsurface Weight'].default_value=.6; bq.inputs['Subsurface Radius'].default_value=(.01,.01,.01)
    torno('dom',[(.036*cos(k/16*pi/2),.036*sin(k/16*pi/2)*.9) for k in range(17)],md,96,(0,.08,.663)); torno('aro',[(.0375,0),(.041,0),(.041,.004),(.0375,.004)],liso('#E8703A',.4),96,(0,.08,.662))
    LAMP=None
# ---- gobo: ventana de seis hojas que solo recorta el sol
mg=liso('#000000',1); G=[]; dist=3.4
SOL=bpy.data.lights.new('sol','SUN'); so=bpy.data.objects.new('sol',SOL); sc.collection.objects.link(so)
fo=Vector((float(opt.get('fx',.75 if PIEZA=='hero' else .05)),.35,.62 if PIEZA!='medidor' else .66))
piv=bpy.data.objects.new('piv',None); sc.collection.objects.link(piv); piv.location=fo
def tira(x0,x1,y0,y1):
    o=malla('g',[(x0,y0,dist),(x1,y0,dist),(x1,y1,dist),(x0,y1,dist)],[(0,1,2,3)],mg,suave=False); o.parent=piv; G.append(o)
    o.visible_camera=False; o.visible_diffuse=False; o.visible_glossy=False; o.visible_transmission=False
vw,vh,mt=.62,1.02,.028; g=9
tira(-g,-vw,-g,g); tira(vw,g,-g,g); tira(-vw,vw,-g,-vh); tira(-vw,vw,vh,g)
tira(-mt,mt,-vh,vh); tira(-vw,vw,-vh/3-mt/1.6,-vh/3+mt/1.6); tira(-vw,vw,vh/3-mt/1.6,vh/3+mt/1.6)
piv.scale=(float(opt.get('gob',1)),)*2+(1,)
# relleno grande y suave desde la izquierda (cielo por la ventana)
AR=bpy.data.lights.new('cielo','AREA'); AR.shape='RECTANGLE'; AR.size=2.6; AR.size_y=2.6; ao=bpy.data.objects.new('cielo',AR); sc.collection.objects.link(ao); ao.location=(-4.0,-1.6,2.3); ao.rotation_euler=(Vector((.6,.4,.4))-ao.location).to_track_quat('-Z','Y').to_euler()
if LAMP:
    PL=bpy.data.lights.new('bomb','POINT'); PL.shadow_soft_size=.16; PL.color=(1,.60,.30); po=bpy.data.objects.new('bomb',PL); sc.collection.objects.link(po); po.location=(LAMP[0],LAMP[1],1.32)
    for o in bpy.data.objects:
        if o.name.startswith('papel'): o.visible_shadow=False
wd=bpy.data.worlds.new('w'); sc.world=wd; wd.use_nodes=True; bg=wd.node_tree.nodes['Background']
def K(t,ks):
    for (a,x),(b_,y) in zip(ks,ks[1:]):
        if t<=b_:
            k=(t-a)/(b_-a); k=max(0,k); k=k*k*(3-2*k); return mezcla(x,y,k) if isinstance(x,tuple) else x+(y-x)*k
    return ks[-1][1]
def hora(t):
    if t<0:  # nublado
        SOL.energy=0; bg.inputs[0].default_value=(.74,.86,.95,1); bg.inputs[1].default_value=.66; AR.energy=95; AR.color=(.80,.91,1); lam=0
    else:
        az=K(t,[(0,-62.),(.5,-24.),(.8,20.),(1,30.)]) if False else -66+t/.8*88
        el=K(t,[(0,20.),(.42,44.),(.80,13.),(1,9.)])
        d=Vector((sin(radians(az))*cos(radians(el)),-cos(radians(az))*cos(radians(el)),sin(radians(el))))
        q=d.to_track_quat('Z','Y').to_euler(); so.rotation_euler=q; piv.rotation_euler=q
        SOL.energy=K(t,[(0,2.6),(.12,4.4),(.42,5.2),(.66,4.6),(.80,1.8),(.86,0),(1,0)]); SOL.angle=radians(.9)
        SOL.color=K(t,[(0,(1,.70,.46)),(.2,(1,.88,.74)),(.42,(1,.95,.88)),(.62,(1,.80,.56)),(.80,(1,.42,.17)),(1,(1,.4,.2))])
        c=K(t,[(0,(.62,.76,1)),(.3,(.80,.90,1)),(.6,(.86,.88,.95)),(.78,(.80,.62,.66)),(.90,(.20,.30,.52)),(1,(.14,.22,.42))]); bg.inputs[0].default_value=(*c,1)
        bg.inputs[1].default_value=K(t,[(0,.36),(.3,.60),(.6,.54),(.78,.32),(.90,.19),(1,.16)])
        AR.energy=K(t,[(0,40.),(.3,66.),(.6,56.),(.78,26.),(.90,16.),(1,13.)]); AR.color=c
        lam=K(t,[(0,0.),(.80,0.),(.92,1.),(1,1.)])
    if LAMP: PL.energy=lam*26; bp.inputs['Emission Strength'].default_value=lam*2.3
# ---- cámara
cam=bpy.data.cameras.new('c'); co=bpy.data.objects.new('c',cam); sc.collection.objects.link(co); sc.camera=co
def mira(p,q,lens): co.location=p; cam.lens=lens; co.rotation_euler=(Vector(q)-Vector(p)).to_track_quat('-Z','Y').to_euler()
if PIEZA=='hero':
    mira((.62,-5.0,1.12),(.62,1,.86),40) if VERT else mira((.12,-4.75,1.06),(.12,1,.79),50)
    if VERT: cam.sensor_fit='HORIZONTAL'; cam.lens=float(opt.get('lens',84)); mira((.98,-5.0,1.12),(.98,1,1.02),cam.lens)
else:
    P={'butaca':((.12,-4.5,1.0),(.12,1,.66),58),'sofa':((.05,-4.6,1.02),(.05,1,.62),50),'mesa':((-.05,-4.6,1.30),(-.05,.6,.52),54),'aparador':((.08,-4.3,.98),(.08,1,.66),54),'medidor':((-.32,-.95,1.02),(.02,.10,.665),62)}[PIEZA]; mira(*P)
if 'lens' in opt and not VERT: cam.lens=float(opt['lens'])
cam.dof.use_dof=PIEZA=='medidor'; cam.dof.focus_distance=1.09; cam.dof.aperture_fstop=5
R=sc.render; R.engine='CYCLES'; c=sc.cycles; c.device='CPU'; c.samples=S; c.use_adaptive_sampling=False; c.adaptive_threshold=.03; c.use_denoising=True; c.denoiser='OPENIMAGEDENOISE'; c.max_bounces=4; c.diffuse_bounces=2; c.glossy_bounces=2; c.caustics_reflective=False; c.caustics_refractive=False; c.seed=7
R.resolution_x=W; R.resolution_y=H; R.use_persistent_data=True; R.image_settings.file_format='PNG'
sc.view_settings.view_transform='AgX'; sc.view_settings.look='AgX - Medium High Contrast'; sc.view_settings.exposure=float(opt.get('ev',.62))
for i,t in enumerate(TS):
    hora(t); R.filepath=os.path.abspath(f"{OUT}{NOM[i] if NOM else f'{i:03d}'}.png"); 
    if not os.path.exists(R.filepath): bpy.ops.render.render(write_still=True)
