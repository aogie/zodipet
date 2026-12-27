const LN='#5f4535',PI=Math.PI,TAU=PI*2;

export const HOME_TOP=126;
export const drawHome=(c,id,lit)=>{
 const blob=(x,y,a,b,r=0)=>{const p=new Path2D;p.ellipse(x,y,a,b,r,0,TAU);return p};
 const fill=(p,f)=>{c.fillStyle=f;c.fill(p)};
 const stroke=(p,col,lw)=>{c.lineWidth=lw;c.lineCap=c.lineJoin='round';c.strokeStyle=col;c.stroke(p)};
 const both=(p,col,lw=4)=>{stroke(p,LN,lw);fill(p,col)};
 const inside=(p,f)=>{c.save();c.clip(p);f();c.restore()};
 const rows=(y0,y1,step,col,w=1.4)=>{for(let y=y0;y<y1;y+=step)stroke(new Path2D(`M-60 ${y}H60`),col,w)};
 const door=(w=27,h=60,col='#5d4032')=>{const p=new Path2D(`M${-w} 0V${-h+w}Q${-w} ${-h} 0 ${-h}Q${w} ${-h} ${w} ${-h+w}V0Z`);both(p,lit?'#8a5a34':col,4);inside(p,()=>{fill(blob(0,2,w,14),lit?'#ffcf73':'#7a5744')})};
 const wall=(col,w=48,h=66)=>{const p=new Path2D(`M${-w} 0V${-h}H${w}V0Z`);both(p,col);return p};
 const gable=(col,base=62,top=108)=>both(new Path2D(`M-47 ${-base+1}L0 ${-top+12}L47 ${-base+1}Z`),col);
 const lamp=(x,y,col='#e2464f')=>{stroke(new Path2D(`M${x} ${y-10}V${y-5}`),LN,1.8);if(lit)fill(blob(x,y,11,11),'rgba(255,207,115,.35)');const p=blob(x,y,5.4,6);both(p,lit?'#ff7a4d':col,3);stroke(new Path2D(`M${x} ${y+6}V${y+11}`),'#ffd65c',2)};
 const bush=(x,k=1)=>{for(const q of[[-6,-4,7],[4,-6,8],[11,-3,6]])stroke(blob(x+q[0]*k,q[1]*k,q[2]*k,q[2]*k),LN,3.2);for(const q of[[-6,-4,7,'#7fae58'],[4,-6,8,'#8fbf5a'],[11,-3,6,'#7fae58']])fill(blob(x+q[0]*k,q[1]*k,q[2]*k,q[2]*k),q[3])};
 const flower=(x,y,col,to=1)=>{stroke(new Path2D(`M${x} ${y}V${to}`),'#6ea043',1.8);for(let i=0;i<5;i++)fill(blob(x+Math.cos(i*TAU/5)*2.6,y+Math.sin(i*TAU/5)*2.6,2.1,2.1),col);fill(blob(x,y,1.6,1.6),'#ffd65c')};
 const plate=(y,draw,col='#fff1d6')=>{const p=new Path2D;p.roundRect(-17,y-8,34,16,5);both(p,col,3.4);c.save();c.translate(0,y);draw();c.restore()};
 const HOMES={
  rat(){
   const p=new Path2D('M-54 0V-54Q-54 -60 -48 -63L36 -104Q54 -106 54 -88V0Z');both(p,'#ffd45c');
   inside(p,()=>{fill(new Path2D('M-60 -57L40 -106H60V-86L-60 -46Z'),'#ffe79a');for(const q of[[-40,-30,7],[40,-66,9],[41,-24,6],[-39,-8,4],[14,-80,6],[-20,-67,4.4]])fill(blob(q[0],q[1],q[2],q[2]*.92),'#e9ad3a')});
   door();bush(-50,.7);lamp(45,-44,'#f58a88')},
  buffalo(){
   const p=wall('#c99a62');inside(p,()=>rows(-60,0,11,'#ab7c47'));
   gable('#b98850');both(new Path2D('M-61 -56Q-30 -76 -8 -112Q0 -118 8 -112Q30 -76 61 -56L54 -50L44 -56L36 -49L27 -58L17 -52L8 -62L0 -54L-8 -62L-17 -52L-27 -58L-36 -49L-44 -56L-54 -50Z'),'#ecc766');
   stroke(new Path2D('M-40 -61L-8 -98M-26 -62L-3 -96M40 -61L8 -98M26 -62L3 -96'),'#c99a3a',1.6);door();both(blob(-47,-7,9,8),'#ecc766',3.2);stroke(blob(-47,-7,4,3.6),'#c99a3a',1.4)},
  tiger(){
   const p=new Path2D('M-57 0Q-60 -38 -44 -62Q-34 -92 -8 -98Q22 -106 38 -78Q58 -58 57 0Z');both(p,'#a39c98');
   inside(p,()=>{fill(new Path2D('M20 -110Q30 -60 26 4H70V-110Z'),'rgba(77,53,39,.13)');fill(new Path2D('M-60 -66Q-46 -54 -36 -68Q-22 -76 -12 -84Q2 -76 12 -86Q26 -76 40 -70L30 -112H-60Z'),'#8fb35c')});
   stroke(new Path2D('M-46 -34L-40 -26M44 -40L38 -30M-42 -48L-36 -44'),'#857e7b',2);door(28,62,'#4d3a33');
   for(const x of[-54,-47,52]){const b=new Path2D(`M${x} 0V${x===-47?-74:-58}`);stroke(b,LN,6);stroke(b,'#8fbf5a',3)}fill(blob(-41,-72,9,3,-.4),'#7fae58');fill(blob(-60,-56,8,3,.5),'#7fae58')},
  cat(){
   const p=wall('#dba873',50,70);inside(p,()=>{c.fillStyle='#c99460';c.fillRect(-60,-20,120,4);c.fillStyle='#efd0a2';c.fillRect(-7,-70,14,12)});
   both(new Path2D('M-50 -70L-63 -84L-26 -88L-4 -70Z'),'#e8bd8c');both(new Path2D('M50 -70L63 -84L26 -88L4 -70Z'),'#e8bd8c');
   both(new Path2D('M-42 -70L-34 -104L-10 -78Z'),'#fbbd78');both(new Path2D('M42 -70L34 -104L10 -78Z'),'#fbbd78');fill(new Path2D('M-35 -78L-31 -94L-19 -79Z'),'#ffc4bd');fill(new Path2D('M35 -78L31 -94L19 -79Z'),'#ffc4bd');
   door(27,56);both(blob(-42,-6,7,7),'#ff7f9d',3);stroke(new Path2D('M-48 -8Q-42 -12 -36 -8M-48 -4Q-42 -8 -36 -4'),'#e2607f',1.2)},
  dragon(){
   const p=wall('#fff1d6',46,60);inside(p,()=>{for(const x of[-41,41]){c.fillStyle='#d3303c';c.fillRect(x-5,-60,10,60)}});
   const r=(y,w,h)=>{const q=new Path2D(`M${-w} ${y-9}Q${-w*.7} ${y+1} ${-w*.55} ${y-2}H${w*.55}Q${w*.7} ${y+1} ${w} ${y-9}Q${w*.62} ${y-11} ${w*.42} ${y-h}H${-w*.42}Q${-w*.62} ${y-11} ${-w} ${y-9}Z`);both(q,'#3f8f86');stroke(new Path2D(`M${-w*.42} ${y-h}H${w*.42}`),'#ffd65c',2.6);stroke(new Path2D(`M${-w*.3} ${y-h+4}L${-w*.42} ${y-5}M0 ${y-h+4}V${y-5}M${w*.3} ${y-h+4}L${w*.42} ${y-5}`),'#2f6f78',1.6)};
   r(-56,64,25);const m=new Path2D('M-24 -80H24V-94H-24Z');both(m,'#d3303c',3.6);r(-90,42,20);both(blob(0,-113,4.4,4.4),'#ffd65c',3);door(26,54,'#6b2f33');lamp(-41,-38);lamp(41,-38)},
  snake(){
   const p=new Path2D('M-58 0Q-56 -52 -30 -74Q0 -98 30 -74Q56 -52 58 0Z');both(p,'#d9a45c');
   inside(p,()=>{for(let y=-88;y<4;y+=10)stroke(new Path2D(`M-62 ${y+4}Q0 ${y-14} 62 ${y+4}`),'#b57d3c',1.5);for(let x=-54;x<=54;x+=12)stroke(new Path2D(`M${x*.4} -92Q${x} -50 ${x*1.1} 4`),'#c48e4a',1.3)});
   both(blob(0,-88,13,6),'#e8bd78',3.4);door(28,56);const l=new Path2D('M12 -92Q30 -112 46 -100Q34 -86 12 -92Z');both(l,'#8fbf5a',3.2);stroke(new Path2D('M14 -93Q30 -102 42 -100'),'#6ea043',1.4);bush(46,.7);flower(-50,-15,'#ff8fa8')},
  horse(){
   const p=wall('#d2574f');inside(p,()=>{for(let x=-42;x<48;x+=10)stroke(new Path2D(`M${x} -70V0`),'#b8443d',1.4)});
   both(new Path2D('M-55 -58L-36 -86L0 -108L36 -86L55 -58Z'),'#d2574f');const r=new Path2D('M-60 -56L-38 -88L0 -112L38 -88L60 -56');stroke(r,LN,11.6);stroke(r,'#fff1dc',7);
   const w=new Path2D('M-10 -72V-88H10V-72Z');both(w,lit?'#ffcf73':'#7a4038',3.4);stroke(new Path2D('M-10 -72L10 -88M10 -72L-10 -88'),'#fff1dc',2);door(28,60);
   stroke(new Path2D('M-46 -4L-32 -26M-46 -26L-32 -4M46 -4L32 -26M46 -26L32 -4'),'#fff1dc',2.4);const h=new Path2D('M-4 -58Q-7 -67 0 -67.6Q7 -67 4 -58');stroke(h,LN,5);stroke(h,'#ffd65c',2.4)},
  goat(){
   const p=wall('#cfc6bb');inside(p,()=>{for(const q of[[-40,-10],[-36,-26],[-42,-42],[-34,-57],[40,-12],[35,-29],[42,-44],[34,-58]])stroke(blob(q[0],q[1],8.4,5.4),'#aea498',1.6)});
   gable('#dcd3c7');both(new Path2D('M-61 -54Q-56 -64 -40 -76L-6 -108Q0 -113 6 -108L40 -76Q56 -64 61 -54Q54 -46 47 -54Q40 -48 34 -60Q24 -58 18 -74Q8 -74 0 -90Q-8 -74 -18 -74Q-24 -58 -34 -60Q-40 -48 -47 -54Q-54 -46 -61 -54Z'),'#8fb35c');
   for(const q of[[-30,-80,'#ff8fa8'],[26,-84,'#ffd65c'],[44,-64,'#fff']])fill(blob(q[0],q[1],2.6,2.6),q[2]);door();flower(-52,-14,'#ffd1dc');flower(52,-17,'#ff8fa8')},
  monkey(){
   both(new Path2D('M-44 0Q-36 -30 -40 -70H40Q36 -30 44 0L58 1Q50 4 40 1H-40Q-50 4 -58 1Z'),'#a8784e');stroke(new Path2D('M-34 -10Q-31 -34 -34 -60M35 -14Q32 -36 35 -58'),'#8a5f3d',1.8);
   const L=[[-40,-74,20],[-22,-94,21],[6,-100,22],[32,-88,20],[44,-70,17],[0,-78,24]];for(const q of L)stroke(blob(...q,q[2]*.86),LN,4);L.forEach((q,i)=>fill(blob(...q,q[2]*.86),i%2?'#8fbf5a':'#7fae58'));
   for(const q of[[-28,-88],[14,-96],[34,-76]])stroke(new Path2D(`M${q[0]-5} ${q[1]}Q${q[0]} ${q[1]+5} ${q[0]+5} ${q[1]}`),'#5f9444',1.8);
   door(27,58);const v=new Path2D('M47 -62Q52 -44 46 -28');stroke(v,LN,4.4);stroke(v,'#7da64c',2.2);const b=new Path2D('M-46 -58Q-54 -50 -50 -42Q-44 -46 -43 -56Z');both(b,'#ffdf5c',3)},
  rooster(){
   const p=wall('#f2cf94');inside(p,()=>rows(-56,0,10,'#d9ae6a'));
   gable('#f2cf94');const r=new Path2D('M-60 -55L0 -106L60 -55');stroke(r,LN,13);stroke(r,'#d3303c',8.4);
   both(blob(0,-78,7.4,7.4),lit?'#ffcf73':'#7a5744',3.4);stroke(new Path2D('M0 -85V-71M-7 -78H7'),'#fff1d6',1.8);door(27,58);
   const v=new Path2D('M0 -108V-121M-9 -115H9');stroke(v,LN,2.4);both(new Path2D('M9 -119L16 -115L9 -111Z'),'#ffd65c',2.4);
   both(new Path2D('M-60 0Q-60 -9 -49 -9Q-38 -9 -38 0Z'),'#ecc766',3.2);fill(blob(-52,-9,3.4,4.2),'#fff6e6');fill(blob(-46,-9.4,3.4,4.2),'#ffe9d0')},
  dog(){
   const p=wall('#7fb4cf');inside(p,()=>rows(-56,0,11,'#6799b5'));gable('#7fb4cf');const r=new Path2D('M-60 -55L0 -106L60 -55');stroke(r,LN,13);stroke(r,'#e2464f',8.4);
   door(28,56);plate(-68,()=>{const b=new Path2D('M-6 -1.8H6Q6 -5.4 9 -4.6Q11.6 -3.4 10 -.4Q11.6 3 9 4.6Q6 5.4 6 1.8H-6Q-6 5.4 -9 4.6Q-11.6 3 -10 -.4Q-11.6 -3.4 -9 -4.6Q-6 -5.4 -6 -1.8Z');fill(b,'#d9a45c')});
   both(new Path2D('M-60 1L-57 -9H-40L-37 1Z'),'#e2464f',3.2);fill(blob(-48.5,-9.4,7,2.6),'#a8714a')},
  pig(){
   const p=wall('#f0a29a');inside(p,()=>{rows(-60,0,10,'#fbd3cc',1.8);for(let y=-65,i=0;y<0;y+=10,i++)for(let x=-54+i%2*8;x<56;x+=16)stroke(new Path2D(`M${x} ${y-4}V${y+4}`),'#fbd3cc',1.6)});
   both(new Path2D('M24 -78V-108H40V-70Z'),'#d97f7a');gable('#f0a29a');const r=new Path2D('M-60 -55L0 -106L60 -55');stroke(r,LN,13);stroke(r,'#8a5f6e',8.4);
   both(blob(0,-76,9.4,6.8),'#ffc2c0',3.2);fill(blob(-3,-76,1.5,2.6),'#b5575f');fill(blob(3,-76,1.5,2.6),'#b5575f');door();both(new Path2D('M39 -9H57L54.6 1H41.4Z'),'#fff1dc',3.2);flower(44,-19,'#ff8fa8',-11);flower(52,-17,'#fff',-11)}};
 HOMES[id]()};
