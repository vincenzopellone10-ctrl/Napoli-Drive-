# Fiat Panda 2012 (terza serie, tipo "panda" di VT). Autore: Totonno (decisione 0005, passi 3-4). Copia fedele per forma, senza loghi.
# Misure vere: 3,65 x 1,64 x 1,55 m, passo 2,30. Nel gioco: L 3,70, W 1,66 (specchietti compresi), passo 2,36, ruote r 0,33 (VT).
# Coordinate del GIOCO (x = sinistra, y = su, z = avanti); guida a sinistra (+x).
# Come e' fatta:
#  - scocca: "loft" di sezioni arrotondate lungo z (tabella ST: fondo, tetto, larghezza, spigolo del tetto); il tetto rientra sopra la cintura;
#  - L0: scocca cava (si vede l'abitacolo), passaruota, finestrini tagliati e vetri con spessore presi dalla stessa superficie;
#    fari, fanali, griglie, modanature e linee delle porte PROIETTATI sulla superficie (seguono la carrozzeria);
#  - L1: stessa sagoma, meno fitta, piena, vetri e luci proiettati; L2: sagoma minima con le ruote dentro (a distanza il gioco non disegna ruote);
#  - R0 / R1: ruota in lega 14" con gomma a spalla alta (vera 175/65 R14, scalata al raggio di VT).
import os, sys, math
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from _comune import *
from _comune import _modifica
import bmesh
from mathutils import Vector, Matrix
from mathutils.bvhtree import BVHTree

nuova_scena()
L, W, WH, _ = VT_MISURE['panda']
HL = L / 2
RR = WH[0][1]
XW = W / 2 - .13          # il gioco mette le ruote a x = +-(W/2 - 0,13)

# ---------------------------------------------------------------- forma
# z, fondo y0, cima al centro y1, mezza larghezza della fiancata hw, mezza larghezza allo spigolo alto hwt, bombatura cam, raggio dello spigolo alto rt
ST = [
    (-1.850, .345, 1.380, .700, .600, .020, .070),
    (-1.843, .315, 1.440, .742, .625, .025, .070),
    (-1.826, .285, 1.486, .772, .640, .030, .075),
    (-1.796, .262, 1.513, .790, .650, .033, .080),
    (-1.745, .246, 1.528, .800, .655, .035, .080),
    (-1.650, .234, 1.536, .803, .656, .035, .080),
    (-1.500, .224, 1.540, .805, .657, .035, .080),
    (-1.330, .214, 1.542, .805, .657, .035, .080),
    (-1.180, .208, 1.543, .805, .657, .035, .080),
    (-1.000, .204, 1.544, .805, .657, .035, .080),
    (-.700, .202, 1.545, .805, .657, .035, .080),
    (-.380, .202, 1.545, .805, .657, .035, .080),
    (-.090, .202, 1.544, .805, .656, .035, .080),
    (.100, .202, 1.540, .805, .655, .035, .080),
    (.200, .203, 1.526, .805, .653, .034, .076),
    (.290, .203, 1.492, .805, .655, .032, .068),
    (.460, .204, 1.388, .805, .678, .031, .066),
    (.630, .205, 1.284, .805, .700, .030, .066),
    (.800, .206, 1.180, .805, .722, .030, .068),
    (.950, .207, 1.088, .805, .742, .030, .072),
    (1.080, .208, 1.005, .805, .756, .030, .085),
    (1.160, .209, .976, .805, .760, .030, .100),
    (1.240, .211, .958, .803, .757, .030, .105),
    (1.340, .215, .936, .798, .748, .030, .105),
    (1.440, .222, .900, .790, .733, .029, .105),
    (1.570, .233, .872, .771, .708, .028, .100),
    (1.670, .250, .845, .745, .676, .026, .095),
    (1.750, .268, .810, .712, .636, .024, .090),
    (1.805, .285, .768, .668, .588, .022, .080),
    (1.836, .298, .722, .616, .532, .020, .070),
    (1.850, .306, .685, .572, .488, .018, .060),
]


def cintura(z):
    """Linea di cintura (dove il tetto comincia a rientrare): sale un poco verso il retro, come sulla Panda vera."""
    return 1.0 + .035 * min(1, max(0, (-.2 - z) / 1.4))


def lerp(a, b, t):
    return a + (b - a) * t


def tab(z, tabella=ST):
    """Valori della tabella interpolati a z."""
    if z <= tabella[0][0]:
        return tabella[0]
    for a, b in zip(tabella, tabella[1:]):
        if z <= b[0]:
            t = (z - a[0]) / (b[0] - a[0])
            return tuple(lerp(x, y, t) for x, y in zip(a, b))
    return tabella[-1]


def raccordo(P0, P1, P2, r, k):
    """Arco di raggio r nell'angolo P1 (tra P0 e P2): k+1 punti da tangente a tangente."""
    u1 = (P0 - P1).normalized()
    u2 = (P2 - P1).normalized()
    c = max(-1, min(1, u1.dot(u2)))
    th = math.acos(c)
    if th > math.pi - 1e-3 or r < 1e-4:
        return [P1.copy() for _ in range(k + 1)]
    d = r / math.tan(th / 2)
    dmax = .45 * min((P0 - P1).length, (P2 - P1).length)
    if d > dmax:
        d = dmax
        r = d * math.tan(th / 2)
    T1, T2 = P1 + u1 * d, P1 + u2 * d
    b = (u1 + u2).normalized()
    C = P1 + b * (r / math.sin(th / 2))
    a1 = math.atan2(T1.y - C.y, T1.x - C.x)
    a2 = math.atan2(T2.y - C.y, T2.x - C.x)
    da = (a2 - a1 + math.pi) % (2 * math.pi) - math.pi
    return [Vector((C.x + r * math.cos(a1 + da * i / k), C.y + r * math.sin(a1 + da * i / k))) for i in range(k + 1)]


