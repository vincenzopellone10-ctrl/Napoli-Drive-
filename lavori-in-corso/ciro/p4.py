R=[
("function vstep(v,dt,thr,st,hb){\n const V=v.V;","// Ciro 30/11, richiesta del capo: \"gira leggermente di più\". STEER.k moltiplica lo sterzo (V.steer, conta sotto i ~6 m/s) e il limite di curva in velocità (ymax) del veicolo del giocatore, tutti i tipi. Il traffico resta com'è.\nconst STEER={k:1.1};\nfunction vstep(v,dt,thr,st,hb){\n const V=v.V;",1),
(" const sp=Math.abs(vf);let tw=-st*V.steer*cl(sp/6,0,1)*Math.sign(vf||1)*(hb?1.35:1);\n const ymax=V.grip*(V.two?1.95:1.8)/Math.max(sp,3.5)*(hb?1.7:1);",
 " const sp=Math.abs(vf),sk=v===P.veh?STEER.k:1;let tw=-st*V.steer*sk*cl(sp/6,0,1)*Math.sign(vf||1)*(hb?1.35:1);\n const ymax=V.grip*(V.two?1.95:1.8)*sk/Math.max(sp,3.5)*(hb?1.7:1);",1),
("serialize,loadData,saveGet,saveDel,save,later,backBtn,","serialize,loadData,saveGet,saveDel,save,later,backBtn,STEER,vstep,",1),
]
