# Napoli Drive - aiuti comuni per i modelli dei veicoli (decisione 0005). Autore: Rafele.
#
# COME SI USA (un file per tipo di VT, es. panda.py; i file che iniziano con "_" non vanno nel gioco):
#   import os, sys; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
#   from _comune import *
#   nuova_scena()
#   ...modelli L0 / L1 (scocca), R0 / R1 (una ruota), punti_luce(...)
#   controlla_misure('panda'); esporta()          # esporta() legge il percorso del GLB da sys.argv[-1]
# Lo lancia tools/modelli.mjs (npm run modelli): python panda.py -- /tmp/x.glb, poi GLB -> NDM1 -> assets/veicoli/modelli.js.
#
# REGOLE (le controllano esporta() e tools/modelli.mjs):
#  - metri; coordinate del GIOCO in tutte le funzioni qui: x = lato (+x = sinistra), y = su (terra a 0), z = avanti (muso verso +z).
#    In Blender diventano (x, -z, y): G(x,y,z) fa il cambio. L'esportazione e' "y su", quindi nel GLB tornano quelle del gioco.
#  - oggetti finali: L0 (vicino), L1 (medio), L2 (lontano, facoltativo), R0 / R1 (UNA ruota, asse lungo x, faccia esterna verso +x,
#    centro nell'origine: il gioco la mette su ogni posizione di VT.wh, la scala al raggio giusto e la gira per il lato destro),
#    LF / LR (punti dei fari e dei fanali, vuoti: li fa punti_luce). Altri nomi sono un errore.
#  - materiali: SOLO quelli di MAT (il nome inizia con la lettera della classe VCL del gioco).
#  - niente caso: se serve una variazione, random.Random(seme fisso) nel file. Mai srnd, mai Math.random.
#  - pinze dei freni: vanno nella SCOCCA (non girano con la ruota); il disco sta nella ruota (gira, ma e' tondo).
import bpy, bmesh, math, sys
from mathutils import Matrix, Vector

# ---- materiali condivisi: nome -> nome Blender (prima lettera = classe VCL del gioco, vedi const VCL in src/napoli-drive.html)
MAT = {
    'vernice': 'p_vernice',        # prende il colore del veicolo, sporco e danni
    'vetro': 'g_vetro',
    'plastica': 't_plastica',      # paraurti, modanature, guarnizioni
    'nero_lucido': 'k_nero_lucido',# griglie, cornici dei fari
    'gomma': 'u_gomma',
    'cromo': 'c_cromo',            # parabole dei fari, finiture
    'metallo': 'm_metallo',        # cerchi, scarichi
    'bordo_cerchio': 'B_bordo_cerchio',
    'cerchio_colore': 'W_cerchio_colore',  # colore del cerchio per tipo (WHC)
    'disco_freno': 'D_disco_freno',
    'pinza': 'R_pinza',            # rosso lucido (pinze, dettagli sportivi)
    'luci': 'f_luci',              # lente dei fari anteriori
    'fanali': 'r_fanali',          # lente dei fanali posteriori
    'frecce': 'y_frecce',
    'bianco': 'w_bianco',
    'interni': 'I_interni',        # sedili, pannelli
    'interni_scuri': 'J_interni_scuri',  # cruscotto, volante
    'tessuto': 'H_tessuto',        # sedili in tessuto grigio (Totonno, Panda 2012)
}
CLASSI = sorted(set(v[0] for v in MAT.values()))
_ANTEPRIMA = {'p': (.8, .8, .8), 'g': (.05, .07, .09), 't': (.1, .1, .1), 'k': (.02, .02, .02), 'u': (.03, .03, .03), 'c': (.9, .9, .9),
              'm': (.6, .6, .62), 'B': (.5, .5, .5), 'W': (.7, .7, .7), 'D': (.3, .3, .3), 'R': (.6, .05, .05), 'f': (.85, .85, .9),
              'r': (.5, .02, .02), 'y': (1, .6, .1), 'w': (.9, .9, .9), 'I': (.2, .05, .05), 'J': (.05, .05, .05), 'H': (.1, .1, .105)}