def tratto(A, B, n):
    """n punti interni tra A e B (A e B esclusi)."""
    return [A.lerp(B, (i + 1) / (n + 1)) for i in range(n)]


# densita' della sezione: punti interni (fondo, fiancata, rientro, tetto) e punti degli archi (spigolo basso, spalla, spigolo alto)
DENS = {
    'L0': dict(nab=1, kb=2, nbc=5, kc=2, ncd=2, kd=4, nde=3),
    'VETRO': dict(nab=1, kb=1, nbc=2, kc=1, ncd=3, kd=3, nde=3),
    'VUOTO': dict(nab=0, kb=1, nbc=2, kc=1, ncd=1, kd=2, nde=2),
    'L1': dict(nab=0, kb=1, nbc=3, kc=1, ncd=1, kd=2, nde=2),
    'L2': dict(nab=0, kb=0, nbc=1, kc=0, ncd=0, kd=1, nde=1),
}


def mezza_sezione(z, dens, rid=None):
    """Mezza sezione (lato sinistro, x >= 0) dal fondo al centro del tetto. rid = (dentro, su, giu) per il volume vuoto dell'abitacolo."""
    _, y0, y1, hw, hwt, cam, rt = tab(z)
    ys = min(cintura(z), y1 - .11)
    if rid:
        e, s, g = rid
        y0, y1, hw, hwt, rt = y0 + g, y1 - s, hw - e, hwt - e, max(.03, rt - e)
        ys = min(ys, y1 - .08)
    D = dens
    A, B, C, Dd, E = Vector((0, y0)), Vector((hw - .03, y0)), Vector((hw, ys)), Vector((hwt, y1 - cam)), Vector((0, y1))
    fb = raccordo(A, B, C, .06, D['kb']) if D['kb'] else [B]
    fc = raccordo(B, C, Dd, .035, D['kc']) if D['kc'] else [C]
    fd = raccordo(C, Dd, E, rt, D['kd'])
    pts = [A] + tratto(A, fb[0], D['nab']) + fb
    # fiancata: righe piu' fitte in basso (modanatura, soglia)
    a, b = fb[-1], fc[0]
    n = D['nbc']
    pts += [a.lerp(b, ((i + 1) / (n + 1)) ** 1.15) for i in range(n)]
    pts += fc + tratto(fc[-1], fd[0], D['ncd']) + fd
    # tetto bombato: parabola dallo spigolo al centro
    x0 = fd[-1].x
    for i in range(D['nde']):
        x = x0 * (1 - (i + 1) / (D['nde'] + 1))
        pts.append(Vector((x, y1 - cam * (x / max(hwt, .01)) ** 2)))
    pts.append(E)
    return pts


def piega(p):
    """Deformazioni dopo il loft: portellone inclinato in avanti in alto, paraurti anteriore bombato."""
    x, y, z = p
    if z < -1.5:
        w = min(1, (-1.5 - z) / .35)
        z += .085 * max(0, min(1, (y - .92) / .5)) ** 1.25 * w
    if z > 1.68:
        w = min(1, (z - 1.68) / .17)
        z += .03 * math.exp(-((y - .45) / .11) ** 2) * w
    return Vector((x, y, z))


def stazioni(z0, z1, n_max=None, extra=()):
    zs = [s[0] for s in ST if z0 - 1e-6 <= s[0] <= z1 + 1e-6] + list(extra)
    zs = sorted(set([z0, z1] + zs))
    if n_max and len(zs) > n_max:
        keep = [zs[0]] + [zs[round(i * (len(zs) - 1) / (n_max - 1))] for i in range(1, n_max - 1)] + [zs[-1]]
        zs = sorted(set(keep))
    return zs


def loft(nome, zs, dens, mat, rid=None, chiudi=True, bomba=.02):
    """Superficie chiusa: anelli (sezione intera) lungo zs, chiusa davanti e dietro da un tappo leggermente bombato."""
    bm = bmesh.new()
    anelli = []
    for z in zs:
        h = mezza_sezione(z, dens, rid)
        ring = [(p.x, p.y) for p in h] + [(-p.x, p.y) for p in reversed(h[1:-1])]
        anelli.append([bm.verts.new(G(*piega((x, y, z)))) for x, y in ring])
    n = len(anelli[0])
    for a, b in zip(anelli, anelli[1:]):
        for j in range(n):
            bm.faces.new((a[j], a[(j + 1) % n], b[(j + 1) % n], b[j]))
    if chiudi:
        for ring, s in ((anelli[0], -1), (anelli[-1], 1)):
            c = sum((v.co for v in ring), Vector()) / n
            c.y += -s * bomba  # in Blender -y = avanti del gioco
            cv = bm.verts.new(c)
            for j in range(n):
                bm.faces.new((ring[j], ring[(j + 1) % n], cv))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    return oggetto(nome, bm, mat)


