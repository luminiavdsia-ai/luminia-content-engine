# Modela y exporta las piezas 3D de Amengua (silla con ropa, bombilla y objetos de la repisa).
# Uso: blender -b --factory-startup -P modelos.py -- <carpeta-modelos> [silla|repisa]
import bpy, bmesh, math, random, sys, struct, json
from mathutils import Vector, Matrix, noise
from mathutils.bvhtree import BVHTree
SAL=sys.argv[sys.argv.index('--')+1]; QUE=(sys.argv+[''])[sys.argv.index('--')+2] if len(sys.argv)>sys.argv.index('--')+2 else ''
random.seed(4)
def limpia():
    bpy.ops.object.select_all(action='SELECT'); bpy.ops.object.delete()
def objeto(nombre,verts,caras,uvs=None):
    m=bpy.data.meshes.new(nombre); m.from_pydata(verts,[],caras); m.update()
    o=bpy.data.objects.new(nombre,m); bpy.context.collection.objects.link(o)
    if uvs:
        l=m.uv_layers.new(name='uv')
        for lp in m.loops: l.data[lp.index].uv=uvs[lp.vertex_index]
    return o
def activa(o):
    bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); bpy.context.view_layer.objects.active=o
def suave(o):
    for p in o.data.polygons: p.use_smooth=True
def bisel(o,a=.003,s=3):
    m=o.modifiers.new('b','BEVEL'); m.width=a; m.segments=s; m.limit_method='ANGLE'; m.angle_limit=.6; suave(o)
    w=o.modifiers.new('w','WEIGHTED_NORMAL'); w.keep_sharp=False
def caja(n,c,t,rot=(0,0,0),b=.003):
    bpy.ops.mesh.primitive_cube_add(size=1,location=c,rotation=rot); o=bpy.context.object; o.name=n; o.scale=t
    bpy.ops.object.transform_apply(location=False,rotation=False,scale=True); bisel(o,b); return o
def cil(n,a,b,r1,r2=None,seg=24):
    a,b=Vector(a),Vector(b); r2=r2 or r1; d=b-a
    bpy.ops.mesh.primitive_cone_add(vertices=seg,radius1=r1,radius2=r2,depth=d.length,location=(a+b)/2,rotation=d.to_track_quat('Z','Y').to_euler()); o=bpy.context.object; o.name=n; bisel(o,min(r1,r2)*.35,2); return o
def torno(n,perfil,seg=64):
    v=[];f=[];uv=[]
    for i,(r,z) in enumerate(perfil):
        for k in range(seg):
            a=k/seg*2*math.pi; v.append((r*math.cos(a),r*math.sin(a),z)); uv.append((k/seg,i/len(perfil)))
    for i in range(len(perfil)-1):
        for k in range(seg): f.append((i*seg+k,i*seg+(k+1)%seg,(i+1)*seg+(k+1)%seg,(i+1)*seg+k))
    o=objeto(n,v,f,uv); suave(o); return o

