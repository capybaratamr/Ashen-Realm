"""Build the Hollow Keep town and castle as an editable Blender scene and GLB.

Scene coordinates are authored in game X/Z space, centered on CASTLE (0, -355).
All architectural modeling happens in Blender; no character/enemy/weapon assets.
"""
import bpy, math, os, random
from mathutils import Vector

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT_GLB = os.path.join(ROOT, 'assets', 'models', 'hollow_keep_town.glb')
OUT_BLEND = os.path.join(ROOT, 'assets', 'source', 'hollow_keep_town.blend')
OUT_PREVIEW = os.path.join(ROOT, 'outputs', 'hollow_keep_town_preview.png')
random.seed(19)
for p in (os.path.dirname(OUT_GLB), os.path.dirname(OUT_BLEND), os.path.dirname(OUT_PREVIEW)):
    os.makedirs(p, exist_ok=True)

# Clean scene and create editable source collection.
bpy.ops.object.select_all(action='SELECT'); bpy.ops.object.delete(use_global=False)
for d in list(bpy.data.collections):
    if d.name != 'Collection': bpy.data.collections.remove(d)
scene = bpy.context.scene
src = bpy.data.collections.new('Hollow Keep | Hand-built Town')
scene.collection.children.link(src)
scene.render.engine = 'BLENDER_EEVEE'
scene.render.resolution_x = 1440; scene.render.resolution_y = 960; scene.render.resolution_percentage = 100
scene.render.image_settings.file_format = 'PNG'
scene.render.film_transparent = False
scene.render.resolution_percentage = 75
scene.world.use_nodes = True
world_bg=scene.world.node_tree.nodes.get('Background'); world_bg.inputs['Color'].default_value=(.19,.22,.29,1); world_bg.inputs['Strength'].default_value=.65
scene.view_settings.view_transform = 'AgX'
scene.view_settings.look = 'AgX - Medium High Contrast'

def mat(name, color, rough=.85, metal=0, emission=None, estr=0):
    m=bpy.data.materials.new(name); m.diffuse_color=(*color,1); m.use_nodes=True
    p=m.node_tree.nodes.get('Principled BSDF'); p.inputs['Base Color'].default_value=(*color,1)
    p.inputs['Roughness'].default_value=rough; p.inputs['Metallic'].default_value=metal
    if emission:
        p.inputs['Emission Color'].default_value=(*emission,1); p.inputs['Emission Strength'].default_value=estr
    return m

stone=mat('01 | soot-dark basalt',(.19,.20,.22),.94)
stone2=mat('02 | cut charcoal stone',(.27,.28,.30),.92)
stone3=mat('03 | worn ash limestone',(.40,.38,.34),.93)
mortar=mat('04 | deep joints',(.065,.07,.083),1)
timber=mat('05 | tarred oak',(.22,.14,.095),.92)
wood=mat('06 | weathered chestnut',(.36,.23,.14),.9)
woodlight=mat('07 | worn board edges',(.50,.34,.19),.89)
roof=mat('08 | black slate',(.16,.17,.20),.82)
roof2=mat('09 | slate variation',(.23,.24,.27),.8)
iron=mat('10 | forged iron',(.105,.12,.15),.48,.72)
copper=mat('11 | aged copper',(.34,.20,.12),.44,.64)
brass=mat('12 | tarnished brass',(.55,.36,.12),.4,.72)
glass=mat('13 | amber glass',(.9,.29,.055),.22,.12,(1,.22,.025),2.6)
cloth_red=mat('14 | oxblood canvas',(.28,.055,.05),.95)
cloth_gold=mat('15 | ochre canvas',(.46,.29,.1),.96)
cloth_green=mat('16 | peat-green canvas',(.15,.23,.17),.96)
dark=mat('17 | unlit openings',(.018,.023,.03),1)
chalk=mat('18 | chalk lettering',(.72,.66,.51),.9)
fruit=mat('19 | dried apples',(.43,.12,.045),.55)
grain=mat('20 | grain sacks',(.43,.36,.23),.96)

# All helper placements use game coordinates x,z and convert to Blender Z-up.
def v(x,y,z): return (x,-z,y)
def link(obj):
    for c in list(obj.users_collection): c.objects.unlink(obj)
    src.objects.link(obj); return obj
def bevel(obj, amount=.12, segments=1):
    if amount:
        m=obj.modifiers.new('softened hand-cut edges','BEVEL'); m.width=amount; m.segments=segments
        m2=obj.modifiers.new('weighted corner normals','WEIGHTED_NORMAL')
    return obj
def cube(name,x,y,z,sx,sy,sz,ma,be=.08,rot=0):
    bpy.ops.mesh.primitive_cube_add(size=1, location=v(x,y,z)); o=link(bpy.context.object); o.name=name
    o.dimensions=(sx,sz,sy); bpy.ops.object.transform_apply(location=False,rotation=False,scale=True)
    # game yaw: rotate around game vertical in Blender Z-up with sign flip for converted depth.
    o.rotation_euler[2]=-rot; o.data.materials.append(ma); bevel(o,be)
    return o
def cyl(name,x,y,z,radius,depth,ma,verts=12, radius2=None,rot=0):
    bpy.ops.mesh.primitive_cone_add(vertices=verts, radius1=radius if radius2 is None else radius2,
        radius2=radius if radius2 is None else radius, depth=depth, location=v(x,y,z))
    o=link(bpy.context.object); o.name=name; o.data.materials.append(ma); o.rotation_euler[2]=-rot
    bevel(o,.045,2); return o
def ico(name,x,y,z,scale,ma,sub=1):
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=sub, radius=1, location=v(x,y,z)); o=link(bpy.context.object)
    o.name=name; o.scale=scale; o.data.materials.append(ma); return o