def bvh_di(ob):
    """Albero per i raggi in coordinate del GIOCO (proiezioni sulla carrozzeria)."""
    vs = [Vector((v.co.x, v.co.z, -v.co.y)) for v in ob.data.vertices]
    return BVHTree.FromPolygons(vs, [tuple(p.vertices) for p in ob.data.polygons])


def booleana(ob, taglio, op='DIFFERENCE', via=True):
    m = ob.modifiers.new('b', 'BOOLEAN')
    m.operation, m.object, m.solver = op, taglio, 'EXACT'
    m.material_mode = 'TRANSFER'
    with bpy.context.temp_override(object=ob, active_object=ob):
        bpy.ops.object.modifier_apply(modifier=m.name)
    if via:
        bpy.data.objects.remove(taglio)
    return ob


def prisma(nome, contorno, asse, a0, a1, mat='gomma'):
    """Prisma: contorno 2D estruso lungo l'asse del gioco ('x': contorno (z,y); 'y': (x,z); 'z': (x,y)) da a0 ad a1."""
    bm = bmesh.new()
    def p3(u, v, w):
        if asse == 'x':
            return G(w, v, u)
        if asse == 'y':
            return G(u, w, v)
        return G(u, v, w)
    f0 = [bm.verts.new(p3(u, v, a0)) for u, v in contorno]
    f1 = [bm.verts.new(p3(u, v, a1)) for u, v in contorno]
    n = len(contorno)
    bm.faces.new(f0)
    bm.faces.new(list(reversed(f1)))
    for j in range(n):
        bm.faces.new((f0[j], f0[(j + 1) % n], f1[(j + 1) % n], f1[j]))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    return oggetto(nome, bm, mat)


def arrotonda(poli, r, k=3):
    """Poligono 2D con gli angoli arrotondati (r numero o lista per angolo)."""
    P = [Vector(p) for p in poli]
    out = []
    for i in range(len(P)):
        rr = r[i] if isinstance(r, (list, tuple)) else r
        out += raccordo(P[i - 1], P[i], P[(i + 1) % len(P)], rr, k) if rr > 0 else [P[i]]
    return [(p.x, p.y) for p in out]


def toppa(nome, mat, bvh, raggio, nu, nv, forma, scost, s=1):
    """Pezzo proiettato sulla carrozzeria: per ogni (a,b) in [-1,1]^2 (b ristretto da forma) raggio(a,b) -> (origine, direzione).
    Il punto toccato si stacca di 'scost' lungo la normale. s = -1 specchia sul lato destro."""
    bm = bmesh.new()
    rows = []
    for j in range(nv + 1):
        b = -1 + 2 * j / nv
        row = []
        for i in range(nu + 1):
            a = -1 + 2 * i / nu
            bb = b * forma(a)
            o, d = raggio(a, bb)
            hit = bvh.ray_cast(Vector(o), Vector(d).normalized(), 6)
            if hit[0] is None:
                row.append(None)
                continue
            p = hit[0] + hit[1] * scost
            vv = bm.verts.new(G(p.x * s, p.y, p.z))
            vv.normal = G(hit[1].x * s, hit[1].y, hit[1].z)
            row.append(vv)
        rows.append(row)
    for j in range(nv):
        for i in range(nu):
            q = (rows[j][i], rows[j][i + 1], rows[j + 1][i + 1], rows[j + 1][i])
            if all(q):
                f = bm.faces.new(q)
    fuori(bm)
    bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-5)
    bmesh.ops.dissolve_degenerate(bm, dist=1e-5, edges=bm.edges)
    ob = oggetto(nome, bm, mat)
    for p in ob.data.polygons:
        p.use_smooth = True
    return ob


def fuori(bm):
    """Le facce di un pezzo proiettato guardano fuori come la carrozzeria (normale dei vertici = normale della carrozzeria nel punto toccato)."""
    nn = {v: v.normal.copy() for v in bm.verts}
    for f in bm.faces:
        f.normal_update()
        if f.normal.dot(sum((nn[v] for v in f.verts), Vector())) < 0:
            f.normal_flip()


def tondo(e=4):
    return lambda a: max(.05, (1 - abs(a) ** e)) ** (1 / e)


def quadro(a):
    return 1


def r_davanti(cx, cy, sx, sy):
    return lambda a, b: ((cx + a * sx, cy + b * sy, 4), (0, 0, -1))


def r_dietro(cx, cy, sx, sy):
    return lambda a, b: ((cx + a * sx, cy + b * sy, -4), (0, 0, 1))


def r_fianco(cz, cy, sz, sy):
    return lambda a, b: ((4, cy + b * sy, cz + a * sz), (-1, 0, 0))


def r_sopra(cx, cz, sx, sz):
    return lambda a, b: ((cx + b * sx, 4, cz + a * sz), (0, -1, 0))


def r_angolo(cx, cz, f0, f1, yc, ys, dietro=False):
    """Raggi che girano attorno all'angolo (asse verticale in cx,cz): a da f0 a f1 gradi (0 = dritto avanti/dietro, 90 = di lato).
    yc(a), ys(a) = centro e mezza altezza lungo il pezzo."""
    def f(a, b):
        t = (a + 1) / 2
        ph = math.radians(lerp(f0, f1, t))
        dx, dz = math.sin(ph), math.cos(ph) * (-1 if dietro else 1)
        y = yc(t) + b * ys(t)
        return (cx + dx * 4, y, cz + dz * 4), (-dx, 0, -dz)
    return f


