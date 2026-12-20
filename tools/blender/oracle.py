"""Run from repo root with Blender 5.3 --background --factory-startup --python tools/blender/oracle.py"""
import bpy, math, pathlib
from math import sin,cos,pi
from mathutils import Vector as V, Euler, Matrix
root=pathlib.Path(__file__).resolve().parents[2]
bpy.ops.wm.read_factory_settings(use_empty=True)
scene=bpy.context.scene
scene.render.fps=24
materials=[]
def paint(name,hexcode,metal=0,glow=0,texture=False):
    m=bpy.data.materials.new(name)
    m.use_nodes=True
    p=m.node_tree.nodes.get('Principled BSDF')
    color=tuple((int(hexcode[i:i+2],16)/255)**2.2 for i in (0,2,4))+(1,)
    m.diffuse_color=p.inputs['Base Color'].default_value=color
    p.inputs['Metallic'].default_value=metal
    p.inputs['Roughness'].default_value=.36
    if glow:
        p.inputs['Emission Color'].default_value=color
        p.inputs['Emission Strength'].default_value=glow
    if texture:
        node=m.node_tree.nodes.new('ShaderNodeTexImage')
        node.image=bpy.data.images.load(str(root/'nekzali/atlas.jpg'))
        node.image.pack()
        m.node_tree.links.new(node.outputs[0],p.inputs['Base Color'])
    materials.append(m)
    return len(materials)-1
hide=paint('Malachite scales','ffffff',.15,texture=True)
gold=paint('Hammered sun gold','f9b643',.68)
brass=paint('Antique bronze','a45327',.62)
dark=paint('Obsidian','102637',.25)
jade=paint('Jade','128d87',.22)
light=paint('Sea glass','58ceb7')
bone=paint('Ivory','ffebc2')
fire=paint('Soul fire','59ffdf',0,2.6)
white=paint('Spirit core','caffef',0,3)
wine=paint('Garnet','9e1643')
red=paint('Vermilion','f45035')
verts=[]; faces=[]; indices=[]; uv=[]; weights={}
joint='Root'
def point(p):
    weights.setdefault(joint,[]).append(len(verts))
    verts.append(tuple(p))
def grid(rows,m,turns=1,cycles=1):
    n=len(rows[0]); start=len(verts)
    for i,row in enumerate(rows):
        for j,p in enumerate(row):
            point(p)
            if i:
                k=start+i*n+j; l=start+i*n+(j+1)%n
                faces.append((k-n,l-n,l,k)); indices.append(m)
                u=j*turns/n%1; step=cycles/(len(rows)-1); v=((i-1)*cycles%(len(rows)-1))/(len(rows)-1)
                uv.extend([(.008+x*.48,.008+y*.48) for x,y in ((u,v),(u+turns/n,v),(u+turns/n,v+step),(u,v+step))])
def orb(m,p,r,rot=(0,0,0),n=16,h=10):
    R=Euler(rot).to_matrix()@Matrix.Diagonal(V(r))
    grid([[V(p)+R@V((cos(a)*cos(b),sin(a)*cos(b),sin(b))) for a in (2*pi*j/n for j in range(n))] for b in ((i/h-.5)*3.139 for i in range(h+1))],m)
def tube(m,pts,r,n=12,turns=1,cycles=1):
    pts=list(map(V,pts)); rows=[]; x=V((1,0,0))
    for i,p in enumerate(pts):
        z=(pts[min(i+1,len(pts)-1)]-pts[max(i-1,0)]).normalized()
        if abs(z.dot(x))>.995:x=z.orthogonal()
        y=z.cross(x).normalized(); x=y.cross(z).normalized()
        rows.append([p+(x*cos(2*pi*j/n)+y*sin(2*pi*j/n))*r[i] for j in range(n)])
    grid(rows,m,turns,cycles)
