/* Camera, labels and message windows */
const near4=v=>Math.round(v*dpr)/dpr;
const walkers={front:[actor([...sheet.front,...sheet.fa]),actor([...sheet.front,...sheet.fb])],side:[actor([...sheet.side,...sheet.sa]),actor([...sheet.side,...sheet.sb])]};
const seaTile=f=>{const r=raster(96,96),T=2*PI/96;for(let y=0;y<96;y++)for(let x=0;x<96;x++){const a=Math.sin((x*2+f*8)*T+2.2*Math.sin(y*3*T+1)),b=Math.sin(y*9*T+1.9*Math.sin((x*2-f*6)*T)+f*.7+a*.8),v=a*.45+b;r.set(x,y,v>1.3?R.sea[4]:v>1.1?R.sea[3]:v<-1.05?R.sea[0]:v<-.72&&bay(x,y)>0?R.sea[0]:v<-.2?R.sea[1]:bay(x,y)>.1?R.sea[1]:R.sea[2])}return r.flush()};
const tiles=[0,1,2,3].map(f=>g.createPattern(seaTile(f),'repeat'));
const fog=[0,1,2].map(v=>{const r=raster(190,46);for(let y=0;y<46;y++)for(let x=0;x<190;x++){const e=1-h2((x-95)/95,(y-23)/23),d=e*1.15+(fbm(x*.045+v*9,y*.12)-.5)*1.3;if(d>.3+(bay(x,y)+.5)*.5)r.set(x,y,d>.8?R.slate[5]:R.slate[4])}return r.flush()});
const wisps=[]; for(let i=0;i<12;i++)wisps.push({x:W*(i%2?.86:.12)+(rnd()-.5)*120,y:60+i*(H/11.5),v:i%3});
const flakes=Array.from({length:70},()=>[rnd(),rnd(),.5+rnd()*.9,rnd()*6]), drops=Array.from({length:16},()=>[rnd(),rnd(),.5+rnd(),rnd()*6,1+(rnd()*3|0)]);
let vw,vh,dpr,wide,at=[],fin,near,far,sizes,tall,tick=0,layers=null,lowres='',scene=null,veil=null,still=matchMedia('(prefers-reduced-motion: reduce)').matches;
const top=e=>e.getBoundingClientRect().top+scrollY, tiny=canvas(8,8);
names.innerHTML=parts.map(p=>`<a href="#${p.id}"><b>${p.name}${p.level?`: ${p.level}`:''}</b>${p.items.map(i=>`<span>${i}</span>`).join('')}</a>`).join('')+(parts.now?'<i>I\'m here now</i>':'');
const roadStart=0;
const tags=[...names.querySelectorAll('a')], here=names.querySelector('i');
let queue=Promise.resolve();
const measure=()=>{vw=stage.clientWidth;wide=vw>=800;root.classList.toggle('still',still);dpr=Math.min(3,window.devicePixelRatio||1);
  const hd=wide?24:78;if(still)stage.style.height=Math.min(vw,620)*H/W+20+'px';
  vh=still?stage.clientHeight:Math.min(innerHeight,stage.clientHeight||innerHeight);
  const ch=stage.clientHeight||vh;cv.width=Math.round(vw*dpr);cv.height=Math.round(ch*dpr);
  near=Math.max(1,Math.round((wide?clamp(vw/430,2.4,4):clamp(vw/190,1.8,3))*dpr))/dpr;
  far=still?Math.min(vw,620)/W:Math.min((vh-hd-8)/(H-16),vw/(W-60));
  at=secs.map(top);tall=secs.map(s=>s.offsetHeight);fin=top(end);
  const th=still?innerHeight*.8:ch,p=Math.max(near,Math.sqrt(vw*th/115000)),lw=Math.ceil(vw/p),lh=Math.ceil(th/p),key=lw+'x'+lh;
  if(key!==lowres){lowres=key;queue=queue.then(async()=>{if(key!==lowres)return;const l=await paintGate(lw,lh);if(key!==lowres)return;layers=l;scene=canvas(lw,lh);if(still){compose(0);cover.width=lw;cover.height=lh;cover.getContext('2d').drawImage(scene,0,0)}draw()})}
  veil=g.createRadialGradient(cv.width/2,cv.height*.42,Math.min(cv.width,cv.height)*.38,cv.width/2,cv.height*.45,Math.max(cv.width,cv.height)*.72);veil.addColorStop(0,'rgba(5,8,24,0)');veil.addColorStop(1,'rgba(5,8,24,.72)');
  sizes=tags.map(t=>[t.offsetWidth,t.offsetHeight]);draw()};
