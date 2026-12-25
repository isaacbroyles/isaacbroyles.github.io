/* The map lays itself out from the page: one region per part, one landmark per resource.
   Themes: town (snow and timber), forest (drowned and haunted), city (steel and furnaces), fog (not drawn yet). */
const W=480, MID=W/2, ROW=100;
const parts=[], marks=[], way=[];
{let y=64;
 secs.forEach((s,n)=>{const p={id:s.id,name:s.dataset.part,level:s.dataset.level||'',theme:s.dataset.theme,ahead:'ahead' in s.dataset,y0:y,rows:[]};parts.push(p);
  const li=[...s.querySelectorAll('li[data-icon]')], out=li.filter(l=>'exit' in l.dataset), its=li.filter(l=>!out.includes(l)).map(l=>l.dataset.icon);
  p.items=li.map(l=>l.querySelector('h3').textContent);
  if(p.theme==='town')its.unshift('start');
  if(p.theme==='city')y+=74;
  if(p.theme!=='fog')way.push([MID+(n&&p.theme!=='city'?18:0),y+(n?8:36)]);
  y+=p.theme==='forest'?96:n?70:62;
  for(let r=0;r*2<its.length;r++){p.rows.push(y);for(const q of [0,1]){const k=its[r*2+q];if(k)marks.push({icon:k,x:MID+(q?63:-63)+((r*7+q*4)%7)-3,y:y+q*30,theme:p.theme})}way.push([MID+(r%2?7:-7),y+26]);y+=ROW}
  if(p.theme==='city'){y+=110;p.heart=y;marks.push({icon:'citadel',big:1,x:MID+74,y,theme:'city'});way.push([MID-30,y-70],[MID-34,y+16]);y+=54}
  else if(p.theme!=='fog')y+=26;
  for(const l of out){way.push([MID,y-20],[MID,y+26]);marks.push({icon:l.dataset.icon,x:MID,y:y+20,over:1,theme:p.theme});y+=52}
  if(p.theme==='fog'){way.push([MID+22,y+30],[MID-6,y+92]);marks.push({icon:'sign',big:1,x:MID+40,y:y+64,theme:'fog'});y+=128}
  p.y1=y;
  /* the traveller stops just before the first part that is still ahead */
  const nx=secs[n+1];if(nx&&'ahead' in nx.dataset&&!parts.now){way.push([MID-26,y+34]);parts.now=[MID-26,y+34];marks.push({icon:'camp',big:1,x:MID+22,y:y+36,theme:p.theme});y+=70;p.y1=y-24}
 });
 parts.H=y+26}