# ---- livelli e tetti di triangoli (audit di Totonno 5.2, Alta; la supercar ha il livello 0 piu' ricco della flotta).
# Ruote: R0 sopra i 400 dell'audit perche' ha spalla, battistrada e disco; solo <= 8 auto vicine la usano (8 x 4 x 1000 = 32k triangoli).
FAMIGLIE = {
    'auto':      {'L0': 6000,  'L1': 1600, 'L2': 250, 'R0': 1000, 'R1': 300},
    'supercar':  {'L0': 12000, 'L1': 2400, 'L2': 300, 'R0': 1400, 'R1': 360},
    'grande':    {'L0': 7000,  'L1': 1800, 'L2': 250, 'R0': 1000, 'R1': 300},
    'due_ruote': {'L0': 3500,  'L1': 1200, 'L2': 150, 'R0': 700, 'R1': 240},
}
NOMI_OGGETTI = ('L0', 'L1', 'L2', 'R0', 'R1', 'LF', 'LR')

# ---- misure copiate da VT (src/napoli-drive.html): tipo -> (L, W, ruote [(z, raggio)...], due_ruote)
# NON modificare a mano: si rigenera con "node tools/modelli.mjs --tabella"; "npm run modelli -- --verifica" segnala se VT e' cambiata.
# @@VT-INIZIO
VT_MISURE = {
    'panda': (3.7, 1.66, ((1.18, .33), (-1.18, .33)), False),
    'c500': (3.4, 1.6, ((1.05, .3), (-1.08, .3)), False),
    'sedan': (4.6, 1.84, ((1.42, .35), (-1.42, .35)), False),
    'pol': (4.6, 1.84, ((1.42, .35), (-1.42, .35)), False),
    'taxi': (4.6, 1.84, ((1.42, .35), (-1.42, .35)), False),
    'van': (5, 2, ((1.6, .38), (-1.6, .38)), False),
    'ape': (2.9, 1.36, ((1.12, .27), (-.95, .27)), False),
    'suv': (4.8, 1.98, ((1.5, .42), (-1.5, .42)), False),
    'sport': (4.52, 1.93, ((1.31, .34), (-1.31, .35)), False),
    'ferrari': (4.61, 1.98, ((1.33, .35), (-1.32, .355)), False),
    'p911': (4.52, 1.85, ((1.3, .34), (-1.15, .355)), False),
    'urus': (5.11, 2.02, ((1.5, .42), (-1.5, .42)), False),
    'panda141': (3.38, 1.49, ((1.08, .28), (-1.08, .28)), False),
    'bus': (11, 2.5, ((3.6, .5), (-3.4, .5)), False),
    'amb': (5, 2, ((1.6, .38), (-1.6, .38)), False),
    'scoot': (1.95, .7, ((.7, .3), (-.7, .3)), True),
    'bici': (1.7, .5, ((.55, .33), (-.55, .33)), True),
    'mono': (1.1, .45, ((.45, .13), (-.45, .13)), True),
    'msport': (2.1, .75, ((.78, .32), (-.78, .32)), True),
    'moto': (1.9, .66, ((.68, .27), (-.68, .27)), True),
    'enduro': (2.25, .9, ((.8, .38), (-.75, .34)), True),
    'tmax': (2.2, .8, ((.79, .28), (-.785, .29)), True),
    'merc': (4.84, 1.9, ((1.55, .35), (-1.325, .35)), False),
}
# @@VT-FINE


def G(x, y, z):
    """Coordinate del gioco -> Blender."""
    return Vector((x, -z, y))


def nuova_scena():
    bpy.ops.wm.read_factory_settings(use_empty=True)


def materiale(nome):
    """Materiale condiviso per nome di MAT (es. 'vernice'). Un nome sconosciuto e' un errore."""
    if nome not in MAT:
        raise ValueError('materiale sconosciuto: %s (usa uno di %s)' % (nome, ', '.join(MAT)))
    n = MAT[nome]
    m = bpy.data.materials.get(n)
    if not m:
        m = bpy.data.materials.new(n)
        m.diffuse_color = _ANTEPRIMA.get(n[0], (.5, .5, .5)) + (1,)
    return m


def _indice_mat(ob, nome):
    m = materiale(nome)
    for i, s in enumerate(ob.data.materials):
        if s == m:
            return i
    ob.data.materials.append(m)
    return len(ob.data.materials) - 1


def oggetto(nome, bm, mat=None):
    """bmesh -> oggetto nella scena (consuma il bmesh). mat = materiale di tutte le facce."""
    me = bpy.data.meshes.new(nome)
    bm.to_mesh(me)
    bm.free()
    ob = bpy.data.objects.new(nome, me)
    bpy.context.scene.collection.objects.link(ob)
    if mat:
        _indice_mat(ob, mat)
    return ob