def linea(nome, bvh, punti, larg=.006, scost=.0025, mat='nero_lucido', s=1, asse='x'):
    """Linea sottile (giunzione dei pannelli) lungo i punti (z,y) proiettati sul fianco (asse x) o (x,y) sul retro/davanti."""
    bm = bmesh.new()
    prev = None
    for i, (u, v) in enumerate(punti):
        if asse == 'x':
            o, d = (4, v, u), (-1, 0, 0)
        elif asse == 'zd':
            o, d = (u, v, -4), (0, 0, 1)
        else:
            o, d = (u, 4, v), (0, -1, 0)
        hit = bvh.ray_cast(Vector(o), Vector(d), 6)
        if hit[0] is None:
            prev = None
            continue
        p, nrm = hit[0] + hit[1] * scost, hit[1]
        if i + 1 < len(punti):
            u2, v2 = punti[i + 1]
            t = Vector((0, v2 - v, u2 - u)) if asse == 'x' else Vector((u2 - u, v2 - v, 0)) if asse == 'zd' else Vector((u2 - u, 0, v2 - v))
        lato = nrm.cross(t.normalized()).normalized() * larg / 2
        a, b = bm.verts.new(G(*(p + lato) * 1)), bm.verts.new(G(*(p - lato)))
        if s < 0:
            a.co.x, b.co.x = -a.co.x, -b.co.x
        a.normal = b.normal = G(nrm.x * s, nrm.y, nrm.z)
        if prev:
            bm.faces.new((prev[0], prev[1], b, a))
        prev = (a, b)
    fuori(bm)
    ob = oggetto(nome, bm, mat)
    # le normali devono guardare fuori (come la carrozzeria): controllo col primo punto
    return ob


def scatola_ruotata(nome, mat, w, h, d, x, y, z, rx=0, ry=0, rz=0, smusso=0, seg=1):
    bm = bmesh.new()
    M = Matrix.Translation(G(x, y, z)) @ Matrix.Rotation(-ry, 4, 'Z') @ Matrix.Rotation(rx, 4, 'X') @ Matrix.Rotation(-rz, 4, 'Y') @ Matrix.Diagonal((w, d, h, 1))
    bmesh.ops.create_cube(bm, size=1, matrix=M)
    ob = oggetto(nome, bm, mat)
    if smusso:
        smussa(ob, smusso, seg, 30)
    return ob


def toro(nome, mat, R, r, x, y, z, rx, seg=18, segr=5):
    """Corona del volante: anello nel piano x-y del gioco, inclinato di rx attorno a x."""
    bm = bmesh.new()
    M = Matrix.Translation(G(x, y, z)) @ Matrix.Rotation(rx, 4, 'X') @ Matrix.Rotation(math.pi / 2, 4, 'X')
    vs = []
    for i in range(seg):
        a = 2 * math.pi * i / seg
        # squircle: il volante della Panda e' un quadrato arrotondato
        ca, sa = math.cos(a), math.sin(a)
        k = (abs(ca) ** 3 + abs(sa) ** 3) ** (-1 / 3)
        cx, cy = R * ca * k, R * sa * k * .92
        ring = []
        for j in range(segr):
            b = 2 * math.pi * j / segr
            p = Vector((cx + ca * r * math.cos(b), cy + sa * r * math.cos(b), r * math.sin(b)))
            ring.append(bm.verts.new(M @ p))
        vs.append(ring)
    for i in range(seg):
        a, b = vs[i], vs[(i + 1) % seg]
        for j in range(segr):
            bm.faces.new((a[j], a[(j + 1) % segr], b[(j + 1) % segr], b[j]))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    ob = oggetto(nome, bm, mat)
    for p in ob.data.polygons:
        p.use_smooth = True
    return ob


def semplifica(ob, angolo=1.0):
    """Unisce le facce quasi piane (meno triangoli dove la superficie e' dritta)."""
    bm = bmesh.new()
    bm.from_mesh(ob.data)
    bmesh.ops.dissolve_limit(bm, angle_limit=math.radians(angolo), verts=bm.verts, edges=bm.edges, delimit={'MATERIAL'})
    bmesh.ops.triangulate(bm, faces=bm.faces)
    bm.to_mesh(ob.data)
    bm.free()
    return ob


# ---------------------------------------------------------------- pezzi comuni (finestrini)
def y_spigolo(z):
    """Quota dello spigolo alto della sezione a z (dove il tetto o il parabrezza incontrano la fiancata)."""
    _, y0, y1, hw, hwt, cam, rt = tab(z)
    return y1 - cam


