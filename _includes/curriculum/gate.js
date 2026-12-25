/* The opening: a vermilion gate seen from below through autumn maples.
   The gate is traced as a small 3D model at pixel size, then coloured from the ramps. */
const h2=(a,b)=>Math.sqrt(a*a+b*b), h3=(a,b,c)=>Math.sqrt(a*a+b*b+c*c);
const leafShapes=[['.#.','###','.#.'],['#.#.#','.###.','#####','..#..','..#..'],['...#...','#..#..#','.#####.','..###..','#######','..###..','.#.#.#.','...#...'],
 ['....#....','#...#...#','##.###.##','.#######.','..#####..','#########','.#######.','..##.##..','.#..#..#.','....#....']];
const paintGate=async(w,h)=>{seed=90210;const wide=w>h;
  const back=raster(w,h),gate=raster(w,h),leaves=raster(w,h);
  /* cedar wood and pale sky behind */
  const trunks=[];for(let i=0;i<(wide?20:11);i++)trunks.push({x:rnd()*w,r:(1.6+rnd()*5)*h/420,d:rnd(),k:(rnd()-.5)*.05});trunks.sort((a,b)=>a.d-b.d);
  for(let y=0;y<h;y++,await rest())for(let x=0;x<w;x++){const X=x/h,Y=y/h,f=fbm(X*13,Y*15),g=fbm(X*34+5,Y*38);
    const open=clamp(1.15-Y*1.9-X*(wide?.55:1.1))+(f-.5)*1.1;
    let c=tone(R.pine,.1+.5*f*(1-Y*.55)+.28*(g-.5),x,y);
    if(open>.62+.35*(g-.5))c=tone(R.sky,.35+(open-.6)*1.5,x,y);else if(open>.42)c=tone(R.moss,.35+.5*g,x,y);
    for(const t of trunks){const d=(x-t.x-(y-h/2)*t.k)/t.r;if(Math.abs(d)<1&&open<.72+t.d*.2){c=tone(t.d<.5?R.pine:R.timber,(t.d<.5?.2:.12)+.22*(1-Math.abs(d+.35))+.18*noise(x*.7,y*.09)-Y*.08,x,y)}}
    /* mist low between the trees */
    const m=clamp((Y-.6)*2.2)*(.35+.5*noise(X*6+3,Y*12));if(m>.42+bay(x,y)*.3&&Y<.9)c=tone(R.slate,.24+.2*g,x,y);
    back.set(x,y,c)}
  /* 3D gate */
  const S=Math.min(h,w*1.9), cam=wide?[3.9,1.35,6.4]:[4.15,1.25,6.3], at=wide?[-.2,3.35,0]:[.45,3.3,0], fl=wide?1.02:.98;
  const sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],nrm=a=>{const l=h3(a[0],a[1],a[2]);return a.map(v=>v/l)},cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
  const F=nrm(sub(at,cam)),RR=nrm(cross(F,[0,1,0])),U=cross(RR,F);
  const box=(x,y,z,a,b,c)=>{const p=Math.abs(x)-a,q=Math.abs(y)-b,r=Math.abs(z)-c;return h3(Math.max(p,0),Math.max(q,0),Math.max(r,0))+Math.min(0,Math.max(p,q,r))};
  let mat=0;
  const one=(x,y,z,o)=>{let d=1e9;const put=(v,m)=>{if(v<d){d=v;if(o)mat=m}};const ax=Math.abs(x),lift=.035*x*x;
    const px=ax-2.28+(y-2.5)*.018;put(Math.max(h2(px,z)-.33,y-5.2),1);
    put(Math.max(h2(px,z)-.40,y-.55),2);
    put(box(x,y-4.02,z,3.15,.21,.13),1);
    put(box(ax-2.28,y-4.29,z,.2,.07,.24),3);
    put(box(x,y-5.28-lift*.8,z,3.55,.17,.27)*.9,1);put(box(x,y-5.58-lift,z,3.85,.15,.4)*.88,3);put(box(x,y-5.78-lift,z,4.05,.07,.62)*.88,2);
    put(box(x,y-4.68,z-.2-(y-4.68)*-.25,.3,.5,.06)*.95,4);put(box(x,y-4.68,z-.13-(y-4.68)*-.25,.4,.62,.06)*.95,2);put(box(x,y-5.3,z-.42,.62,.05,.3),2);
    /* straw rope and tassels */
    if(ax<2.6&&y<4.3&&y>2.3&&z>-.4){const ry=3.72-.42*(1-(x/2.3)*(x/2.3))+.03*Math.sin(x*9),th=.095+.06*(1-ax/2.6);const an=Math.atan2(y-ry,z-.36);put((h2(y-ry,z-.36)-th-.025*Math.sin(an*2+x*16))*.7,5);
      for(const tx of [-1.35,-.45,.45,1.35]){const ty=3.72-.42*(1-(tx/2.3)*(tx/2.3)),yy=y-ty+.45,r=.05+.05*clamp(-yy*1.6+.3);put(Math.max(h2(x-tx,z-.38)-r,Math.abs(yy)-.42)*.8,5)}}
    return d};
  /* a weathered stone gate standing behind */
  const two=(x,y,z,o)=>{let d=1e9;const put=(v,m)=>{if(v<d){d=v;if(o)mat=m}};const X=x+.3,Z=z+3.6,ax=Math.abs(X);put(Math.max(h2(ax-1.9,Z)-.27,y-3.6),6);put(box(X,y-2.95,Z,2.6,.17,.16),6);put(box(X,y-3.72-.03*X*X,Z,3,.2,.3)*.9,6);return d};
  const field=(x,y,z,o)=>{const a=one(x,y,z,o),m=mat,b=two(x,y,z,o);if(a<b){mat=m;return a}return b};
  const mats=[0,'verm','black','black','brass','paper','stone'];
  const Ls=nrm([-.62,.55,.56]);
  for(let y=0;y<h;y++,await rest())for(let x=0;x<w;x++){const u=(x-w*(wide?.66:.5))/S/fl,v=-(y-h*.5)/S/fl;const D=nrm([F[0]+RR[0]*u+U[0]*v,F[1]+RR[1]*u+U[1]*v,F[2]+RR[2]*u+U[2]*v]);
    let t=1.2,hit=0;for(let i=0;i<72&&t<15;i++){const d=field(cam[0]+D[0]*t,cam[1]+D[1]*t,cam[2]+D[2]*t);if(d<.004*t){hit=1;break}t+=d}
    if(!hit)continue;const p=[cam[0]+D[0]*t,cam[1]+D[1]*t,cam[2]+D[2]*t];if(p[1]<-4)continue;const base=field(...p,1),m=mats[mat],k=mat,e=.02;
    const n=nrm([field(p[0]+e,p[1],p[2])-base,field(p[0],p[1]+e,p[2])-base,field(p[0],p[1],p[2]+e)-base]);
    const dif=clamp(n[0]*Ls[0]+n[1]*Ls[1]+n[2]*Ls[2]), ao=clamp(field(p[0]+n[0]*.3,p[1]+n[1]*.3,p[2]+n[2]*.3)/.3,.25);
    const rim=Math.pow(1-Math.abs(n[0]*D[0]+n[1]*D[1]+n[2]*D[2]),3);let g;
    if(k===1){const col=Math.abs(n[1])<.3&&p[1]<5.1;g=.25+.5*dif*ao+.1*ao+(n[0]<0?.2:.05)*rim-(p[1]>5.05?.16:0)-(p[1]<1.6?(1.6-p[1])*.09:0);const scratch=noise(p[0]*3+p[2]*9,p[1]*1.1)+.5*noise((p[0]+p[2])*22,p[1]*2.2);g+=(scratch-.75)*.13;if(col&&noise((p[0]-p[2])*13,p[1]*5)>.86)g-=.16}
    else if(k===5){g=.12+.5*dif*ao+.24*noise(p[0]*26+p[1]*9,p[1]*3+p[0]*5)}
    else if(k===4){g=.32+.4*dif+.2*noise(p[0]*16,p[1]*16);const a=Math.abs(p[0]),b=Math.abs(p[1]-4.68);if(a>.23||b>.43)g+=.14;else if(noise(p[0]*34+3,p[1]*22)>.6)g-=.34}
    else if(k===6){g=.1+.32*dif*ao+.24*noise(p[0]*7,p[1]*7)+.1*rim;if(n[1]>.5)g+=.2;if(noise(p[0]*3+1,p[1]*4)>.66)g-=.1}
    else g=.12+.42*dif*ao+.3*rim+.12*(noise(p[0]*3,p[2]*14)-.5);
    gate.set(x,y,tone(R[m],clamp(g,0,.985),x,y,.6))}
  /* maple canopy: far, middle and near leaves on dark branches */
  const U0=h/420,line=(r,x0,y0,x1,y1,t,c)=>{const n=Math.ceil(h2(x1-x0,y1-y0))+1;for(let i=0;i<=n;i++){const x=mix(x0,x1,i/n),y=mix(y0,y1,i/n);for(let j=0;j<t;j++)for(let k=0;k<t;k++)r.set(x+j,y+k,c)}};
  const stamp=(r,x,y,s,lit)=>{const q=leafShapes[s],fl=rnd()<.5,up=rnd()<.4,H=q.length,W=q[0].length;for(let j=0;j<H;j++)for(let i=0;i<W;i++)if(q[up?H-1-j:j][fl?W-1-i:i]==='#')r.set(x+i,y+j,R.maple[clamp(Math.round(lit+(i+j<(W+H)/2.6?.6:0)+(j>H*.6?-.5:0)),0,6)])};
  const cover=(x,y)=>{const X=x/w,Y=y/h;return wide?clamp(1.18-Y*1.5-Math.abs(X-.42)*.75):clamp(1.12-Y*1.15-X*.62+(Y<.2?.18:0))};
  const field2=(r,n,smax,lo,hi,z,cut)=>{for(let i=0;i<n;i++){const x=rnd()*w,y=rnd()*h,c=cover(x,y)*1.05+(fbm(x/U0*.032+z,y/U0*.036+z)-.5)*1.5;if(c<cut+rnd()*.22)continue;const lit=mix(lo,hi,clamp(.62*fbm(x/U0*.05+z*2,y/U0*.05)+.5*rnd()-.1));stamp(r,x-3,y-3,Math.min(smax,Math.floor(rnd()*(smax+1))),lit)}};
  const A=w*h/(195*420);
  field2(back,3800*A,1,1,3.6,3,.46);
  const twig=(r,x,y,a,len,t,dep)=>{let px=x,py=y;const n=Math.ceil(len/6);for(let i=0;i<n;i++){a+=(rnd()-.5)*.5;const nx=px+Math.cos(a)*6,ny=py+Math.sin(a)*6;if(cover(nx,ny)<.42+rnd()*.12)break;line(r,px,py,nx,ny,Math.max(1,Math.round(t*(1-i/n*.7))),R.black[rnd()<.25?3:1]);px=nx;py=ny;if(dep&&rnd()<.3)twig(r,px,py,a+(rnd()<.5?-1:1)*(.5+rnd()*.6),len*(1-i/n)*.55+8,t*.55,dep-1)}};
  const B=wide?[[w*.98,-4,2.75,w*.62,4],[w*.55,-4,2.6,w*.42,3],[-4,h*.12,.35,w*.4,3]]:[[w*.62,-4,2.45,h*.42,3.4],[w*1.02,h*.06,2.75,h*.5,3],[-4,h*.2,.45,h*.36,3],[-4,h*.52,-.15,h*.3,2.4]];
  field2(leaves,1700*A,2,2,4.7,3,.6);
  for(const b of B)twig(leaves,b[0],b[1],b[2],b[3],b[4]*U0,2);
  field2(leaves,1500*A,3,3,6.1,8,.7);
  /* the light falls away toward the ground, where the title sits */
  const fall=r=>{for(let y=0;y<h;y++){const k=1-.9*ease(clamp((y/h-.56)/.38));for(let x=0;x<w;x++){const i=(y*w+x)*4,q=clamp(k+bay(x,y)*.07);const s=Math.round(q*14)/14;r.D[i]=r.D[i]*s+6*(1-s);r.D[i+1]=r.D[i+1]*s+9*(1-s);r.D[i+2]=r.D[i+2]*s+20*(1-s)}}};
  fall(back);fall(gate);fall(leaves);
  return [back.flush(),gate.flush(),leaves.flush()]};