def colora(ob, nome, filtro):
    """Assegna il materiale alle facce per cui filtro(centro_gioco, normale_gioco) e' vero."""
    i = _indice_mat(ob, nome)
    for p in ob.data.polygons:
        c, n = p.center, p.normal
        if filtro(Vector((c.x, c.z, -c.y)), Vector((n.x, n.z, -n.y))):
            p.material_index = i


def _modifica(ob, tipo, **kw):
    m = ob.modifiers.new(tipo.lower(), tipo)
    for k, v in kw.items():
        setattr(m, k, v)
    with bpy.context.temp_override(object=ob, active_object=ob):
        bpy.ops.object.modifier_apply(modifier=m.name)
    return ob


def smussa(ob, larghezza, segmenti=3, angolo=30):
    """Smusso vero sugli spigoli piu' vivi di 'angolo' gradi."""
    return _modifica(ob, 'BEVEL', width=larghezza, segments=segmenti, limit_method='ANGLE', angle_limit=math.radians(angolo))


def suddividi(ob, livelli=1):
    if livelli < 1:
        return ob
    return _modifica(ob, 'SUBSURF', levels=livelli, render_levels=livelli)


def riduci(ob, rapporto):
    """Riduzione automatica (per L1 / L2 partendo da una copia di L0)."""
    return _modifica(ob, 'DECIMATE', ratio=rapporto)


def liscia(ob, angolo=35):
    """Superfici lisce, spigoli vivi oltre 'angolo' gradi."""
    ob.data.shade_smooth()
    ob.data.set_sharp_from_angle(angle=math.radians(angolo))
    return ob


def in_misura(ob, tipo, altezza=None):
    """Scala l'oggetto (attorno al centro, terra ferma) a lunghezza e larghezza di VT: dopo smussi e suddivisioni la scocca si restringe."""
    L, W, _, _ = VT_MISURE[tipo]
    mn, mx = _riquadro(ob)
    s = Vector(((W / (mx.x - mn.x)), (L / (mx.z - mn.z)), (altezza / (mx.y - mn.y)) if altezza else 1))
    for v in ob.data.vertices:
        v.co = Vector((v.co.x * s.x, v.co.y * s.y, mn.y + (v.co.z - mn.y) * s.z))
    return ob


def copia(ob, nome):
    c = ob.copy()
    c.data = ob.data.copy()
    c.name = nome
    bpy.context.scene.collection.objects.link(c)
    return c


def unisci(nome, oggetti):
    """Unisce piu' oggetti in uno solo (i materiali uguali restano uno)."""
    oggetti = [o for o in oggetti if o]
    with bpy.context.temp_override(active_object=oggetti[0], selected_editable_objects=oggetti, selected_objects=oggetti):
        bpy.ops.object.join()
    oggetti[0].name = nome
    oggetti[0].data.name = nome
    return oggetti[0]


def scatola(nome, mat, w, h, d, x=0, y=0, z=0, smusso=0):
    """Scatola in coordinate del gioco (w lungo x, h lungo y, d lungo z), centro (x,y,z)."""
    bm = bmesh.new()
    bmesh.ops.create_cube(bm, size=1, matrix=Matrix.Translation(G(x, y, z)) @ Matrix.Diagonal((w, d, h, 1)))
    ob = oggetto(nome, bm, mat)
    if smusso:
        smussa(ob, smusso, 2)
    return ob


def _tornio(bm, profilo, seg, mats):
    """Solido di rotazione attorno all'asse x (asse delle ruote). profilo = [(raggio, x)...]; mats[i] = indice del materiale del tratto i."""
    anelli = []
    for r, x in profilo:
        anelli.append([bm.verts.new((x, r * math.cos(2 * math.pi * k / seg), r * math.sin(2 * math.pi * k / seg))) for k in range(seg)])
    for i in range(len(anelli) - 1):
        a, b = anelli[i], anelli[i + 1]
        for k in range(seg):
            f = bm.faces.new((a[k], a[(k + 1) % seg], b[(k + 1) % seg], b[k]))
            f.material_index = mats[i]
    bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-5)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)


def pneumatico(nome, raggio, larghezza, spalla=.55, segmenti=32, battistrada=4):
    """Gomma con spalla bombata e battistrada a scanalature (sul cerchio di raggio*spalla poggia il cerchio)."""
    rc, hw = raggio * spalla, larghezza / 2
    pr = [(rc, -hw * .92), (rc + (raggio - rc) * .55, -hw * 1.02), (raggio * .97, -hw * .96), (raggio, -hw * .8)]
    n = battistrada
    for i in range(1, 2 * n if n else 0):
        x = -hw * .8 + 1.6 * hw * i / (2 * n)
        pr.append((raggio * (.965 if i % 2 else 1), x))
    pr += [(raggio, hw * .8), (raggio * .97, hw * .96), (rc + (raggio - rc) * .55, hw * 1.02), (rc, hw * .92)]
    bm = bmesh.new()
    _tornio(bm, pr, segmenti, [0] * (len(pr) - 1))
    ob = oggetto(nome, bm, 'gomma')
    return liscia(ob, 50)


