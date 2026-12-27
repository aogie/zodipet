const PI=Math.PI,TAU=PI*2,R=Math.random;
const clamp=(v,a,b)=>v<a?a:v>b?b:v,mix=(a,b,t)=>a+(b-a)*t;

export const tricks=({c,S,st,place,blob,line,fill,stroke,blade,food,spawn,puff,hearts,petals,jump,flip,say,done,spots,INK,LN})=>{
 const facing=()=>S.dir.x>0?1:-1;
 const both=(p,col,lw=3.8)=>{line(p,lw);fill(p,col)};
 const pop=t=>{const q=clamp(t*3,0,1);return q*(1+.18*Math.sin(q*PI))};
 const hop=(g,x,y,up,T=.42)=>{g.fly=1;g.h={x0:g.fx??S.x.x,y0:g.fy??S.y.x,x1:x,y1:y,up,T,t:0};g.fx=g.h.x0;g.fy=g.h.y0;S.sq.v-=8;S.ear.v+=8;puff(3,spots().foot.x,spots().foot.y,0)};
 const flying=(g,dt)=>{
  const h=g.h;if(!h)return false;
  h.t+=dt;const q=Math.min(1,h.t/h.T);g.fx=mix(h.x0,h.x1,q);g.fy=mix(h.y0,h.y1,q)-Math.sin(q*PI)*h.up;
  if(q<1)return true;
  g.h=null;S.sq.v+=7;S.ear.v+=6;return false};
 const span=(a,s,half)=>Math.min(half*s,(a.hi-a.lo)/2);
 const centre=(a,s,half,x)=>{const m=span(a,s,half);return clamp(x,a.lo+m,a.hi-m)};
 const reach=(g,x,s,far=8)=>{g.go=x;return Math.abs(S.x.x-x)<far*s};
 const notes=(n,x,y)=>spawn(n,()=>({k:'note',x:x+(R()-.5)*20,y,vx:(R()-.5)*50,vy:-50-R()*30,life:1.2,s:15+R()*6,c:['#e2464f','#ff5f7f','#7c4bb0','#2f7d3b'][R()*4|0]}));
 const foam=(n,x,y,v)=>spawn(n,()=>({k:'bub',x:x+(R()-.5)*50,y,vx:(R()-.5)*v,vy:-34-R()*40,drag:.2,life:1.5+R(),s:4+R()*7,r:R()*6}));

 return{
 rat:{
  begin(g,a,s,d){g.half=span(a,s,95);g.c0=centre(a,s,95,S.x.x+d*45*s);g.px=g.c0;g.roll=0;g.ride=0},
  run(g,dt,a,s){
   const top=a.y-33*s;g.y=a.y-24*s;g.box=[g.px-24*s,g.px+24*s,60*s];
   if(!g.n){g.x=g.px;const sd=S.x.x<g.px?-1:1;if((reach(g,clamp(g.px+sd*36*s,a.lo,a.hi),s)&&g.t>.5)||g.t>3){g.n=1;hop(g,g.px,top,26*s)}return}
   if(g.n===1){if(!flying(g,dt)){g.n=2;g.fly=2}return}
   if(g.n===2){
    g.ride+=dt;const old=g.px;g.px=g.c0+Math.sin(g.ride*1.7)*g.half*Math.min(1,g.ride);const v=(g.px-old)/Math.max(dt,.001);
    g.roll+=(g.px-old)/(17*s);g.fx=g.px;g.fy=top;g.x=g.px+(v<0?-1:1)*60*s;g.gait=clamp(Math.abs(v)/(90*s),.25,1);S.pitch.v+=Math.sin(g.ride*9)*dt*5;
    if(g.cd<0){g.cd=.22;spawn(1,()=>({k:'petal',x:g.px-Math.sign(v)*14*s,y:a.y-3,vx:-Math.sign(v)*40,vy:-50,g:330,life:.6,s:2.4+R()*2,vr:6,c:'#ffe79a'}))}
    if(g.ride>5.6){g.n=3;hop(g,clamp(g.px+facing()*38*s,a.lo,a.hi),a.y,46*s,.5);flip()}return}
   if(!flying(g,dt)){hearts(2);done(1)}},
  back(g,s,a){
   place(s,g.px,a.y);const h=pop(g.t);c.scale(h,h);c.translate(0,-16.5);c.rotate(g.roll);
   const p=blob(0,0,16.5,16.5);both(p,'#f0b43a');fill(blob(0,0,13.6,13.6),'#ffd45c');
   for(const q of[[-6,-4,3],[5,-6,2.4],[3,5,3.4],[-6,6,1.9],[9,1,1.7]])fill(blob(q[0],q[1],q[2],q[2]),'#e9ad3a')}},

 buffalo:{
  begin(g,a,s,d){g.d=(d>0?a.hi-S.x.x:S.x.x-a.lo)>120*s?d:-d;g.c0=S.x.x;g.far=clamp(S.x.x+g.d*220*s,a.lo,a.hi);g.dug=0;g.rows=[];g.way=1},
  run(g,dt,a,s){
   const len=Math.abs(g.far-g.c0),off=(S.x.x-g.c0)*g.d;
   g.y=a.y-30*s;g.pos=clamp((g.pos||0)+g.way*dt*82*s,0,len);g.go=g.c0+g.d*g.pos;g.x=S.x.x+g.d*g.way*60*s;
   g.box=[Math.min(g.c0,g.far)-50*s,Math.max(g.c0,g.far)+50*s,60*s];
   if(g.way>0){
    g.dug=Math.max(g.dug,off-20*s);
    while(g.rows.length*13*s<g.dug&&g.rows.length<18)g.rows.push(g.t);
    if(Math.abs(S.x.v)>20&&g.cd<0){g.cd=.28;spawn(1,()=>({k:'petal',x:S.x.x-g.d*44*s,y:a.y-14*s,vx:-g.d*(10+R()*30),vy:-40-R()*30,g:200,life:.8,s:2.6+R()*2,r:R()*6,vr:5,c:R()<.5?'#8fbf5a':'#ffd65c'}))}
    if(!g.n&&g.t>1.4){g.n=1;S.head.v-=8;say(st.mood==='angry'?'Ọ!!!':'Nghé ọ!',1)}
    if(g.pos>=len&&off>len-12*s){g.way=-1;g.back=g.t;jump(140)}}
   else if(g.pos<=0&&off<14*s||g.t>14){jump(240);petals(8);done(1)}},
  back(g,s,a){
   const L=g.dug/s;
   place(s,g.c0,a.y);c.scale(g.d,1);
   if(L>2){const p=new Path2D;p.roundRect(-6,-3.4,L+6,6,3);fill(p,'#8fb35c');c.fillStyle='#a9c878';for(let x=0;x<L-4;x+=7)c.fillRect(x,-3.4,4,1.8)}
   g.rows.forEach((t,i)=>{const h=clamp((g.t-t)/2.2,0,1),gold=g.way<0&&g.t-g.back>.4+(g.rows.length-i)*.12;for(const k of[-2.4,0,2.4])blade(i*13+3+k,-2,h*(k?12:16),k*1.4+Math.sin(st.t*2.4+i)*1.4,gold?(k?'#f0c04a':'#d99a2e'):k?'#8fbf5a':'#6ea043')});
   if(g.way>0){place(s,S.x.x,a.y);c.scale(g.d,1);stroke(new Path2D('M-12 -20L-30 -12'),LN,2.6);for(const x of[-34,-41,-48])for(const k of[-2,0,2])blade(x+k,-16,k?9:12,k*1.3,k?'#8fbf5a':'#6ea043');const w=new Path2D('M-56 -18H-27L-30 -7H-53Z');both(w,'#e0b06c',3.4);stroke(new Path2D('M-54 -12.6H-29'),'#c08a4a',1.4);c.save();c.translate(-41.5,-5.4);c.rotate(S.x.x*g.d/(6*s));both(blob(0,0,6,6),'#d9534f',3.2);stroke(new Path2D('M-4 0H4M0 -4V4'),'#fff1dc',1.4);c.restore()}}},

 tiger:{
  begin(g,a,s,d){g.half=span(a,s,105);g.px=centre(a,s,105,S.x.x+d*70*s);g.side=S.x.x<g.px?-1:1},
  run(g,dt,a,s){
   g.y=a.y-62*s;g.box=[g.px-30*s,g.px+30*s,132*s];
   if(g.h){g.x=S.x.x+g.side*-60*s;S.pitch.t=0;if(!flying(g,dt)){g.fly=undefined;g.fx=g.fy=undefined;g.side*=-1;g.n++;g.rest=.55;if(g.n>2){jump(260);petals(10);done(1)}}return}
   g.fast=1;g.rest=(g.rest||0)-dt;g.x=g.px;
   const ready=reach(g,clamp(g.px+g.side*68*s,a.lo,a.hi),s,9);
   if((ready&&g.rest<0&&g.t>.8)||g.t>5+g.n*3){S.head.v+=6;hop(g,clamp(g.px-g.side*68*s,a.lo,a.hi),a.y,34*s,.62);spawn(5,()=>({k:'flame',x:g.px+(R()-.5)*20*s,y:a.y-(20+R()*80)*s,vx:-g.side*60,vy:-30-R()*40,life:.5,s:4*s}))}},
  half(g,s,a,near){
   place(s,g.px,a.y);const h=pop(g.t);c.scale(h,h);
   if(!near){const p=new Path2D('M0 -20V0M-9 0H9');stroke(p,LN,6.4);stroke(p,'#8a5a3c',3)}
   c.save();c.translate(0,-62);const from=near?PI/2:-PI/2;
   const p=new Path2D;p.ellipse(0,0,15,44,0,from,from+PI);c.lineCap='butt';c.lineWidth=7;c.strokeStyle=LN;c.stroke(p);c.lineWidth=3.6;c.strokeStyle='#e2464f';c.stroke(p);
   for(let i=0;i<8;i++){const q=from+(i+.5)*PI/8,x=Math.cos(q)*15,y=Math.sin(q)*44,k=8+Math.sin(st.t*13+i*2.3+(near?1:0))*2.6;
    for(const[m,col]of[[1,'#ff7a1a'],[.58,'#ffd65c']]){const w=4.6*m,f=new Path2D;f.moveTo(x-w,y+1);f.quadraticCurveTo(x-w,y-k*m*.6,x+Math.sin(st.t*9+i)*1.6,y-k*m*1.4);f.quadraticCurveTo(x+w,y-k*m*.6,x+w,y+1);f.quadraticCurveTo(x,y+4*m,x-w,y+1);fill(f,col)}}
   c.restore()},
  back(g,s,a){this.half(g,s,a,false)},
  front(g,s,a){this.half(g,s,a,true)}},

 cat:{
  begin(g,a,s,d){let x=S.x.x+d*58*s;if(x>a.hi||x<a.lo)x=S.x.x-d*58*s;g.px=g.p0=clamp(x,a.lo,a.hi);g.roll=0;g.z=0},
  run(g,dt,a,s){
   g.vz-=900*dt;g.z+=g.vz*dt;if(g.z<0){g.z=0;g.vz=g.vz<-60?-g.vz*.45:0}
   g.px+=g.vx*dt;g.vx*=Math.exp(-dt*1.2);g.roll+=g.vx*dt/(10*s);
   if(g.px<a.lo-4*s||g.px>a.hi+4*s){g.px=clamp(g.px,a.lo-4*s,a.hi+4*s);g.vx*=-.7}
   g.x=g.px;g.y=a.y-(10+g.z)*s;g.box=[Math.min(g.px,g.p0)-20*s,Math.max(g.px,g.p0)+20*s,50*s];
   if(g.wrap){g.x=S.x.x+Math.sin(g.t*5)*50*s;g.go=S.x.x;S.pitch.v+=Math.sin(st.t*16)*dt*16;if(g.t-g.wrap>2){done(1);st.dizzy=.8}return}
   const sd=S.x.x<g.px?-1:1;g.go=g.px+sd*(g.n<5?23:4)*s;
   if(g.n<5&&g.cd<0&&g.t>.6&&Math.abs(g.px-S.x.x)<32*s){g.n++;g.cd=.7;g.paw=.3;S.lunge.v+=120;S.head.v+=6;S.ear.v-=8;g.vx=-sd*(90+R()*70)*s*(g.px+-sd*70*s>a.hi||g.px+-sd*70*s<a.lo?-1:1);g.vz=150+R()*120}
   g.paw=(g.paw||0)-dt;
   if((g.n>=5&&g.cd<0&&Math.abs(g.px-S.x.x)<12*s)||g.t>13){g.wrap=g.t;jump(260);S.ear.v-=14;spawn(4,()=>({k:'star',x:g.px,y:g.y,vx:(R()-.5)*190,vy:-R()*150,drag:3,life:.45,s:4,vr:7,c:'#fff3d6'}))}},
  back(g,s,a){
   if(g.wrap)return;
   place(s,g.p0,a.y);const L=(g.px-g.p0)/s,p=new Path2D;p.moveTo(0,-1);for(let i=1;i<=12;i++)p.lineTo(L*i/12,-1.4+Math.sin(i*1.9)*1.8*(i<12?1:0));
   stroke(p,'#ff7f9d',2)},
  front(g,s,a){
   if(g.wrap){place(s,S.x.x,a.y);const q=clamp((g.t-g.wrap)*3,0,1);c.translate(0,-st.z);for(let i=0;i<4;i++){const y=-12-i*8,w=(20-i*1.4)*q,p=new Path2D;p.moveTo(-w,y);p.quadraticCurveTo(0,y+9+i%2*3,w,y-(i%2?5:1));stroke(p,LN,4.2);stroke(p,'#ff7f9d',2.2)}
    c.translate(24*facing(),-8);c.scale(.8,.8)}
   else{place(s,g.px,a.y);const h=pop(g.t);c.scale(h,h);c.translate(0,-g.z-10)}
   c.rotate(g.roll);const p=blob(0,0,10,10);both(p,'#ff7f9d');c.save();c.clip(p);for(const q of[-.7,.5,1.8]){c.save();c.rotate(q);const w=new Path2D('M-11 -4Q0 -8 11 -4M-11 0Q0 -4 11 0M-11 4Q0 0 11 4');stroke(w,q>1?'#ffb3c4':'#e2607f',1.2);c.restore()}c.restore()}},

 dragon:{
  begin(g,a,s,d){let x=S.x.x+d*66*s;if(x>a.hi+20*s||x<a.lo-20*s)x=S.x.x-d*66*s;g.px=clamp(x,a.lo-20*s,a.hi+20*s);g.heat=0;g.pile=0;g.ph=0},
  run(g,dt,a,s){
   g.x=g.px;g.y=a.y-16*s;const sd=S.x.x<g.px?-1:1,ready=reach(g,clamp(g.px+sd*(g.n<3?64:26)*s,a.lo,a.hi),s,10);
   if(g.n>=3){if(ready||g.t>12){g.eat+=dt;g.pile=Math.max(0,1-g.eat/1.5);if(g.eat>1.5){st.energy=Math.min(100,st.energy+12);hearts(3);jump(180);done(1)}}return}
   if(!ready&&g.t<3+g.n*3)return;
   g.ph+=dt;
   if(g.ph<.7){S.sq.x=mix(S.sq.x,-.14,dt*9);S.head.v-=dt*26;g.open=0;if(g.cd<0){g.cd=.2;puff(1,spots().nose.x,spots().nose.y,-sd)}}
   else if(g.ph<1.75){
    g.open=1;S.head.v+=dt*14;g.heat=Math.min(1,g.heat+dt*.36);const n=spots().nose,k=(g.px-n.x)/s;
    if(g.cd<0){g.cd=.03;spawn(1,()=>({k:'flame',x:n.x,y:n.y+4*s,vx:(k*2.7+(R()-.5)*40)*s,vy:((a.y-15*s-n.y)*2.4+(R()-.5)*46*s),drag:.5,life:.42,s:(5+R()*4)*s}))}
    if(g.heat>.3&&R()<dt*12)this.corn(1,g,a,s)}
   else{g.open=undefined;g.ph=0;g.n++;S.sq.v+=4;
    if(g.n===3){this.corn(16,g,a,s);g.pile=1;S.ear.v-=12;spawn(1,()=>({k:'ring',x:g.px,y:a.y-12*s,life:.35,s:10,c:'#ffd65c'}))}}},
  corn(n,g,a,s){spawn(n,()=>({k:'pop',x:g.px+(R()-.5)*14*s,y:a.y-14*s,vx:(R()-.5)*230,vy:-140-R()*170,g:520,drag:.4,life:1,s:(3.4+R()*1.8)*s,r:R()*6,vr:(R()-.5)*9}))},
  back(g,s,a){
   place(s,g.px,a.y);const h=pop(g.t);c.scale(h,h);
   if(g.n<3){both(new Path2D('M-13 1Q-14 -4 -9 -4H9Q14 -4 13 1Z'),'#8a909b',3);c.save();c.translate(Math.sin(st.t*40)*g.heat*.9,-3);food.corn();if(g.heat>.05){c.globalAlpha=g.heat*.4;fill(blob(0,-15,7.6,13.4),'#c0561c')}c.restore();return}
   const q=.35+.65*g.pile;c.scale(q,q);
   const w=[[-10,-3],[-3,-3.6],[4,-3],[11,-3],[-6.6,-9],[.4,-9.6],[7,-9],[-2.6,-15],[4,-14.6]];
   for(const p of w)line(blob(p[0],p[1],4.6,4.2),3.4);for(const p of w){fill(blob(p[0],p[1],4.6,4.2),'#fff6dc');fill(blob(p[0]+1,p[1]+1.2,1.6,1.3),'#ffd45c')}}},

 snake:{
  begin(g,a,s){g.px=clamp(S.x.x,a.lo,a.hi);g.go=g.px;g.d=facing()},
  run(g,dt,a,s){
   g.x=g.px+g.d*78*s;g.y=a.y-(66+Math.sin(g.t*2)*4)*s;g.box=[g.px-40*s,g.px+40*s,120*s];g.inside=g.n>1||g.n===1&&(!g.h||g.h.t>g.h.T*.6);
   if(!g.n){if(g.t>.15){g.n=1;hop(g,g.px,a.y-7*s,34*s,.5)}return}
   if(g.n===1){if(!flying(g,dt)){g.n=2;g.fly=2;g.up=0;puff(5,g.px,a.y-20*s,0,'#e8d3a4')}return}
   if(g.n===2){
    g.up+=dt;const e=Math.min(1,g.up);
    g.fx=g.px+Math.sin(g.up*2.6)*11*s*e;g.fy=a.y-(7+(1-Math.cos(g.up*1.3))*7)*s;S.pitch.x=mix(S.pitch.x,Math.sin(g.up*2.6-.5)*.2*g.d*e,dt*9);S.head.v+=Math.cos(g.up*5.2)*dt*14;st.grin=.2;
    if(g.cd<0){g.cd=.5;notes(1,g.x+g.d*8*s,g.y-8*s)}
    if(g.up>6.4){g.n=3;hop(g,clamp(g.px-g.d*48*s,a.lo,a.hi),a.y,46*s,.5)}return}
   if(!flying(g,dt)){petals(8);done(1)}},
  back(g,s,a){
   place(s,g.px,a.y);const h=pop(g.t*1.6);c.scale(h,h);const p=blob(0,-22,27,6.4);both(p,'#8f6236');if(!g.inside)this.weave(g,s,a);
   if(g.n>2)return;
   place(s,g.x,g.y);c.scale(-g.d,1);c.rotate(.32+Math.sin(g.t*3)*.05);const f=new Path2D;f.roundRect(-4,-2.6,38,5.2,2.6);both(f,'#dcb45e',3.4);for(let x=6;x<30;x+=5.4)fill(blob(x,-.4,1.1,1.1),INK);stroke(new Path2D('M0 -2V2M31.6 -2V2'),'#c0392b',1.8)},
  front(g,s,a){if(g.inside)this.weave(g,s,a)},
  weave(g,s,a){
   place(s,g.px,a.y);const h=pop(g.t*1.6);c.scale(h,h);
   const p=new Path2D('M-27 -22Q0 -13.6 27 -22L21.6 -1Q0 4 -21.6 -1Z');line(p,3.8);fill(p,'#d9a45c');c.save();c.clip(p);
   c.lineWidth=1.5;c.strokeStyle='#b57d3c';c.beginPath();for(let y=-14;y<4;y+=6){c.moveTo(-28,y-2);c.quadraticCurveTo(0,y+6,28,y-2)}for(let x=-24;x<=24;x+=8){c.moveTo(x*1.1,-24);c.lineTo(x*.86,4)}c.stroke();c.restore();
   const r=new Path2D('M-27.4 -22Q0 -13 27.4 -22');stroke(r,LN,7);stroke(r,'#e8bd78',3.6)}},

 horse:{
  begin(g,a,s,d){const w=(a.hi-a.lo)/s;g.count=w>430?2:1;g.half=span(a,s,g.count>1?205:150);g.c0=centre(a,s,g.half/s,S.x.x);g.bars=(g.count>1?[-68,68]:[0]).map(x=>({x:x*s,tilt:0,v:0}));g.d=S.x.x<g.c0?1:-1;g.lap=0;g.fast=1;g.go=g.c0-g.d*g.half;g.lap=-1},
  run(g,dt,a,s){
   g.y=a.y-34*s;g.x=S.x.x+(g.go<S.x.x?-1:1)*70*s;g.box=[g.c0-g.half-20*s,g.c0+g.half+20*s,60*s];
   const v=S.x.v,dir=Math.sign(v);
   if(Math.abs(v)>50&&st.z<=0)for(const b of g.bars){const q=(g.c0+b.x-S.x.x)*dir;if(q>0&&q<Math.max(26*s,Math.abs(v)*.3)){jump(355);break}}
   for(const b of g.bars){if(Math.abs(g.c0+b.x-S.x.x)<10*s&&st.z<15&&Math.abs(v)>30&&!b.v)b.v=dir*5;b.v+=(-b.tilt*90-b.v*5)*dt;b.tilt+=b.v*dt;if(Math.abs(b.v)<.02&&Math.abs(b.tilt)<.01)b.v=b.tilt=0}
   if(Math.abs(v)>200*s&&st.z<=0&&g.cd<0){g.cd=.09;puff(1,spots().foot.x,spots().foot.y,-dir)}
   if(Math.abs(g.go-S.x.x)<12*s&&st.z<=0&&g.t>.7||g.t>4+(g.lap+1)*4){g.lap++;S.pitch.v-=4;if(g.lap>3){jump(300);petals(10);done(1)}else{g.d=S.x.x<g.c0?1:-1;g.go=g.c0+g.d*g.half}}},
  back(g,s,a){for(const b of g.bars){place(s,g.c0+b.x,a.y);const h=pop(g.t);c.scale(h,h);c.rotate(b.tilt);
   const l=new Path2D('M-7 0V-25M7 -3V-28');stroke(l,LN,6.4);stroke(l,'#fff6e6',3);const p=new Path2D('M-9 -20.4L9 -23.4V-18.4L-9 -15.4Z');both(p,'#e2464f',3.2);fill(new Path2D('M-3 -21.4L3 -22.4V-17.4L-3 -16.4Z'),'#fff6e6')}}},

 goat:{
  begin(g,a,s,d){const L=Math.min(150*s,a.hi-a.lo);g.d=(d>0?a.hi-S.x.x:S.x.x-a.lo)>=L?d:-d;g.c0=g.d>0?Math.min(S.x.x,a.hi-L):Math.max(S.x.x,a.lo+L);g.fit=L/(150*s);g.rock=[[48,24],[94,50],[140,80]]},
  run(g,dt,a,s){
   const at=i=>g.c0+g.d*g.rock[i][0]*g.fit*s,high=i=>a.y-(g.rock[i][1]-1)*s;
   g.y=a.y-100*s;g.box=[Math.min(g.c0,at(2))-30*s,Math.max(g.c0,at(2))+30*s,(g.n>1?205:120)*s];g.x=g.n<4?at(Math.min(2,g.n))+g.d*20*s:S.x.x+(g.d>0?-1:1)*80*s;
   if(!g.n){if((reach(g,g.c0,s)&&g.t>.9)||g.t>3){g.n=1;hop(g,at(0),high(0),26*s,.44)}return}
   if(flying(g,dt))return;
   if(g.n<4){g.fly=2;g.wait=(g.wait??(g.n<3?.35:2.1))-dt;
    if(g.n===3&&!g.top){g.top=1;S.head.v-=10;say('Be be!',1.3);petals(10);spawn(1,()=>({k:'ring',x:spots().crown.x,y:spots().crown.y,life:.5,s:14,c:'#ffd65c'}))}
    if(g.wait>0)return;g.wait=undefined;
    if(g.n<3){hop(g,at(g.n),high(g.n),30*s,.46);g.n++}else{g.n=4;hop(g,clamp(g.c0+g.d*40*s*g.fit,a.lo,a.hi),a.y,34*s,.62);flip()}return}
   hearts(2);done(1)},
  back(g,s,a){for(let i=2;i>=0;i--){const[x,h]=g.rock[i],q=pop(g.t-i*.18);if(q<=0)continue;place(s,g.c0+g.d*x*g.fit*s,a.y);c.scale(1,q);const w=21+i*2,p=new Path2D(`M${-w} 1L${-w+3} ${-h*.55}L${-w+7} ${-h}Q0 ${-h-3} ${w-6} ${-h}L${w-2} ${-h*.45}L${w} 1Z`);
   line(p,4);fill(p,['#b3aca6','#a39c98','#948e8c'][i]);c.save();c.clip(p);fill(new Path2D(`M${w*.25} ${-h-4}L${w*.45} ${-h*.4}L${w*.2} 2H${w+4}V${-h-4}Z`),'rgba(77,53,39,.13)');const m=new Path2D;m.moveTo(-w,-h-5);m.lineTo(w,-h-5);m.lineTo(w,-h+3);for(let k=0;k<5;k++)m.quadraticCurveTo(w-(k+.5)*w*.4,-h+(k%2?9:5),w-(k+1)*w*.4,-h+3);m.closePath();fill(m,'#8fb35c');c.restore()}}},

 monkey:{
  begin(g,a,s,d){g.amp=Math.min(.68,(a.hi-a.lo)/2/(172*s));g.c0=centre(a,s,110,S.x.x);g.d=d;g.sw=0},
  run(g,dt,a,s){
   const L=172*s,top=a.y-190*s;g.px=g.c0;g.py=top;g.box=[g.c0-125*s,g.c0+125*s,232*s];
   const put=q=>{g.sx=g.c0+Math.sin(q)*L;g.sy=top+Math.cos(q)*L};
   if(!g.n){put(0);g.x=g.c0+g.d*8*s;g.y=a.y-90*s;if((reach(g,g.c0,s)&&g.t>.7)||g.t>3){g.n=1;hop(g,g.c0,top+L,18*s,.35)}return}
   if(g.n===1){put(0);if(!flying(g,dt)){g.n=2;g.fly=2}return}
   if(g.n===2){
    g.sw+=dt;const q=Math.sin(g.sw*2.5)*g.amp*Math.min(1,.25+g.sw*.28),v=Math.cos(g.sw*2.5);put(q);g.fx=g.sx;g.fy=g.sy;g.th=q;
    g.x=g.fx+g.d*70*s;g.y=g.fy-40*s;S.pitch.x=mix(S.pitch.x,-q*.5*(S.dir.x<0?-1:1),dt*12);S.ear.v+=Math.abs(v)*dt*18;st.grin=.2;
    if(g.cd<0){g.cd=.55;spawn(1,()=>({k:'petal',x:g.c0+(R()-.5)*90*s,y:top+4*s,vx:(R()-.5)*20,vy:40,drag:0,life:2,s:3.4+R()*2,r:R()*6,vr:(R()-.5)*5,c:R()<.5?'#8fb35c':'#6e9a45'}))}
    if(g.sw>7.2&&Math.abs(q)>g.amp*.93){g.n=3;hop(g,clamp(g.fx+Math.sign(q)*34*s,a.lo,a.hi),a.y,44*s,.6);flip()}return}
   put(Math.sin(g.t*3)*.12);if(!flying(g,dt)){hearts(3);done(1)}},
  back(g,s,a){
   const h=pop(g.t*1.4);place(s,g.c0,g.py);c.globalAlpha=Math.min(1,h);
   const b=new Path2D('M-46 -4Q-12 -10 22 -6L48 -12L49 -7L24 -1Q-10 -3 -46 2Z');both(b,'#8a5f3d',3.6);
   const tx=(g.sx-g.c0)/s,ty=(g.sy-g.py)/s,v=new Path2D;v.moveTo(0,-4);v.quadraticCurveTo(tx*.4,ty*.55,tx,ty*h);stroke(v,LN,5.4);stroke(v,'#7da64c',2.8);
   for(const q of[.25,.45,.65]){const x=tx*q*.86,y=ty*q*h;fill(blob(x+4,y,4.4,2,.5),'#8fb35c');fill(blob(x-4,y+5,4.4,2,-.5),'#6e9a45')}
   both(blob(tx,ty*h+1,12,3.6),'#7da64c',3.4);
   for(const q of[[-40,-4,-.4],[-30,-9,.3],[-18,-9,-.5],[14,-10,.4],[30,-11,-.3],[44,-12,.5],[-24,3,.7],[34,-3,.8]]){const p=blob(q[0],q[1],9,5,q[2]+Math.sin(st.t*1.6+q[0])*.06);line(p,3);fill(p,q[0]%4?'#8fb35c':'#6e9a45')}
   c.globalAlpha=1}},

 rooster:{
  begin(g,a,s,d){const x=S.x.x+d*78*s;g.d=x>a.hi+26*s||x<a.lo-26*s?-d:d;g.px=S.x.x+g.d*78*s;g.rise=0;g.go=S.x.x},
  run(g,dt,a,s){
   g.x=g.px;g.y=a.y-(g.rise*66+10)*s;g.go=S.x.x;g.box=[g.px-60*s,g.px+60*s,135*s];
   const at=[.9,2.5,4.1];
   if(g.n<3&&g.t>at[g.n]){const k=g.n++;g.sing=g.t;S.head.v-=13;S.sq.v-=6;S.ear.v-=9;S.tail.v+=16;if(k===2)jump(190);say(['Ò…','Ò Ó…','Ò Ó OOOO!!!'][k],1.2);const q=spots().nose;for(let i=0;i<=k;i++)spawn(1,()=>({k:'ring',x:q.x,y:q.y,life:.4+i*.12,s:8+i*8,c:'#ffd65c'}));notes(2+k,q.x,q.y)}
   g.open=g.sing&&g.t-g.sing<1?1:undefined;if(g.open)S.head.x=mix(S.head.x,-.42,dt*8);
   g.rise=mix(g.rise,g.n/3,1-Math.exp(-dt*2.2));if(g.n===3&&g.t>4.6)st.grin=.3;
   if(g.t>7){hearts(2);jump(200);done(1)}},
  back(g,s,a){
   place(s,g.px,a.y);c.save();c.beginPath();c.rect(-62,-140,124,141.5);c.clip();c.globalAlpha=clamp(g.t*2,0,1)*clamp((7-g.t)*2,0,1);
   c.translate(0,34-g.rise*100);const hot=g.rise>.8;
   c.save();c.rotate(st.t*.35);for(let i=0;i<12;i++){c.rotate(TAU/12);const k=34+(i%2?7:3)+Math.sin(st.t*4+i)*1.6;fill(new Path2D(`M-4.4 -29L0 ${-k-3}L4.4 -29Z`),i%2?'#ffb53e':'#ffd65c')}c.restore();
   const p=blob(0,0,25,25);both(p,'#ffcf4d');fill(blob(-11,6,4,2.8),'#ff9f7a');fill(blob(11,6,4,2.8),'#ff9f7a');
   if(hot){fill(blob(-7.4,-1.6,2.3,3),INK);fill(blob(7.4,-1.6,2.3,3),INK);stroke(new Path2D('M-5 6Q0 11.6 5 6'),INK,2)}else stroke(new Path2D('M-10.4 -1Q-7.4 1.6 -4.4 -1M4.4 -1Q7.4 1.6 10.4 -1M-2 6.6H2'),INK,2);
   c.restore()}},

 dog:{
  begin(g,a,s,d){g.half=span(a,s,115);g.c0=centre(a,s,115,S.x.x);g.d=(d>0?a.hi-S.x.x:S.x.x-a.lo)>80*s?d:-d;this.toss(g,a,s)},
  toss(g,a,s){g.x0=S.x.x-g.d*30*s;g.x1=clamp(g.c0+g.d*g.half,a.lo,a.hi);g.u=-.25;g.got=0;g.fast=1},
  run(g,dt,a,s){
   g.box=[Math.min(g.x0,g.x1)-30*s,Math.max(g.x0,g.x1)+30*s,140*s];
   if(g.got){
    g.got+=dt;const n=spots().nose;g.px=n.x+facing()*4*s;g.py=n.y+5*s;g.x=S.x.x+(g.c0<S.x.x?-1:1)*60*s;g.y=a.y-40*s;g.go=g.c0;S.tail.v+=Math.sin(st.t*24)*dt*60;
    if(g.got>.5&&Math.abs(S.x.x-g.c0)<14*s||g.got>4){g.n++;if(g.n>2){jump(260);hearts(4);done(1)}else{g.d=-g.d;this.toss(g,a,s);jump(120)}}return}
   g.u=Math.min(1,g.u+dt/1.15);const q=Math.max(0,g.u),e=1-(1-q)*(1-q);g.px=mix(g.x0,g.x1,e);g.py=a.y-(62+Math.sin(q*PI)*52-q*8+(q>=1?Math.sin(g.t*6)*3:0))*s;
   g.x=g.px;g.y=g.py;g.go=g.u<0?S.x.x:g.x1;g.late=q>=1?(g.late||0)+dt:0;
   if(q>.82&&Math.abs(S.x.x-g.px)<26*s&&st.z<=0){jump(270)}
   if(q>.82&&Math.abs(S.x.x-g.px)<34*s&&st.z>12||g.late>3){g.got=.01;g.late=0;S.head.v-=6;S.ear.v-=10;st.grin=.6;spawn(5,()=>({k:'star',x:g.px,y:g.py,vx:(R()-.5)*190,vy:-R()*150,drag:3,life:.45,s:4,vr:7,c:'#fff3d6'}))}},
  front(g,s){
   place(s,g.px,g.py);c.rotate(g.got?.12*facing():Math.sin(g.t*9)*.16);
   const p=blob(0,0,14,4.6);both(p,'#4aa8d8',3.6);fill(blob(0,-1.2,10,2.6),'#8fd0ee');fill(blob(0,-1.4,4.4,1.2),'#fff3d6')}},

 pig:{
  begin(g,a,s,d){g.px=centre(a,s,60,S.x.x+d*30*s);g.foam=0;g.d=facing()},
  run(g,dt,a,s){
   g.box=[g.px-60*s,g.px+60*s,110*s];g.y=a.y-46*s;g.x=g.px+g.d*60*s;g.inside=g.n>1&&g.n<3||g.n===1&&(!g.h||g.h.t>g.h.T*.6);
   if(!g.n){g.x=g.px;if((reach(g,g.px,s)&&g.t>.5)||g.t>3){g.n=1;hop(g,g.px,a.y-9*s,40*s,.5)}return}
   if(g.n===1){if(!flying(g,dt)){g.n=2;g.fly=2;g.up=0;foam(6,g.px,a.y-30*s,120)}return}
   if(g.n===2){
    g.up+=dt;g.foam=Math.min(1,g.up/2);g.x=g.px+g.d*Math.max(20,Math.sin(g.up*1.6)*70)*s;st.grin=.3;
    g.fx=g.px+Math.sin(g.up*3)*4*s;g.fy=a.y-(9+Math.abs(Math.sin(g.up*3))*3)*s;S.pitch.v+=Math.sin(g.up*6)*dt*9;
    if(g.cd<0){g.cd=.2;foam(1,g.px,a.y-32*s,50)}
    if(g.up>5){g.n=3;hop(g,clamp(g.px-g.d*66*s,a.lo,a.hi),a.y,46*s,.55);foam(7,g.px,a.y-30*s,160)}return}
   if(g.n===3){if(!flying(g,dt)){g.n=4;g.fly=undefined;g.shake=g.t}return}
   const q=g.t-g.shake;g.go=S.x.x;S.pitch.v+=Math.sin(st.t*46)*dt*60*Math.max(0,1-q);S.ear.v+=Math.sin(st.t*40)*dt*110*Math.max(0,1-q);g.foam=Math.max(0,1-q/.8);
   if(g.cd<0&&q<.8){g.cd=.12;foam(1,S.x.x,a.y-40*s,120)}
   if(q>1.2){spawn(6,()=>({k:'star',x:S.x.x+(R()-.5)*60*s,y:a.y-(20+R()*60)*s,vy:-12,life:.7,s:4+R()*3,vr:4,c:'#fff3b8'}));hearts(2);jump(180);done(1)}},
  back(g,s,a){place(s,g.px,a.y);const h=pop(g.t*1.6);c.scale(h,h);both(blob(0,-26,36,7),'#bfe6f5');if(!g.inside)this.tub(g,s,a)},
  front(g,s,a){if(g.inside)this.tub(g,s,a)},
  tub(g,s,a){
   place(s,g.px,a.y);const h=pop(g.t*1.6);c.scale(h,h);
   for(const x of[-22,22])both(blob(x,-1,5,3.4),'#ffd65c',3);
   const p=new Path2D('M-37 -26Q0 -17 37 -26Q35 -2 22 -2H-22Q-35 -2 -37 -26Z');both(p,'#fff',3.8);c.save();c.clip(p);fill(new Path2D('M14 -30Q22 -14 12 0H40V-30Z'),'#e6eef3');c.restore();
   const f=[[-30,-26,6],[-20,-23,7],[-9,-21.6,6.4],[3,-21,7.4],[15,-22,6.6],[26,-24.6,7]];for(const q of f)line(blob(q[0],q[1],q[2],q[2]*.8),3);for(const q of f)fill(blob(q[0],q[1],q[2],q[2]*.8),'#f3fbff');
   const y=-28+Math.sin(st.t*3)*1.2;c.save();c.translate(-27*g.d,y);c.scale(g.d,1);const d=blob(0,0,6.4,4.6),k=blob(4,-6,4,3.8);line(d,3);line(k,3);fill(d,'#ffd65c');fill(k,'#ffd65c');fill(new Path2D('M7 -6.6L11.4 -5.4L7 -4Z'),'#ff8a3d');fill(blob(5,-7,.8,.9),INK);c.restore()}},

 kite:{
  begin(g,a,s,d){g.d=S.x.x>(a.lo+a.hi)/2?-1:1;g.c0=S.x.x;g.up=0},
  run(g,dt,a,s){
   g.up=g.t<6.4?Math.min(1,g.up+dt*.45):Math.max(0,g.up-dt*.9);const e=g.up*g.up*(3-2*g.up);
   g.x=S.x.x+g.d*(40+e*46+Math.sin(g.t*1.3)*12)*s;g.y=a.y-(34+e*132+Math.sin(g.t*2.1)*9*e)*s;g.go=clamp(g.c0-g.d*Math.sin(g.t*.9)*26*s,a.lo,a.hi);g.box=[g.x-40*s,g.x+40*s,220*s];g.paw=.2;
   if(g.t>7.5){jump(180);done(1)}},
  back(g,s){
   const h=spots().foot,x=(h.x+facing()*18*s-g.x)/s,y=(h.y-24*s-g.y)/s,l=new Path2D;l.moveTo(0,4);l.quadraticCurveTo(x*.4,y*.75,x,y);place(s,g.x,g.y);c.globalAlpha=clamp(g.t*3,0,1);stroke(l,'#a08a78',1.3);
   c.rotate(g.d*.3+Math.sin(g.t*2.1)*.14);const t=new Path2D;t.moveTo(0,15);t.bezierCurveTo(8*Math.sin(g.t*5),24,-8*Math.sin(g.t*5+1),32,5*Math.sin(g.t*5+2),42);stroke(t,'#ff8a3d',2.2);
   const p=new Path2D('M0 -18L14 -2L0 16L-14 -2Z');both(p,'#e2464f',3.8);fill(new Path2D('M0 -18L14 -2H0Z'),'#ffd65c');fill(new Path2D('M0 16L-14 -2H0Z'),'#ffd65c');c.globalAlpha=1}},

 brolly:{
  begin(g){g.go=S.x.x;g.d=facing()},
  run(g,dt,a,s){
   g.go=S.x.x;g.x=S.x.x+Math.sin(g.t)*40*s;g.y=a.y-130*s;g.box=[S.x.x-80*s,S.x.x+80*s,175*s];g.paw=.2;g.drip=(g.drip||0)-dt;
   if(g.t<5.4&&g.drip<0){g.drip=.045;const x=S.x.x+(R()-.5)*140*s,q=Math.abs(x-S.x.x)<42*s;spawn(1,()=>({k:'drop',x,y:a.y-165*s,vx:0,vy:330,drag:0,life:(q?46:158)*s/330,s:2.6*s}))}
   if(!g.n&&g.t>2.4){g.n=1;S.ear.v-=8;jump(110)}
   if(g.t>6.2){petals(6);done(1)}},
  front(g,s,a){
   const q=clamp(g.t*3,0,1)*clamp((6.3-g.t)*4,0,1);place(s,S.x.x+facing()*33*s,a.y);c.translate(0,-st.z);c.rotate(facing()*-.08);
   const h=new Path2D('M0 -20V-104');stroke(h,LN,4.6);stroke(h,'#b07a48',2);c.translate(-facing()*13,-98);c.scale(.25+.75*q,q||.01);
   const p=new Path2D('M-46 4Q-42 -30 0 -32Q42 -30 46 4Q34 -4 23 3Q11 -5 0 3Q-11 -5 -23 3Q-34 -4 -46 4Z');both(p,'#ffb53e',4);fill(new Path2D('M-23 3Q-18 -24 0 -32Q18 -24 23 3Q11 -5 0 3Q-11 -5 -23 3Z'),'#ffd98a')}},

 wish:{
  begin(g,a,s){g.go=S.x.x;g.d=S.x.x>(a.lo+a.hi)/2?-1:1;g.stars=[[-58,-112],[-30,-142],[4,-128],[34,-150],[62,-118],[-74,-146],[80,-140]]},
  run(g,dt,a,s){
   g.go=S.x.x;g.box=[S.x.x-105*s,S.x.x+105*s,185*s];const q=clamp((g.t-1.8)/.8,0,1);g.q=q;g.x=S.x.x+g.d*mix(-90,90,q)*s;g.y=a.y-mix(172,112,q)*s;
   if(q>0&&q<1&&g.cd<0){g.cd=.03;spawn(1,()=>({k:'star',x:g.x,y:g.y,vx:(R()-.5)*30,vy:(R()-.5)*30,life:.7,s:3+R()*2,vr:5,c:'#ffd65c'}))}
   if(!g.n&&g.t>3){g.n=1;say(['Ước gì được nghỉ thêm một ngày!','Ước bạn luôn vui!','Suỵt, đang ước!'][R()*3|0],1.8)}
   if(g.n&&g.t<5)S.lid.x=mix(S.lid.x,0,dt*20);
   if(g.t>5.6){hearts(3);done(1)}},
  back(g,s,a){
   place(s,S.x.x,a.y);const f=clamp(g.t*2,0,1)*clamp((5.6-g.t)*2,0,1);
   g.stars.forEach((q,i)=>{c.save();c.globalAlpha=f*(.65+.35*Math.sin(st.t*4+i*2));c.translate(q[0],q[1]);const k=3.6+i%3,p=new Path2D(`M0 ${-k}Q0 0 ${k} 0Q0 0 0 ${k}Q0 0 ${-k} 0Q0 0 0 ${-k}Z`);line(p,2.6);fill(p,'#ffe08a');c.restore()});
   if(g.q>0&&g.q<1){place(s,g.x,g.y);c.rotate(st.t*6);const p=new Path2D;for(let i=0;i<10;i++){const q=i*PI/5,k=i%2?4:8.6;p.lineTo(Math.cos(q)*k,Math.sin(q)*k)}p.closePath();both(p,'#ffd65c',3.2)}c.globalAlpha=1}}
 }};
