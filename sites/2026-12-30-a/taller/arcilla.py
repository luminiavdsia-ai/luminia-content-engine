# Taller de arcilla: utilidades de modelado para Blender (obra propia).
import bpy, bmesh, math, random
from mathutils import Vector, noise, Matrix

def limpiar():
    bpy.ops.wm.read_factory_settings(use_empty=True)

def lin(h):
    h=h.lstrip('#'); c=[int(h[i:i+2],16)/255 for i in (0,2,4)]
    return tuple((x/12.92 if x<=.04045 else ((x+.055)/1.055)**2.4) for x in c)+(1,)

_mats={}
def arcilla(hexa, rug=.5, huellas=1.0, escala=1.0):
    k=(hexa,rug,huellas,escala)
    if k in _mats: return _mats[k]
    m=bpy.data.materials.new('a'+hexa); m.use_nodes=True
    nt=m.node_tree; n=nt.nodes; l=nt.links
    b=next(x for x in n if x.type=='BSDF_PRINCIPLED')
    b.inputs['Roughness'].default_value=rug
    b.inputs['Subsurface Weight'].default_value=0
    b.inputs['Subsurface Radius'].default_value=(.08,.05,.03)
    b.inputs['Subsurface Scale'].default_value=.5
    tc=n.new('ShaderNodeTexCoord'); mp=n.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value=(escala,)*3
    l.new(tc.outputs['Object'],mp.inputs['Vector']); v=mp.outputs['Vector']
    def ruido(s,d=3):
        x=n.new('ShaderNodeTexNoise'); x.inputs['Scale'].default_value=s; x.inputs['Detail'].default_value=d; l.new(v,x.inputs['Vector']); return x.outputs['Fac'] if 'Fac' in x.outputs else x.outputs[0]
    at=n.new('ShaderNodeAttribute'); at.attribute_name='dent'
    # color: varia un poco y se oscurece dentro de la huella
    mx=n.new('ShaderNodeMix'); mx.data_type='RGBA'
    c=lin(hexa); mx.inputs[6].default_value=tuple(x*.9 for x in c[:3])+(1,); mx.inputs[7].default_value=tuple(min(1,x*1.06) for x in c[:3])+(1,)
    l.new(ruido(1.6),mx.inputs[0])
    m2=n.new('ShaderNodeMix'); m2.data_type='RGBA'; l.new(mx.outputs[2],m2.inputs[6]); m2.inputs[7].default_value=(c[0]*.55,c[1]*.42,c[2]*.42,1)
    ma=n.new('ShaderNodeMath'); ma.operation='MULTIPLY'; ma.inputs[1].default_value=.55; l.new(at.outputs['Fac'],ma.inputs[0]); l.new(ma.outputs[0],m2.inputs[0])
    l.new(m2.outputs[2],b.inputs['Base Color'])
    # surcos de huella dactilar
    w=n.new('ShaderNodeTexWave'); w.wave_type='RINGS'; w.rings_direction='Y'; w.inputs['Scale'].default_value=9; w.inputs['Distortion'].default_value=5; w.inputs['Detail'].default_value=1; w.inputs['Detail Scale'].default_value=.7
    l.new(v,w.inputs['Vector'])
    rampa=n.new('ShaderNodeMapRange'); rampa.inputs[1].default_value=.52; rampa.inputs[2].default_value=.72; rampa.inputs[4].default_value=.3*huellas; l.new(ruido(1.9,1),rampa.inputs[0])
    mxx=n.new('ShaderNodeMath'); mxx.operation='MAXIMUM'; l.new(rampa.outputs[0],mxx.inputs[0]); l.new(at.outputs['Fac'],mxx.inputs[1])
    mul=n.new('ShaderNodeMath'); mul.operation='MULTIPLY'; l.new(mxx.outputs[0],mul.inputs[0]); l.new(w.outputs['Fac'],mul.inputs[1])
    b1=n.new('ShaderNodeBump'); b1.inputs['Strength'].default_value=.35; b1.inputs['Distance'].default_value=.03/escala; l.new(mul.outputs[0],b1.inputs['Height'])
    b2=n.new('ShaderNodeBump'); b2.inputs['Strength'].default_value=.3; b2.inputs['Distance'].default_value=.05/escala; l.new(ruido(7,4),b2.inputs['Height']); l.new(b1.outputs[0],b2.inputs['Normal'])
    b3=n.new('ShaderNodeBump'); b3.inputs['Strength'].default_value=.16; b3.inputs['Distance'].default_value=.01/escala; l.new(ruido(60,2),b3.inputs['Height']); l.new(b2.outputs[0],b3.inputs['Normal'])
    l.new(b3.outputs[0],b.inputs['Normal'])
    _mats[k]=m; return m

def caja(bm,c,t,rot=None):
    M=Matrix.Translation(c)@(rot.to_4x4() if rot else Matrix())@Matrix.Diagonal((*t,1))
    bmesh.ops.create_cube(bm,size=1,matrix=M)
def bola(bm,c,r,esc=(1,1,1)):
    bmesh.ops.create_uvsphere(bm,u_segments=32,v_segments=20,radius=r,matrix=Matrix.Translation(c)@Matrix.Diagonal((*esc,1)))
def cil(bm,a,b,r,r2=None,seg=24):
    a=Vector(a);b=Vector(b);d=b-a
    bmesh.ops.create_cone(bm,cap_ends=True,segments=seg,radius1=r,radius2=r if r2 is None else r2,depth=d.length,matrix=Matrix.Translation((a+b)/2)@d.to_track_quat('Z','Y').to_matrix().to_4x4())

