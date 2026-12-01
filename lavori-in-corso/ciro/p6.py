R=[("vt=VT[d.veh]?d.veh:null}}}","vt=VT[d.veh]?d.veh:null;if(!vt)sp=footSafe(sp)}}}",1),
("function startGame(d,mode){","""// Ciro: al rientro a piedi non ripartire in mezzo alla carreggiata (le macchine ti investivano prima che toccassi lo schermo:
// era una causa vera del k.o. al rientro). Ti sposta sul marciapiede libero più vicino (entro 16 m, mai dentro un muro).
function roadHit(x,z){let best=null;const k0=Math.round(x/60),k1=Math.round(z/60);for(let a=-2;a<=2;a++)for(let b=-2;b<=2;b++){const L=NH[(k0+a)+','+(k1+b)];if(L)for(const A of L)for(const id of A.nb){const B=NODE[id];if(!B)continue;
 const dx=B.x-A.x,dz=B.z-A.z,l=Math.hypot(dx,dz);if(l<1)continue;const ux=dx/l,uz=dz/l,px=x-A.x,pz=z-A.z,t=cl(px*ux+pz*uz,0,l),d=-px*uz+pz*ux,h=edgeW(A,B)/2,q=Math.abs(d)/h;
 if(Math.abs(px*ux+pz*uz-t)<2&&Math.abs(d)<h+.6&&(!best||q<best.q))best={q,d,h,ux,uz,px:A.x+ux*t,pz:A.z+uz*t}}}return best}
function footSafe(p){if(!roadHit(p.x,p.z))return p;for(let r=2;r<=16;r+=1.5)for(let i=0;i<16;i++){const a=i*Math.PI/8,x=p.x+Math.sin(a)*r,z=p.z+Math.cos(a)*r;if(!solidAt(x,z)&&onLand(x,z)&&!roadHit(x,z))return{x,z}}return p}
function startGame(d,mode){""",1),
("serialize,loadData,","serialize,footSafe,roadHit,loadData,",1)]