/* the opening: three layers sliding apart, with a few leaves coming loose */
const compose=y=>{const t=scene.getContext('2d'),w=scene.width,h=scene.height,q=y/vh;t.fillStyle='rgb(6,9,20)';t.fillRect(0,0,w,h);
  const sway=still?0:Math.round(Math.sin(tick*.11)*1.2);t.drawImage(layers[0],0,Math.round(-q*h*.05));t.drawImage(layers[1],0,Math.round(-q*h*.16));t.drawImage(layers[2],sway,Math.round(-q*h*.34));
  if(!still)for(const [a,b,v,o,s] of drops){const m=leafShapes[Math.min(3,s)],k=tick*v,X=Math.round(((a+k*.0016)%1.1)*w+Math.sin(k*.09+o)*5),Y=Math.round(((b+k*.0042)%1.1)*h*.95-q*h*.4),turn=Math.floor(k*.12+o)&3;m.forEach((l,j)=>{for(let i=0;i<l.length;i++)if(l[i]==='#'&&!(turn&1&&(i+j)%3===0)){const c=R.maple[clamp(3+(turn>>1)+(j<l.length/2?1:0)-(Y>h*.62?2:0),0,6)];t.fillStyle=`rgb(${c})`;t.fillRect(X+(turn===2?j:i),Y+(turn===2?i:j),1,1)}})}};