def passaruota2(scocca, z, raggio, gioco=.045, dentro=.40):
    """Passaruota per una scocca CAVA: taglio solo da |x| = dentro in fuori (niente tunnel nel pianale) e riparo in plastica a mezzo tubo."""
    R = raggio + gioco
    for s in (1, -1):
        bm = bmesh.new()
        bmesh.ops.create_cone(bm, cap_ends=True, segments=32, radius1=R, radius2=R, depth=.8,
                              matrix=Matrix.Translation(G(s * (dentro + .4), raggio, z)) @ Matrix.Rotation(math.pi / 2, 4, 'Y'))
        booleana(scocca, oggetto('_taglio', bm, 'plastica'))
    bm = bmesh.new()
    seg = 14
    for s in (1, -1):
        for x0, x1 in ((dentro, .80),):
            a0 = [bm.verts.new(G(s * x0, raggio + R * math.sin(math.pi * k / seg), z + R * math.cos(math.pi * k / seg))) for k in range(seg + 1)]
            a1 = [bm.verts.new(G(s * x1, raggio + R * math.sin(math.pi * k / seg), z + R * math.cos(math.pi * k / seg))) for k in range(seg + 1)]
            for k in range(seg):
                f = bm.faces.new((a0[k], a0[k + 1], a1[k + 1], a1[k]))
        # fianco interno del passaruota (chiude verso il centro)
        c = [bm.verts.new(G(s * dentro, raggio + R * math.sin(math.pi * k / seg), z + R * math.cos(math.pi * k / seg))) for k in range(seg + 1)]
        bm.faces.new(c)
    bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-5)
    for f in bm.faces:
        cen = f.calc_center_median()
        if len(f.verts) > 4:   # parete interna: guarda verso la ruota (fuori)
            if (f.normal.x > 0) != (cen.x > 0): f.normal_flip()
        elif f.normal.z > 0 and (f.normal.z * (cen.z - raggio) > 0):
            f.normal_flip()
    return oggetto('_riparo', bm, 'plastica')


def finestrini():
    """Contorni (z,y) dei finestrini laterali: anteriore, posteriore, quarto "squircle"; e del parabrezza (x,z) e del lunotto (x,y)."""
    # anteriore: il bordo davanti segue il montante A (7 cm sotto lo spigolo del parabrezza)
    ant = [(-.075, cintura(-.075) + .015), (.84, 1.005)]
    for i in range(6):
        z = lerp(.78, .14, i / 5)
        ant.append((z, y_spigolo(z) - .09))
    ant.append((-.075, 1.43))
    ant = arrotonda(ant, [.03, .04, 0, 0, 0, 0, 0, .05, .05], 3)
    post = arrotonda([(-1.02, cintura(-1.02) + .015), (-.175, cintura(-.175) + .015), (-.175, 1.43), (-1.02, 1.425)], [.03, .03, .05, .05], 3)
    quarto = arrotonda([(-1.56, 1.055), (-1.12, 1.05), (-1.12, 1.385), (-1.53, 1.385)], [.11, .09, .1, .13], 3)
    # parabrezza (pianta x,z) e lunotto (x,y)
    pb = []
    for i in range(7):
        z = lerp(1.035, .285, i / 6)
        pb.append((tab(z)[4] - .085, z))
    pb_c = [(x, z) for x, z in pb] + [(-x, z) for x, z in reversed(pb)]
    pb_c = arrotonda(pb_c, [.04] + [0] * 5 + [.06, .06] + [0] * 5 + [.04], 3)
    lun = arrotonda([(-.56, 1.035), (.56, 1.035), (.52, 1.425), (-.52, 1.425)], [.06, .06, .07, .07], 3)
    return ant, post, quarto, pb_c, lun


# ---------------------------------------------------------------- L0
def scocca_L0():
    zs = stazioni(-HL, HL)
    body = loft('L0', zs, DENS['L0'], 'vernice', bomba=.015)
    bvh = bvh_di(body)
    # vetri: guscio sottile 12 mm dentro la superficie, poi solo dentro i tagli dei finestrini
    vz = stazioni(-HL, HL, 20)
    vet = loft('_vetri', vz, DENS['VETRO'], 'vetro', bomba=.015)
    _modifica(vet, 'DISPLACE', mid_level=0, strength=-.012, direction='NORMAL')
    _modifica(vet, 'SOLIDIFY', thickness=.006, offset=-1)
    # passaruota (taglio + riparo in plastica)
    pezzi = []
    for z, r in WH:
        pezzi.append(passaruota2(body, z, r))
    # abitacolo cavo: volume vuoto 4 cm dentro la scocca, sopra il pianale
    vuoto = loft('_vuoto', stazioni(-1.78, 1.045, 14), DENS['VUOTO'], 'tessuto', rid=(.042, .04, .13), bomba=0)
    booleana(body, vuoto)
    # tagli dei finestrini (le facce del taglio sono guarnizioni in gomma)
    ant, post, quarto, pb, lun = finestrini()
    tagli = []
    for s in (1, -1):
        for c in (ant, post, quarto):
            a0, a1 = (.35, 1.2) if s > 0 else (-1.2, -.35)
            tagli.append(prisma('_t', c, 'x', a0, a1))
    tagli.append(prisma('_t', pb, 'y', .9, 1.8))
    tagli.append(prisma('_t', lun, 'z', -2.2, -1.55))
    t = unisci('_tagli', tagli)
    t2 = copia(t, '_tagli2')
    booleana(body, t)
    booleana(vet, t2, 'INTERSECT')
    colora(vet, 'vetro', lambda c, n: True)
    semplifica(vet, 3)
    return body, bvh, vet, pezzi


