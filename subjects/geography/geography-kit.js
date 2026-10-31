(function(){
'use strict';

/* ---------- calibrated hydro model (shared by lesson panel and scene) ---------- */
window.HydroModel=(function(){
  const S0=65,W0=.7,E0=45.5,C=3.0;
  let S=S0;
  const clamp=(v,a,b)=>Math.min(b,Math.max(a,Number.isFinite(+v)?+v:a));
  const wOf=v=>.5+clamp(v.wind,0,10)/20;
  const eOf=v=>E0*(clamp(v.sun,0,100)/70)*(clamp(v.humidity,0,100)/65);
  function sample(v){
    const w=wOf(v),P=Math.max(0,S*w),perm=clamp(v.permeability,0,100)/100;
    return {S,E:eOf(v),P,w,infiltration:P*perm,runoff:P*(1-perm)};
  }
  function step(dt,v,active){
    if(active&&Number.isFinite(dt)&&dt>0){
      const w=wOf(v),P=S*w,E=eOf(v);
      S=Math.max(0,S+(E-P)*dt/C);
    }
    return sample(v);
  }
  function reset(){S=S0;return sample({sun:70,humidity:65,wind:4,permeability:35});}
  return {S0,E0,C,sample,step,reset,get S(){return S;}};
})();

/* ---------- noise / textures ---------- */
function mulberry32(a){return function(){a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return ((t^t>>>14)>>>0)/4294967296;};}
function h2(x,y,seed){
  let n=Math.imul(x,374761393)+Math.imul(y,668265263)+Math.imul(seed,1442695041);
  n=Math.imul(n^(n>>>13),1274126177);n^=n>>>16;return (n>>>0)/4294967296;
}
function vnoise(x,y,seed){
  const xi=Math.floor(x),yi=Math.floor(y),xf=x-xi,yf=y-yi,u=xf*xf*(3-2*xf),v=yf*yf*(3-2*yf);
  const a=h2(xi,yi,seed),b=h2(xi+1,yi,seed),c=h2(xi,yi+1,seed),d=h2(xi+1,yi+1,seed);
  return a+(b-a)*u+(c-a)*v+(a-b-c+d)*u*v;
}
function fbm(x,y,oct,seed){let v=0,a=.5,f=1;for(let i=0;i<oct;i++){v+=a*vnoise(x*f,y*f,seed+i*31);f*=2;a*=.5;}return v;}
function clamp(v,a,b){return Math.min(b,Math.max(a,v));}
function smoothstep(a,b,v){const t=clamp((v-a)/(b-a),0,1);return t*t*(3-2*t);}

function makeTex(T,size,painter,opts){
  opts=opts||{};
  const data=new Uint8Array(size*size*4);
  const tool={size,data,
    px(x,y,r,g,b,a){
      if(x<0||y<0||x>=size||y>=size)return;const i=(y*size+x)*4;
      data[i]=clamp(r,0,255);data[i+1]=clamp(g,0,255);data[i+2]=clamp(b,0,255);data[i+3]=a===undefined?255:clamp(a,0,255);
    },
    disc(cx,cy,rad,r,g,b,a,soft){
      const x0=Math.max(0,Math.floor(cx-rad-1)),x1=Math.min(size-1,Math.ceil(cx+rad+1)),y0=Math.max(0,Math.floor(cy-rad-1)),y1=Math.min(size-1,Math.ceil(cy+rad+1));
      for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){
        const dx=x-cx,dy=y-cy,d=Math.sqrt(dx*dx+dy*dy);
        let al=(a===undefined?255:a);
        if(soft)al*=clamp((rad-d)/Math.max(1,soft),0,1);
        else if(d>rad)continue;
        if(al>.5)tool.px(x,y,r,g,b,al);
      }
    }
  };
  painter(tool,size);
  const tex=new T.DataTexture(data,size,size,T.RGBAFormat);
  tex.wrapS=tex.wrapT=opts.repeat===false?T.ClampToEdgeWrapping:T.MirroredRepeatWrapping;
  tex.magFilter=T.LinearFilter;tex.minFilter=T.LinearMipmapLinearFilter;tex.generateMipmaps=true;
  tex.colorSpace=opts.srgb===false?T.NoColorSpace:T.SRGBColorSpace;
  if(opts.repeat)tex.repeat.set(opts.repeat[0],opts.repeat[1]);
  tex.anisotropy=8;tex.needsUpdate=true;
  return tex;
}

function buildTextures(T){
  const tex={};
  tex.detail=makeTex(T,256,(t,s)=>{
    for(let y=0;y<s;y++)for(let x=0;x<s;x++){
      const n=fbm(x*.09,y*.09,4,7),grain=vnoise(x*.9,y*.9,19);
      const v=196+n*50+grain*14;
      t.px(x,y,v,v*.995,v*.965);
    }
    const rnd=mulberry32(31);
    for(let i=0;i<520;i++){const x=rnd()*s,y=rnd()*s,r=rnd()*2+.5;t.disc(x,y,r,120,116,102,55,1.5);}
    for(let i=0;i<260;i++){const x=rnd()*s,y=rnd()*s;t.px(x,y,242,240,228,110);}
  });
  tex.detailBump=makeTex(T,256,(t,s)=>{
    for(let y=0;y<s;y++)for(let x=0;x<s;x++){
      const n=fbm(x*.11,y*.11,4,7)*.65+vnoise(x*1.4,y*1.4,23)*.35;
      const v=90+n*130;t.px(x,y,v,v,v);
    }
  },{srgb:false});
  tex.soil=makeTex(T,256,(t,s)=>{
    for(let y=0;y<s;y++)for(let x=0;x<s;x++){
      const n=fbm(x*.05,y*.05,4,3),m=vnoise(x*.35,y*.35,9);
      t.px(x,y,78+n*30+m*10,60+n*24+m*8,42+n*16+m*6);
    }
    const rnd=mulberry32(5);
    for(let i=0;i<150;i++){const x=rnd()*s,y=rnd()*s,r=rnd()*2.4+.5;t.disc(x,y,r,112,94,68,150,1.2);}
    for(let i=0;i<10;i++){const x=rnd()*s,y=rnd()*s;for(let k=0;k<44;k++){const xx=x+Math.sin(k*.6+i)*5,yy=y+k*1.8;t.px(xx,yy,38,30,21,130);}}
  });
  tex.loam=makeTex(T,256,(t,s)=>{
    for(let y=0;y<s;y++)for(let x=0;x<s;x++){
      const n=fbm(x*.06,y*.08,4,12),m=vnoise(x*.6,y*.6,2);
      t.px(x,y,120+n*34+m*8,97+n*28+m*7,67+n*20+m*5);
    }
    const rnd=mulberry32(8);
    for(let i=0;i<90;i++){const x=rnd()*s,y=rnd()*s,r=rnd()*2+.4;t.disc(x,y,r,158,140,105,120,1);}
  });
  tex.gravel=makeTex(T,256,(t,s)=>{
    for(let y=0;y<s;y++)for(let x=0;x<s;x++){
      const n=fbm(x*.07,y*.07,4,21);t.px(x,y,128+n*34,120+n*30,98+n*24);
    }
    const rnd=mulberry32(14);
    for(let i=0;i<420;i++){
      const x=rnd()*s,y=rnd()*s,r=1.5+rnd()*4.5,g=150+rnd()*55;
      t.disc(x+r* .6,y+r*.8,r*1.05,48,44,36,120,1.5);
      t.disc(x,y,r,g,g*.96,g*.82,235,1.4);
      t.disc(x-r*.3,y-r*.35,r*.4,Math.min(255,g+28),Math.min(255,g+26),Math.min(255,g+18),180,1);
    }
  });
  tex.clay=makeTex(T,256,(t,s)=>{
    for(let y=0;y<s;y++)for(let x=0;x<s;x++){
      const band=Math.sin(y*.14+fbm(x*.02,y*.03,3,4)*7)*4;
      const n=fbm(x*.05,y*.12,4,17);
      t.px(x,y,122+band+n*22,112+band+n*20,96+band+n*16);
    }
    const rnd=mulberry32(44);
    for(let i=0;i<26;i++){const y=rnd()*s;for(let x=0;x<s;x+=2)t.px(x,y+Math.sin(x*.05+i)*2,70,64,54,110);}
    for(let i=0;i<70;i++){const x=rnd()*s,y=rnd()*s;t.px(x,y,88,80,68,120);}
  });
  tex.rock=makeTex(T,256,(t,s)=>{
    for(let y=0;y<s;y++)for(let x=0;x<s;x++){
      const strata=Math.sin((y+x*.42)*.11+fbm(x*.03,y*.03,3,6)*4)*5;
      const n=fbm(x*.07,y*.05,4,29);
      t.px(x,y,112+strata+n*28,106+strata+n*26,94+strata+n*22);
    }
    const rnd=mulberry32(66);
    for(let i=0;i<10;i++){const x=rnd()*s,y=rnd()*s;for(let k=0;k<14;k++){const xx=x+Math.cos(i+k*.2)*k*2,yy=y+k*2.6;t.px(xx,yy,62,58,52,70);}}
    for(let i=0;i<130;i++){const x=rnd()*s,y=rnd()*s;t.px(x,y,180,176,164,60);}
  });
  tex.bedrock=makeTex(T,256,(t,s)=>{
    for(let y=0;y<s;y++)for(let x=0;x<s;x++){
      const band=Math.sin(y*.09+x*.26+fbm(x*.04,y*.04,3,9)*5)*7;
      const n=fbm(x*.06,y*.06,5,37);
      t.px(x,y,86+band+n*26,82+band+n*24,74+band+n*20);
    }
    const rnd=mulberry32(77);
    for(let i=0;i<220;i++){const x=rnd()*s,y=rnd()*s;t.px(x,y,170+rnd()*50,166+rnd()*46,150+rnd()*40,80+rnd()*70);}
    for(let i=0;i<8;i++){const x=rnd()*s,y=rnd()*s;for(let k=0;k<22;k++){t.px(x+k*1.3,y+Math.sin(k*.3+i)*3,56,52,46,65);}}
  });
  tex.sand=makeTex(T,256,(t,s)=>{
    for(let y=0;y<s;y++)for(let x=0;x<s;x++){
      const ripple=Math.sin(x*.09+Math.sin(y*.02)*2)*7;
      const n=fbm(x*.3,y*.3,3,13)+vnoise(x*1.7,y*1.7,3)*.35;
      t.px(x,y,208+ripple+n*26,194+ripple+n*24,162+ripple+n*20);
    }
  });
  tex.snow=makeTex(T,256,(t,s)=>{
    for(let y=0;y<s;y++)for(let x=0;x<s;x++){
      const n=fbm(x*.06,y*.06,4,55);const v=222+n*26;
      t.px(x,y,v,v+2,Math.min(255,v+8));
    }
    const rnd=mulberry32(88);for(let i=0;i<160;i++){const x=rnd()*s,y=rnd()*s;t.px(x,y,255,255,255,180);}
  });
  tex.grass=makeTex(T,256,(t,s)=>{
    const rnd=mulberry32(4);
    for(let y=0;y<s;y++)for(let x=0;x<s;x++){
      const n=fbm(x*.08,y*.08,3,33);t.px(x,y,94+n*32,124+n*30,68+n*22);
    }
    for(let i=0;i<1400;i++){
      const x=rnd()*s,y=rnd()*s,len=2+rnd()*7;
      const g=110+rnd()*60;
      for(let k=0;k<len;k++)t.px(x+k*.2,y-k,70+rnd()*26,g,50+rnd()*20,180);
    }
    for(let i=0;i<40;i++){const x=rnd()*s,y=rnd()*s;t.disc(x,y,1.3,220,200,110,150);}
  });
  tex.bark=makeTex(T,256,(t,s)=>{
    for(let y=0;y<s;y++)for(let x=0;x<s;x++){
      const ridge=Math.sin(x*.5+fbm(x*.03,y*.05,3,3)*6)*16;
      const n=fbm(x*.3,y*.05,3,5);
      t.px(x,y,84+ridge+n*20,65+ridge+n*16,48+ridge+n*12);
    }
    for(let i=0;i<26;i++){const x=(i%7)*36+8;for(let y=0;y<s;y+=2)t.px(x+Math.sin(y*.1+i)*3,y,38,29,21,120);}
  });
  tex.leaf=makeTex(T,256,(t,s)=>{
    const rnd=mulberry32(21);
    for(let y=0;y<s;y++)for(let x=0;x<s;x++){
      const n=fbm(x*.06,y*.06,4,61);t.px(x,y,58+n*40,96+n*46,48+n*30);
    }
    for(let i=0;i<520;i++){const x=rnd()*s,y=rnd()*s,r=2+rnd()*5;t.disc(x,y,r,48+rnd()*40,110+rnd()*50,44+rnd()*30,150,1.5);}
    for(let i=0;i<80;i++){const x=rnd()*s,y=rnd()*s;t.disc(x,y,1.4,190,206,120,110,1);}
  });
  tex.foam=makeTex(T,128,(t,s)=>{
    const rnd=mulberry32(9);
    for(let y=0;y<s;y++)for(let x=0;x<s;x++)t.px(x,y,255,255,255,0);
    for(let i=0;i<110;i++){const x=rnd()*s,y=rnd()*s,r=2+rnd()*8;t.disc(x,y,r,255,255,255,70+rnd()*120,r*.8);}
    for(let i=0;i<46;i++){const x=rnd()*s,y=rnd()*s,r=1+rnd()*3;t.disc(x,y,r,255,255,255,190,1);}
  },{repeat:false});
  tex.puff=makeTex(T,128,(t,s)=>{
    for(let y=0;y<s;y++)for(let x=0;x<s;x++){
      const u=x/s-.5,v=y/s-.5,d=Math.sqrt(u*u+v*v)*2;
      const n=fbm(x*.06,y*.06,4,71);
      let a=clamp((1-d*1.05+n*.3)*1.4,0,1);
      a=Math.pow(a,1.35);
      const c=230+n*25;
      t.px(x,y,c,c,c,a*230);
    }
  },{repeat:false});
  tex.glow=makeTex(T,128,(t,s)=>{
    for(let y=0;y<s;y++)for(let x=0;x<s;x++){
      const u=x/s-.5,v=y/s-.5,d=Math.min(1,Math.sqrt(u*u+v*v)*2.2);
      const a=Math.pow(1-d,2.4);t.px(x,y,255,255,255,a*255);
    }
  },{repeat:false});
  tex.streak=makeTex(T,64,(t,s)=>{
    for(let y=0;y<s;y++)for(let x=0;x<s;x++){
      const u=Math.abs(x/s-.5)*2,v=y/s;const a=Math.pow(Math.max(0,1-u*3.1),1.7)*smoothstep(0,.10,v)*smoothstep(1,.55,v);
      t.px(x,y,255,255,255,a*255);
    }
  },{repeat:false});
  tex.ring=makeTex(T,128,(t,s)=>{
    for(let y=0;y<s;y++)for(let x=0;x<s;x++){
      const u=x/s-.5,v=y/s-.5,d=Math.sqrt(u*u+v*v)*2;
      const a=Math.max(0,1-Math.abs(d-.62)/.10)*.85;t.px(x,y,255,255,255,a*255);
    }
  },{repeat:false});
  tex.dash=makeTex(T,64,(t,s)=>{
    for(let y=0;y<s;y++)for(let x=0;x<s;x++){
      const u=x/s;const a=(u<.52?1:0)* (1-Math.abs(y/s-.5)*1.6);
      t.px(x,y,255,255,255,clamp(a,0,1)*255);
    }
  });
  tex.field=makeTex(T,256,(t,s)=>{
    for(let y=0;y<s;y++)for(let x=0;x<s;x++){
      const row=Math.sin(x*.42)*.5+.5;const n=fbm(x*.12,y*.12,3,91);
      t.px(x,y,92+n*30+row*12,108+n*34+row*22,58+n*20+row*8);
    }
    for(let x=0;x<s;x+=16){for(let y=0;y<s;y++){t.px(x,y,70,88,44,120);t.px(x+1,y,80,98,50,120);}}
  });
  tex.roof=makeTex(T,128,(t,s)=>{
    for(let y=0;y<s;y++)for(let x=0;x<s;x++){
      const row=Math.floor(y/12),off=(row%2)*8;
      const tile=Math.floor((x+off)/16);
      const mortar=((y%12)<2)||(((x+off)%16)<2);
      const n=fbm(x*.2,y*.2,3,101);
      if(mortar)t.px(x,y,92+n*20,64+n*16,48+n*12);
      else t.px(x,y,162+n*26,96+n*22,66+n*18);
    }
  },{repeat:false});
  tex.wall=makeTex(T,128,(t,s)=>{
    for(let y=0;y<s;y++)for(let x=0;x<s;x++){
      const n=fbm(x*.08,y*.08,4,111);t.px(x,y,214+n*26,204+n*24,184+n*20);
    }
    const rnd=mulberry32(112);for(let i=0;i<60;i++){const x=rnd()*s,y=rnd()*s;t.disc(x,y,1+rnd()*2,188,178,158,110,1);}
  },{repeat:false});
  tex.plank=makeTex(T,128,(t,s)=>{
    for(let y=0;y<s;y++)for(let x=0;x<s;x++){
      const grain=Math.sin(y*.36+fbm(x*.05,y*.1,2,121)*4)*9;
      const n=fbm(x*.2,y*.2,2,122);t.px(x,y,128+grain+n*22,100+grain+n*18,72+grain+n*14);
    }
  });
  tex.road=makeTex(T,128,(t,s)=>{
    for(let y=0;y<s;y++)for(let x=0;x<s;x++){const n=fbm(x*.2,y*.2,4,131);t.px(x,y,126+n*34,120+n*30,108+n*26);}
    const rnd=mulberry32(132);for(let i=0;i<130;i++){const x=rnd()*s,y=rnd()*s;t.disc(x,y,1+rnd()*2,160,154,140,120,1);}
  });
  tex.cuts=makeTex(T,64,(t,s)=>{
    for(let y=0;y<s;y++)for(let x=0;x<s;x++){const v=fbm(x*.2,y*.2,3,141)*255;t.px(x,y,v*.7,v*.7,v*.65);}
  });
  tex.waterNormal=makeTex(T,256,(t,s)=>{
    const hgt=(x,y)=>fbm(x*.052,y*.052,4,161)+.45*fbm(x*.17,y*.17,3,163);
    for(let y=0;y<s;y++)for(let x=0;x<s;x++){
      const dx=(hgt(x+2,y)-hgt(x-2,y)),dz=(hgt(x,y+2)-hgt(x,y-2));
      let nx=-dx*18,nz=-dz*18,ny=1;const len=Math.sqrt(nx*nx+ny*ny+nz*nz);
      nx/=len;ny/=len;nz/=len;
      t.px(x,y,(nx*.5+.5)*255,(ny*.5+.5)*255,(nz*.5+.5)*255);
    }
  },{srgb:false});
  return tex;
}

function createMaterials(T,tex){
  const std=(o)=>new T.MeshStandardMaterial(Object.assign({roughness:.94,metalness:0},o));
  const M={};
  M.terrain=new T.MeshStandardMaterial({map:tex.detail,bumpMap:tex.detailBump,bumpScale:.16,vertexColors:true,roughness:.96,metalness:0,envMapIntensity:.35});
  M.strata=[
    std({map:tex.soil,roughness:.99,bumpMap:tex.soil,bumpScale:.22}),
    std({map:tex.loam,roughness:.98,bumpMap:tex.loam,bumpScale:.2}),
    std({map:tex.gravel,roughness:.95,bumpMap:tex.gravel,bumpScale:.24}),
    std({map:tex.clay,roughness:.99,bumpMap:tex.clay,bumpScale:.18}),
    std({map:tex.rock,roughness:.97,bumpMap:tex.rock,bumpScale:.22}),
    std({map:tex.bedrock,roughness:.98,bumpMap:tex.bedrock,bumpScale:.26})
  ];
  M.aquifer=new T.MeshBasicMaterial({color:0x2f87a8,transparent:true,opacity:.24,blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide});
  M.sand=std({map:tex.sand,roughness:.98});
  M.snow=std({map:tex.snow,roughness:.7});
  M.bark=std({map:tex.bark,roughness:.95});
  M.leaf=std({map:tex.leaf,roughness:.9});
  M.grass=std({map:tex.grass,roughness:.95});
  M.reed=std({map:tex.grass,color:0xb7ad62,roughness:.9,side:T.DoubleSide});
  M.rock=std({map:tex.rock,roughness:.96,color:0xb8b2a4});
  M.foam=new T.MeshBasicMaterial({map:tex.foam,transparent:true,opacity:.7,depthWrite:false,color:0xf4fbff,side:T.DoubleSide});
  M.wall=std({map:tex.wall,roughness:.9,color:0xf3ead8});
  M.roof=std({map:tex.roof,roughness:.85,color:0xd8b08a});
  M.plank=std({map:tex.plank,roughness:.9,color:0xc9b08a});
  M.road=new T.MeshStandardMaterial({map:tex.road,roughness:1,color:0xc9c2b2});
  M.field=std({map:tex.field,roughness:.98,color:0xb9c68e});
  M.snowPeak=std({map:tex.snow,roughness:.75,color:0xe9f1f4});
  M.window=new T.MeshBasicMaterial({color:0x1f3442});
  M.lineWarm=new T.LineBasicMaterial({color:0xf0dfb4,transparent:true,opacity:.55});
  M.lineSoft=new T.LineBasicMaterial({color:0x9fb4b0,transparent:true,opacity:.35});
  return M;
}

/* ---------- generic geometry helpers ---------- */
function createKit(ctx){
  const T=ctx.THREE,root=ctx.root,scene=ctx.scene;
  const tex=buildTextures(T),M=createMaterials(T,tex);
  const geoCache=new Map();
  function group(parent,name){const g=new T.Group();if(name)g.name=name;parent.add(g);return g;}
  function mesh(parent,g,m,x,y,z){const o=new T.Mesh(g,m);o.position.set(x||0,y||0,z||0);o.castShadow=true;o.receiveShadow=true;parent.add(o);return o;}
  function box(parent,x,y,z,w,h,d,m,rotY){
    const key='b'+w+'|'+h+'|'+d;let g=geoCache.get(key);if(!g){g=new T.BoxGeometry(w,h,d);geoCache.set(key,g);}
    const o=mesh(parent,g,m,x,y,z);if(rotY)o.rotation.y=rotY;return o;
  }
  function sphere(parent,x,y,z,r,m,scale){const g=new T.SphereGeometry(r,18,14);const o=mesh(parent,g,m,x,y,z);if(scale)o.scale.set(scale[0],scale[1],scale[2]);return o;}
  function cyl(parent,x,y,z,rt,rb,h,m,seg){const g=new T.CylinderGeometry(rt,rb,h,seg||10);const o=mesh(parent,g,m,x,y,z);return o;}
  function line(parent,pts,mat){const g=new T.BufferGeometry().setFromPoints(pts.map(p=>new T.Vector3(p[0],p[1],p[2])));const l=new T.Line(g,mat);parent.add(l);return l;}
  function polyline(parent,pts,color,opacity){
    const g=new T.BufferGeometry().setFromPoints(pts.map(p=>new T.Vector3(p[0],p[1],p[2])));
    const m=new T.LineBasicMaterial({color:color||0xffffff,transparent:true,opacity:opacity===undefined?.8:opacity});
    const l=new T.Line(g,m);parent.add(l);return l;
  }
  function curve(points,closed){return new T.CatmullRomCurve3(points.map(p=>new T.Vector3(p[0],p[1],p[2])),!!closed,'catmullrom',.35);}
  function tube(parent,cv,radius,material,segments,radial){
    const g=new T.TubeGeometry(cv,segments||80,radius||.1,radial||6,false);
    const o=new T.Mesh(g,material);parent.add(o);return o;
  }
  function targets(list){return list.map(t=>Array.isArray(t)?{target:[t[0],t[1],t[2]],distance:t[3],azimuth:t[4],polar:t[5]}:t);}
  return {T,root,scene,tex,M,group,mesh,box,sphere,cyl,line,polyline,curve,tube,targets,geoCache,
    clamp,smoothstep,noise:{fbm,vnoise,mulberry32},
    stdMat:o=>new T.MeshStandardMaterial(Object.assign({roughness:.94,metalness:0},o))};
}

window.createSkyEnvironment=function(T,renderer){
  const w=192,h=96,data=new Uint8Array(w*h*4);
  const sun=new T.Vector3(-.62,.57,.54).normalize();
  const zen=new T.Color(0x6fa6ca),hor=new T.Color(0xe8e6d6),gnd=new T.Color(0x8b8d78),warm=new T.Color(0xffd9a3);
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
    const phi=(x/w)*Math.PI*2-Math.PI,th=(y/h)*Math.PI;
    const dx=Math.sin(th)*Math.cos(phi),dy=Math.cos(th),dz=Math.sin(th)*Math.sin(phi);
    const c=new T.Color();
    if(dy>=0)c.copy(hor).lerp(zen,Math.pow(dy,.55));else c.copy(gnd).lerp(hor,Math.max(0,1+dy*3.2));
    const sd=dx*sun.x+dy*sun.y+dz*sun.z;
    if(sd>0)c.lerp(warm,Math.pow(sd,12)*.5);
    const i=(y*w+x)*4;data[i]=c.r*255;data[i+1]=c.g*255;data[i+2]=c.b*255;data[i+3]=255;
  }
  const tex=new T.DataTexture(data,w,h,T.RGBAFormat);
  tex.mapping=T.EquirectangularReflectionMapping;tex.colorSpace=T.SRGBColorSpace;tex.needsUpdate=true;
  const pmrem=new T.PMREMGenerator(renderer);const target=pmrem.fromEquirectangular(tex);pmrem.dispose();tex.dispose();
  return target;
};

window.GeoKit={create:createKit,noise:{fbm,vnoise,mulberry32},clamp,smoothstep};
})();