const H=parts.H, FOG=parts.find(p=>p.theme==='fog')?.y0??H*2;
marks.sort((a,b)=>a.y-b.y);
/* the road, as evenly spaced steps along a smooth curve */
const road0=[];{const P=[way[0],...way,way.at(-1)];for(let i=1;i<P.length-2;i++){const [a,b,c,d]=[P[i-1],P[i],P[i+1],P[i+2]],n=Math.ceil(h2(c[0]-b[0],c[1]-b[1])/2);for(let k=0;k<n;k++){const t=k/n,f=j=>.5*(2*b[j]+(c[j]-a[j])*t+(2*a[j]-5*b[j]+4*c[j]-d[j])*t*t+(3*b[j]-a[j]-3*c[j]+d[j])*t*t*t);road0.push([f(0),f(1)])}}road0.push(way.at(-1))}
const alongAt=y=>{let b=0,e=1e9;road0.forEach((p,i)=>{const d=Math.abs(p[1]-y);if(d<e){e=d;b=i}});return b};
const NOW=parts.now?alongAt(parts.now[1]):road0.length-1;
const wobble=(x,y)=>(noise(x*.03,y*.02)-.5)*40;
const partAt=(x,y)=>{const e=y+wobble(x,y);let p=parts[0];for(const q of parts)if(e>q.y0-6)p=q;return p.theme};
const AMB={town:[.72,.77,.86],forest:[.62,.82,.86],city:[.88,.75,.77],fog:[.68,.76,.88]};
const ambient=y=>{let a=AMB[parts[0].theme];for(const p of parts){const k=clamp((y-p.y0+30)/60);if(k>0)a=a.map((v,i)=>mix(v,(AMB[p.theme]||AMB.town)[i],k))}return a};
const drawTree=(kind)=>{const s=(rnd()*90)|0;
  if(kind==='pine'){const h=38+(rnd()*14|0),b=raster(30,h+4),cx=15;for(let y=h-6;y<h+1;y++)for(let x=-1;x<2;x++)b.set(cx+x,y,R.timber[x<0?2:1]);
    for(let y=1;y<h-3;y++){const t=((y+noise(y*.13,s)*5)%(6+s%3))/(6+s%3),w=1.2+(y/h)*8.5*(.62+t*.62)+(noise(y*.8,s)-.4)*2.4;for(let x=-Math.floor(w);x<=w;x++){const u=x/w;if(Math.abs(u)>.8&&noise(x*1.3+s,y*1.1)>.55)continue;let v=.5-u*.26-t*.22+(noise(x*.8+s,y*.55)-.5)*.42;let c=tone(R.pine,clamp(v,.04,.92),x+15,y,.3);if(t<.34&&noise(x*.34+s,y*.24+s)>.5+u*.24)c=tone(R.snow,clamp(.6-u*.36-t*.3,.1,.86),x+15,y,.4);b.set(cx+x,y,c)}}return b.flush()}
  if(kind==='maple'){const w=46,h=46,b=raster(w,h);const br=(x,y,a,l,t)=>{for(let i=0;i<l;i++){x+=Math.cos(a);y+=Math.sin(a);a+=(rnd()-.5)*.24;for(let k=0;k<t;k++)b.set(x+k,y,R.timber[k?1:2]);if(t>1&&i>4&&rnd()<.14)br(x,y,a+(rnd()<.5?-.8:.8),l*.6,t-1)}};br(22,h-2,-PI/2-.1+rnd()*.2,18,4);br(22,h-14,-PI/2-.7,15,2);br(23,h-14,-PI/2+.7,15,2);
    const bl=[];for(let i=0;i<9;i++)bl.push([23+(rnd()-.5)*28,16+(rnd()-.5)*17,6+rnd()*5]);for(let y=0;y<h-8;y++)for(let x=0;x<w;x++){let d=9,q;for(const c of bl){const e=h2((x-c[0])/c[2],(y-c[1])/(c[2]*.72));if(e<d){d=e;q=c}}const e=d+(noise(x*.7+s,y*.7)-.5)*.75;if(e>1||noise(x*.34+s,y*.4+9)>.8)continue;const u=(x-q[0])/q[2],v=(y-q[1])/q[2];b.set(x,y,tone(R.maple,clamp(.53-u*.2-v*.36+(noise(x*.9,y*.9+s)-.5)*.42-(y/h)*.12,.05,.93),x,y,.3))}return b.flush()}
  if(kind==='bare'){const b=raster(34,40);const br=(x,y,a,l,t)=>{for(let i=0;i<l;i++){x+=Math.cos(a);y+=Math.sin(a);a+=(rnd()-.5)*.3;for(let k=0;k<t;k++)b.set(x+k,y,R.timber[k===0?3:1]);if(rnd()<.3)b.set(x,y-1,R.snow[4]);if(i>4&&rnd()<.16)br(x,y,a+(rnd()<.5?-.75:.75),l*.6,Math.max(1,t-1))}};br(16,38,-PI/2,26,3);return b.flush()}
  if(kind==='rock'){const b=brush(26,20);b.rock(12,12,7+rnd()*4,5+rnd()*2,{snow:.3+rnd()*.25});return b.done()}
  if(kind==='crag'){const w=96,h=74,b=raster(w,h),pk=[30+rnd()*34,3],s2=rnd()*50;for(let x=2;x<w-2;x++){const e=x<pk[0]?(pk[0]-x)/pk[0]:(x-pk[0])/(w-pk[0]);const top=pk[1]+Math.pow(e,.86)*(h-16)+(noise(x*.22,s2)-.5)*13*Math.min(1,e*5)+(noise(x*.7,s2+4)-.5)*4;
    for(let y=Math.max(0,Math.round(top));y<h-3-Math.pow(Math.abs(x/w-.5)*2,3)*6;y++){const ridge=pk[0]+(noise(y*.12,s2+1)-.5)*22+(y-pk[1])*.2,lit=x<ridge,f=noise(x*.13+(lit?y:-y)*.085,y*.05+s2),f2=noise(x*.4+(lit?y:-y)*.24,y*.16+s2);let v=(lit?.56:.22)+(f-.5)*.62+(f2-.5)*.28-(y/h)*.1;let c=tone(R.stone,clamp(v,.03,.95),x,y,.35);const depth=y-top,sn=noise(x*.16+s2,y*.11)+f2*.3;if(depth<4+10*(1-y/h)||sn>.72+(y/h)*.2-(lit?.06:0))c=tone(R.snow,clamp((lit?.8:.36)+(f-.5)*.3+(f2-.5)*.18-(y/h)*.12,.05,.97),x,y,.45);b.set(x,y,c)}}return b.flush()}
  if(kind==='hut'){const b=brush(48,46),g0=42,st=rnd()<.5;if(st)b.stone(7,g0-16,33,16,.44).roof(3,g0-31,41,17,{inset:5,q:R.timber,snow:.6}).stone(33,g0-38,6,11,.45).door(13,g0-13,8,13).win(27,g0-12,5,6);else b.plank(9,g0-17,28,17,.46).gable(23,g0-36,38,21,{fill:'plank'}).door(13,g0-13,8,13).win(27,g0-12,5,6).win(21,g0-27,4,4);b.drift(8,g0,7,2).drift(38,g0,6,2);return b.done()}
  /* a mine mouth, shored with timber */
  const b=brush(36,30);b.f(5,6,26,22,(i,j)=>j<4&&(i<4-j||i>21+j)?null:R.black[clamp((j>17?1:0)+(i<4?1:0),0,2)]).plank(3,5,4,23,.5).plank(29,5,4,23,.4).f(1,2,34,5,(i,j)=>tone(R.timber,.62-j*.09-i*.006,i,j,.3)).f(1,0,34,3,(i,j)=>noise(i*.3,s)*3>j-.4?R.snow[6-j]:null).l(14,28,16,14,R.stone[3]).l(23,28,21,14,R.stone[3]);for(let j=0;j<5;j++)b.f(13+j*.4,26-j*3,12-j,1,R.timber[2]);b.lamp(8,14);return b.done()};