def beam(name,a,b,width,depth,ma):
    # Endpoints are game xyz; convert to Blender xyz and align the local Z axis.
    A=Vector(v(*a)); B=Vector(v(*b)); D=B-A
    bpy.ops.mesh.primitive_cube_add(size=1, location=(A+B)*.5)
    o=link(bpy.context.object); o.name=name; o.dimensions=(width,depth,D.length)
    bpy.ops.object.transform_apply(location=False,rotation=False,scale=True)
    o.rotation_mode='QUATERNION'; o.rotation_quaternion=Vector((0,0,1)).rotation_difference(D.normalized())
    o.data.materials.append(ma); bevel(o,.045); return o
def tor(name,x,y,z,major,minor,ma,rot=0):
    bpy.ops.mesh.primitive_torus_add(major_radius=major, minor_radius=minor, major_segments=24, minor_segments=8, location=v(x,y,z))
    o=link(bpy.context.object); o.name=name; o.rotation_euler[2]=-rot; o.data.materials.append(ma); return o
def slab(name,x,z,sx,sz,top,thick,ma,be=.03): return cube(name,x,top-thick/2,z,sx,thick,sz,ma,be)

def roof_slab(name, x,z, width, length, y, pitch, side, ma):
    # Long pitched roof wing. side = -1 or +1; rotate around X to create ridge-to-eave pitch.
    o=cube(name,x+side*width*.25,y,z,width*.72,length,.62,ma,.08)
    o.rotation_euler[0]=side*pitch
    return o

def gable(name,x,z,w,peak_y,eave_y,depth,ma):
    # A custom triangular end wall, facing game north/south.
    verts=[(-w/2,0,0),(w/2,0,0),(0,peak_y-eave_y,0),(-w/2,0,depth),(w/2,0,depth),(0,peak_y-eave_y,depth)]
    faces=[(0,1,2),(3,5,4),(0,3,4,1),(1,4,5,2),(2,5,3,0)]
    mesh=bpy.data.meshes.new(name+' mesh'); mesh.from_pydata(verts,[],faces); mesh.materials.append(ma)
    o=bpy.data.objects.new(name,mesh); src.objects.link(o); o.location=v(x,eave_y,z-depth/2)
    return o

def arch_frame(name,x,z,width,height,wall_thick,ma,ground=0,steps=9):
    # Stone jambs and segmented arch voussoirs around an actual open passage.
    spring=ground+height*.72
    cube(name+' | west jamb',x-width/2,ground+height*.36,z,wall_thick,height*.72,wall_thick*1.3,ma,.12)
    cube(name+' | east jamb',x+width/2,ground+height*.36,z,wall_thick,height*.72,wall_thick*1.3,ma,.12)
    for i in range(steps):
        a=math.pi*i/(steps-1)
        px=x+width*.5*math.cos(a); py=spring+width*.5*math.sin(a)
        o=cube(name+f' | arch stone {i+1:02}',px,py,z,wall_thick*1.15,height*.21,wall_thick*1.45,ma,.075)
        o.rotation_euler[1]=-a

def label(name,text,x,y,z,size,ma,rot=0):
    cu=bpy.data.curves.new(name,'FONT'); cu.body=text; cu.size=size; cu.extrude=.012; cu.align_x='CENTER'
    o=bpy.data.objects.new(name,cu); src.objects.link(o); o.location=v(x,y,z); o.rotation_euler[0]=math.pi/2; o.rotation_euler[2]=-rot
    o.data.materials.append(ma); bpy.context.view_layer.objects.active=o; o.select_set(True); bpy.ops.object.convert(target='MESH'); o.select_set(False)
    return bpy.context.object

def window(name,x,z,y,ma=iron,w=.8,h=1.4):
    cube(name+' | dark inset',x,y,z,w,h,.18,dark,.015)
    cube(name+' | left jamb',x-w*.58,y,z,.14,h+.25,.26,stone3,.025)
    cube(name+' | right jamb',x+w*.58,y,z,.14,h+.25,.26,stone3,.025)
    cube(name+' | sill',x,y-h*.52,z,.18,.14,.38,stone2,.025)
    cube(name+' | mullion',x,y,z-.13,.1,h,.13,ma,.018)
    cube(name+' | lintel',x,y+h*.52,z,.18,.14,.38,stone3,.025)