def pieza(nombre,fn,color,vox=.035,suave=6,bulto=.012,cortes=None,dents=(),padre=None,rug=.5,origen=(0,0,0),huellas=1.0,escala=1.0,frec=1.7):
    """fn(bm) anade volumenes; se funden con voxeles, se suavizan y se amasan."""
    def obj(f,n):
        bm=bmesh.new(); f(bm); me=bpy.data.meshes.new(n); bm.to_mesh(me); bm.free(); o=bpy.data.objects.new(n,me); bpy.context.collection.objects.link(o); return o
    o=obj(fn,nombre); r=o.modifiers.new('v','REMESH'); r.mode='VOXEL'; r.voxel_size=vox
    c=None
    if cortes:
        c=obj(cortes,'corte'); rr=c.modifiers.new('v','REMESH'); rr.mode='VOXEL'; rr.voxel_size=vox
        b=o.modifiers.new('b','BOOLEAN'); b.operation='DIFFERENCE'; b.object=c; b.solver='EXACT'
        r2=o.modifiers.new('v2','REMESH'); r2.mode='VOXEL'; r2.voxel_size=vox
    s=o.modifiers.new('s','SMOOTH'); s.factor=.5; s.iterations=suave
    dg=bpy.context.evaluated_depsgraph_get(); me=bpy.data.meshes.new_from_object(o.evaluated_get(dg)); o.modifiers.clear(); o.data=me
    if c: bpy.data.objects.remove(c)
    normales=[v.normal.copy() for v in me.vertices]; semilla=Vector((hash(nombre)%97 if False else sum(map(ord,nombre))%97,3.1,7.7))
    at=me.attributes.new('dent','FLOAT','POINT')
    for v,nn in zip(me.vertices,normales):
        p=v.co.copy(); q=p*frec+semilla
        d=noise.noise(q)*bulto*1.6+noise.noise(q*2.7)*bulto*.7
        off=nn*d; m=0
        for (cx,dirv,rad,prof) in dents:
            dv=Vector(dirv).normalized(); rel=p-Vector(cx); ax=rel.dot(dv); rho=(rel-dv*ax); rho.z*=.78; rh=rho.length/rad
            if rh<2 and abs(ax)<rad*1.3 and nn.dot(dv)>-.2:
                g=math.exp(-(rh**3.2)); off+=dv*(-prof*g+prof*.3*math.exp(-((rh-1.28)/.2)**2)); m=max(m,g)
        v.co=p+off; at.data[v.index].value=m
    if any(origen):
        me.transform(Matrix.Translation(-Vector(origen))); o.location=origen
    me.materials.clear()
    for p in me.polygons: p.use_smooth=True; p.material_index=0
    me.materials.append(arcilla(color,rug,huellas,escala))
    if padre: o.parent=padre; o.matrix_parent_inverse=Matrix.Translation(-Vector(padre.location))
    return o

def vacio(n,loc=(0,0,0),padre=None):
    e=bpy.data.objects.new(n,None); e.location=loc; bpy.context.collection.objects.link(e)
    if padre: e.parent=padre; e.matrix_parent_inverse=Matrix.Translation(-Vector(padre.location))
    return e

def luz(fondo='#F0EFD6',sol=2.25,amb=.62,ang=14,rot=(48,0,-38)):
    w=bpy.data.worlds.new('w'); bpy.context.scene.world=w; w.use_nodes=True
    bg=next(x for x in w.node_tree.nodes if x.type=='BACKGROUND'); bg.inputs[0].default_value=lin(fondo); bg.inputs[1].default_value=amb
    s=bpy.data.lights.new('sol','SUN'); s.energy=sol; s.angle=math.radians(ang); s.color=(1,.95,.87)
    o=bpy.data.objects.new('sol',s); o.rotation_euler=[math.radians(a) for a in rot]; bpy.context.collection.objects.link(o)

def cama(lente=50):
    c=bpy.data.cameras.new('cam'); c.lens=lente; c.clip_end=300; o=bpy.data.objects.new('cam',c); bpy.context.collection.objects.link(o); bpy.context.scene.camera=o; return o

def mirar(o,pos,obj):
    o.location=pos; o.rotation_euler=(Vector(obj)-Vector(pos)).to_track_quat('-Z','Y').to_euler()

def motor(w,h,muestras=40,alfa=False):
    s=bpy.context.scene; s.render.engine='CYCLES'; s.cycles.device='CPU'; s.cycles.samples=muestras; s.cycles.use_adaptive_sampling=True; s.cycles.adaptive_threshold=.08
    s.cycles.use_denoising=True; s.cycles.denoiser='OPENIMAGEDENOISE'; s.cycles.max_bounces=2; s.cycles.diffuse_bounces=2; s.cycles.glossy_bounces=1; s.cycles.caustics_reflective=False; s.cycles.caustics_refractive=False
    s.render.use_persistent_data=True
    s.render.resolution_x=w; s.render.resolution_y=h; s.render.resolution_percentage=100; s.view_settings.view_transform='Standard'; s.render.film_transparent=alfa
    s.render.image_settings.file_format='PNG'; s.render.image_settings.color_mode='RGBA' if alfa else 'RGB'

def foto(ruta):
    bpy.context.scene.render.filepath=ruta; bpy.ops.render.render(write_still=True)

def sombra():
    bpy.ops.mesh.primitive_plane_add(size=80,location=(0,0,-.13)); bpy.context.object.is_shadow_catcher=True