const land=canvas(W,H); let ready=false; const art=new Map(), glints=[];
const build=async()=>{seed=31337;
  for(const m of marks){m.im=dressed(m.theme,()=>m.big?grow[m.icon]():(icons[m.icon]||icons.school)(brush(72,72)).done());m.ax=m.big?m.im.width/2:36;m.ay=m.big?m.im.height-({citadel:8,camp:5,sign:3}[m.icon]||4):66;await rest()}
  const r=raster(W,H),n=W*H,inn=new Float32Array(n),out=new Float32Array(n),road=new Float32Array(n).fill(99),main=new Float32Array(n).fill(99),down=new Uint8Array(n),snow=new Uint8Array(n),kind=new Uint8Array(n),pond=new Uint8Array(n);
  const T=['town','forest','city','fog'];
  for(let y=0;y<H;y++,await rest())for(let x=0;x<W;x++){const cap=Math.sqrt(clamp(Math.min((y-14-30*noise(x*.022,60))/80,(H-8-30*noise(x*.022,80)-y)/70)));
    const hw=cap*(192+14*Math.sin(y/43)+10*Math.sin(y/19+(x<MID?0:2)))+(noise(x*.05,y*.05)-.5)*40*Math.min(1,cap*2)+(noise(x*.2,y*.2)-.5)*9;const q=hw>18&&Math.abs(x-MID)<hw,i=y*W+x;inn[i]=q?99:0;out[i]=q?0:99;kind[i]=T.indexOf(partAt(x,y))}
  const dist=async a=>{for(let y=1;y<H-1;y++,await rest())for(let x=1;x<W-1;x++){const i=y*W+x;a[i]=Math.min(a[i],a[i-1]+1,a[i-W]+1,a[i-W-1]+1.4,a[i-W+1]+1.4)}for(let y=H-2;y>0;y--,await rest())for(let x=W-2;x>0;x--){const i=y*W+x;a[i]=Math.min(a[i],a[i+1]+1,a[i+W]+1,a[i+W+1]+1.4,a[i+W-1]+1.4)}};await dist(inn);await dist(out);
  for(let y=H-2;y>=0;y--)for(let x=0;x<W;x++){const i=y*W+x;down[i]=inn[i]?Math.min(60,down[i+W]+1):0}
  const pave=(a,b,to,k=1)=>{for(let j=-10;j<=10;j++)for(let i=-10;i<=10;i++){const X=Math.round(a)+i,Y=Math.round(b)+j,m=Y*W+X;if(to[m]!==undefined)to[m]=Math.min(to[m],h2(X-a,(Y-b)*1.15)*k)}};
  for(const p of road0){pave(p[0],p[1],road);pave(p[0],p[1],main)}
  for(const s of marks){if(s.over)continue;const rx=s.icon==='citadel'?86:s.big?30:39,ry=s.icon==='citadel'?16:12;for(let j=-18;j<=22;j++)for(let i=-96;i<=96;i++){const X=Math.round(s.x)+i,m=(s.y+j)*W+X;if(X>0&&X<W&&road[m]!==undefined)road[m]=Math.min(road[m],h2(i/rx,(j-3)/ry)*6)}
    const a=road0[alongAt(s.y+16)];for(let q=0;q<=1;q+=.03)pave(mix(s.x,a[0],q),mix(s.y+8,a[1],q),road,1.15)}
  /* terraces between the rows, and the city wall */
  const lines=[];for(const p of parts){p.rows.forEach((y,k)=>{if(p.theme==='forest'&&k%2)return;if(k===p.rows.length-1&&p.theme!=='town')return;const l=[];for(let x=0;x<W;x++)l.push([Math.round(y+mix(24,54,ease(clamp((x-MID+70)/140)))+(noise(x*.02,k*7+y)-.5)*(p.theme==='city'?4:18)+(noise(x*.11,k+30)-.5)*(p.theme==='city'?0:7)),Math.round(14+(noise(x*.05,k+50)-.5)*9),0]);lines.push(l)});
    if(p.theme==='city'){const l=[];for(let x=0;x<W;x++)l.push([Math.round(p.y0+14+Math.abs(x-MID)*.03),34,1]);lines.push(l);p.wall=l}}
  for(let y=0;y<H;y++,await rest())for(let x=0;x<W;x++){const i=y*W+x;if(!inn[i])continue;const f=.6*fbm(x*.026,y*.034)+.4*noise(x*.13,y*.16);snow[i]=(kind[i]===0||kind[i]===3)&&f>.4?1:0;pond[i]=kind[i]===1&&road[i]>15&&down[i]>26&&noise(x*.024+71,y*.04+3)+.12*noise(x*.2,y*.2)>.7?1:0}
  const rocks=[R.stone,R.gloom,R.steel,R.stone];
  for(let y=0;y<H;y++,await rest())for(let x=0;x<W;x++){const i=y*W+x,z=kind[i];
    if(!inn[i]){const o=out[i]+noise(x*.12,y*.12)*3;if(o<2.4)r.set(x,y,R.sea[6]);else if(o<4.4&&noise(x*.3,y*.3)>.4)r.set(x,y,R.sea[5]);else if(o<11&&bay(x,y)*.8+.4<(11-o)/9)r.set(x,y,R.sea[4]);else if(o<24&&bay(x,y)+.5<(24-o)/15)r.set(x,y,R.sea[3]);continue}
    const metal=(d,h)=>{const pw=x%16,ph=d%12;let v=.5-d/h*.2+(L((x/16|0),(d/12|0)+(y>>6))-.5)*.16;if(pw===0||ph===11)v-=.2;else if(pw===1||ph===0)v+=.12;if(pw<4&&pw>0)v+=.08;const st=noise(x*.6,y*.05);if(d<3)v+=.18;return tone(st>.68?R.rust:R.steel,clamp(v,.03,.95),x,y,.3)};
    const rock=(d,h)=>{if(z===2)return metal(d,h);const u=d/h,a=noise(x*.21,y*.045+x*.02),b=noise(x*.62,y*.16);let v=.6-u*.36+(a-.5)*.7+(b-.5)*.34;if(noise(x*.42+3,y*.06)>.74)v-=.24;let c=tone(rocks[z],clamp(v,.03,.93),x,y,.3);if(noise(x*.2+7,y*.3)>.73&&u<.8)c=tone(z===1?R.moss2:R.snow,clamp(.66-u*.5,.1,.9),x,y);return c};
    const cliff=17+Math.round((noise(x*.09,3)-.5)*(z===2?0:10));
    if(down[i]<=cliff){r.set(x,y,down[i]<3?R.stone[0]:rock(cliff-down[i],cliff));continue}
    const path=road[i]+(z===2?0:(noise(x*.3,y*.3)-.5)*1.8);let shade=0,lip=0,done=0;
    for(const l of lines){const [Y,h,wall]=l[x],d=y-Y;if(d<-6||d>h+12)continue;
      if(d>=0&&d<h){const e=wall?main[i]:path;if(e<(wall?13:6.6)){if(!wall){const st=y%4;r.set(x,y,z===2?R.steel[[5,3,3,1][st]]:path>5.4?R.timber[st<1?3:1]:tone(st<1&&snow[i]?R.snow:R.stone,[.78,.52,.4,.14][st]-(noise(x*.4,y)-.5)*.16,x,y,.3));done=1;break}}else{r.set(x,y,wall?(d<4&&x%10<6||d>=4?metal(d,h):null)||R.steel[1]:rock(d,h));done=1;break}}
      if(d<0&&d>=-3)lip=1;if(d>=h&&!(wall&&main[i]<13))shade=Math.max(shade,1-(d-h)/12)}
    if(done)continue;
    let c;const f=noise(x*.05,y*.06),g2=noise(x*.33,y*.36);
    if(z===2){const pw=(x+((y/12|0)&1)*9)%18,ph=y%12,id=L((x+((y/12|0)&1)*9)/18|0,(y/12|0)+3);
      if(path<6.4){const m=main[i];let v=.44+(id-.5)*.12-shade*.25;if(m<8){if(Math.abs(m-4.2)<.7)c=R.steel[6];else if(m<5.4&&y%5<2)c=R.rust[2];else c=tone(R.steel,.3+g2*.1,x,y)}else{if(x%8===0||y%8===0)v-=.14;c=tone(R.steel,clamp(v,.05,.9),x,y,.3)}if(path>5.7)c=(x+y)%6<3?R.brass[3]:R.steel[0]}
      else{let v=.27+(id-.5)*.22+(f-.5)*.18+lip*.2-shade*.2;if(pw===0||ph===0)v-=.12;else if(pw===1||ph===1)v+=.07;if((pw===3||pw===15)&&(ph===3||ph===9))v+=.14;c=tone(id>.84||noise(x*.09,y*.1)>.7?R.rust:R.steel,clamp(v,.03,.8),x,y,.35);if(id<.09&&pw>2&&pw<16&&ph>2&&ph<10)c=(x&1)?R.steel[0]:R.ember[ph>6?0:1]}}
    else if(pond[i]){const e=!pond[i-W]||!pond[i-W*2],v=.3+(noise(x*.09,y*.34)-.5)*.5;c=e?R.gloom[0]:tone(R.ice,clamp(v,.03,.7),x,y,.6);if(noise(x*.16,y*.8+5)>.84)c=R.spirit[2]}
    else if(path<5.6){let v=.5+(noise(x*.2,y*.26)-.5)*.34-(path/5.6)*.14;const cx=(x+((y>>2)&1)*3)%6,st=L((x+((y>>2)&1)*3)/6|0,(y>>2)+9);if(st>.42)v+=(cx<1||(y&3)===3)?-.13:(y&3)===0?.13:.04;v-=shade*.3+(z===1?.08:0);c=tone(z===1?(st>.7?R.moss:R.bark):st>.8?R.slate:R.earth,clamp(v,.04,.86),x,y,.3)}
    else if(path<7&&!snow[i])c=z===1?R.gloom[1]:R.earth[1];
    else if(snow[i]){const edge=!snow[i+W]&&road[i+W]>6||path<7.4;let v=.7+(f-.5)*.42+(g2-.5)*.16+lip*.16-shade*.46-(edge?.34:0);if(!snow[i-W])v+=.06;c=tone(R.snow,clamp(v,.06,.97),x,y,.5)}
    else if(z===1){const e=noise(x*.04+30,y*.05);let v=.34+(f-.5)*.5+(g2-.5)*.32+lip*.2-shade*.3;if(pond[i+W]||pond[i+1]||pond[i-1])v+=.16;c=tone(e>.6?R.moss:e<.3?R.earth:R.gloom,clamp(v,.04,.84),x,y,.4);const t=L(x*5+y*11,y*7+x*3);if(t>.992)c=R.spirit[2];else if(t>.975)c=R.gloom[5]}
    else{const e=noise(x*.035+30,y*.045);let v=.4+(f-.5)*.46+(g2-.5)*.26+lip*.18-shade*.34;if(snow[i-W])v-=.18;const q=e>.52?R.earth:R.moss;c=tone(q,clamp(v,.04,.82),x,y,.4)}
    r.set(x,y,c)}
  r.flush();const t=r.t;await rest();
  /* what stands on it, back to front */
  const lib={};for(const [k,c] of [['pine',7],['maple',4],['bare',3],['rock',5],['crag',5],['hut',4],['mine',1]]){lib[k]=[];for(let i=0;i<c;i++){lib[k].push(drawTree(k));await rest()}}
  lib.wet=[];for(let i=0;i<5;i++)lib.wet.push(dressed('forest',()=>drawTree('pine')));
  for(const [k,c] of [['ghost',9],['shroom',4],['mossrock',4],['works',6],['stack',3],['tank',2],['crate',2],['keep',1]]){lib[k]=[];for(let i=0;i<c;i++){lib[k].push(dressed(/ghost|shroom|moss/.test(k)?'forest':'city',grow[k]));await rest()}}
  const face=(x,y)=>lines.some(l=>{const [Y,h]=l[clamp(Math.round(x),0,W-1)];return y>Y-3&&y<Y+h+1});
  const free=(x,y,rx,dn,ok)=>{for(let j=-3;j<=dn;j+=3)for(let i=-rx;i<=rx;i+=3){const X=Math.round(x+i),Y=Math.round(y+j);if(X<4||Y<4||X>W-5||Y>H-5)return false;const m=Y*W+X;if(!inn[m]||down[m]<20||road[m]<7||pond[m]||!ok&&face(X,Y))return false}return true};
  /* keep landmarks and the road in sight */
  const clear=(x,y,rx,h,see=1)=>marks.every(s=>{const w=s.icon==='citadel'?78:s.big?26:34,t=s.icon==='citadel'?170:s.big?30:58;return Math.abs(s.x-x)>w+rx||y<s.y-2&&y-h>s.y-t-h*.7&&y<s.y-t*.35||y-h>s.y+6||y<s.y-t})&&(!see||(()=>{for(let j=4;j<h;j+=5){const Y=Math.max(0,Math.round(y-j));for(const i of[-rx*.6,0,rx*.6])if(main[Y*W+clamp(Math.round(x+i),0,W-1)]<8)return false}return true})());
  const put=[],hit=(x,y,rx,h)=>put.some(p=>Math.abs(p.x-x)<rx+p.rx&&y-p.y<h&&p.y-y<p.h);
  const add=(l,x,y,rx,h)=>put.push({l,x,y,rx,h,v:rnd()*99|0});
  const th=(x,y)=>T[kind[Math.round(y)*W+Math.round(x)]];
  for(const p of parts)if(p.theme==='city')for(const s of[-1,1])add('keep',MID+s*33,Math.round(p.y0+50),17,60);
  for(let k=0;k<900;k++){const x=40+rnd()*(W-80),y=50+rnd()*(H-90);if(th(x,y)==='town'&&Math.abs(x-MID)>128&&free(x,y,30,2)&&clear(x,y,38,60)&&!hit(x,y,20,14)&&put.filter(p=>p.l==='crag').length<9)add('crag',x,y,18,15)}
  for(const l of lines)for(let q=0,m=0;q<70&&m<2;q++){const x=30+rnd()*(W-60),[Y,h,wall]=l[x|0],y=Y+h+3+(rnd()*5|0),hut=rnd()<.68;if(wall||th(x,Math.min(H-1,y))!=='town')continue;if(free(x,y+2,15,3)&&clear(x,y,18,38)&&!hit(x,y,16,34)){add(hut?'hut':'mine',x,y,hut?22:17,hut?36:26);m++}}
  await rest();
  for(let k=0;k<2600;k++){if(k%200===0)await rest();const x=30+rnd()*(W-60),y=60+rnd()*(H-100);if(th(x,y)!=='city')continue;const q=rnd(),l=q<.66?'works':q<.92?'stack':'tank',rx=l==='works'?24:l==='stack'?9:15,h=l==='works'?100:l==='stack'?80:40;if(Math.abs(x-MID)<105+rx&&l!=='tank'||!free(x,y,rx-3,2,1)||!clear(x,y,rx,h)||hit(x,y,rx-2,l==='works'?24:14))continue;add(l,x,y,rx,l==='works'?24:14)}
  for(let k=0;k<11000;k++){if(k%500===0)await rest();const x=12+rnd()*(W-24),y=30+rnd()*(H-60),z=th(x,y),wood=noise(x*.022+20,y*.028+7),q=rnd();
    const l=z==='city'?(q<.5?'crate':'tank'):z==='forest'?(q<.34?'ghost':q<.5?'shroom':q<.6?'mossrock':q<.66?'bare':'wet'):q<.05?'rock':q<.075?'bare':'pine';
    if(z==='city'&&q>.06||l==='tank'&&put.filter(p=>p.l==='tank').length>8||z==='fog'&&wood<.6||z==='town'&&l==='pine'&&wood<.46||l==='wet'&&wood<.5||l==='shroom'&&rnd()<.6)continue;
    const [rx,h,gx,gy]={ghost:[26,84,16,14],pine:[9,36,5,7],wet:[9,36,6,9],bare:[9,34,6,6],rock:[9,9,7,6],mossrock:[10,10,8,6],shroom:[8,14,7,7],crate:[10,12,9,8],tank:[14,36,14,12]}[l];
    if(!free(x,y,Math.min(rx,9)*.6,2,l==='ghost')||!clear(x,y,l==='ghost'?20:rx,h)||hit(x,y,gx,gy))continue;add(l,x,y,gx*.8,gy*.8)}
  put.sort((a,b)=>a.y-b.y);const lamps=[];
  for(const p of put){const s=lib[p.l][p.v%lib[p.l].length],foot={hut:4,mine:2,works:6,stack:6,tank:4,keep:6,crate:3,ghost:6}[p.l]||3,x=Math.round(p.x-s.width/2),y=Math.round(p.y-s.height+foot);t.fillStyle='rgba(6,9,26,.42)';const sw={crag:70,ghost:34,hut:38,works:s.width-24,keep:30,tank:34,mine:0}[p.l]??18;for(let j=0;j<4;j++)if(sw)t.fillRect(Math.round(p.x-sw/2+4+j),Math.round(p.y-1+j),sw-j*4,1);t.drawImage(s,x,y);for(const q of s.lamps||[])lamps.push([x+q[0],y+q[1]+5,q[2]*(q[3]?1:1.5),q[3]||0])}
  await rest();
  /* road lanterns: warm in town, pale in the forest, amber in the city */
  for(let k=22;k<road0.length-30;k+=34){const [a,b]=road0[k],z=th(a,b),sd=(k/34|0)%2?1:-1,x=Math.round(a+sd*11),y=Math.round(b+2);if(z==='fog'||face(x,y)||down[y*W+x]<22||!clear(x,y,4,16,0)||marks.some(m=>m.over&&Math.abs(m.y-y)<50))continue;const s=brush(8,17);s.f(3,6,2,10,z==='city'?R.steel[3]:R.stone[2]).f(2,15,4,2,z==='city'?R.steel[2]:R.stone[3]).lamp(3,5);if(z==='forest')s.f(3,3,2,3,R.spirit[3]);else s.f(1,1,6,1,z==='city'?R.rust[3]:R.snow[5]);t.drawImage(s.done(),x-3,y-15);lamps.push([x,y-9,z==='forest'?30:26,z==='forest'?1:0])}
  for(const s of marks)for(const q of s.im.lamps||[])lamps.push([s.x-s.ax+q[0],s.y-s.ay+q[1]+(q[2]>20?16:6),q[2]*(q[3]?1:1.7),q[3]||0]);
  /* pools of eerie light */
  for(let k=0;k<4000&&glints.length<26;k++){const x=40+rnd()*(W-80),y=40+rnd()*(H-80);if(th(x,y)!=='forest'||!inn[Math.round(y)*W+Math.round(x)]||glints.some(q=>h2(q[0]-x,q[1]-y)<34))continue;glints.push([x,y,rnd()*6,.6+rnd()]);if(glints.length%2)lamps.push([x,y+10,34,1])}
  /* lamplight, laid down in hard steps the way old hardware blended it */
  const im=t.getImageData(0,0,W,H),D=im.data,lit=[0,1,2].map(()=>new Float32Array(n));
  for(const [x,y,q,c] of lamps){const X=Math.round(x),Y=Math.round(y),k=Math.round(q),A=lit[c];for(let j=-k;j<=k;j++)for(let i=-k;i<=k;i++){const d=1-h2(i,j*1.35)/k,a=X+i,b=Y+j;if(d<=0||a<0||b<0||a>=W||b>=H||!inn[b*W+a])continue;A[b*W+a]=Math.min(1,A[b*W+a]+Math.max(0,Math.floor(d*5+bay(a,b)*.9)/5)*.72)}}
  const glow=[[56,26,-22],[4,52,58],[70,20,2]];
  for(let y=0;y<H;y++,await rest()){const am=ambient(y);for(let x=0;x<W;x++){const i=y*W+x,j=i*4;if(!D[j+3])continue;for(let c=0;c<3;c++){let v=D[j+c]*am[c],m=0,s=0;for(let q=0;q<3;q++){const a=lit[q][i];m+=a*[.42,.3,.4][q];s+=a*glow[q][c]}D[j+c]=clamp(v*(1+m)+s+(c===2?3:0),0,255)}
    /* what is not written yet stays under fog */
    const k=(y-FOG-36+(fbm(x*.03,y*.05)-.5)*70)/(H-FOG-40);if(k>0&&bay(x,y)+.5<k*1.5){const q=tone(R.slate,clamp(.42+.3*fbm(x*.04+9,y*.09)+k*.1,0,.8),x,y);D[j]=q[0];D[j+1]=q[1];D[j+2]=q[2]}}}
  t.putImageData(im,0,0);land.getContext('2d').drawImage(r.c,0,0);ready=true};