def ring(m,p,r,w,rot=(0,0,0),aspect=1):
    R=Euler(rot).to_matrix()
    tube(m,[V(p)+R@V((r*cos(i*pi/20),aspect*r*sin(i*pi/20),0)) for i in range(41)],[w]*41,8)
def gem(p,r,m=fire):
    orb(gold,p,(r*.88,r*.49,r*1.27),n=8,h=4)
    orb(m,(p[0],p[1]-r*.27,p[2]),(r*.64,r*.5,r),n=6,h=4)
# A continuous widening coil. One UV island per half-turn avoids stretching.
path=[]; radii=[]
for i in range(145):
    u=i/144; a=u*4.45*pi-1.25; r=3.65-2.77*u
    path.append((r*sin(a),r*cos(a),.18+.65*min(u*5,1)+2.8*u**1.57))
    radii.append(.015+.91*min(1,u*4.2))
path.extend([(0,.57,3.93),(0,.21,4.25),(0,0,4.67)])
radii.extend([.95,.92,.87])
tube(hide,path,radii,24,cycles=7)
for i in (16,20,24,60,64,98,102):
    tube(gold,path[i-1:i+2],[radii[i]+.025]*3,20)
joint='Spine'
tube(hide,[(0,0,z) for z in (3.8,4.25,4.75,5.3,5.9,6.28,6.6,7.35)],[.7,1,.93,.85,1.18,1.38,.69,.52],24)
for i in range(6):
    z=4.47+i*.34; w=[.88,.82,.85,.95,1.08,1.12][i]
    orb(brass,(0,-w+.16,z),(w,.27,.39))
    orb(gold,(0,-w+.09,z+.055),(w*.96,.26,.33))
for z,r in [(4.2,1),(4.4,1.02),(6.52,1.13),(6.73,.87)]:ring(gold,(0,0,z),r,.105)
gem((0,-1.36,6.09),.43)
gem((0,-1.08,4.31),.27,wine)
joint='Crown'
# Flared mantle, sunburst quills and a segmented gold border.
for i in range(-8,9):
    a=i*.173; length=3.48-.11*abs(i)+(.25 if i%2==0 else 0)
    for m,w,d,offset in [(wine,.41,.14,0),(red,.27,.1,-.12),(gold,.045,.06,-.2)]:
        orb(m,(sin(a)*length*.68,.97+offset,7.39+cos(a)*length*.68),(w,d,length*.39),(0,a,0),10,6)
for m,y,w,h in [(brass,.75,2.79,2.59),(gold,.58,2.72,2.51),(dark,.47,2.57,2.38),(hide,.39,2.44,2.25)]:
    orb(m,(0,y,7.78),(w,.51,h),n=32,h=20)
for s in [-1,1]:
    for i in range(6):
        a=.52+i*.38
        orb(gold,(s*2.53*sin(a),.22,7.78+2.33*cos(a)),(.12,.12,.29),(0,s*(a+pi/2),0),8,6)
    ring(gold,(s*1.91,-.28,7.33),.41,.077,(pi/2,0,0),1.37)
    gem((s*1.91,-.32,6.63),.21)
    tube(bone,[(s*1.56,0,8.4),(s*2.09,-.12,8.91),(s*2.36,-.25,9.55),(s*2.27,-.37,10.26)],[.33,.26,.15,.006])
orb(jade,(0,-.39,7.87),(1.29,1.05,1.37),n=28,h=16)
orb(dark,(0,-1.17,7.32),(1.03,.89,.55))
orb(light,(0,-1.33,7.08),(.88,.8,.27))
orb(jade,(0,-1.4,7.62),(1.08,.95,.45))
for s in [-1,1]:
    orb(dark,(s*.47,-2.22,7.74),(.145,.105,.085),(0,-s*.3,0))
    orb(dark,(s*.62,-1.23,8.12),(.59,.25,.36),(0,-s*.28,0))
    orb(fire,(s*.62,-1.4,8.13),(.43,.18,.17),(0,-s*.3,0))
    orb(dark,(s*.64,-1.573,8.13),(.043,.028,.151))
    orb(gold,(s*.73,-1.29,8.47),(.86,.19,.17),(0,-s*.38,0))
    tube(bone,[(s*.77,-1.88,7.52),(s*.81,-1.99,7.2),(s*.79,-2.04,6.91),(s*.68,-2.01,6.57)],[.18,.153,.095,.006])
    tube(gold,[(0,-1.39,8.48),(s*.65,-1.04,8.94),(s*1.11,-.77,9.75)],[.26,.22,.008])