def exporta(archivo,piezas,suelo=True,rayos=72,dist=.35):
    """piezas: (objeto, color|funcion, tejido) -> binario con pos, normal, color+ao, uv+tejido"""
    dg=bpy.context.evaluated_depsgraph_get(); tris=[]; mallas=[]
    for o,col,tej in piezas:
        ev=o.evaluated_get(dg); me=ev.to_mesh(); me.calc_loop_triangles(); M=o.matrix_world; N=M.to_3x3().inverted().transposed()
        uvl=me.uv_layers.active; cn=me.corner_normals; idx={}; P=[];Nn=[];C=[];U=[];I=[]
        for t in me.loop_triangles:
            for li in t.loops:
                vi=me.loops[li].vertex_index; n=(N@Vector(cn[li].vector)).normalized(); uv=tuple(uvl.data[li].uv) if uvl else (0,0)
                k=(vi,round(n.x,2),round(n.y,2),round(n.z,2),round(uv[0],3))
                if k not in idx:
                    p=M@me.vertices[vi].co; idx[k]=len(P); P.append(p);Nn.append(n);U.append(uv); C.append(col(p,uv) if callable(col) else col)
                I.append(idx[k])
        mallas.append((P,Nn,C,U,I,tej)); ev.to_mesh_clear()
    V=[];F=[]
    for P,_,_,_,I,_ in mallas:
        b=len(V); V+=P; F+=[(I[i]+b,I[i+1]+b,I[i+2]+b) for i in range(0,len(I),3)]
    if suelo: b=len(V); V+=[Vector((-9,-9,0)),Vector((9,-9,0)),Vector((9,9,0)),Vector((-9,9,0))]; F+=[(b,b+1,b+2),(b,b+2,b+3)]
    bvh=BVHTree.FromPolygons(V,F)
    dirs=[]
    for i in range(rayos):
        z=math.sqrt(1-(i+.5)/rayos); r=math.sqrt(1-z*z); a=i*2.399963; dirs.append(Vector((r*math.cos(a),r*math.sin(a),z)))
    out=[];ind=[];b=0
    for P,Nn,C,U,I,tej in mallas:
        cache={}
        for p,n,c,u in zip(P,Nn,C,U):
            k=(round(p.x,4),round(p.y,4),round(p.z,4),round(n.x,1),round(n.y,1),round(n.z,1))
            if k not in cache:
                q=n.to_track_quat('Z','Y'); s=0
                for d in dirs:
                    h=bvh.ray_cast(p+n*.0025,q@d,dist)
                    s+=1 if h[0] is None else min(1,h[3]/dist)**.6*.9
                cache[k]=s/rayos
            # Blender z arriba -> three y arriba
            out+=[p.x,p.z,-p.y,n.x,n.z,-n.y,c[0],c[1],c[2],cache[k],u[0],u[1],tej]
        ind+=[i+b for i in I]; b+=len(P)
    with open(f'{SAL}/{archivo}.bin','wb') as f:
        f.write(struct.pack('<II',b,len(ind)))
        # posición y uv en float32; el resto en 8 bits
        for i in range(b):
            v=out[i*13:i*13+13]
            f.write(struct.pack('<3f2f',v[0],v[1],v[2],v[10],v[11])); f.write(struct.pack('<4b',*[int(max(-127,min(127,x*127))) for x in v[3:6]],0)); f.write(struct.pack('<4B',*[int(max(0,min(255,x*255))) for x in v[6:10]])); f.write(struct.pack('<f',v[12]))
        f.write(struct.pack(f'<{len(ind)}I',*ind))
    print(archivo,b,'vertices',len(ind)//3,'triangulos')

def silla():
    limpia(); ps=[]
    B=.93
    patas=[((-.19,-.19,0),(-.18,-.18,.445)),((.19,-.19,0),(.18,-.18,.445))]
    for a,b in patas: ps.append(cil('pata',a,b,.013,.018))
    for s in(-1,1):
        ps.append(cil('m1',(s*.185,.225,0),(s*.185,.18,.46),.013,.018)); ps.append(cil('m2',(s*.185,.18,.44),(s*.19,.245,B),.018,.013))
    for z,y in((.2,-.185),(.27,-.185)): ps.append(cil('t',(-.18,y,z),(.18,y,z),.009))
    for s in(-1,1): ps.append(cil('t',(s*.18,-.18,.16),(s*.18,.19,.16),.009)); ps.append(cil('t',(s*.18,-.18,.24),(s*.18,.19,.24),.009))
    ps.append(caja('asiento',(0,0,.452),(.41,.42,.028),b=.011))
    for z,y,h in((.62,.2,.05),(.75,.221,.05),(.885,.24,.075)): ps.append(caja('liston',(0,y,z),(.36,.014,h),(-.13,0,0),b=.006))
    # jersey: dos paneles cosidos
    dx=.0125; nb=44; nz=50; nn=9; nm=17; ns=44
    vs=[];uv=[];fc=[];mapa={}
    zt=1.075
    def pon(k,x,y,z,u,v):
        if k not in mapa: mapa[k]=len(vs); vs.append((x,y,z)); uv.append((u,v))
        return mapa[k]
    def pt(lado,i,j):
        x=(i-nb/2)*dx; ax=abs(x)/(nb/2*dx); z=zt-j*dx-.05*max(0,(ax-.3))*(1-min(1,j/nz))
        borde=(i in(0,nb) and j>=nm) or (j==0 and abs(i-nb/2)>=nn) or (i in (0,nb) and j==0)
        g=.085*math.sqrt(max(0,1-ax**4))*min(1,.25+j/6) if not (i in(0,nb) and j<nm) else .055*math.sin(math.pi*j/nm)
        if borde: g=0
        return pon(('b',i,j,0 if g==0 else lado),x,.215+lado*g,z,i*dx,j*dx)
    for lado in(-1,1):
        for i in range(nb):
            for j in range(nz):
                q=[pt(lado,i,j),pt(lado,i+1,j),pt(lado,i+1,j+1),pt(lado,i,j+1)]
                fc.append(q if lado<0 else q[::-1])
        for s in(-1,1):
            def pm(k,j):
                if k==0: return pt(lado,0 if s<0 else nb,j)
                t=k*dx; f=min(1,k/14); ang=math.radians(58); w=1-.32*k/ns
                x0=s*nb/2*dx; z0=zt-j*dx-.035
                cx=x0+s*t*math.cos(ang*f); cz=zt-.05-(nm*dx/2)-t*math.sin(ang*f)
                off=(nm/2-j)*dx*w
                x=cx+s*off*math.sin(ang*f); z=cz+off*math.cos(ang*f)
                g=.055*w*math.sin(math.pi*j/nm)
                return pon(('m',s,k,j,0 if j in(0,nm) else lado),x,.215+lado*g,z,s*(.3+t),j*dx+.0)
            for k in range(ns):
                for j in range(nm):
                    q=[pm(k,j),pm(k+1,j),pm(k+1,j+1),pm(k,j+1)]
                    fc.append(q if (lado<0)==(s>0) else q[::-1])
    j=objeto('jersey',vs,fc,uv)
    bm=bmesh.new(); bm.from_mesh(j.data); bmesh.ops.recalc_face_normals(bm,faces=bm.faces); bm.to_mesh(j.data); bm.free(); suave(j)
    bpy.ops.mesh.primitive_plane_add(size=6); suelo=bpy.context.object
    for o in ps+[suelo]:
        o.modifiers.new('c','COLLISION'); o.collision.thickness_outer=.006; o.collision.cloth_friction=22; o.collision.damping=.6
    for o,mas,fl in((j,.28,2.2),):
        c=o.modifiers.new('tela','CLOTH'); s=c.settings; s.quality=10; s.mass=mas; s.tension_stiffness=22; s.compression_stiffness=22; s.shear_stiffness=8; s.bending_stiffness=fl; s.air_damping=2.5; s.tension_damping=12; s.compression_damping=12
        k=c.collision_settings; k.collision_quality=5; k.distance_min=.006; k.use_self_collision=True; k.self_distance_min=.006; k.self_friction=8
        c.point_cache.frame_end=110
    sc=bpy.context.scene; sc.frame_end=110
    for f in range(1,111): sc.frame_set(f)
    for o in(j,):
        sb=o.modifiers.new('s','SUBSURF'); sb.levels=1
    # gorro con pompón, posado en el travesaño
    dg=bpy.context.evaluated_depsgraph_get(); je=j.evaluated_get(dg); top=max((je.matrix_world@v.co).z for v in je.data.vertices if abs(v.co.x)<.08)
    print('alto del jersey',top)
    per=[(.0,.205),(.02,.204),(.045,.197),(.068,.182),(.084,.16),(.094,.13),(.099,.1),(.1,.075),(.1,.062),(.107,.058),(.111,.05),(.111,.02),(.108,.008),(.103,.004),(.098,.01),(.096,.03),(.093,.07),(.085,.12)]
    fin=[]
    for a,b in zip(per,per[1:]):
        for t in range(3): fin.append((a[0]+(b[0]-a[0])*t/3,a[1]+(b[1]-a[1])*t/3))
    fin.append(per[-1]); g=torno('gorro',fin,192)
    for i,v in enumerate(g.data.vertices):
        fila=i//192; k=i%192; vuelta=27<=fila<=39; am=.0042 if vuelta else .0026
        r=math.hypot(v.co.x,v.co.y)
        if r>.012: e=1+am*math.sin(k/192*2*math.pi*32)/r; v.co.x*=e; v.co.y*=e
        z=v.co.z; v.co.x+=.03*max(0,(z-.07)/.13)**1.6; v.co.z-=.02*max(0,(z-.1)/.1)*(v.co.x>0); v.co+=.006*noise.noise_vector(v.co*14)
    Mg=Matrix.Translation((.012,.235,top-.052))@Matrix.Rotation(.13,4,'Y')@Matrix.Rotation(-.1,4,'X')@Matrix.Diagonal((1.0,.92,1.05,1)); g.matrix_world=Mg
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=6,radius=.036); po=bpy.context.object; suave(po)
    for v in po.data.vertices:
        d=v.co.normalized(); v.co*=1+.22*noise.noise(d*9)+.16*noise.noise(d*21)
    po.matrix_world=Mg@Matrix.Translation((.032,0,.215))
    bpy.context.view_layer.update()
    madera=(.50,.25,.12)
    raya=lambda p,u:((.10,.20,.52) if (abs(u[1])%.05)<.0185 and .055<u[1]<.56 and u[0]>=0 and u[0]<=.551 else (.10,.20,.52) if ((abs(u[0])-.3)%.05)<.0185 and (abs(u[0])>.5512 or u[0]<0) and abs(u[0])<.80 else (.86,.82,.72))
    exporta('silla',[(o,madera,0) for o in ps]+[(j,raya,1),(g,(.80,.20,.12),3),(po,(.90,.84,.72),4)])
    bpy.ops.wm.save_as_mainfile(filepath='/tmp/silla.blend')

