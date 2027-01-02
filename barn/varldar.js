/* Barnläget – de fyra världarna: vattnets färg, bottnens form och var allt står.
   Havet är runt: 96 enheter framåt är man tillbaka där man började. Ön står vid x = 0, långt bak.
     kullar  [x, z, höjd, radie]           pryl  [modell, antal, z från, z till, storlek från, till, hur djupt i sanden, svaj]
     fasta   [modell, x, z, storlek, vridning, sänkt, svaj]      y räknas alltid från bottnen, utom när det sista värdet finns */
'use strict';
const VARLD={
ost:{djup:23,djur:['stromming','torsk','sjurygg','grasal','manet','flundra'],
  v:{topp:[.34,.68,.62],mitt:[.11,.38,.39],botten:[.035,.17,.21],skyA:[.25,.50,.85],skyB:[.80,.89,.95],sol:[.30,.88,.37],dimma:.032,mork:.011,kaustik:1.0,djup:26,moln:[.5,.9,.34,.30]},
  mark:[1.0,.5,.05],sand:['#cdbb92','#a3946f'],sten:['#8c8a80','#68675f'],topp:['#8f9a5a','#5f7440'],on:['o_ost',18],
  kullar:[[-8,-2.5,1.6,4],[-27,-6,4,7],[18,-8,5,8],[43,-7,2,6]],
  pryl:[['sten1',9,-8,-3,.8,2.2,.5],['sten2',9,-12,-3.5,1,3,.5],['sjogras',34,-7,-1.2,1.6,3.0,.05,.16],['blastang',26,-8,-2,1.5,2.6,.05,.10],['sjostjarna',10,-2,2.6,.5,.8,-.03],['sten1',9,1.4,3.4,.5,1.0,.5],['sjogras',12,1.6,3.6,.9,1.5,.05,.16]],
  fasta:[['vrak',30,-5.2,9,.12,.25],['sten1',-8,-2.0,2.4,.4,.32],['sten2',-10.6,-3.4,2.0,1.4,.3],['sten2',36.5,-3.2,1.8,.4,.3],['blastang',24.4,-3.4,2.6,.3,.05,.1],['sjogras',37,-2.2,3,.2,.05,.16]]},
trop:{djup:21,ton:[1.4,1.25,1.25],djur:['clownfisk','skoldpadda','igelkottsfisk','blackfisk','manta','fjarilsfisk'],
  v:{topp:[.20,.78,.84],mitt:[.04,.45,.70],botten:[.015,.22,.48],skyA:[.12,.42,.85],skyB:[.76,.91,.97],sol:[.30,.88,.37],dimma:.024,mork:.008,kaustik:1.25,djup:26,moln:[.5,.9,.34,.30]},
  mark:[1.0,.35,.06],sand:['#fbe9c0','#e4c78f'],sten:['#e3c3a2','#bd917c'],topp:['#ecca98','#c99c78'],on:['o_trop',18],
  kullar:[[9,-4.5,4.5,8],[-10,-5,3.5,7],[20,-7,5,7],[-25,-8,6,8],[42,-9,4,8]],
  pryl:[['hjarnkorall',12,-9,-2.2,1.2,2.6,.1],['grenkorall',13,-9,-2.4,1.5,2.7,.06],['grenkorall2',11,-10,-2.6,1.4,2.6,.06],['solfjaderkorall',12,-8,-2,1.8,3.0,.05],['rorsvamp',11,-8,-2.2,1.6,2.6,.05],['sten1',8,-11,-3,1,2.4,.5],['sjogras',14,-7,-1.4,1.4,2.2,.05,.16],['sjostjarna',13,-2,3,.6,.9,-.03],['hjarnkorall',7,1.6,3.4,.6,1.0,.3],['rorsvamp',7,1.8,3.4,.7,1.0,.05],['sjogras',8,1.6,3.6,.8,1.2,.05,.16]],
  fasta:[['anemon',9.5,-1.7,2.6,0,.02,.030],['anemon',14.8,-2.9,2.0,1,.02,.030],['anemon',-20.5,-2.4,2.1,2,.02,.030],['hjarnkorall',-10,-2.1,2.3,.5,.12],['grenkorall',6.2,-2.6,2.9,.3,.05],['solfjaderkorall',12.4,-3.0,3.3,.1,.04],['rorsvamp',-13.2,-2.6,2.7,.2,.05],['grenkorall2',-7.0,-3.0,2.8,.6,.05]],kista:[-37,-1.9,2.2]},
ark:{djup:23,djur:['vitval','narval','valross','isbjorn','polartorsk','kammanet'],
  v:{topp:[.42,.74,.82],mitt:[.12,.42,.60],botten:[.035,.17,.34],skyA:[.38,.58,.84],skyB:[.97,.92,.90],sol:[.42,.72,.55],dimma:.026,mork:.009,kaustik:.75,djup:26,moln:[.5,.9,.34,.24]},
  mark:[.5,.7,.05],sand:['#a9aeb0','#868d93'],sten:['#7d8790','#59636e'],topp:['#8b929a','#666f7a'],on:['o_ark',19],
  kullar:[[-16,-6,4,7],[22,-7,5,8],[36,-3,1.5,6],[-40,-7,4,8]],
  pryl:[['sten1',12,-10,-2.5,1,2.6,.5],['sten2',11,-12,-3,1.2,3.2,.5],['sockertare',24,-7,-1.6,2.4,4.0,.05,.10],['sjostjarna',18,-3,3,.5,.9,-.03],['sten1',12,1.4,3.4,.5,1.1,.5]],
  fasta:[],is:[['isflak',-9,-3.2,3.6],['isflak',4,-4.5,4.4],['isberg1',17,-7.5,5.5],['isflak',24,-3.0,3.2],['isflak',31,-5.5,5],['isberg2',-24,-8.5,7],['isflak',-33,-3.4,4],['isflak',44,-4.0,4.2],['isflak',-43,-6,5],['isberg1',39,-12,8],['isflak',11,-9,5],['isflak',-15,-9,5.6]]},
djup:{djup:46,ton:[1.3,1.3,1.3],djur:['delfin','klumpfisk','kaskelot','marulk','dumbo','prickfisk'],
  v:{topp:[.14,.56,.78],mitt:[.022,.135,.31],botten:[.010,.040,.112],skyA:[.12,.42,.85],skyB:[.76,.91,.97],sol:[.30,.88,.37],dimma:.020,mork:.021,kaustik:1.0,djup:44,moln:[.5,.9,.34,.30]},
  mark:[.35,.8,.05],sand:['#a79fa6','#7a7482'],sten:['#85788a','#544c5e'],topp:['#8b7f88','#5d5464'],on:['o_djup',18],
  kullar:[[-20,-7,7,8],[20,-8,9,9],[42,-6,4,8],[-42,-8,6,8]],
  pryl:[['sten1',14,-10,-2.5,1,2.8,.5],['sten2',13,-12,-3,1.2,3.4,.5],['glassvamp',15,-7,-1.8,1.4,2.6,.05],['rormask',12,-7,-2,1.6,2.8,.05,.02],['sten2',12,1.4,3.4,.5,1.1,.5],['glassvamp',8,1.6,3.2,.6,.9,.05],['sjostjarna',9,-2,2.6,.4,.7,-.03]],
  fasta:[['skorsten',-3.5,-3.6,5.4,.2,.35],['skorsten',38,-4.6,6.4,1.2,.35],['rormask',-6.2,-2.6,3.0,.2,.05,.02],['rormask',-.9,-2.8,2.6,1.2,.05,.02],['rormask',35.2,-3,3,.7,.05,.02]]}
};
