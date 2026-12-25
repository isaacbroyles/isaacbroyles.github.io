const clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)), mix=(a,b,t)=>a+(b-a)*t, ease=t=>t*t*(3-2*t), PI=Math.PI;
const canvas=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};
let seed=7; const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
const hex=c=>[parseInt(c.slice(0,2),16),parseInt(c.slice(2,4),16),parseInt(c.slice(4,6),16)];
/* Colour ramps, dark to light. Shadows lean blue, lights lean warm. */
const ramp=s=>s.split(' ').map(hex);
const R={stone:ramp('0d1120 1a2032 2b3347 414a5c 5b6370 7c828a a3a6a6'),snow:ramp('1b2745 2d3f66 476087 6884a8 90abc4 bccddb e4ecef'),
timber:ramp('0f0b12 201619 35231f 4e3326 684730 876342 a88659'),earth:ramp('13131b 221e21 352b27 4b3c30 63503b 7e6a4e 9c876a'),
moss:ramp('0c1419 142023 1e2e2b 2b4034 3c543d 536b4b 6f845d'),pine:ramp('070e17 0c1a21 12282b 1b3a38 2a5046 41694f 648464'),
maple:ramp('16080f 2d0f16 4e191b 742620 9d3a25 c45a31 e08d50'),verm:ramp('1a0a12 36101a 5a1a1c 84291f ad4028 cd6340 e39a70'),
slate:ramp('0a0f1d 131c31 1f2b48 2e3f61 435a7d 6280a0 8fabc0'),brass:ramp('1e1412 3b2718 60431f 87672d b1893f d6b362 f2dfa4'),
black:ramp('030308 08080f 100f18 1a1822 282530 3a3742 55525c'),lamp:ramp('5a2a16 94501f cc8432 f0bd5e fdeab0'),
sea:ramp('0a1122 0f192e 15233c 1e314f 2f4a69 58788f a3bcc8'),ice:ramp('12253f 1e3e5c 336180 558ca3 86b8c4 bfe0e2'),
sky:ramp('2a2f3a 4a4f5a 757883 a29fae c9c3d0 e9e3ec'),paper:ramp('2b221f 4d3f35 77654f a08c6b c4b28c e0d3b1'),blood:ramp('15080f 2d0d18 4c141f 701f27 94302f b54e42 d48468')};
const BAY=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5].map(v=>(v+.5)/16-.5), bay=(x,y)=>BAY[(y&3)*4+(x&3)];
const lat=[]; for(let i=0;i<4096;i++)lat.push(rnd());
const L=(x,y)=>lat[((x&63)+(y&63)*64)], noise=(x,y)=>{const i=Math.floor(x),j=Math.floor(y),u=ease(x-i),v=ease(y-j);return mix(mix(L(i,j),L(i+1,j),u),mix(L(i,j+1),L(i+1,j+1),u),v)};
const fbm=(x,y)=>.55*noise(x,y)+.3*noise(x*2.1+9,y*2.1+4)+.15*noise(x*4.3+2,y*4.3+7);
/* pick a ramp step for a brightness of 0 to 1, with a touch of dither at the joins */
const tone=(q,v,x,y,d=.45)=>q[clamp(Math.floor(v*q.length+bay(x,y)*d),0,q.length-1)];
const raster=(w,h)=>{const c=canvas(w,h),t=c.getContext('2d'),im=t.createImageData(w,h),D=im.data;return {c,t,w,h,D,set(x,y,q){x|=0;y|=0;if(x<0||y<0||x>=w||y>=h||!q)return;const i=(y*w+x)*4;D[i]=q[0];D[i+1]=q[1];D[i+2]=q[2];D[i+3]=255},has(x,y){return x>=0&&y>=0&&x<w&&y<h&&D[(y*w+x)*4+3]>0},flush(){t.putImageData(im,0,0);return c}}};
/* hand the page back every few milliseconds while the art is being drawn */
let since=0; const rest=()=>{const n=performance.now();if(!since)since=n;if(n-since<16)return;return new Promise(r=>setTimeout(()=>{since=performance.now();r()},0))};