def repisa():
    papel=(.86,.83,.76)
    # sobre con ventanilla, apoyado
    limpia(); inc=.2
    M=Matrix.Translation((0,0,.0555))@Matrix.Rotation(-inc,4,'X')
    s=caja('sobre',(0,0,0),(.22,.0035,.11),b=.0012); v=caja('v',(-.045,-.0021,-.018),(.085,.0006,.032),b=.0002)
    t1=caja('t',(.083,-.0021,.034),(.026,.0006,.026),b=.0002)
    ls=[caja('l',(-.052+(-.004*i),-.0026,-.009-.008*i),(.062-.012*i,.0003,.0022),b=.0001) for i in range(3)]
    fr=[caja('f',(.0,-.0021,.052),(.214,.0004,.0012),b=.0001)]
    for o in[s,v,t1]+ls+fr: o.matrix_world=M@o.matrix_world
    bpy.context.view_layer.update()
    exporta('sobre',[(s,papel,5),(v,(.62,.68,.70),0),(t1,(.10,.20,.52),0)]+[(l,(.1,.1,.1),0) for l in ls]+[(f,(.6,.57,.5),0) for f in fr],dist=.08)
    # móvil de pie, apoyado
    limpia(); M=Matrix.Translation((0,0,.0765))@Matrix.Rotation(-.17,4,'X')
    a=caja('m',(0,0,0),(.074,.0085,.152),b=.0002); a.modifiers.clear(); 
    bm=bmesh.new(); bm.from_mesh(a.data); es=[e for e in bm.edges if abs((e.verts[0].co-e.verts[1].co).y)>.005]; bmesh.ops.bevel(bm,geom=es,offset=.011,segments=10,affect='EDGES',profile=.5); bm.to_mesh(a.data); bm.free(); bisel(a,.0018,3)
    p=caja('p',(0,-.0043,0),(.068,.0006,.146),b=.0001); p.modifiers.clear()
    bm=bmesh.new(); bm.from_mesh(p.data); es=[e for e in bm.edges if abs((e.verts[0].co-e.verts[1].co).y)>.0004]; bmesh.ops.bevel(bm,geom=es,offset=.008,segments=10,affect='EDGES',profile=.5); bm.to_mesh(p.data); bm.free()
    bo=[caja('b',(x,-.0048,z),(w,.0004,.011),b=.0001) for x,z,w in((-.012,.03,.038),(-.016,.014,.03),(.012,-.008,.036))]
    for o in[a,p]+bo: o.matrix_world=M@o.matrix_world
    bpy.context.view_layer.update()
    exporta('movil',[(a,(.10,.10,.11),6),(p,(.035,.04,.05),6)]+[(b,(.30,.36,.42) if i<2 else (.10,.20,.52),0) for i,b in enumerate(bo)],dist=.08)
    # vaso con un cepillo
    limpia(); ex=[(.0,.006),(.028,.006),(.031,.008),(.0345,.05),(.037,.098),(.0385,.1),(.04,.098),(.0375,.05),(.034,.004),(.032,.0),(0,0)]
    fi=[]
    for a,b in zip(ex,ex[1:]):
        for t in range(4): fi.append((a[0]+(b[0]-a[0])*t/4,a[1]+(b[1]-a[1])*t/4))
    va=torno('vaso',fi+[ex[-1]],96)
    d0=Vector((-.022,.004,.008)); d1=Vector((.052,-.004,.19)); d=(d1-d0).normalized(); ce=cil('c',d0,d1,.0042,.0036); cu=cil('c2',d1-d*.012,d1+d*.012,.0036,.0055); q=d.to_track_quat('Z','Y').to_matrix().to_4x4()
    cab=caja('cab',(0,0,0),(.011,.0065,.03),b=.003); cab.matrix_world=Matrix.Translation(d1+d*.024)@q
    cer=[]
    for i in range(7):
        for k in range(3):
            c=caja('ce',(0,0,0),(.0026,.012,.003),b=.0006); c.matrix_world=Matrix.Translation(d1+d*.024)@q@Matrix.Translation(((k-1)*.0033,-.009,-.0115+i*.0038)); cer.append(c)
    bpy.context.view_layer.update()
    exporta('vaso',[(va,(.42,.50,.47),7),(ce,(.80,.20,.12),6),(cu,(.80,.20,.12),6),(cab,(.80,.20,.12),6)]+[(c,papel,0) for c in cer],dist=.08)
    # chupete
    limpia()
    di=[(0,.004),(.008,.0045),(.016,.004),(.021,.002),(.022,0),(.021,-.002),(.016,-.0025),(0,-.0025)]
    e=torno('esc',[(a[0]+(b[0]-a[0])*t/4,a[1]+(b[1]-a[1])*t/4) for a,b in zip(di,di[1:]) for t in range(4)]+[di[-1]],96)
    for v in e.data.vertices: v.co.x*=1.18*(1-.1*math.cos(2*math.atan2(v.co.y,v.co.x)+0)); v.co.z+=(v.co.x**2)*9
    te=torno('tet',[(.0055,0),(.005,.006),(.0055,.012),(.0085,.018),(.0098,.023),(.009,.028),(.006,.0315),(.003,.0328),(0,.033)],64)
    bpy.ops.mesh.primitive_torus_add(major_radius=.0155,minor_radius=.0022,major_segments=64,minor_segments=16,location=(0,-.012,-.009),rotation=(math.pi/2*0+.75,0,0)); an=bpy.context.object; suave(an)
    bt=torno('bot',[(0,-.007),(.006,-.0068),(.009,-.005),(.0095,-.002)],48)
    # de pie sobre el escudo y el aro
    M=Matrix.Translation((0,0,.0235))@Matrix.Rotation(math.radians(118),4,'X')@Matrix.Diagonal((1.25,1.25,1.25,1))
    for o in(e,te,an,bt): o.matrix_world=M@o.matrix_world
    bpy.context.view_layer.update(); mz=min((o.matrix_world@v.co).z for o in(e,te,an,bt) for v in o.data.vertices)
    for o in(e,te,an,bt): o.matrix_world=Matrix.Translation((0,0,-mz))@o.matrix_world
    bpy.context.view_layer.update()
    exporta('chupete',[(e,(.62,.74,.82),6),(te,(.62,.36,.14),7),(an,(.90,.84,.72),6),(bt,(.90,.84,.72),6)],dist=.05)
if QUE!='repisa': silla()
if QUE!='silla': repisa()