def cerchio(nome, raggio, larghezza, razze=5, stile='razze', segmenti=32, concavita=.03, disco=True):
    """Cerchio parametrico: canale, bordo cromato, mozzo e razze (stile 'razze' | 'multirazza' | 'pieno'); disco del freno dietro le razze."""
    hw = larghezza / 2
    bm = bmesh.new()
    # canale (colore del cerchio per tipo) e bordo esterno metallico
    _tornio(bm, [(raggio * .86, -hw * .9), (raggio, -hw * .9), (raggio, hw * .75), (raggio * 1.0, hw * .9), (raggio * .9, hw * .9), (raggio * .86, hw * .6)], segmenti, [0, 0, 1, 1, 1])
    ob = oggetto(nome, bm)
    _indice_mat(ob, 'cerchio_colore')
    _indice_mat(ob, 'bordo_cerchio')
    parti = [ob]
    # mozzo
    bm = bmesh.new()
    _tornio(bm, [(.001, hw * .62), (raggio * .18, hw * .62), (raggio * .2, hw * .4), (raggio * .2, -hw * .2)], max(8, segmenti // 2), [0, 0, 0])
    parti.append(oggetto(nome + '_mozzo', bm, 'metallo'))
    # razze
    n = razze * (2 if stile == 'multirazza' else 1)
    if stile != 'pieno':
        lw = raggio * (.16 if stile == 'razze' else .07)
        for k in range(n):
            a = 2 * math.pi * k / n
            bm = bmesh.new()
            bmesh.ops.create_cube(bm, size=1, matrix=Matrix.Rotation(a, 4, 'X') @ Matrix.Translation((hw * .55 - concavita, 0, raggio * .52)) @ Matrix.Diagonal((hw * .18, lw, raggio * .7, 1)))
            parti.append(oggetto(nome + '_razza', bm, 'cerchio_colore'))
    else:
        bm = bmesh.new()
        _tornio(bm, [(raggio * .2, hw * .5), (raggio * .86, hw * .5 - concavita)], segmenti, [0])
        parti.append(oggetto(nome + '_faccia', bm, 'cerchio_colore'))
    if disco:
        bm = bmesh.new()
        _tornio(bm, [(raggio * .2, -hw * .1), (raggio * .78, -hw * .1), (raggio * .78, hw * .1), (raggio * .2, hw * .1)], segmenti, [0, 0, 0])
        parti.append(oggetto(nome + '_disco', bm, 'disco_freno'))
    ob = unisci(nome, parti)
    return liscia(ob, 40)


def ruota(nome, raggio, larghezza, segmenti=32, spalla=.55, battistrada=4, **cerchio_kw):
    """Ruota completa (gomma + cerchio + disco) per R0 / R1: asse x, faccia esterna verso +x, centro nell'origine."""
    g = pneumatico(nome, raggio, larghezza, spalla, segmenti, battistrada)
    c = cerchio(nome + '_c', raggio * spalla, larghezza * .92, segmenti=segmenti, **cerchio_kw)
    return unisci(nome, [g, c])


def pinza(nome, z_ruota, raggio_ruota, x_lato, larghezza=.06, angolo=40, mat='pinza'):
    """Pinza del freno da unire alla SCOCCA (non gira): arco dietro le razze, sul lato x_lato (+ sinistra, - destra)."""
    r = raggio_ruota * .42
    a = math.radians(angolo)
    y0 = raggio_ruota
    return scatola(nome, mat, larghezza, r * .5, r * .7, x_lato, y0 + r * math.sin(a) * .9, z_ruota - r * math.cos(a) * .9, smusso=.008)


def passaruota(scocca, z, raggio, gioco=.04, labbro=.02, mat='plastica'):
    """Taglia il passaruota nella scocca (cilindro lungo x a quota del mozzo) e aggiunge il riparo interno."""
    R = raggio + gioco
    bm = bmesh.new()
    bmesh.ops.create_cone(bm, cap_ends=True, segments=32, radius1=R, radius2=R, depth=4,
                          matrix=Matrix.Translation(G(0, raggio, z)) @ Matrix.Rotation(math.pi / 2, 4, 'Y'))
    taglio = oggetto('_taglio', bm, mat)  # le facce del taglio restano nella scocca: plastica come il riparo
    m = scocca.modifiers.new('passaruota', 'BOOLEAN')
    m.operation, m.object, m.solver = 'DIFFERENCE', taglio, 'EXACT'
    with bpy.context.temp_override(object=scocca, active_object=scocca):
        bpy.ops.object.modifier_apply(modifier=m.name)
    bpy.data.objects.remove(taglio)
    # riparo: mezzo tubo appena dentro il taglio, largo quanto la scocca in quel punto
    xs = [v.co.x for v in scocca.data.vertices if abs(-v.co.y - z) < R]
    hw = max((abs(x) for x in xs), default=.8) - labbro
    bm = bmesh.new()
    seg = 16
    for s in (-1, 1):
        a0 = [bm.verts.new(G(s * hw * .55, raggio + R * math.sin(math.pi * k / seg), z + R * math.cos(math.pi * k / seg))) for k in range(seg + 1)]
        a1 = [bm.verts.new(G(s * hw, raggio + R * math.sin(math.pi * k / seg), z + R * math.cos(math.pi * k / seg))) for k in range(seg + 1)]
        for k in range(seg):
            bm.faces.new((a0[k], a0[k + 1], a1[k + 1], a1[k]))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    for f in bm.faces:  # le facce del riparo guardano verso la ruota (in basso)
        if f.normal.z > 0:
            f.normal_flip()
    return oggetto('_riparo', bm, mat)


def vetro(nome, contorno, spessore=.006, mat='vetro'):
    """Vetro con spessore: contorno = punti (x,y,z) del gioco in ordine (un poligono piano o quasi)."""
    bm = bmesh.new()
    vs = [bm.verts.new(G(*p)) for p in contorno]
    bm.faces.new(vs)
    bmesh.ops.triangulate(bm, faces=bm.faces)
    ob = oggetto(nome, bm, mat)
    _modifica(ob, 'SOLIDIFY', thickness=spessore, offset=-1)
    return liscia(ob, 30)


def faro(nome, x, y, z, larghezza, altezza, profondita=.08, posteriore=False, segmenti=12):
    """Gruppo ottico: parabola cromata (riflettore) + lente bombata (classe luci o fanali). Restituisce l'oggetto da unire alla scocca.
    Il gioco disegna la luce accesa nel punto dato da punti_luce: deve stare appena davanti alla lente."""
    d = -1 if posteriore else 1
    bm = bmesh.new()
    # riflettore: coppa ellittica che si apre verso l'esterno del veicolo
    anelli = []
    for i, (k, e) in enumerate(((.15, 0), (.6, .45), (1, 1))):
        anelli.append([bm.verts.new(G(x + larghezza / 2 * k * math.cos(2 * math.pi * j / segmenti), y + altezza / 2 * k * math.sin(2 * math.pi * j / segmenti), z - d * profondita * (1 - e))) for j in range(segmenti)])
    for a, b in zip(anelli, anelli[1:]):
        for j in range(segmenti):
            bm.faces.new((a[j], a[(j + 1) % segmenti], b[(j + 1) % segmenti], b[j]))
    bm.faces.new(anelli[0])
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    rif = oggetto(nome + '_rifl', bm, 'cromo')
    for p in rif.data.polygons:
        p.use_smooth = True
    # lente: calotta bombata davanti al riflettore
    bm = bmesh.new()
    c = bm.verts.new(G(x, y, z + d * profondita * .25))
    bordo = [bm.verts.new(G(x + larghezza / 2 * math.cos(2 * math.pi * j / segmenti), y + altezza / 2 * math.sin(2 * math.pi * j / segmenti), z)) for j in range(segmenti)]
    for j in range(segmenti):
        bm.faces.new((c, bordo[j], bordo[(j + 1) % segmenti]))
    for f in bm.faces:
        if (f.normal.y > 0) == (d > 0):  # Blender -y = avanti del gioco: la lente guarda fuori
            f.normal_flip()
    lente = oggetto(nome + '_lente', bm, 'fanali' if posteriore else 'luci')
    for p in lente.data.polygons:
        p.use_smooth = True
    return unisci(nome, [rif, lente])


def punti_luce(ant, post):
    """Punti dei fari (LF) e dei fanali (LR) per il gioco: (z, y, x, larghezza, altezza) come V.lp in VT; x = 0 -> una luce sola al centro.
    Diventano empties a forma di cubo: posizione = centro della luce sul lato sinistro, scala = mezza larghezza / mezza altezza."""
    for nome, (z, y, x, w, h) in (('LF', ant), ('LR', post)):
        e = bpy.data.objects.new(nome, None)
        e.empty_display_type = 'CUBE'
        e.location = G(x, y, z)
        e.scale = (w / 2, .01, h / 2)
        bpy.context.scene.collection.objects.link(e)


def _riquadro(ob):
    ps = [ob.matrix_world @ v.co for v in ob.data.vertices]
    mn = Vector((min(p.x for p in ps), min(p.z for p in ps), min(-p.y for p in ps)))
    mx = Vector((max(p.x for p in ps), max(p.z for p in ps), max(-p.y for p in ps)))
    return mn, mx


def triangoli(ob):
    ob.data.calc_loop_triangles()
    return len(ob.data.loop_triangles)


def controlla_misure(tipo, famiglia='auto', tolleranza=.03):
    """Confronta L0 / L1 / L2 con VT (lunghezza e larghezza entro +-3%, centro entro 5 cm, niente sotto terra), ruote col raggio di VT
    e triangoli coi tetti della famiglia. Ferma tutto alla prima misura sbagliata."""
    if tipo not in VT_MISURE:
        raise ValueError('tipo %s non in VT_MISURE (node tools/modelli.mjs --tabella)' % tipo)
    L, W, wh, due = VT_MISURE[tipo]
    tetti = FAMIGLIE[famiglia]
    err = []
    for nome in ('L0', 'L1', 'L2'):
        ob = bpy.data.objects.get(nome)
        if not ob:
            continue
        mn, mx = _riquadro(ob)
        lun, lar = mx.z - mn.z, mx.x - mn.x
        if abs(lun - L) > L * tolleranza: err.append('%s lunghezza %.3f invece di %.3f' % (nome, lun, L))
        if abs(lar - W) > W * tolleranza and not due: err.append('%s larghezza %.3f invece di %.3f' % (nome, lar, W))
        if abs((mx.x + mn.x) / 2) > .05 or abs((mx.z + mn.z) / 2) > .05 + L * tolleranza: err.append('%s fuori centro' % nome)
        if mn.y < -.01: err.append('%s sotto terra (%.3f)' % (nome, mn.y))
    for nome in ('R0', 'R1'):
        ob = bpy.data.objects.get(nome)
        if not ob:
            continue
        mn, mx = _riquadro(ob)
        r = max(mx.y - mn.y, mx.z - mn.z) / 2
        rv = max(w[1] for w in wh)
        if abs(r - rv) > rv * .1: err.append('%s raggio %.3f, in VT %.3f (il gioco la scala: va bene solo se voluto)' % (nome, r, rv))
    for nome, tetto in tetti.items():
        ob = bpy.data.objects.get(nome)
        if ob and triangoli(ob) > tetto: err.append('%s %d triangoli, tetto %d (%s)' % (nome, triangoli(ob), tetto, famiglia))
    if err:
        raise SystemExit('MISURE SBAGLIATE per %s:\n  ' % tipo + '\n  '.join(err))
    for o in bpy.data.objects:
        if o.type == 'MESH': print('%s %d triangoli' % (o.name, triangoli(o)))


def esporta(percorso=None):
    """Controlla nomi e materiali, applica le trasformazioni ed esporta il GLB (y su) per tools/modelli.mjs."""
    percorso = percorso or sys.argv[-1]
    for o in list(bpy.data.objects):
        if o.name not in NOMI_OGGETTI:
            raise SystemExit('oggetto in piu\' "%s": unisci i pezzi in L0/L1/L2/R0/R1 (unisci) o cancellalo' % o.name)
        if o.type == 'MESH':
            for m in o.data.materials:
                if not m or m.name not in MAT.values():
                    raise SystemExit('%s: materiale "%s" non condiviso (usa materiale(nome) con un nome di MAT)' % (o.name, m and m.name))
            with bpy.context.temp_override(object=o, active_object=o, selected_editable_objects=[o], selected_objects=[o]):
                bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
    if not (bpy.data.objects.get('L0') or bpy.data.objects.get('L1')):
        raise SystemExit('manca la scocca: serve almeno L0 o L1')
    bpy.ops.export_scene.gltf(filepath=percorso, export_format='GLB', export_yup=True, export_apply=True, export_texcoords=False)
    print('esportato', percorso)
