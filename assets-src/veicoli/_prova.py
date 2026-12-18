# Scocca di PROVA (non va nel gioco: il nome inizia con "_"). Misure della Panda di VT, usa tutti gli aiuti di _comune.py.
# La usa solo tests/rafele-modelli.cjs (tests/dati/ndm-prova.json, rigenerato con: node tools/modelli.mjs --prova).
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from _comune import *
import bmesh

nuova_scena()
L, W, wh, _ = VT_MISURE['panda']


def scocca(nome, sub):
    ob = scatola(nome, 'vernice', W, 1.02, L, 0, .84, 0)
    bm = bmesh.new()
    bm.from_mesh(ob.data)
    for v in bm.verts:  # tetto piu' stretto e piu' corto (in Blender z = su del gioco)
        if v.co.z > 1.0:
            v.co.x *= .8
            v.co.y = v.co.y * .62 + .2
    bm.to_mesh(ob.data)
    bm.free()
    smussa(ob, .16, 3, 20)
    suddividi(ob, sub)
    in_misura(ob, 'panda')
    for z, r in wh:
        ob = unisci(nome, [ob, passaruota(ob, z, r)])
    colora(ob, 'vetro', lambda c, n: c.y > .98 and abs(n.y) < .7)
    colora(ob, 'plastica', lambda c, n: c.y < .5)
    return liscia(ob, 40)


l0 = scocca('L0', 2)
pezzi = [l0]
for s in (1, -1):
    pezzi.append(faro('_f', s * .55, .72, L / 2 - .01, .3, .14))
    pezzi.append(faro('_r', s * .6, .95, -L / 2 + .01, .16, .2, posteriore=True))
    for z, r in wh:
        pezzi.append(pinza('_p', z, r, s * (W / 2 - .2)))
l0 = unisci('L0', pezzi)
l1 = in_misura(riduci(copia(scocca('_l1', 1), 'L1'), .5), 'panda')
bpy.data.objects.remove(bpy.data.objects['_l1'])
l2 = in_misura(riduci(copia(scocca('_l2', 0), 'L2'), .12), 'panda')
bpy.data.objects.remove(bpy.data.objects['_l2'])
punti_luce((L / 2 + .02, .72, .55, .3, .14), (-L / 2 - .02, .95, .6, .16, .2))
ruota('R0', wh[0][1], .2, segmenti=24, battistrada=2)
ruota('R1', wh[0][1], .2, segmenti=9, battistrada=0, stile='pieno', disco=False)
controlla_misure('panda')
esporta()