/* scroll position to a place on the road: each part's stretch is walked while its section passes */
const reach=()=>{const k=[];parts.forEach((p,i)=>{k.push([at[i]+(i?vh*.12:0),alongAt(p.rows.length?p.rows[0]+14:p.y0+50)]);if(i<parts.length-1)k.push([at[i]+tall[i]-vh*(p.ahead||secs[i+1]&&parts[i+1].ahead?.75:.55),p.heart?alongAt(p.heart-46):alongAt(p.rows.at(-1)+34)])});return k};
const roadAt=y=>{const k=reach();if(y<=k[0][0])return k[0][1];for(let i=1;i<k.length;i++)if(y<k[i][0]){const [a,b]=k[i-1],[c,d]=k[i];return mix(b,d,clamp((y-a)/(c-a)))}return k.at(-1)[1]};
const spot=q=>{const i=clamp(Math.floor(q),0,road0.length-2),f=clamp(q-i);return [mix(road0[i][0],road0[i+1][0],f),mix(road0[i][1],road0[i+1][1],f)]};
const draw=()=>{
  const y=scrollY, q=still?NOW:roadAt(y), [rx,ry]=spot(q), me=Math.min(q,NOW), [px,py]=spot(me);
  const from=at.at(-1)+vh*.55, z=still?1:ease(clamp((y-from)/(fin+vh*.4-from)));
  const s=near*Math.pow(far/near,z), w=z>=1?1:(1/near-1/s)/(1/near-1/far), hd=wide?24:78;
  const side=wide?.5:Math.min(.5,(W*far/2-26*far+4)/vw);
  const cx=mix(MID+(rx-MID)*.7,MID,w), cy=mix(ry-18,H/2,w), fx=vw*mix(wide?.68:.5,still?.5:wide?.42:side,z), fy=still?vh/2:mix(vh*(wide?.52:.36),hd+(vh-hd)/2,z);
  const tilt=.95*Math.sin(PI*z), hh=vh;
  /* screen position of a map point; the tilt leans the map back like a flight over it */
  const pos=(x,y)=>{const q=(y-cy)*s,d=1-tilt*q/hh,v=d>.12?q/d:1e5,k=s*(1+tilt*v/hh);return [fx+(x-cx)*k,fy+v,k]};
  const D=dpr, cw=cv.width, chh=cv.height, least=still?Math.max(1,far):Math.min(1,far*1.62);
  const veiled=still?0:1-clamp((y-vh*.62)/(vh*.38));
  g.setTransform(1,0,0,1,0,0);g.globalAlpha=1;
  if(veiled<1||!layers){g.fillStyle='rgb(8,12,28)';g.fillRect(0,0,cw,chh)}
  if(veiled<1&&ready){
    const ks=Math.max(s,1)*D;g.imageSmoothingEnabled=false;
    g.setTransform(ks,0,0,ks,Math.round((fx-cx*s*.8)*D),Math.round((fy-cy*s*.8)*D));g.fillStyle=tiles[still?0:(tick>>2)&3];
    const m=g.getTransform();g.fillRect(-m.e/ks-1,-m.f/ks-1,cw/ks+2,chh/ks+2);g.setTransform(1,0,0,1,0,0);
    g.imageSmoothingEnabled=s*D<1.6;g.imageSmoothingQuality='high';
    if(tilt<.02)g.drawImage(land,Math.round((fx-cx*s)*D),Math.round((fy-cy*s)*D),Math.round(W*s*D),Math.round(H*s*D));
    else{const st=Math.max(1,Math.round(2*D));for(let r=0;r<chh;r+=st){const v=(r+st/2)/D-fy,k=1+tilt*v/hh;if(k<.08)continue;const yy=cy+v/(s*k),sh=st/D/(s*k*k);if(yy<0||yy>H-1)continue;const sw=cw/D/(s*k),x0=cx-fx/(s*k);const a=Math.max(0,x0),b=Math.min(W,x0+sw);if(b<=a)continue;g.drawImage(land,a,yy,b-a,Math.min(sh,H-yy),(a-x0)*s*k*D,r,(b-a)*s*k*D,st)}}
    g.imageSmoothingEnabled=false;
    /* footprints */
    for(let k=roadStart+6,n=0;k<me-5;k+=5,n++){const [a,b]=road0[k],[X,Y,e]=pos(a,b);if(Y<-9||Y>vh+90)continue;const d=Math.max(1.4,1.5*e),o=(n&1?1.6:-1.6)*e;g.fillStyle=z>.5?'rgb(240,204,132)':'rgba(8,10,22,.6)';g.fillRect(Math.round((X-d/2+o)*D),Math.round((Y-d/2)*D),Math.round(d*D),Math.round(d*D))}
    const sprite=(im,x,y,ax,ay,min,flip)=>{const [X,Y,e]=pos(x,y);if(Y>vh+300||Y<-60)return;const k=Math.max(1,Math.round(Math.max(e,min)*D))/D,w2=im.width*k,h2=im.height*k,A=near4(X-ax*k),B=near4(Y-ay*k);if(A>vw||A+w2<0)return;if(flip){g.save();g.setTransform(-1,0,0,1,Math.round((A+w2)*D),0);g.drawImage(im,0,Math.round(B*D),Math.round(w2*D),Math.round(h2*D));g.restore()}else g.drawImage(im,Math.round(A*D),Math.round(B*D),Math.round(w2*D),Math.round(h2*D))};
    const resting=me>=NOW-1, ahead=spot(Math.min(me+14,NOW)), dir=ahead[0]<px, steep=Math.abs(ahead[0]-px)<10, step=resting?0:Math.floor(me/6)&1, set=resting||steep?walkers.front:walkers.side;
    const walk=()=>{const [X,Y,e]=pos(px,py),k=Math.max(e,least);g.fillStyle='rgba(5,8,22,.45)';g.fillRect(Math.round((X-6*k)*D),Math.round((Y-1.4*k)*D),Math.round(12*k*D),Math.round(2.6*k*D));sprite(set[step],px,py,9,25,least,!steep&&dir)};
    let shown=0;for(const m of marks){if(!shown&&py<m.y){walk();shown=1}sprite(m.im,m.x,m.y,m.ax,m.ay,m.big?Math.min(least,far*1.05):least)}if(!shown)walk();
    /* mist, thick in the forest and thin elsewhere */
    if(z<1&&!still)for(const c of wisps){const p=partAt(MID,c.y),k=s*1.3,e=Math.round(s*D)/D,X=fx+(c.x-cx+Math.sin(tick*.012+c.v)*14)*k,Y=fy+(c.y-cy)*k;g.globalAlpha=(p==='forest'?.5:p==='fog'?.6:p==='city'?.16:.3)*(1-clamp(z*1.5));if(g.globalAlpha>.01&&Y>-160&&Y<vh+160)g.drawImage(fog[c.v],Math.round((X-95*e)*D),Math.round((Y-23*e)*D),Math.round(190*e*D),Math.round(46*e*D))}g.globalAlpha=1;
    /* searchlights sweep the city */
    if(!still){const c=parts.find(p=>p.heart);if(c&&z<.98){g.globalCompositeOperation='lighter';for(const [a,b,v,o] of [[-120,-150,.021,0],[170,-40,.017,2],[-60,90,.025,4]]){const [X,Y,e]=pos(MID+a,c.heart+b-40);if(Y<-300*e||Y>vh+300*e)continue;const th=-PI/2+Math.sin(tick*v+o)*.9,l=230*e;for(const [wd,al] of [[.13,.05],[.07,.06]]){const f=g.createRadialGradient(X*D,Y*D,0,X*D,Y*D,l*D);f.addColorStop(0,`rgba(255,214,150,${al*2*(1-z)})`);f.addColorStop(1,'rgba(255,214,150,0)');g.fillStyle=f;g.beginPath();g.moveTo(X*D,Y*D);g.lineTo((X+Math.cos(th-wd)*l)*D,(Y+Math.sin(th-wd)*l)*D);g.lineTo((X+Math.cos(th+wd)*l)*D,(Y+Math.sin(th+wd)*l)*D);g.fill()}}g.globalCompositeOperation='source-over'}}
    /* pale lights wander between the trees */
    glints.forEach(([a,b,o,v])=>{const k=still?0:tick*v*.05,[X,Y,e]=pos(a+Math.sin(k+o)*13,b+Math.cos(k*1.4+o)*7-6);if(Y<-20||Y>vh+20)return;const u=Math.max(1,Math.round(Math.max(e,.5)*D)),lit=.55+.45*Math.sin(k*2+o);const dot=(r,c,al)=>{g.globalAlpha=al;g.fillStyle=c;for(let j=-r;j<=r;j++){const w=Math.round(Math.sqrt(r*r-j*j));g.fillRect(Math.round(X*D)-w*u,Math.round(Y*D)+j*u,(w*2+1)*u,u)}};dot(5,'rgb(40,150,160)',.16*lit);dot(3,'rgb(90,210,214)',.26*lit);dot(1,'rgb(226,255,248)',.5+.5*lit)});g.globalAlpha=1;
    g.globalAlpha=1-z*.92;g.fillStyle=veil;g.fillRect(0,0,cw,chh);g.globalAlpha=1;
    /* snow over the mountain and the road ahead, embers over the city */
    if(!still){const e=Math.max(1,Math.round(mix(near,Math.max(1,near*.5),z)*D));for(const [a,b,v,o] of flakes){let X=(a*vw+tick*v*.9+Math.sin(tick*.07+o)*9)%vw,Y=((b*vh+tick*v*3.4-y*.5*v)%vh+vh)%vh;const p=partAt(cx+(X-fx)/s,cy+(Y-fy)/s);if(p==='forest')continue;if(p==='city'){if(o>3.4)continue;Y=((b*vh-tick*v*2.6-y*.8*v)%vh+vh)%vh;if(partAt(cx+(X-fx)/s,cy+(Y-fy)/s)!=='city')continue;g.fillStyle=(tick+Math.floor(o*9))%7<2?'rgb(255,206,120)':'rgb(214,92,42)'}else g.fillStyle=v>1?'rgb(214,226,238)':'rgb(130,152,186)';const k=v>1.15?e*2:e;g.fillRect(Math.round(X*D/e)*e,Math.round(Y*D/e)*e,k,k)}}
  }
  /* the painting breaks into larger pixels and gives way to the map */
  if(veiled>0&&layers&&!still){compose(y);const m=clamp((y-vh*.3)/(vh*.6)),q=Math.pow(2,Math.floor(m*6.99)*.75),sw=scene.width,sh=scene.height;g.globalAlpha=veiled;g.imageSmoothingEnabled=false;
    if(q<=1)g.drawImage(scene,0,0,cw,chh);
    else{const tw=Math.max(3,Math.ceil(sw/q)),th=Math.max(3,Math.ceil(sh/q));if(tiny.width<tw||tiny.height<th){tiny.width=Math.max(tiny.width,tw);tiny.height=Math.max(tiny.height,th)}const c=tiny.getContext('2d');c.imageSmoothingEnabled=true;c.drawImage(scene,0,0,tw,th);g.drawImage(tiny,0,0,tw,th,0,0,tw*q*cw/sw,th*q*chh/sh)}
    g.globalAlpha=1}
  if(!still){words.style.opacity=1-clamp((y-vh*.12)/(vh*.3));words.style.pointerEvents=y>vh*.3?'none':'';
   }
  const lab=clamp((z-.86)/.14);names.style.visibility=lab>0?'visible':'hidden';names.style.opacity=lab;
  if(lab>0){const left=pos(W-34,0)[0];let floor=hd-10;tags.forEach((e,k)=>{const p=parts[k],Y=pos(0,(p.y0+p.y1)/2)[1],a=clamp(Y-sizes[k][1]/2,floor,vh-sizes[k][1]-8);floor=a+sizes[k][1]+8;e.style.transform=`translate(${Math.round(Math.min(left+(wide?44:0),vw-sizes[k][0]-8))}px,${Math.round(a)}px)`});
    if(here){const [X,Y]=pos(...parts.now);here.style.transform=`translate(${Math.round(X)}px,${Math.round(Y-25*least-here.offsetHeight-3)}px) translateX(-50%)`}}
  const back=z>.6;if(skip.back!==back){skip.back=back;skip.textContent=back?'Back to the start':'See the whole map'}};
let due=0; const ask=()=>{if(!due)due=requestAnimationFrame(()=>{due=0;draw()})};
addEventListener('scroll',ask,{passive:true});
let wid=0,hei=0; addEventListener('resize',()=>{if(innerWidth!==wid||Math.abs(innerHeight-hei)>140){wid=innerWidth;hei=innerHeight;measure()}});
skip.addEventListener('click',e=>{e.preventDefault();scrollTo(0,skip.back?0:fin+vh*.6)});
names.addEventListener('click',e=>{const a=e.target.closest('a');if(a){e.preventDefault();const k=tags.indexOf(a);scrollTo(0,at[k]);secs[k].querySelector('h2').focus({preventScroll:true})}});
matchMedia('(prefers-reduced-motion: reduce)').addEventListener?.('change',e=>{still=e.matches;stage.style.height='';words.style.opacity='';lowres='';measure()});
wid=innerWidth;hei=innerHeight;measure();addEventListener('load',measure);document.fonts?.ready.then(measure);
queue=queue.then(build).then(()=>{draw();root.dataset.ready=1});
setInterval(()=>{if(!still&&!document.hidden&&scrollY<fin+vh*2.4){tick++;ask()}},100);
