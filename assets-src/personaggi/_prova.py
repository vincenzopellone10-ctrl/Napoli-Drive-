# Pezzo di PROVA con le ossa (non va nel gioco: il nome inizia con "_"). Rafele, decisione 0005 passo NDM2.
# Un tubo alto 1 m con 3 ossa in fila (radice, gamba, piede) e i pesi sfumati tra un osso e l'altro.
# Serve solo a provare la catena Blender -> GLB -> NDM2 con ossa e UV (tests/dati/ndm2-prova.json: node tools/modelli.mjs --prova).
# Coordinate del GIOCO (y su); in Blender z = su. Regola: si esporta in posa di riposo (la posa di riposo e' la posa del legame).
import sys
import bpy, bmesh
from mathutils import Vector

bpy.ops.wm.read_factory_settings(use_empty=True)
# scheletro: 3 ossa verticali da 0 a 1 m (in Blender lungo +z)
arm = bpy.data.armatures.new('Ossa')
ao = bpy.data.objects.new('Ossa', arm)
bpy.context.scene.collection.objects.link(ao)
bpy.context.view_layer.objects.active = ao
bpy.ops.object.mode_set(mode='EDIT')
OSSA = [('radice', None, 0, .2), ('gamba', 'radice', .2, .7), ('piede', 'gamba', .7, 1.0)]
for n, p, z0, z1 in OSSA:
    b = arm.edit_bones.new(n)
    b.head = (0, 0, z0)
    b.tail = (0, 0, z1)
    if p:
        b.parent = arm.edit_bones[p]
        b.use_connect = True
bpy.ops.object.mode_set(mode='OBJECT')
# tubo: 8 spicchi, 11 anelli, con le coordinate UV (u intorno, v in altezza)
bm = bmesh.new()
uvl = bm.loops.layers.uv.new('UVMap')
SEG, ANE = 8, 11
import math
vv = [[bm.verts.new((.1 * math.cos(2 * math.pi * i / SEG), .1 * math.sin(2 * math.pi * i / SEG), j / (ANE - 1))) for i in range(SEG)] for j in range(ANE)]
for j in range(ANE - 1):
    for i in range(SEG):
        a, b, c, d = vv[j][i], vv[j][(i + 1) % SEG], vv[j + 1][(i + 1) % SEG], vv[j + 1][i]
        f = bm.faces.new((a, b, c, d))
        for lp, (u, v) in zip(f.loops, ((i, j), (i + 1, j), (i + 1, j + 1), (i, j + 1))):
            lp[uvl].uv = (u / SEG, v / (ANE - 1))
me = bpy.data.meshes.new('L0')
bm.to_mesh(me)
bm.free()
mo = bpy.data.objects.new('L0', me)
bpy.context.scene.collection.objects.link(mo)
mat = bpy.data.materials.get('pelle') or bpy.data.materials.new('pelle')
me.materials.append(mat)
# pesi: sfumati vicino alle giunture (0,2 e 0,7 m)
gr = {n: mo.vertex_groups.new(name=n) for n, _, _, _ in OSSA}
def pesi(z):
    w = {'radice': max(0, min(1, (.3 - z) / .2)), 'piede': max(0, min(1, (z - .6) / .2))}
    w['gamba'] = max(0, 1 - w['radice'] - w['piede'])
    return w
for v in me.vertices:
    for n, w in pesi(v.co.z).items():
        if w > 0:
            gr[n].add([v.index], w, 'REPLACE')
mo.parent = ao
md = mo.modifiers.new('ossa', 'ARMATURE')
md.object = ao
bpy.ops.export_scene.gltf(filepath=sys.argv[-1], export_format='GLB', export_yup=True, export_texcoords=True, export_skins=True, export_animations=False)
print('esportato', sys.argv[-1])
