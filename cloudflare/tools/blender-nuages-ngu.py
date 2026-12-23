import bpy, sys, math, random, os
from mathutils import Vector
out=os.path.abspath(sys.argv[sys.argv.index('--')+1]); frames=[int(x) for x in sys.argv[sys.argv.index('--')+2].split(',')]; N=36
bpy.ops.wm.read_factory_settings(use_empty=True)
sc=bpy.context.scene; sc.render.engine='CYCLES'
pr=bpy.context.preferences.addons['cycles'].preferences; pr.compute_device_type='OPTIX'; pr.get_devices()
for d in pr.devices: d.use=True
sc.cycles.device='GPU'; sc.cycles.samples=48; sc.cycles.use_denoising=True
sc.cycles.volume_bounces=4; sc.cycles.volume_max_steps=256; sc.cycles.volume_step_rate=1.0
sc.render.resolution_x=960; sc.render.resolution_y=540; sc.render.film_transparent=True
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
random.seed(7); puffs=[]
for x,z,sx,sz in [(-5.6,1.9,3.0,1.8),(-0.6,2.4,3.4,1.9),(4.8,1.7,3.2,1.9),(-3.2,-0.3,3.4,2.0),(2.2,-0.1,3.6,2.0),(6.8,-0.8,2.6,1.7),(-6.6,-1.6,2.7,1.7),(-0.8,-2.2,3.4,1.8),(4.2,-2.3,3.1,1.7)]:
    bpy.ops.mesh.primitive_cube_add(size=2,location=(x,random.uniform(-0.8,0.8),z)); ob=bpy.context.object; ob.scale=(sx,1.9,sz)
    m,off,thr,fade=mat(); ob.data.materials.append(m); puffs.append((ob,off,thr,fade,x,z,random.uniform(0,0.25)))
for f in frames:
    t=f/(N-1)
    for ob,off,thr,fade,x,z,dl in puffs:
        u=min(1,max(0,(t-dl*(abs(x)/7))/(1-0.25))); e=u*u*(3-2*u)
        side=-1 if x<0 else 1
        ob.location.x=x+side*e*(4.5+abs(x)*0.25); ob.location.z=z+e*(0.6 if z>0 else -0.3)
        off.inputs[0].default_value=-side*e*2.2+x; off.inputs[2].default_value=-e*0.8
        thr.outputs[0].default_value=0.05+e*1.35
        fade.outputs[0].default_value=2.6*(1-e**2)
    sc.render.filepath=os.path.join(out,'f%03d.png'%f); bpy.ops.render.render(write_still=True)