def luci(bvh, dett=1):
    """Fari a goccia allungata, griglia sottile, presa d'aria con fendinebbia, fanali verticali sui montanti, targhe. dett 0 = L1."""
    P = []
    nu = 10 if dett else 4
    nv = 3 if dett else 1
    for s in (1, -1):
        # faro: dall'interno basso (vicino alla griglia) verso l'esterno, sale lungo il parafango
        fy = lambda t: .712 + .105 * t ** 1.4
        fh = lambda t: .085 - .062 * t ** 1.1
        goccia = lambda a: math.sqrt(max(.0025, 1 - ((a + .55) / .45) ** 2)) if a < -.55 else 1
        P.append(toppa('_fk', 'nero_lucido', bvh, r_angolo(.24, 1.24, 8, 70, fy, lambda t: fh(t) + .012), nu, nv, goccia, .004, s))
        P.append(toppa('_ff', 'luci', bvh, r_angolo(.24, 1.24, 10, 68, fy, fh), nu, nv, goccia, .008, s))
        if dett:
            # proiettore (parabola cromata) e luce diurna
            P.append(toppa('_fp', 'cromo', bvh, r_angolo(.24, 1.24, 15, 27, lambda t: fy(.15) - .008, lambda t: .036), 6, 2, tondo(2), .011, s))
            P.append(toppa('_fq', 'nero_lucido', bvh, r_angolo(.24, 1.24, 18, 24, lambda t: fy(.15) - .008, lambda t: .018), 3, 2, tondo(2), .013, s))
            P.append(toppa('_fd', 'bianco', bvh, r_angolo(.24, 1.24, 30, 60, lambda t: fy(.35 + t * .45) + fh(.35 + t * .45) * .45, lambda t: .007), 6, 1, tondo(4), .011, s))
            # fendinebbia nel paraurti, con cornice nera
            P.append(toppa('_nk', 'plastica', bvh, r_davanti(.565, .405, .075, .05), 6, 2, tondo(2.5), .004, s))
            P.append(toppa('_nf', 'luci', bvh, r_davanti(.565, .405, .042, .034), 6, 2, tondo(2), .008, s))
        # fanale: verticale e alto, gira sull'angolo del montante
        ry = lambda t: 1.195 - .01 * t
        P.append(toppa('_rk', 'nero_lucido', bvh, r_angolo(.53, -1.55, 6, 64, ry, lambda t: .245, dietro=True), nu - 4, nv + 1, tondo(4), .004, s) if dett else
                 toppa('_rk', 'nero_lucido', bvh, r_angolo(.53, -1.55, 6, 64, ry, lambda t: .245, dietro=True), 3, 2, tondo(4), .004, s))
        P.append(toppa('_rr', 'fanali', bvh, r_angolo(.53, -1.55, 9, 61, ry, lambda t: .225, dietro=True), nu - 4 if dett else 3, nv + 1 if dett else 2, tondo(4), .008, s))
        if dett:
            P.append(toppa('_rw', 'bianco', bvh, r_angolo(.53, -1.55, 12, 58, lambda t: 1.12, lambda t: .03, dietro=True), 5, 1, quadro, .011, s))
            P.append(toppa('_ry', 'frecce', bvh, r_angolo(.53, -1.55, 12, 58, lambda t: 1.20, lambda t: .03, dietro=True), 5, 1, quadro, .011, s))
    # griglia superiore sottile (tra i fari) con filo cromato, presa d'aria bassa, targhe
    P.append(toppa('_g', 'nero_lucido', bvh, r_davanti(0, .688, .33, .022), 6 if dett else 2, 1, tondo(6), .004))
    if dett:
        P.append(toppa('_gc', 'cromo', bvh, r_davanti(0, .716, .30, .005), 6, 1, tondo(8), .006))
        P.append(toppa('_gl', 'cromo', bvh, r_davanti(0, .688, .045, .024), 4, 2, tondo(3), .007))  # "squircle" al centro, senza marchio
    P.append(toppa('_pa', 'nero_lucido', bvh, lambda a, b: ((a * (.44 + .06 * (1 - (b + 1) / 2)), .43 + b * .09, 4), (0, 0, -1)), 8 if dett else 2, 2 if dett else 1, tondo(5), .004))
    P.append(toppa('_tg', 'bianco', bvh, r_davanti(0, .425, .25, .055), 4 if dett else 1, 1, quadro, .009))
    # dietro: paraurti nero, targa sul portellone, terzo stop
    P.append(toppa('_pd', 'plastica', bvh, r_dietro(0, .395, .66, .07), 10 if dett else 3, 1, tondo(6), .004))
    P.append(toppa('_td', 'bianco', bvh, r_dietro(0, .80, .26, .055), 4 if dett else 1, 1, quadro, .007))
    if dett:
        P.append(toppa('_tk', 'nero_lucido', bvh, r_dietro(0, .80, .30, .075), 4, 1, tondo(6), .004))
        P.append(toppa('_t3', 'fanali', bvh, r_dietro(0, 1.455, .12, .009), 4, 1, quadro, .006))
    return P