gem((0,-1.48,8.8),.43)
for s,side in [(-1,'L'),(1,'R')]:
    joint='Arm'+side
    a=(s*1.35,0,6.21); b=(s*2.49,-.14,5.14)
    tube(jade,[a,(s*1.98,0,5.67),b],[.43,.46,.34])
    orb(gold,a,(.92,.95,.7));orb(hide,(a[0],0,6.41),(.87,.91,.65))
    gem((s*1.53,-.92,6.25),.245)
    for i in range(3):
        x=s*(1.55+i*.26);z=6.82-i*.2
        tube(bone,[(x,0,z),(x+s*.35,0,z+.36),(x+s*.49,0,z+.91)],[.19,.13,.01])
    joint='Hand'+side
    orb(jade,b,(.39,.38,.39))
    c=(s*3.49,-1.05,5.92)
    tube(gold,[b,(s*2.67,-.31,5.29),(s*3.32,-.91,5.79),c],[.36,.53,.36,.33])
    tube(dark,[(s*2.77,-.4,5.37),(s*3.19,-.79,5.69)],[.51,.425])
    orb(light,c,(.52,.47,.26))
    for i in range(4):
        x=s*(3.46+.17*i);y=-1.42+.2*i
        tube(light,[(x,y,5.9),(x+s*.32,y-.08,6.15),(x+s*.31,y-.09,6.52)],[.122,.092,.012],8)
    joint='Spark'+side
    orb(fire,(s*3.61,-1.13,6.94),(.49,.49,.55),n=12,h=8)
    ring(gold,(s*3.61,-1.13,6.94),.67,.044,(.58,s*.4,0))
    ring(white,(s*3.61,-1.13,6.94),.77,.023,(-.75,s*.7,0))
mesh=bpy.data.meshes.new('Oracle')
mesh.from_pydata(verts,[],faces)
mesh.update()
for m in materials:mesh.materials.append(m)
layer=mesh.uv_layers.new()
for i,f in enumerate(mesh.polygons):
    f.material_index=indices[i];f.use_smooth=True
    for j in f.loop_indices:layer.data[j].uv=uv[j]
obj=bpy.data.objects.new('Jade Oracle',mesh)
scene.collection.objects.link(obj)
arm=bpy.data.armatures.new('Oracle rig')
rig=bpy.data.objects.new('Oracle rig',arm)
scene.collection.objects.link(rig)
bpy.context.view_layer.objects.active=rig
rig.select_set(True)
bpy.ops.object.mode_set(mode='EDIT')
def pivot(name,head,parent=None):
    b=arm.edit_bones.new(name);b.head=head;b.tail=V(head)+V((0,0,.55))
    if parent:b.parent=arm.edit_bones[parent]
pivot('Root',(0,0,0))
pivot('Spine',(0,0,4),'Root')
pivot('Crown',(0,0,6.79),'Spine')
for s,side in [(-1,'L'),(1,'R')]:
    pivot('Arm'+side,(s*1.35,0,6.21),'Spine')
    pivot('Hand'+side,(s*2.49,-.14,5.14),'Arm'+side)
    pivot('Spark'+side,(s*3.61,-1.13,6.94),'Hand'+side)
