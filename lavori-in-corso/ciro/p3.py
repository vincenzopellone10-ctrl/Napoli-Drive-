R=[
# Ciro: passanti più vicini al giocatore e mai inquadrati quando nascono (si vedono fino a 170 m: prima nascevano inquadrati oltre i 105 m)
("const r0=near?20:22,r1=near?90:110;","const r0=near?20:22,r1=near?80:90;",1),
("if(d<r0||d>r1||Math.random()>Math.min(1,35/d)||(d<105&&onScreen(x,1.2,z)))continue;L=M}",
 "if(d<r0||d>r1||Math.random()>Math.min(1,784/(d*d))||onScreen(x,1.2,z))continue;L=M}",1),
("if(!c.client&&(d>190||d>120&&!onScreen(c.x,1,c.z))){c.on=0;c.state='off';continue}on++}}",
 "if(!c.client&&(d>180||d>100&&!onScreen(c.x,1,c.z))){c.on=0;c.state='off';continue}on++}}",1),
# fermate: chi aspetta nasce solo fuori inquadratura (o oltre 135 m) e va via quando la fermata è lontana (prima restava acceso per sempre)
("function busUpdate(dt){let near=null,nd=1e9;for(const s of STOPS){const d=hyp(s.x-P.x,s.z-P.z);if(d<nd){nd=d;near=s}",
 "function busUpdate(dt){let near=null,nd=1e9;for(const s of STOPS){const d=hyp(s.x-P.x,s.z-P.z);if(d<nd){nd=d;near=s}if(d>200&&s.w.length&&!s.bus){for(const c of s.w)if(c.busw===s){c.on=0;c.state='off';c.busw=null}s.w=[]}",1),
(" if(near&&nd<120){near.w=near.w.filter(c=>c.on&&!c.dead&&c.busw===near);while(near.w.length<3){",
 " if(near&&nd<150){near.w=near.w.filter(c=>c.on&&!c.dead&&c.busw===near);while(near.w.length<3&&(nd>135||!onScreen(near.x,1.2,near.z))){",1),
]