def fiancate(bvh, dett=1):
    P = []
    for s in (1, -1):
        # soglia e modanatura protettiva in plastica grezza
        P.append(toppa('_so', 'plastica', bvh, r_fianco(0, .265, .79, .05), 8 if dett else 2, 1, quadro, .004, s))
        P.append(toppa('_mo', 'plastica', bvh, r_fianco(-.03, .435, .76, .036), 10 if dett else 2, 1, tondo(8), .007, s))
        P.append(toppa('_mb', 'nero_lucido', bvh, r_fianco(-.125, 1.235, .052, .205), 1, 4 if dett else 1, quadro, .003, s))
        if dett:
            # giunzioni delle porte e del cofano
            P.append(linea('_l1', bvh, [(.795, .33), (.80, .6), (.81, .9), (.83, 1.0)], s=s))
            P.append(linea('_l2', bvh, [(-.095, .30), (-.095, .7), (-.095, 1.02)], s=s))
            P.append(linea('_l3', bvh, [(-1.03, .74), (-1.03, .9), (-1.04, 1.04)], s=s))
            P.append(linea('_l4', bvh, [(.70, 1.10), (.705, 1.25), (.715, 1.42), (.735, 1.57), (.69, 1.70)], s=s, asse='y'))
            # maniglie: tirante orizzontale con cavita' nera
            for z, y in ((.03, .875), (-.94, .885)):
                hit = bvh.ray_cast(Vector((4, y, z)), Vector((-1, 0, 0)), 6)[0]
                P.append(scatola_ruotata('_m', 'nero_lucido', .03, .032, .15, s * (hit.x - .002), y, z))
            # specchietto: scocca nera, vetro cromato, braccetto
            P.append(scatola_ruotata('_sp', 'plastica', .085, .115, .14, s * .807, 1.075, .87, ry=s * .12, smusso=.025, seg=1))
            P.append(scatola_ruotata('_sv', 'cromo', .055, .085, .01, s * .815, 1.075, .798, ry=s * .12))
            P.append(scatola_ruotata('_sb', 'plastica', .07, .05, .07, s * .75, 1.04, .89))
            # pinze dei freni (nella scocca: non girano)
            for z, r in WH:
                # pinza dentro il canale del cerchio (raggio < 0,15: non tocca cerchio e gomma), dietro le razze
                P.append(scatola_ruotata('_pz', 'metallo', .04, .05, .07, s * (XW - .035), r + .061, z - .073 if z > 0 else z + .073))
        else:
            P.append(scatola_ruotata('_sp', 'plastica', .085, .11, .13, s * .807, 1.075, .87))
    return P


def abitacolo():
    """Sedili, plancia "a squircle", volante, console col cambio alto, cappelliera. Guida a sinistra (+x)."""
    P = []
    # plancia: profilo (z,y) estruso in larghezza
    # (il fondo davanti resta fuori dai passaruota: niente plancia nella ruota sterzata)
    pr = [(1.06, .975), (.84, 1.06), (.64, 1.04), (.575, .96), (.58, .72), (.66, .56), (.78, .50), (.92, .66), (1.06, .80)]
    P.append(prisma('_pl', pr, 'x', -.72, .72, 'plastica'))
    # fascia colorata della plancia con le bocchette squircle
    P.append(scatola_ruotata('_pf', 'metallo', 1.30, .13, .03, 0, .895, .575, rx=-.08, smusso=.012))
    for x in (.56, -.56, .09, -.09):
        P.append(scatola_ruotata('_pb', 'nero_lucido', .10 if abs(x) > .3 else .085, .085, .02, x, .90, .565, rx=-.08, smusso=.02, seg=1))
    # cruscotto (cupolino sopra gli strumenti) e strumenti
    P.append(scatola_ruotata('_cu', 'plastica', .30, .07, .15, .36, 1.07, .64, smusso=.03, seg=1))
    P.append(scatola_ruotata('_cs', 'nero_lucido', .25, .055, .01, .36, 1.045, .575, rx=-.25))
    # console centrale "squircle" con autoradio e leva del cambio alta
    P.append(scatola_ruotata('_cc', 'plastica', .26, .40, .14, 0, .67, .58, rx=-.15, smusso=.04, seg=1))
    P.append(scatola_ruotata('_cr', 'nero_lucido', .18, .08, .01, 0, .80, .505, rx=-.15, smusso=.01))
    P.append(scatola_ruotata('_cl', 'metallo', .02, .02, .13, 0, .70, .45, rx=-.9))
    P.append(scatola_ruotata('_ck', 'cromo', .045, .045, .045, 0, .74, .40, smusso=.015, seg=1))
    # volante squircle con razze, piantone
    P.append(toro('_v', 'plastica', .165, .017, .36, .965, .44, -.42))
    P.append(scatola_ruotata('_vh', 'plastica', .10, .085, .06, .36, .965, .46, rx=-.42, smusso=.02, seg=1))
    P.append(scatola_ruotata('_vr', 'plastica', .30, .03, .02, .36, .955, .455, rx=-.42))
    P.append(scatola_ruotata('_vp', 'plastica', .06, .06, .24, .36, 1.00, .56, rx=-.42))
    # sedili anteriori (cuscino, schienale, poggiatesta) e divano posteriore
    for x in (.36, -.36):
        P.append(scatola_ruotata('_sc', 'tessuto', .47, .13, .50, x, .50, .02, rx=.08, smusso=.04, seg=1))
        P.append(scatola_ruotata('_ss', 'tessuto', .47, .62, .12, x, .87, -.27, rx=-.26, smusso=.045, seg=1))
        P.append(scatola_ruotata('_st', 'tessuto', .24, .15, .09, x, 1.255, -.385, rx=-.2, smusso=.035, seg=1))
    # divano tra i passaruota (le ruote dietro arrivano a x = 0,61)
    P.append(scatola_ruotata('_dc', 'tessuto', 1.12, .13, .46, 0, .53, -.80, rx=.06, smusso=.04, seg=1))
    P.append(scatola_ruotata('_ds', 'tessuto', 1.16, .52, .11, 0, .84, -1.06, rx=-.2, smusso=.04, seg=1))
    for x in (.38, -.38):
        P.append(scatola_ruotata('_dt', 'tessuto', .21, .12, .08, x, 1.15, -1.14, rx=-.15, smusso=.03, seg=1))
    # cappelliera sul bagagliaio
    P.append(scatola_ruotata('_cp', 'plastica', 1.40, .02, .58, 0, .995, -1.48))
    return P


