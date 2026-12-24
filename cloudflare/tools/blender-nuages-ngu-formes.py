import bpy, sys, math, random, os
from mathutils import Vector
out=os.path.abspath(sys.argv[sys.argv.index('--')+1]); variantes=[int(x) for x in sys.argv[sys.argv.index('--')+2].split(',')]
bpy.ops.wm.read_factory_settings(use_empty=True)
sc=bpy.context.scene; sc.render.engine='CYCLES'
pr=bpy.context.preferences.addons['cycles'].preferences; pr.compute_device_type='OPTIX'; pr.get_devices()
for d in pr.devices: d.use=True
sc.cycles.device='GPU'; sc.cycles.samples=48; sc.cycles.use_denoising=True
sc.cycles.volume_bounces=4; sc.cycles.volume_max_steps=256; sc.cycles.volume_step_rate=1.0
sc.render.resolution_x=960; sc.render.resolution_y=600; sc.render.film_transparent=True
sc.view_settings.view_transform='Standard'
sc.render.image_settings.file_format='PNG'; sc.render.image_settings.color_mode='RGBA'
cam=bpy.data.cameras.new('c'); cam.type='ORTHO'; cam.ortho_scale=16
co=bpy.data.objects.new('c',cam); sc.collection.objects.link(co); co.location=(0,-20,0); co.rotation_euler=(math.radians(90),0,0); sc.camera=co
w=bpy.data.worlds.new('w'); sc.world=w; w.use_nodes=True
bg=w.node_tree.nodes['Background']; bg.inputs[0].default_value=(0.55,0.66,0.86,1); bg.inputs[1].default_value=0.75
su=bpy.data.lights.new('s','SUN'); su.energy=3.2; su.color=(1,0.93,0.8); su.angle=0.1
s=bpy.data.objects.new('s',su); sc.collection.objects.link(s); s.rotation_euler=(math.radians(40),math.radians(42),0)
def mat():
    m=bpy.data.materials.new('n'); m.use_nodes=True; t=m.node_tree; t.nodes.clear(); L=t.links.new
    def nd(k,**kw):
        n=t.nodes.new(k)
        for a,b in kw.items(): setattr(n,a,b)
        return n
    def mt(op,a,b=None):
        n=nd('ShaderNodeMath',operation=op)
        for i,v in enumerate([a,b]):
            if v is None: continue
            if isinstance(v,(int,float)): n.inputs[i].default_value=v
            else: L(v,n.inputs[i])
        return n.outputs[0]
    tc=nd('ShaderNodeTexCoord'); geo=nd('ShaderNodeNewGeometry')
    ln=nd('ShaderNodeVectorMath',operation='LENGTH'); L(tc.outputs['Object'],ln.inputs[0])
    off=nd('ShaderNodeCombineXYZ'); ad=nd('ShaderNodeVectorMath',operation='ADD'); L(geo.outputs['Position'],ad.inputs[0]); L(off.outputs[0],ad.inputs[1])
    no=nd('ShaderNodeTexNoise'); L(ad.outputs[0],no.inputs['Vector']); no.inputs['Scale'].default_value=0.85; no.inputs['Detail'].default_value=9; no.inputs['Roughness'].default_value=0.62
    thr=nd('ShaderNodeValue')
    d=mt('ADD', mt('SUBTRACT',1.0,ln.outputs['Value']), mt('MULTIPLY', mt('SUBTRACT',no.outputs['Fac'],0.5), 3.4))
    d=mt('SUBTRACT',d,thr.outputs[0])
    d=mt('MINIMUM', mt('MAXIMUM', mt('MULTIPLY',d,7.0),0.0),1.0)
    d=mt('MULTIPLY', d, mt('MINIMUM', mt('MAXIMUM', mt('MULTIPLY', mt('SUBTRACT',1.0,ln.outputs['Value']),5.0),0.0),1.0))
    fade=nd('ShaderNodeValue'); d=mt('MULTIPLY',d,fade.outputs[0])
    v=nd('ShaderNodeVolumePrincipled'); v.inputs['Color'].default_value=(0.93,0.94,0.97,1); v.inputs['Anisotropy'].default_value=0.35; L(d,v.inputs['Density'])
    o=nd('ShaderNodeOutputMaterial'); L(v.outputs[0],o.inputs['Volume'])
    return m,off,thr,fade
# Huit nuages de formes différentes (Norman, 2026-12-24 : « pas une répétition de la même image ») : chaque variante tire ses boules au hasard, le tout reste dans le cadre (aucun bord coupé).
for v in variantes:
    random.seed(100+v*13)
    for ob in [o for o in sc.collection.objects if o.type=='MESH']: bpy.data.objects.remove(ob)
    n=random.randint(5,10); etale=random.uniform(2.6,4.6)
    for k in range(n):
        x=-etale+2*etale*k/(n-1)+random.uniform(-0.8,0.8)
        dome=1-(x/(etale+1.5))**2
        sz=random.uniform(0.9,1.9)*(0.55+dome*0.6); sx=sz*random.uniform(1.1,1.8)
        z=random.uniform(-0.5,0.3)+dome*random.uniform(0,1.5)-0.4
        bpy.ops.mesh.primitive_cube_add(size=2,location=(x,random.uniform(-0.8,0.8),z)); ob=bpy.context.object; ob.scale=(sx,1.8,sz)
        m,off,thr,fade=mat(); ob.data.materials.append(m)
        off.inputs[0].default_value=v*11.0+k; off.inputs[2].default_value=v*5.0; thr.outputs[0].default_value=0.05; fade.outputs[0].default_value=2.6
    sc.render.filepath=os.path.join(out,'n%d.png'%v); bpy.ops.render.render(write_still=True)