def house(name,x,z,w,d,wallmat,roofmat,style='gable',height=5.2):
    y=.08
    slab(name+' | raised foundation',x,z,w+1.4,d+1.4,.45,.9,stone2,.12)
    cube(name+' | plaster core',x,y+height/2,z,w,height,d,wallmat,.16)
    # Exposed oak frame on the front elevation and side corners.
    front=z+d/2+.12
    cube(name+' | sill beam',x,y+.42,front,w+.45,.3,.3,timber,.055)
    cube(name+' | storey beam',x,y+height*.58,front,w+.45,.28,.32,timber,.045)
    for sx in [-1,1]:
        cube(name+f' | upright {sx}',x+sx*(w/2-.35),y+height*.55,front,.38,height*.9,.34,timber,.05)
        for j in range(2):
            cube(name+f' | diagonal brace {sx}.{j}',x+sx*(w*.22+j*.7),y+height*.69,front,.18,1.3,.26,wood,.025,rot=sx*.48)
    # Tall oak door, strap hinges, handle, and carved lintel.
    doorx=x-w*.18
    cube(name+' | recessed oak door',doorx,y+1.65,front+.17,w*.28,3.25,.16,dark,.035)
    for i in range(5): cube(name+f' | door plank {i}',doorx-w*.1+i*w*.05,y+1.65,front+.28,w*.042,3.12,.07,wood,.015)
    for yy in [.62,2.5]: cube(name+f' | iron door strap {yy}',doorx,yy,front+.35,w*.23,.13,.1,iron,.025)
    ico(name+' | door pull',doorx+w*.08,1.6,front+.4,(.11,.11,.08),brass,2)
    # Deep paired windows with shutters.
    for sx in [-1,1]:
        wx=x+sx*w*.28; window(name+f' | mullioned window {sx}',wx,front+.02,y+3.55,iron,.9,1.7)
        for ss in [-1,1]:
            cube(name+f' | shutter {sx}.{ss}',wx+ss*.63,y+3.55,front+.25,.32,1.65,.12,woodlight,.035)
            for k in range(3): cube(name+f' | shutter slat {sx}.{ss}.{k}',wx+ss*.63,y+3.2+k*.35,front+.33,.27,.08,.07,timber,.01)
    # Gable ends, paired pitched slate roofs, heavy ridge cap and individually staggered slate courses.
    if style=='gable':
        peak=height+2.75; gable(name+' | north gable',x,z-d*.36,w,peak,height,d*.3,wallmat); gable(name+' | south gable',x,z+d*.36,w,peak,height,d*.3,wallmat)
        pitch=math.atan2(2.7,w*.52)
        for side in [-1,1]:
            o=cube(name+f' | roof pitch {side}',x+side*w*.27,height+1.32,z,w*.62,d+1.35,.44,roofmat,.08)
            o.rotation_euler[1]=-side*pitch
            # Slate rows are thin tile courses running the length of each slope.
            for row in range(4):
                xx=x+side*(.16*w+row*.17*w); yy=height+2.5-row*.53
                t=cube(name+f' | slate course {side}.{row}',xx,yy,z,w*.20,d+.92,.11,roof2 if (row+int(x))%3==0 else roofmat,.025)
                t.rotation_euler[1]=-side*pitch
        cube(name+' | oak ridge cap',x,height+2.8,z,.42,.34,d+1.1,timber,.06)
    else:
        # Towering hipped canopy for civic buildings.
        for side in [-1,1]:
            o=cube(name+f' | pavilion roof wing {side}',x+side*w*.24,height+1.25,z,w*.65,d+1,.46,roofmat,.06)
            o.rotation_euler[2]=-side*.52
    # Tall stone chimney, cap, and an open black flue.
    cx=x+w*.28; cz=z-d*.2
    cube(name+' | chimney shaft',cx,height+2.7,cz,1.15,4.9,1.25,stone3,.13)
    cube(name+' | chimney cap',cx,height+5.2,cz,1.65,.42,1.7,stone2,.08)
    cube(name+' | chimney throat',cx,height+5.43,cz,.7,.06,.7,dark,.01)
    # Carved nameplate mounted to front.
    cube(name+' | hanging sign board',x,4.6,front+.58,min(w*.66,7.2),.76,.18,woodlight,.05)
    return front

def tower(name,x,z,r=4.4,h=17,roof_h=7):
    cyl(name+' | battered stone drum',x,h/2,z,r,h,stone,12,radius2=r*.82)
    cyl(name+' | parapet belt',x,h-.9,z,r*1.05,1.0,stone3,12,radius2=r*1.05)
    # Tapered slate cone roof + flared eaves.
    cyl(name+' | conical slate cap',x,h+roof_h/2,z,r*1.42,roof_h,roof,12,radius2=.15)
    cyl(name+' | eave rim',x,h+.2,z,r*1.46,.38,stone2,12,radius2=r*1.46)
    for a in range(8):
        ang=math.tau*a/8
        cube(name+f' | merlon {a}',x+math.cos(ang)*r*.87,h+.45,z+math.sin(ang)*r*.87,1.2,1.3,1.1,stone3,.09,rot=ang)
    for yy in [3.2,7.2,11.2]:
        cube(name+f' | arrow slit {yy}',x,yy,z+r*.96,.32,1.55,.18,dark,.06)
    tor(name+' | copper lower ring',x,2.5,z,r*.88,.15,copper)

def wall_segment(name,a,b,h=13,th=4,matl=stone,battlements=True):
    x1,z1=a; x2,z2=b; dx=x2-x1; dz=z2-z1; length=math.hypot(dx,dz); yaw=math.atan2(dz,dx)
    cube(name+' | curtain', (x1+x2)/2,h/2,(z1+z2)/2,length,h,th,matl,.1,rot=yaw)
    # Deep projecting footing, horizontal string course, alternating merlons, inset arrow slits.
    cube(name+' | batter footing',(x1+x2)/2,.6,(z1+z2)/2,length+.3,1.2,th+.8,stone2,.08,rot=yaw)
    cube(name+' | string course',(x1+x2)/2,h*.77,(z1+z2)/2,length+.2,.34,th+.5,stone3,.055,rot=yaw)
    if battlements:
        count=max(2,int(length/4.3))
        for i in range(count):
            t=(i+.5)/count; px=x1+dx*t; pz=z1+dz*t
            cube(name+f' | merlon {i:02}',px,h+.65,pz,1.65,1.25,th+.5,stone3,.08,rot=yaw)
            if i%4==1 and h>10:
                # recessed slit-like marks on outer face
                cube(name+f' | archer slit {i:02}',px,h*.55,pz+math.cos(yaw)*th*.51,.27,1.6,.12,dark,.03,rot=yaw)
    return length

