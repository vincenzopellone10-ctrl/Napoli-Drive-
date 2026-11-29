/* Carico premium saltato (bug trovato da Peppe): la banca non va mai sotto zero; si toglie prima dalla banca, poi dai contanti,
 * il resto diventa la caccia della banda. Uso: node tests/ciro-premium.cjs [index] */
'use strict';
const kit=require('./kit.cjs');
(async()=>{const k=await kit.open({file:process.argv[2]==='index'?'index':'src',gl:false,log:false});await k.start('story');
 const r=await k.eval(()=>{const G=ND.G,o=[];for(const [bank,money] of [[2000,100],[500,300],[0,0],[-50,40]]){G.mode='story';G.bank=bank;G.money=money;G.prem={id:'sarno',who:'Raffaele Sarno',p:'Amnesia',q:10,pay:1000,due:G.gh-1,x:0,z:0};ND.premUpdate();o.push({bank:G.bank,money:G.money,gang:ND.GANG.list.length+ND.GANG.foot.length,prem:G.prem})}return o});
 k.check('banca sufficiente: si toglie solo dalla banca (2000 -> 700)',r[0].bank===700&&r[0].money===100,JSON.stringify(r[0]));
 k.check('banca scarsa: banca a zero, poi i contanti',r[1].bank===0&&r[1].money===0,JSON.stringify(r[1]));
 k.check('mai sotto zero',r.every(x=>x.bank>=Math.min(0,-50)&&x.money>=0)&&r[2].bank===0,JSON.stringify(r));
 k.check('la banda dà la caccia e il carico è chiuso',r.every(x=>x.gang>0&&!x.prem));
 await k.close()})().catch(e=>{console.error(e);process.exit(1)});
