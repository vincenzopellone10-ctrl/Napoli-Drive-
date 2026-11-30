R=[
("const r0=near?20:22,r1=near?90:110;","const K=window.PEDK||{r1:95,acc:30,pw:1.5},r0=near?20:22,r1=near?Math.min(90,K.r1):K.r1;",1),
("if(d<r0||d>r1||Math.random()>Math.min(1,35/d)||(d<105&&onScreen(x,1.2,z)))continue;L=M}","if(d<r0||d>r1||Math.random()>Math.min(1,Math.pow(K.acc/d,K.pw))||onScreen(x,1.2,z))continue;L=M}",1),
("if(!c.client&&(d>190||d>120&&!onScreen(c.x,1,c.z))){c.on=0;c.state='off';continue}on++}}","if(!c.client&&(d>175||d>((window.PEDK||{}).desp||105)&&!onScreen(c.x,1,c.z))){c.on=0;c.state='off';continue}on++}}",1),
]