def stall(name,x,z,canvas,signtext):
    # Purpose-built timber pitch with ridge pole, crossed braces and striped canopy panels.
    for sx in [-1,1]:
        for sz in [-1,1]:
            cyl(name+f' | oak post {sx}.{sz}',x+sx*2.65,2.15,z+sz*1.7,.14,4.3,timber,8)
            cube(name+f' | iron foot {sx}.{sz}',x+sx*2.65,.23,z+sz*1.7,.5,.3,.5,iron,.05)
    for sx in [-1,1]: cube(name+f' | cross brace {sx}',x+sx*1.85,1.7,z+1.25,2.4,.18,.16,woodlight,.025,rot=sx*.55)
    for sx in [-1,1]:
        p=cube(name+f' | pitched canopy half {sx}',x+sx*1.5,4.17,z,3.35,.2,4.25,canvas,.09); p.rotation_euler[1]=sx*.29
    cube(name+' | ridge',x,4.65,z,6.3,.3,.28,timber,.06)
    cube(name+' | counter',x,1.05,z+1.6,5.5,1.1,.75,wood,.09)
    cube(name+' | front panel',x,.96,z+2,5.4,.95,.15,woodlight,.04)
    for sx in [-1,1]:
        cube(name+f' | trestle {sx}',x+sx*2.1,.48,z+1.6,.18,.9,.8,timber,.04)
    # Market goods: woven sacks, baskets, produce, jars and metal scales.
    for i in range(6):
        xx=x-2.1+(i%3)*1.85; zz=z+1.15+(i//3)*.8
        if i%3==0:
            cyl(name+f' | grain basket {i}',xx,1.85,zz,.48,.5,grain,10,radius2=.4)
            for q in range(5): tor(name+f' | basket hoop {i}.{q}',xx,1.68+q*.12,zz,.43,.035,woodlight)
        elif i%3==1: ico(name+f' | apples {i}',xx,1.75,zz,(.58,.35,.34),fruit,2)
        else: cyl(name+f' | oil jar {i}',xx,1.9,zz,.3,.62,stone3,10,radius2=.38)
    for i in range(5): cube(name+f' | hanging pennant {i}',x-2.25+i*1.12,4.52,z-2.08,.08,.64,.08,brass,.015)
    cube(name+' | trade sign',x,5.4,z-2.28,3.4,.92,.22,woodlight,.05)
    label(name+' | carved sign',signtext,x,5.25,z-2.43,.34,chalk)

def barrel(name,x,z,y=0):
    cyl(name+' | stave barrel',x,y+.72,z,.58,1.45,wood,12,radius2=.45)
    for yy in [.16,.62,1.24]: tor(name+f' | iron hoop {yy}',x,y+yy,z,.53,.055,iron)
    cube(name+' | top lid',x,y+1.47,z,.82,.12,.82,woodlight,.08)
    for dx in [-.25,0,.25]: cube(name+f' | lid seam {dx}',x+dx,y+1.54,z,.035,.025,.68,timber,.005)

# 1. Walled lower town, crenellated gate and six watch towers.
PERIM=[(-82,-62),(-98,-12),(-82,48),(-51,82),(-24,90),(24,90),(52,78),(88,43),(96,-14),(72,-66),(34,-90),(-46,-88)]
for i in range(len(PERIM)):
    if i==4: continue # wide southern entrance is framed by an arched gatehouse below.
    wall_segment(f'Outer town wall {i+1:02}',PERIM[i],PERIM[(i+1)%len(PERIM)],13,4,stone,True)
for i,(x,z) in enumerate([(-82,-62),(-82,48),(88,43),(72,-66),(-46,-88),(34,-90)]): tower(f'Town watchtower {i+1}',x,z,4.5,16,7)
# South gatehouse, left and right flanking towers, open vaulted drive-through.
for sx in [-1,1]:
    gx=sx*26
    tower(f'South gatehouse tower {sx}',gx,86,6.4,24,12)
    cube(f'South gatehouse wing {sx}',sx*13,8,90,14,16,8,stone2,.16)
arch_frame('Grand southern town arch',0,90,24,16,3,stone3,0,13)
cube('Town gate lintel',0,17.4,90,28,2.5,5,stone3,.15)
for sx in [-1,1]:
    cube(f'Gate portcullis guide {sx}',sx*12,8,90,.65,16,1.1,iron,.12)
    for i in range(6): cube(f'Gatehouse murder slot {sx}.{i}',sx*(5+i*2.3),13.5,85,.6,.5,2,stone,.06)
# timber gate leaves are modeled open against the inner walls; leaves remain visible but preserve passage.
for sx in [-1,1]:
    for j in range(4): cube(f'Open oak gate leaf {sx}.{j}',sx*(8+j*.24),5,82+j*.58, .24,10,4.8,wood,.06,rot=sx*.05)

# 2. South road and a multi-level paved market square, drains and stone channel edges.
for seg,(z0,z1,width) in enumerate([(0,51,11),(14,42,38)]):
    slab(f'Road paving {seg}',0,(z0+z1)/2,width,z1-z0,.04,.18,stone2,.04)
for x in [-5.2,5.2]:
    for z in range(5,52,7): slab(f'Road edging {x}.{z}',x,z,.45,6,.15,.3,stone3,.03)
slab('Market square broad flagstones',0,13,42,31,.08,.24,stone3,.035)
for x in range(-19,20,4):
    for z in range(0,28,4):
        if abs(x)<6 and 1<z<25: continue
        slab(f'Individual plaza flag {x}.{z}',x,z,3.7,3.7,.24,.1,stone2 if (x+z)%3 else stone3,.025)
# Central seal of the town: compass rosette, brass spokes, dark basalt center.
tor('Market compass outer ring',0,.31,13,4.4,.19,copper)
tor('Market compass inner ring',0,.34,13,2.65,.12,brass)
cyl('Market compass heart',0,.31,13,2.15,.18,stone,12)
for a in range(8):
    q=math.tau*a/8
    beam(f'Compass ray {a}',(0,.47,13),(math.cos(q)*4,.47,13+math.sin(q)*4),.15,.13,brass)
    ico(f'Compass point {a}',math.cos(q)*3.65,.55,13+math.sin(q)*3.65,(.22,.16,.22),copper,1)

# 3. Seven individually dressed civic and residential structures.
front=house('The Ember & Awl inn',-31,14,14,13,wood,roof2,height=6)
label('Inn hanging sign','EMBER & AWL',-31,4.86,front+.73,.55,chalk)
front=house('Master Orrens smithy',31,13,13,13,stone2,roof,height=5.8)
label('Smithy sign','SMITHY',31,4.84,front+.73,.5,chalk)
front=house('Chapel of the Last Bell',-34,63,15,15,stone3,roof,height=7)
label('Chapel inscription','LAST BELL',-34,5.4,front+.73,.48,chalk)
# Chapel buttresses, bell loft and stained amber window.
for sx in [-1,1]:
    for zz in [55,63,71]:
        cube(f'Last Bell buttress {sx}.{zz}',-34+sx*8,3.1,zz,1.3,6.2,2.1,stone2,.12)
cube('Chapel rose-window frame',-34,5.3,71.1,3.1,3.1,.42,stone2,.15)
tor('Chapel rose-window halo',-34,5.3,71.36,1.12,.16,brass)
rose=bpy.data.objects['Chapel rose-window halo']; rose.rotation_euler[0]=math.pi/2
for sx in [-1,1]: beam(f'Rose window mullion {sx}',(-34,4.35,71.4),(-34+sx*.87,6.05,71.4),.12,.12,stone3)
cyl('Bell loft',-34,9.1,63,2.3,4,stone2,8)
cyl('Bell loft spire',-34,12.5,63,2.5,3,roof,8,radius2=.12)
tor('Bell loft bell',-34,8,63,1.05,.14,copper)
front=house('Guild of the Gloam',35,57,17,14,woodlight,roof2,'hip',6.2)
label('Guild carved sign','GUILDHALL',35,4.84,front+.73,.47,chalk)
front=house('Town watch barracks',-22,83,13,13,stone2,roof,'gable',5.2)
label('Barracks sign','WATCH',-22,4.84,front+.73,.42,chalk)
front=house('Salt & candle storehouse',49,35,12,14,wood,roof,'gable',4.7)
label('Storehouse sign','PROVISIONS',49,4.65,front+.73,.38,chalk)
front=house('Mosswood stable',43,77,12,14,woodlight,roof2,'hip',4.5)
label('Stable sign','STABLE',43,4.55,front+.73,.4,chalk)
# Shop porches, lintels, wooden shop-window shutters and barrel/crate groupings.
for x,z in [(-31,14),(31,13),(35,57),(49,35)]:
    for sx in [-1,1]: cube(f'Porch strut {x}.{z}.{sx}',x+sx*4.2,2.7,z+7.6,.22,5.4,.22,timber,.04,rot=sx*.27)
    cube(f'Porch awning {x}.{z}',x,5.55,z+7,8.8,.32,3.1,cloth_red if x<0 else cloth_green,.12)
for x,z in [(-43,15),(-22,15),(41,12),(54,13),(46,31),(52,34),(41,76)]:
    barrel(f'Town barrel {x}.{z}',x,z)
for x,z in [(-44,19),(-42,22),(40,20),(55,38),(47,80)]:
    cube(f'Town produce crate {x}.{z}',x,.62,z,1.35,1.25,1.35,wood,.09)
    for k in range(3): cube(f'Crate slat {x}.{z}.{k}',x,.28+k*.34,z+.7,1.25,.08,.1,woodlight,.015)

# 4. Three distinct market pitches and their cargo goods.
stall('Spice & ember stand',-11,8,cloth_red,'SPICE')
stall('Far roads provisions',0,8,cloth_gold,'PROVISIONS')
stall('Marsh herbs & charms',11,8,cloth_green,'HERBS')
# A stone well with dressed blocks, iron crank, roof, rope and bucket.
cyl('Town well stone curb',-3,.65,25,1.65,1.3,stone3,12,radius2=1.45)
tor('Well copper coping',-3,1.35,25,1.48,.14,copper)
cyl('Deep well shadow',-3,1.29,25,1.14,.08,dark,16)
for sx in [-1,1]:
    cube(f'Well oak uprights {sx}',-3+sx*1.25,2.55,25,.2,2.5,.2,timber,.04)
beam('Well roof cross beam',(-4.5,3.9,25),(-1.5,3.9,25),.25,.24,woodlight)
for sx in [-1,1]:
    p=cube(f'Well canopy side {sx}',-3+sx*.7,4.05,25,1.7,.11,2.8,roof,.035); p.rotation_euler[1]=sx*.73
cyl('Well crank axle',-3,3.1,25, .12,2.1,iron,10)
tor('Well rope spool',-3,3.1,25, .42,.08,woodlight)
cyl('Well rope',-3,2.1,25,.045,2,grain,6)
# Four individual lantern standards and wall-mounted bracket lanterns.
for i,(x,z) in enumerate([(-17,-4),(17,-4),(-18,28),(18,28),(-54,22),(54,25),(-54,70),(59,64)]):
    cyl(f'Plaza lantern post {i}',x,2.4,z,.17,4.8,iron,10,radius2=.24)
    cube(f'Lantern arm {i}',x,4.7,z,.92,.14,.14,iron,.035)
    cyl(f'Lantern glass cage {i}',x,4.05,z,.31,.74,glass,8)
    for sx in [-1,1]: cube(f'Lantern cage upright {i}.{sx}',x+sx*.31,4.05,z,.075,.95,.075,iron,.015)
    cyl(f'Lantern cap {i}',x,4.58,z,.48,.2,iron,8,radius2=.06)
    cyl(f'Lantern foot {i}',x,.25,z,.4,.5,stone3,8)
# Trough, town notice board, two handcarts and bench seating.
cube('Horse trough body',44,.5,79,4.4,1,1.5,stone2,.15)
cube('Horse trough water',44,1.03,79,.22,.07,.83,mat('Still dark water',(.025,.08,.1),.12,.25),.02)
for x,z in [(-14,27),(14,27),(-18,-2),(18,-2)]:
    cube(f'Market bench seat {x}.{z}',x,.72,z,4,.22,.7,woodlight,.07)
    for sx in [-1,1]: cube(f'Market bench leg {x}.{z}.{sx}',x+sx*1.55,.35,z,.18,.7,.55,timber,.03)
cube('Town crier notice board',-49,2.6,31,3.7,3.2,.3,woodlight,.08)
for i in range(5): cube(f'Notices {i}',-50.2+(i%2)*1.2,2.2+(i//2)*.65,31.23,.8,.42,.035,chalk,.01)
for cartx,cartz in [(-45,39),(53,-2)]:
    cube(f'Handcart bed {cartx}',cartx,1.25,cartz,4, .28,2.1,wood,.06)
    for sx in [-1,1]:
        cyl(f'Handcart wheel {cartx}.{sx}',cartx+sx*2,1,cartz,.82,.22,woodlight,12)
        rim=tor(f'Handcart iron rim {cartx}.{sx}',cartx+sx*2,1,cartz,.78,.07,iron); rim.rotation_euler[1]=math.pi/2
    for sx in [-1,1]: beam(f'Cart handle {cartx}.{sx}',(cartx+sx*.5,1.05,cartz+1),(cartx+sx*1.3,1.05,cartz+3.8),.14,.16,timber)
    for j in range(4): cube(f'Cart side plank {cartx}.{j}',cartx,1.55+j*.33,cartz+1.08,3.95,.27,.15,woodlight,.025)

# 5. A blacksmith's outdoor forge and dressing. No weapons or armor are included.
cube('Smith forge masonry',40,.95,3.1,4.8,1.9,3.3,stone3,.15)
cube('Forge iron mouth',40,1.15,1.38,2.4,1.05,.14,iron,.07)
ico('Forge ember bed',40,1.2,1.25,(.85,.32,.18),glass,2)
for sx in [-1,1]:
    cyl(f'Forge chimney',40+sx*1.35,4.2,3.8,.42,4.8,stone2,8)
    cube(f'Forge chimney cap {sx}',40+sx*1.35,6.7,3.8,.82,.35,.82,stone,.08)
cube('Smith workbench',44,.95,2,4.4,1.3,1.4,wood,.11)
# Anvil block/horn + hardy hole, mounted to a stump; decorative only (game collider stays in JS).
cyl('Anvil oak stump',40,.5,-2.2,.67,1,wood,10)
cube('Anvil waist',40,1.45,-2.2,1.3,.54,.75,iron,.1)
cube('Anvil face',40,1.87,-2.2,1.75,.3,.92,iron,.12)
beam('Anvil horn',(40.75,1.85,-2.2),(42,1.95,-2.2),.5,.48,iron)
cube('Grinding wheel frame',36,.9,-1.8,1.6,1.8,.3,timber,.06)
tor('Grinding wheel',36,1.2,-1.8,.78,.14,stone3)
cyl('Grinding wheel axle',36,1.2,-1.8,.13,.8,iron,10)
for i in range(4): barrel(f'Forge fuel barrel {i}',36+i*2.5,-5)
for x in [37,43]:
    cube(f'Forge chimney-side buttress {x}',x,2.5,4.7,.72,5,1.1,stone2,.12)

# 6. Chapel forecourt: grave markers and votive clusters establish history.
slab('Chapel forecourt',-34,82,24,20,.1,.28,stone2,.05)
for i,(x,z) in enumerate([(-43,80),(-38,83),(-32,79),(-27,84),(-35,88),(-44,87)]):
    cube(f'Last Bell grave slab {i}',x,.75,z,1.1,1.4,.42,stone3,.1,rot=(i%3-1)*.13)
    cube(f'Last Bell grave cross {i}',x,1.8,z,.15,1.5,.16,stone2,.03)
    cube(f'Last Bell grave crossbar {i}',x,2.15,z,.85,.18,.18,stone2,.03)
for i in range(5):
    cyl(f'Votive candle {i}',-39+i*2.1, .42,91,.16,.8,grain,8)
    ico(f'Votive flame {i}',-39+i*2.1,.95,91,(.12,.25,.12),glass,1)

# 7. Inner keep: formidable curtain wall, arched barbican, six polygon towers and great hall.
KX=0; KZ=-55; HW=34; HD=33; KY=0
# Keep wall segments retain a broad south gate passage; entry lies on z=+HD.
wall_segment('Keep west curtain',(-HW,KZ-HD),(-HW,KZ+HD),18,5.4,stone2,True)
wall_segment('Keep east curtain',(HW,KZ-HD),(HW,KZ+HD),18,5.4,stone2,True)
wall_segment('Keep north curtain',(-HW,KZ-HD),(HW,KZ-HD),18,5.4,stone2,True)
wall_segment('Keep south west return',(-HW,KZ+HD),(-8,KZ+HD),18,5.4,stone2,True)
wall_segment('Keep south east return',(8,KZ+HD),(HW,KZ+HD),18,5.4,stone2,True)
for i,(x,z) in enumerate([(-HW,KZ-HD),(HW,KZ-HD),(-HW,KZ+HD),(HW,KZ+HD),(-15,KZ+HD),(15,KZ+HD)]):
    tower(f'Great keep tower {i+1}',x,z,6.4 if abs(x)==HW and z==KZ+HD else 5.2,24,12)
arch_frame('Great keep gate portal',0,KZ+HD,16,17,4.2,stone3,0,13)
cube('Keep gate upper bridge',0,18.3,KZ+HD,20,2.6,7.1,stone3,.16)
# Paired heraldic carved medallions on gatehouse face.
for sx in [-1,1]:
    tor(f'Keep gate shield halo {sx}',sx*12,12,KZ+HD+2.8,1.5,.22,brass)
    ico(f'Keep gate shield {sx}',sx*12,12,KZ+HD+3,(1.05,1.4,.28),stone3,2)
    beam(f'Keep gate sword mark {sx}',(sx*12,11.2,KZ+HD+3.34),(sx*12,12.8,KZ+HD+3.34),.17,.09,copper)
# Hall plinth, faceted buttresses and lantern slit windows.
slab('Great hall raised plinth',0,KZ,71,68,.28,.56,stone,.08)
cube('Great hall inner stone shell',0,9.2,KZ,58,18.4,55,stone2,.18)
for sx in [-1,1]:
    for zoff in [-24,-13,0,13,24]:
        x=sx*29
        cube(f'Great hall buttress foot {sx}.{zoff}',x,2.6,KZ+zoff,3.4,5.2,5.1,stone3,.12)
        cube(f'Great hall buttress shaft {sx}.{zoff}',x,9.7,KZ+zoff,2.1,9.3,3.5,stone,.11)
        cube(f'Great hall buttress cap {sx}.{zoff}',x,15.1,KZ+zoff,3.1,1,4.3,stone3,.12)
        if zoff not in [-24,24]:
            window(f'Great hall lancet {sx}.{zoff}',sx*29.99,KZ+zoff,10.5,iron,.75,4.8)
for zoff in [-26,26]:
    for x in [-20,-10,10,20]:
        cube(f'Great hall facade pier {x}.{zoff}',x,9.5,KZ+zoff,2.6,19,3.4,stone3,.12)
        if zoff>0:
            window(f'Great hall south lancet {x}',x,KZ+zoff+1.75,11,iron,.78,5.4)
# Twin raised slate roof wings leave an open central nave/lightwell over the playable boss arena.
for sx in [-1,1]:
    # roof slopes outward, broad clipped panels in several layers
    for layer in range(3):
        x=sx*(8+layer*7)
        p=cube(f'Great hall roof wing {sx}.{layer}',x,23+layer*.5,KZ,15,2.2,61,roof,.12)
        p.rotation_euler[1]=sx*.18
        # raised seam ribs
        for zoff in range(-27,28,9):
            beam(f'Slate seam {sx}.{layer}.{zoff}',(x-sx*6,24+layer*.5,KZ+zoff),(x+sx*6,24+layer*.5,KZ+zoff),.1,.12,roof2)
    # decorative slate eave, gargoyle-like waterspout heads are purely architectural
    for zoff in [-27,0,27]:
        ico(f'Roof grotesque {sx}.{zoff}',sx*30,20,KZ+zoff,(1,.8,1.2),stone3,1)
# Open ridge lantern frame above arena and a central oculus ring.
for sx in [-1,1]:
    cube(f'Nave ridge pier {sx}',sx*4.1,26,KZ,.55,9,.65,stone3,.08)
for yy in [24,28,31]: cube(f'Nave ridge collar {yy}',0,yy,KZ,8.7,.35,1.1,copper,.05)
for zoff in range(-26,27,13):
    beam(f'Nave ridge truss {zoff}',(-4.1,22,KZ+zoff),(4.1,22,KZ+zoff),.35,.32,timber)
tor('Great hall copper oculus',0,30,KZ,3.8,.22,copper)
# Arena floor, radius bands, radial inlays, drainage and four stone columns.
slab('Boss arena dark floor',0,KZ,48,48,.22,.24,stone,.025)
for r in [6,12,18,24]: tor(f'Arena brass ring {r}',0,.43,KZ,r,.11,brass if r in [12,24] else stone3)
for i in range(16):
    a=math.tau*i/16
    beam(f'Arena radial line {i}',(0,.43,KZ),(math.cos(a)*23,.43,KZ+math.sin(a)*23),.1,.11,stone3)
for i in range(12):
    a=math.tau*i/12
    cube(f'Arena perimeter drain {i}',math.cos(a)*24.7,.31,KZ+math.sin(a)*24.7,2.2,.14,.32,iron,.04,rot=a)
for i,(x,z) in enumerate([(-25,-80),(25,-80),(-25,-30),(25,-30)]):
    cyl(f'Hall pillar plinth {i}',x,1.1,z,2.5,2.2,stone3,10)
    cyl(f'Hall monolith {i}',x,8.8,z,1.55,13.5,stone2,10,radius2=1.35)
    cyl(f'Hall capital {i}',x,15.9,z,2.25,1.2,stone3,10)
    tor(f'Pillar copper band {i}',x,4,z,1.55,.12,copper)
    cube(f'Pillar amber niche {i}',x,11.1,z+1.43,.55,2.1,.16,glass,.09)
# Throne at north end, layered dais, flanking carved throneside figures represented as stone reliefs.
for i in range(5):
    w=17-i*2.35
    slab(f'Throne dais step {i}',0,KZ-22+i*1.4,w,6-i*.34,.55+i*.48,.85,stone2 if i%2 else stone3,.1)
cube('Ashen throne back',0,5.5,KZ-31,7.2,8.4,2.1,stone3,.26)
cube('Ashen throne seat',0,3.4,KZ-28,6.2,1,4.1,stone2,.16)
for sx in [-1,1]:
    ico(f'Throne arm lion {sx}',sx*3.5,4.8,KZ-28,(1.1,1.7,1.9),stone3,2)
    cyl(f'Throne arm finial {sx}',sx*3.5,6.6,KZ-28, .52,1.5,brass,7,radius2=.1)
cube('Throne crown crest',0,10.2,KZ-32,5.3,1.4,1,brass,.1)
for i in range(3):
    tor(f'Throne seal {i}',0,3.5+i*1.1,KZ-32-i*.08,1.5-i*.22,.11,copper)
# Torn vertical banners on the hall piers, crest and text only (no characters or combat assets).
for sx in [-1,1]:
    x=sx*26.5; z=KZ+17
    cyl(f'Banner pole {sx}',x,13,z,.1,15,iron,8)
    cube(f'Wine-red keep banner {sx}',x,10.5,z,.06,6.1,3.4,cloth_red,.025)
    for i in range(5):
        # Split swallowtail lower edge.
        cube(f'Banner torn strip {sx}.{i}',x,7.2,z-1.35+i*.68,.07,.75,.65,cloth_red,.015)
    ico(f'Banner brass seal {sx}',x,11.2,z+1.85,(.06,.66,.66),brass,2)
# Braziers, iron tridents, stairs to hall and a broken memorial obelisk.
for sx in [-1,1]:
    x=sx*12
    for j in range(4): slab(f'Portal stair {sx}.{j}',x,KZ+37-j*2.3,8-j*.55,4,.23+j*.25,.38,stone3,.06)
    cyl(f'Keep brazier pedestal {sx}',sx*18,1.2,KZ+20,1.1,2.4,stone3,8)
    cyl(f'Keep brazier cup {sx}',sx*18,2.75,KZ+20,.76,.7,iron,8)
    ico(f'Keep brazier fire {sx}',sx*18,3.4,KZ+20,(.42,.9,.42),glass,2)
    for q in range(5):
        a=math.tau*q/5
        beam(f'Brazier claw {sx}.{q}',(sx*18+math.cos(a)*.45,2.8,KZ+20+math.sin(a)*.45),(sx*18+math.cos(a)*.9,4,KZ+20+math.sin(a)*.9),.12,.12,iron)
cube('Obelisk memorial base',-20,.55,KZ+8,3.4,1.1,3.4,stone3,.1)
cyl('Obelisk broken shaft',-20,3.3,KZ+8,1.1,5.4,stone2,6,radius2=.95)
beam('Obelisk snapped point',(-20,5.8,KZ+8),(-17.5,7.4,KZ+8),.9,.85,stone3)

# A render-only camera and three lights live outside the GLB export selection.
render_col=bpy.data.collections.new('Render rig | not exported'); scene.collection.children.link(render_col)
def render_link(o):
    for c in list(o.users_collection): c.objects.unlink(o)
    render_col.objects.link(o); return o
bpy.ops.object.light_add(type='AREA', location=(-160,-210,230)); key=render_link(bpy.context.object); key.name='Render moon softbox'; key.data.energy=48000; key.data.shape='DISK'; key.data.size=155
bpy.ops.object.light_add(type='AREA', location=(115,-250,145)); fill=render_link(bpy.context.object); fill.name='Render warm bounce'; fill.data.energy=32000; fill.data.color=(1,.58,.32); fill.data.size=115
bpy.ops.object.light_add(type='AREA', location=(15,170,170)); rim=render_link(bpy.context.object); rim.name='Render northern rim'; rim.data.energy=60000; rim.data.color=(.38,.54,1); rim.data.size=125
bpy.ops.object.camera_add(location=(172,-250,160)); cam=render_link(bpy.context.object); cam.name='Render town overview camera'
target=Vector((0,0,0)); cam.rotation_euler=(target-cam.location).to_track_quat('-Z','Y').to_euler(); cam.data.lens=46; scene.camera=cam
scene.render.filepath=OUT_PREVIEW

# Keep model authoring convenient: all mesh/curves remain separate in .blend, GLB is batched by material.
bpy.ops.object.select_all(action='DESELECT')
for o in src.objects: o.select_set(True)
bpy.context.view_layer.objects.active=next(iter(src.objects))
# Hide studio rig from viewport, retain it for F12 render.
for o in render_col.objects: o.hide_set(True)
scene.render.filepath=OUT_PREVIEW
bpy.ops.render.render(write_still=True)
bpy.ops.wm.save_as_mainfile(filepath=OUT_BLEND)

# Make material-batched temporary export copies. Source scene remains editable and untouched.
exp=bpy.data.collections.new('GLB export staging'); scene.collection.children.link(exp)
copies=[]
for original in list(src.objects):
    if original.type!='MESH':
        continue
    clone=original.copy(); clone.data=original.data.copy(); exp.objects.link(clone); clone.matrix_world=original.matrix_world.copy()
    clone.name='EXP | '+original.name; copies.append(clone)
# Join each material group into one mesh, but preserve separate material slots.
groups={}
for o in copies:
    key=o.data.materials[0].name if o.data.materials else 'unpainted'
    groups.setdefault(key,[]).append(o)
merged=[]
for key, group in groups.items():
    bpy.ops.object.select_all(action='DESELECT')
    live=[o for o in group if o.name in bpy.data.objects]
    if not live: continue
    for o in live: o.select_set(True)
    bpy.context.view_layer.objects.active=live[0]
    if len(live)>1: bpy.ops.object.join()
    merged.append(bpy.context.view_layer.objects.active)
bpy.ops.object.select_all(action='DESELECT')
for o in merged: o.select_set(True)
bpy.context.view_layer.objects.active=merged[0]
bpy.ops.export_scene.gltf(filepath=OUT_GLB, export_format='GLB', use_selection=True,
    export_apply=True, export_texcoords=True, export_normals=True, export_materials='EXPORT',
    export_cameras=False, export_lights=False, export_yup=True, export_draco_mesh_compression_enable=False)
# Measure staging objects while they still exist (the subsequent cleanup removes them).
vertex_count=sum(len(o.data.vertices) for o in merged)
# Remove staging objects after export, keep source and render setup intact.
bpy.ops.object.select_all(action='DESELECT')
for o in list(exp.objects): o.select_set(True)
if exp.objects:
    bpy.context.view_layer.objects.active=exp.objects[0]; bpy.ops.object.delete(use_global=False)
bpy.data.collections.remove(exp)
print('HOLLOW_KEEP_EXPORT',OUT_GLB,'meshes',len(merged),'vertices',vertex_count)