def ruota_panda(nome, seg, dett):
    """Ruota: gomma a spalla alta (175/65 R14) e cerchio in lega a 5 doppie razze; R1 piena."""
    if dett:
        return ruota(nome, RR, .185, segmenti=seg, spalla=.56, battistrada=2, razze=5, stile='multirazza', concavita=.02)
    return ruota(nome, RR, .185, segmenti=seg, spalla=.56, battistrada=0, stile='pieno', disco=False)


# ---------------------------------------------------------------- L1, L2
def scocca_L1():
    zs = stazioni(-HL, HL, 19)
    body = loft('L1', zs, DENS['L1'], 'vernice', bomba=.015)
    bvh = bvh_di(body)
    pezzi = [passaruota(body, z, r, gioco=.045) for z, r in WH]
    ant, post, quarto, pb, lun = finestrini()
    # vetri proiettati (scuri, la scocca e' piena): contorni dei tagli del livello 0
    from mathutils.geometry import tessellate_polygon
    def vetro_proiettato(c, asse, s=1):
        bm = bmesh.new()
        vs = []
        for u, v in c:
            if asse == 'x':
                o, d = (4 * s, v, u), (-s, 0, 0)
            elif asse == 'y':
                o, d = (u, 4, v), (0, -1, 0)
            else:
                o, d = (u, v, -4), (0, 0, 1)
            h = bvh.ray_cast(Vector(o), Vector(d), 6)
            if h[0] is not None:
                p = h[0] + h[1] * .004
                vv = bm.verts.new(G(*p))
                vv.normal = G(*h[1])
                vs.append(vv)
        tri = tessellate_polygon([[v.co for v in vs]])
        for a, b, cc in tri:
            try:
                bm.faces.new((vs[a], vs[b], vs[cc]))
            except ValueError:
                pass
        fuori(bm)
        ob = oggetto('_vp', bm, 'vetro')
        # normali verso fuori: confronto con la direzione del raggio
        return ob
    for s in (1, -1):
        for c in (ant, post, quarto):
            pezzi.append(vetro_proiettato(c[::3], 'x', s))
    pezzi.append(vetro_proiettato(pb[::2], 'y'))
    pezzi.append(vetro_proiettato(lun[::2], 'z'))
    pezzi += luci(bvh, 0) + fiancate(bvh, 0)
    return unisci('L1', [body] + pezzi), pezzi


def scocca_L2():
    zs = [-1.85, -1.79, -.4, .2, .95, 1.6, 1.85]
    body = loft('L2', zs, DENS['L2'], 'vernice', bomba=.01)
    colora(body, 'vetro', lambda c, n: c.y > 1.06 and c.y < 1.47 and abs(n.y) < .85 and c.z < .9)
    colora(body, 'vetro', lambda c, n: c.y > 1.0 and .25 < c.z < .95 and n.y > .3)
    pezzi = [body]
    for z, r in WH:  # un cilindro per asse, largo come le due ruote (il gioco non disegna ruote a distanza)
        bm = bmesh.new()
        bmesh.ops.create_cone(bm, cap_ends=True, segments=6, radius1=r, radius2=r, depth=2 * XW + .18,
                              matrix=Matrix.Translation(G(0, r, z)) @ Matrix.Rotation(math.pi / 2, 4, 'Y'))
        pezzi.append(oggetto('_w', bm, 'gomma'))
    return in_misura(unisci('L2', pezzi), 'panda')  # senza specchietti: larghezza di VT


# ---------------------------------------------------------------- costruzione
body, bvh, vet, pezzi = scocca_L0()
pezzi += luci(bvh, 1) + fiancate(bvh, 1) + abitacolo()
l0 = unisci('L0', [body, vet] + pezzi)
liscia(l0, 38)
semplifica(l0, 1.0)
# sotto la scocca: plastica scura
colora(l0, 'plastica', lambda c, n: n.y < -.6 and c.y < .26)

l1, _ = scocca_L1()
liscia(l1, 38)
semplifica(l1, 1.5)
colora(l1, 'plastica', lambda c, n: n.y < -.6 and c.y < .26)
l2 = scocca_L2()
liscia(l2, 45)

# fari (LF) e fanali (LR) per le luci del gioco: centro sul lato sinistro, appena fuori dalla lente
hf = bvh.ray_cast(Vector((.56, .745, 4)), Vector((0, 0, -1)), 6)[0]
hr = bvh.ray_cast(Vector((.70, 1.19, -4)), Vector((0, 0, 1)), 6)[0]
punti_luce((hf.z + .012, .745, .56, .17, .07), (hr.z - .012, 1.19, .70, .09, .40))

ruota_panda('R0', 22, 1)
ruota_panda('R1', 9, 0)
for o in list(bpy.data.objects):
    if o.type == 'MESH':
        print('# %s %d triangoli' % (o.name, triangoli(o)))
controlla_misure('panda', 'auto')
esporta()