bpy.ops.object.mode_set(mode='OBJECT')
for name,ids in weights.items():obj.vertex_groups.new(name=name).add(ids,1,'REPLACE')
obj.parent=rig
obj.modifiers.new('Pose','ARMATURE').object=rig
rig.animation_data_create()
for clip,duration in [('Idle',96),('Cast',48),('Strike',12),('Fall',24)]:
    action=bpy.data.actions.new(clip)
    rig.animation_data.action=action
    for frame in range(0,duration+1,2):
        u=frame/duration
        wave=sin(u*pi*2)
        cast=1 if clip=='Cast' else 0
        strike=sin(pi*u)**2 if clip=='Strike' else 0
        fall=u*u*(3-2*u) if clip=='Fall' else 0
        for b in rig.pose.bones:
            b.rotation_mode='XYZ'
            b.rotation_euler=(0,0,0);b.scale=(1,1,1)
            if b.name=='Spine':b.rotation_euler=(.038*wave-.11*cast+.27*strike+.98*fall,.066*wave,0)
            if b.name=='Crown':b.rotation_euler=(.05*wave+.12*cast,-.13*wave,.035*wave)
            s=1 if b.name.endswith('R') else -1
            if b.name.startswith('Arm'):b.rotation_euler=(.12*cast,s*.16*strike,s*(.09*wave+cast*.72-.34*fall))
            if b.name.startswith('Hand'):b.rotation_euler=(.08*wave,s*.98*strike,s*(.055*wave-.52*cast))
            if b.name.startswith('Spark'):
                b.rotation_euler=(0,s*u*2*pi,0)
                b.scale=(1+cast*.45+.08*wave,)*3
            b.keyframe_insert('rotation_euler',frame=frame)
            b.keyframe_insert('scale',frame=frame)
    track=rig.animation_data.nla_tracks.new()
    track.name=clip;track.strips.new(clip,0,action)
    rig.animation_data.action=None
    track.mute=True
scene.frame_start=0;scene.frame_end=96
scene.frame_set(0)
obj.select_set(True)
bpy.ops.export_scene.gltf(filepath=str(root/'nekzali/oracle.glb'),use_selection=True,export_format='GLB',export_animation_mode='ACTIONS',export_force_sampling=True,export_frame_range=False,export_yup=True)
def aim(o,target):o.rotation_euler=(V(target)-o.location).to_track_quat('-Z','Y').to_euler()
bpy.ops.object.camera_add(location=(8,-26,13))
cam=bpy.context.object;scene.camera=cam;cam.data.type='ORTHO';cam.data.ortho_scale=13.4;aim(cam,(0,0,5.5))
for loc,power,col,size in [((-5,-9,14),1800,(1,.82,.58),7),((7,-7,9),1250,(.42,.79,1),5),((0,4,11),2300,(.28,1,.84),5)]:
    bpy.ops.object.light_add(type='AREA',location=loc)
    lamp=bpy.context.object;lamp.data.energy=power;lamp.data.color=col;lamp.data.shape='DISK';lamp.data.size=size;aim(lamp,(0,0,5))
scene.world=bpy.data.worlds.new('Twilight')
if not scene.world.use_nodes:scene.world.use_nodes=True
scene.world.node_tree.nodes.get("Background").inputs[0].default_value=(.008,.025,.035,1)
scene.render.engine='CYCLES';scene.cycles.samples=12;scene.cycles.use_denoising=True
scene.render.resolution_x=scene.render.resolution_y=720
scene.render.resolution_percentage=100
scene.render.filepath=str(root/'oracle-preview.png')
rig.animation_data.nla_tracks[0].mute=False
bpy.ops.object.select_all(action='DESELECT')
bpy.context.view_layer.objects.active=rig
rig.select_set(True)
bpy.context.preferences.filepaths.save_version=0
bpy.ops.wm.save_as_mainfile(filepath=str(root/'tools/blender/Oracle.blend'))
bpy.ops.render.render(write_still=True)

