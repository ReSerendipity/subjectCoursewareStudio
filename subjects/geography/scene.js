(function(){
'use strict';
window.buildScene=function(ctx){
  const T=ctx.THREE,root=ctx.root,label=ctx.label,scene=ctx.scene,sun=ctx.sun,hemi=ctx.hemi;
  const K=window.GeoKit.create({THREE:T,root,scene});
  const {tex,M}=K;
  const clamp=K.clamp,smoothstep=K.smoothstep;
  const fbm=K.noise.fbm;
  const rnd=K.noise.mulberry32(20261031);

  const LAND_X0=-15.5,LAND_X1=38,Z0=-20,Z1=20,FRONT=20,BOTTOM=-14.5,SEA_X0=-80,SEA_X1=-13,SEA_Z_BACK=-120;

  /* ---------------- terrain ---------------- */
  function riverZ(x){return 3.4+1.5*Math.sin((x+12)*.30)+.7*Math.sin(x*.62+1.2);}
  function H(x,z){
    let base;
    if(x<-13)base=-.7+(x+15.5)*(.9/2.5);
    else base=.2+(x+13)*.10;
    const ridge=10.2*Math.exp(-Math.pow((x-11)/7.0,2))*(1-.12*Math.pow(z/20,2));
    const sec=3.1*Math.exp(-Math.pow((x-28)/6.2,2))*(1-.14*Math.pow(z/20,2));
    const und=.35*Math.sin(x*.36+1.1)*Math.cos(z*.23)+.16*Math.sin(x*.83+z*.51);
    const crag=.5*Math.sin(x*1.55+z*.55)*Math.exp(-Math.pow((x-11)/4.8,2))*(.5+.5*Math.sin(z*.9+1));
    let h=base+ridge+sec+und+crag;
    if(x>-16&&x<17.5){
      const env=smoothstep(-15.5,-13.5,x)*(1-smoothstep(14.5,17.5,x));
      h-=1.35*Math.exp(-Math.pow((z-riverZ(x))/1.8,2))*env;
    }
    const lx=(x+4.5)/4.6,lz=(z+9.5)/3.2;
    h-=1.15*Math.exp(-(lx*lx+lz*lz));
    const px=(x-30)/2.6,pz=(z+8.5)/2.0;
    h-=.85*Math.exp(-(px*px+pz*pz));
    return Math.max(-1.2,h);
  }
  function slopeAt(x,z){const dx=(H(x+.5,z)-H(x-.5,z)),dz=(H(x,z+.5)-H(x,z-.5));return Math.hypot(dx,dz);}
  function lakeLevel(cx,cz){return H(cx,cz)+(cx>20?.53:.71);}
  function makeSmoothedProfile(zFixed){
    const n=240,vals=[];
    for(let i=0;i<=n;i++)vals.push(H(LAND_X0+(LAND_X1-LAND_X0)*i/n,zFixed));
    const out=[];const win=16;
    for(let i=0;i<=n;i++){let s=0,c=0;for(let k=-win;k<=win;k++){const j=Math.min(n,Math.max(0,i+k));s+=vals[j];c++;}out.push(s/c);}
    return x=>{const t=(x-LAND_X0)/(LAND_X1-LAND_X0)*n,i=Math.floor(t),f=t-i;const a=out[Math.max(0,Math.min(n,i))],b=out[Math.max(0,Math.min(n,i+1))];return a+(b-a)*f;};
  }
  const smoothFront=makeSmoothedProfile(FRONT),smoothBack=makeSmoothedProfile(Z0);
  function layerTop(x,zFixed,d){
    const sm=zFixed>=-1?smoothFront:smoothBack,w=smoothstep(1.5,7.5,d)*.88;
    return (H(x,zFixed)*(1-w)+sm(x)*w)-d;
  }

  const SEGX=260,SEGZ=140;
  const terrainGeo=new T.PlaneGeometry(LAND_X1-LAND_X0,Z1-Z0,SEGX,SEGZ);
  terrainGeo.rotateX(-Math.PI/2);terrainGeo.translate((LAND_X0+LAND_X1)/2,0,0);
  const pos=terrainGeo.attributes.position,colors=[];
  const cGrassA=new T.Color(0x5a7a45),cGrassB=new T.Color(0x86985a),cDry=new T.Color(0xa5a063),
    cRock=new T.Color(0x8b8579),cRockB=new T.Color(0x625f58),cSand=new T.Color(0xd3c4a0),
    cSnow=new T.Color(0xe9eff2),cWet=new T.Color(0x3a5634),cDark=new T.Color(0x3e5834);
  for(let i=0;i<pos.count;i++){
    const x=pos.getX(i),z=pos.getZ(i),y=H(x,z);
    pos.setY(i,y);
    const n=fbm(x*.13,z*.13,3,201),n2=fbm(x*.42,z*.42,3,207),slope=slopeAt(x,z);
    let c;
    if(y>10.85&&slope<1.55)c=cSnow.clone().lerp(new T.Color(0xcfdae2),n*.35);
    else if(slope>1.32||y>9.4)c=cRock.clone().lerp(cRockB,n*.9);
    else if(x<-11.4)c=cSand.clone().lerp(new T.Color(0xc0af88),n*.5);
    else if(x>15.5)c=cDry.clone().lerp(new T.Color(0xb0a46a),n*.5).lerp(cGrassA,n2*.2);
    else c=cGrassA.clone().lerp(cGrassB,n*.9).lerp(cDark,n2*.35);
    if(x<17&&Math.abs(z-riverZ(x))<2.4)c.lerp(cWet,(1-Math.abs(z-riverZ(x))/2.4)*.55);
    if(y>6&&y<10.9&&slope>.75)c.lerp(cRock,.35+n*.2);
    const lakeA=(x+4.5)/4.9, lakeB=(z+9.5)/3.5,lakeC=(x-30)/3.2,lakeD=(z+8.5)/2.6;
    if(lakeA*lakeA+lakeB*lakeB<1.1||lakeC*lakeC+lakeD*lakeD<1.1)c.lerp(cSand,.55);
    colors.push(c.r,c.g,c.b);
  }
  terrainGeo.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  terrainGeo.computeVertexNormals();
  tex.detail.repeat.set(22,16);tex.detailBump.repeat.set(22,16);
  const terrain=new T.Mesh(terrainGeo,M.terrain);
  terrain.name='terrain';
  terrain.castShadow=true;terrain.receiveShadow=true;root.add(terrain);

  /* ---------------- layered strata (the cut face) ---------------- */
  M.strata.forEach(m=>{m.side=T.DoubleSide;m.envMapIntensity=.28;});
  [M.leaf,M.bark,M.rock,M.grass,M.reed,M.sand,M.snow].forEach(m=>{m.envMapIntensity=.3;m.bumpScale=m.bumpScale||0;});
  const bandMat=(m,color)=>{const c=m.clone();if(color)c.color=new T.Color(color);c.side=T.DoubleSide;c.envMapIntensity=.42;if(c.map)c.map.anisotropy=8;if(color)c.emissive=new T.Color(color).multiplyScalar(.13);return c;};
  const layers=[
    {d0:0,d1:.7,m:bandMat(M.strata[0],0xb8a07d)},
    {d0:.7,d1:1.8,m:bandMat(M.strata[1],0xbda477)},
    {d0:1.8,d1:3.0,m:bandMat(M.sand,0xcfc2a1)},
    {d0:3.0,d1:4.5,m:bandMat(M.strata[2],0xb7b19d)},
    {d0:4.5,d1:5.6,m:bandMat(M.strata[3],0xa8bcc0)},
    {d0:5.6,d1:7.2,m:bandMat(M.strata[4],0xa2a8a6)},
    {d0:7.2,d1:9.0,m:bandMat(M.strata[4],0xd0c4ab)},
    {d0:9.0,d1:12.0,m:bandMat(M.strata[5],0xb0aa9c)},
    {d0:12.0,d1:30,m:bandMat(M.strata[5],0x96998f)}
  ];
  const strataGroup=K.group(root,'strata');
  const UVD=.55,SPAN_X=(LAND_X1-LAND_X0)*UVD,SPAN_Z=(Z1-Z0)*UVD;
  function wallX(zFixed,d0,d1,mat,n){
    const P=[],U=[],I=[];n=n||190;const vs=(d1-d0)*UVD,off=(d0*3.77)%1,offv=(d1*1.31)%1;
    for(let i=0;i<=n;i++){
      const x=LAND_X0+(LAND_X1-LAND_X0)*i/n;
      const top=layerTop(x,zFixed,d0),bot=Math.max(layerTop(x,zFixed,d1),BOTTOM);
      P.push(x,top,zFixed,x,bot,zFixed);U.push(i/n*SPAN_X+off,offv,i/n*SPAN_X+off,vs+offv);
      if(i<n)I.push(i*2,i*2+1,i*2+2,i*2+1,i*2+3,i*2+2);
    }
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(P,3));
    g.setAttribute('uv',new T.Float32BufferAttribute(U,2));
    g.setIndex(I);g.computeVertexNormals();
    const o=new T.Mesh(g,mat);o.receiveShadow=true;strataGroup.add(o);return o;
  }
  function wallZ(xFixed,d0,d1,mat,n){
    const P=[],U=[],I=[];n=n||100;const vs=(d1-d0)*UVD,off=(d0*5.11)%1,offv=(d1*2.17)%1;
    for(let i=0;i<=n;i++){
      const z=Z0+(Z1-Z0)*i/n;
      const top=H(xFixed,z)-d0,bot=Math.max(H(xFixed,z)-d1,BOTTOM);
      P.push(xFixed,top,z,xFixed,bot,z);U.push(i/n*SPAN_Z+off,offv,i/n*SPAN_Z+off,vs+offv);
      if(i<n)I.push(i*2,i*2+1,i*2+2,i*2+1,i*2+3,i*2+2);
    }
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(P,3));
    g.setAttribute('uv',new T.Float32BufferAttribute(U,2));
    g.setIndex(I);g.computeVertexNormals();
    const o=new T.Mesh(g,mat);strataGroup.add(o);return o;
  }
  for(const L of layers){wallX(FRONT,L.d0,L.d1,L.m);wallX(Z0,L.d0,L.d1,L.m);wallZ(LAND_X0,L.d0,L.d1,L.m);wallZ(LAND_X1,L.d0,L.d1,L.m);}

  const rimPts=[];for(let i=0;i<=200;i++){const x=LAND_X0+(LAND_X1-LAND_X0)*i/200;rimPts.push([x,H(x,FRONT)+.02,FRONT+.04]);}
  K.tube(strataGroup,K.curve(rimPts),.035,new T.MeshBasicMaterial({color:0xffe3ae,transparent:true,opacity:.32}),160,4);

  const boundaryMats=[];
  for(const d of [.7,1.8,3.0,4.5,5.6,7.2,9.0,12.0]){
    const pts=[];for(let i=0;i<=200;i++){const x=LAND_X0+(LAND_X1-LAND_X0)*i/200;pts.push(new T.Vector3(x,layerTop(x,FRONT,d),FRONT+.06));}
    const g=new T.BufferGeometry().setFromPoints(pts);
    const m=new T.LineBasicMaterial({color:0xe8d6b0,transparent:true,opacity:.12});boundaryMats.push(m);
    const l=new T.Line(g,m);strataGroup.add(l);
  }

  // aquifer water band on the cut face
  const aquiferFace=wallX(FRONT+.07,3.2,4.3,M.aquifer);
  aquiferFace.renderOrder=2;
  const wtPts=[];for(let i=0;i<=200;i++){const x=LAND_X0+(LAND_X1-LAND_X0)*i/200;wtPts.push(new T.Vector3(x,layerTop(x,FRONT,3.2)+.03,FRONT+.12));}
  const wtMat=new T.LineDashedMaterial({color:0x8fe2ef,dashSize:.65,gapSize:.42,transparent:true,opacity:.9});
  const waterTable=new T.Line(new T.BufferGeometry().setFromPoints(wtPts),wtMat);
  waterTable.computeLineDistances();strataGroup.add(waterTable);

  /* ---------------- ocean ---------------- */
  function seabed(x){return -2.4-.09*(-13-x)+.35*Math.sin(x*.35);}
  const seabedCache={};
  function shoreX(z){
    if(seabedCache[z]!==undefined)return seabedCache[z];
    const zc=Math.max(Z0,Math.min(Z1,z));
    let a=-16,b=-10.5;
    for(let k=0;k<26;k++){const m=(a+b)/2;if(H(m,zc)<0)a=m;else b=m;}
    seabedCache[z]=(a+b)/2;return seabedCache[z];
  }
  const oceanGeo=new T.PlaneGeometry(SEA_X1-SEA_X0,Z1-SEA_Z_BACK,190,110);
  oceanGeo.rotateX(-Math.PI/2);oceanGeo.translate((SEA_X0+SEA_X1)/2,0,(SEA_Z_BACK+Z1)/2);
  const oPos=oceanGeo.attributes.position,shoreAttr=[];
  for(let i=0;i<oPos.count;i++){const x=oPos.getX(i),z=oPos.getZ(i);const sx=shoreX(z);shoreAttr.push(clamp(1-(sx-x)/6,0,1));}
  oceanGeo.setAttribute('aShore',new T.Float32BufferAttribute(shoreAttr,1));
  const oceanUniforms={
    uTime:{value:0},uWind:{value:4},uDim:{value:1},
    uNorm:{value:tex.waterNormal},uFoam:{value:tex.foam},
    uDeep:{value:new T.Color(0x06293c)},uShallow:{value:new T.Color(0x2c7c94)},
    uSkyTop:{value:new T.Color(0x6fa8ca)},uSkyHorizon:{value:new T.Color(0xe3e2d3)},
    uSunDir:{value:new T.Vector3(-.68,.62,.38).normalize()},
    uFogColor:{value:new T.Color(0xc8dee8)},uFogNear:{value:105},uFogFar:{value:330}
  };
  const oceanMat=new T.ShaderMaterial({
    uniforms:oceanUniforms,transparent:false,
    vertexShader:[
      'attribute float aShore;',
      'uniform float uTime;uniform float uWind;',
      'varying vec3 vWorld;varying float vShore;',
      'void main(){',
      '  vec3 p=position;',
      '  p.y+=0.035*sin(p.x*0.23+p.z*0.31+uTime*1.2)*(0.4+uWind*0.05);',
      '  vec4 wp=modelMatrix*vec4(p,1.0);vWorld=wp.xyz;vShore=aShore;',
      '  gl_Position=projectionMatrix*viewMatrix*wp;',
      '}'].join('\n'),
    fragmentShader:[
      'uniform float uTime;uniform float uWind;uniform float uDim;uniform vec3 uDeep;uniform vec3 uShallow;uniform vec3 uSkyTop;uniform vec3 uSkyHorizon;uniform vec3 uSunDir;',
      'uniform sampler2D uNorm;uniform sampler2D uFoam;',
      'uniform vec3 uFogColor;uniform float uFogNear;uniform float uFogFar;',
      'varying vec3 vWorld;varying float vShore;',
      'void main(){',
      '  float spd=0.006+0.0012*uWind;',
      '  vec2 uv1=vWorld.xz*0.055+vec2(uTime*spd,uTime*spd*0.7);',
      '  vec2 uv2=vWorld.xz*0.13-vec2(uTime*spd*1.5,uTime*spd*0.9);',
      '  vec3 n1=texture2D(uNorm,uv1).xyz*2.0-1.0;',
      '  vec3 n2=texture2D(uNorm,uv2).xyz*2.0-1.0;',
      '  vec3 N=normalize(vec3(n1.x+n2.x*0.55,1.9,n1.z+n2.z*0.55));',
      '  vec3 V=normalize(cameraPosition-vWorld);',
      '  float ndv=clamp(dot(N,V),0.0,1.0);',
      '  float fres=pow(1.0-ndv,4.0);',
      '  vec3 sky=mix(uSkyHorizon,uSkyTop,clamp(N.y*1.4,0.0,1.0));',
      '  vec3 body=mix(uDeep,uShallow,clamp(0.18+0.30*N.y+0.28*vShore,0.0,1.0));',
      '  vec3 col=mix(body,sky,0.14+0.55*fres);',
      '  vec3 R=reflect(-V,N);',
      '  float sunPath=pow(max(dot(R,uSunDir),0.0),10.0);',
      '  col+=vec3(1.0,0.86,0.60)*sunPath*0.30;',
      '  vec3 Hv=normalize(uSunDir+V);',
      '  float spec=pow(max(dot(N,Hv),0.0),320.0);',
      '  col+=vec3(1.0,0.93,0.78)*spec*1.4;',
      '  float whitecap=smoothstep(0.72,0.95,n1.x+n2.x*0.5);',
      '  col=mix(col,vec3(0.86,0.94,0.95),whitecap*0.06);',
      '  float foamTex=texture2D(uFoam,vWorld.xz*0.11+vec2(uTime*0.008,-uTime*0.005)).a;',
      '  float foam=smoothstep(0.52,0.90,vShore)*(0.25+0.55*foamTex);',
      '  col=mix(col,vec3(0.93,0.97,0.97),clamp(foam,0.0,0.7));',
      '  col=mix(col,col*vec3(0.50,0.62,0.74),(1.0-uDim)*0.85);',
      '  float dist=length(cameraPosition-vWorld);float fog=smoothstep(uFogNear,uFogFar,dist);',
      '  col=mix(col,uFogColor,fog*0.9);',
      '  gl_FragColor=vec4(col,1.0);',
      '}'].join('\n')
  });
  const ocean=new T.Mesh(oceanGeo,oceanMat);ocean.name='ocean';ocean.receiveShadow=false;root.add(ocean);

  const waterWallMat=new T.ShaderMaterial({
    uniforms:{uTime:{value:0},uDim:{value:1},uDeep:{value:new T.Color(0x082b3c)},uShallow:{value:new T.Color(0x2f89a5)}},
    transparent:true,depthWrite:false,side:T.DoubleSide,
    vertexShader:'varying vec3 vW;void main(){vec4 wp=modelMatrix*vec4(position,1.0);vW=wp.xyz;gl_Position=projectionMatrix*viewMatrix*wp;}',
    fragmentShader:[
      'uniform float uTime;uniform float uDim;uniform vec3 uDeep;uniform vec3 uShallow;varying vec3 vW;',
      'void main(){',
      '  float t=clamp((vW.y+6.5)/6.5,0.0,1.0);',
      '  vec3 col=mix(uDeep,uShallow,pow(t,0.65));',
      '  float caust=sin(vW.x*1.3+uTime*0.8+vW.y*2.2)*sin(vW.z*0.7-uTime*0.5);',
      '  col+=vec3(0.08,0.18,0.2)*max(0.0,caust)*0.3;',
      '  col=mix(col,col*vec3(0.6,0.72,0.8),(1.0-uDim)*0.85);',
      '  gl_FragColor=vec4(col,0.82);',
      '}'].join('\n')
  });
  function seaWall(zFixed){
    const P=[],I=[];const n=110;
    for(let i=0;i<=n;i++){const x=SEA_X0+(SEA_X1-SEA_X0)*i/n;P.push(x,0,zFixed,x,seabed(x),zFixed);if(i<n)I.push(i*2,i*2+1,i*2+2,i*2+1,i*2+3,i*2+2);}
    const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setIndex(I);
    const o=new T.Mesh(g,waterWallMat);o.renderOrder=3;root.add(o);
  }
  seaWall(FRONT+.035);
  function seaSediment(zFixed,d0,d1,mat){
    const P=[],I=[];const n=110;
    for(let i=0;i<=n;i++){const x=SEA_X0+(LAND_X0-SEA_X0)*i/n;const top=seabed(x)-d0,bot=Math.max(seabed(x)-d1,BOTTOM);P.push(x,top,zFixed,x,bot,zFixed);if(i<n)I.push(i*2,i*2+1,i*2+2,i*2+1,i*2+3,i*2+2);}
    const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setIndex(I);g.computeVertexNormals();
    const o=new T.Mesh(g,mat);root.add(o);
  }
  M.sand.side=T.DoubleSide;M.strata[3].side=T.DoubleSide;
  seaSediment(FRONT,0,1.2,M.sand);
  seaSediment(FRONT,1.2,3.3,M.strata[3]);
  seaSediment(FRONT,3.3,30,M.strata[5]);

  // shoreline foam ribbon
  const foamPts=[];for(let i=0;i<=120;i++){const z=Z0+(Z1-Z0)*i/120;foamPts.push([shoreX(z),.07,z]);}
  function ribbon(parent,pts,widthFn,mat,uvScale){
    const n=pts.length-1,P=[],U=[],I=[];
    for(let i=0;i<=n;i++){
      const p=pts[i],prev=pts[Math.max(0,i-1)],next=pts[Math.min(n,i+1)];
      let dx=next[0]-prev[0],dz=next[2]-prev[2];const len=Math.hypot(dx,dz)||1;dx/=len;dz/=len;
      const nx=-dz,nz=dx,w=widthFn(i/n);
      P.push(p[0]-nx*w/2,p[1],p[2]-nz*w/2,p[0]+nx*w/2,p[1],p[2]+nz*w/2);
      U.push(i/n*(uvScale||1),0,i/n*(uvScale||1),1);
      if(i<n)I.push(i*2,i*2+1,i*2+2,i*2+1,i*2+3,i*2+2);
    }
    const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('uv',new T.Float32BufferAttribute(U,2));g.setIndex(I);g.computeVertexNormals();
    const o=new T.Mesh(g,mat);o.renderOrder=4;parent.add(o);return o;
  }
  const foamMat=M.foam.clone();foamMat.map=tex.foam.clone();foamMat.map.needsUpdate=true;foamMat.map.wrapS=foamMat.map.wrapT=T.RepeatWrapping;foamMat.map.repeat.set(3,1);foamMat.opacity=.55;
  ribbon(root,foamPts,()=>.55,foamMat,26);

  /* ---------------- river and lakes ---------------- */
  const riverPts=[];
  for(let i=0;i<=96;i++){
    const x=14-(14-(-14.6))*i/96;
    let y=H(x,riverZ(x))+.45;
    if(x<-12.8)y=Math.max(.06,y);
    riverPts.push([x,y,riverZ(x)]);
  }
  const riverCurve=K.curve(riverPts);
  const riverUniforms={uTime:{value:0},uSpeed:{value:.5},uOpacity:{value:.95},uDeep:{value:new T.Color(0x1a6a86)},uShallow:{value:new T.Color(0x8fe0ea)},uDim:{value:1}};
  const riverMat=new T.ShaderMaterial({
    uniforms:riverUniforms,transparent:true,
    vertexShader:'varying vec2 vUv;varying vec3 vW;void main(){vUv=uv;vec4 wp=modelMatrix*vec4(position,1.0);vW=wp.xyz;gl_Position=projectionMatrix*viewMatrix*wp;}',
    fragmentShader:[
      'uniform float uTime,uSpeed,uOpacity,uDim;uniform vec3 uDeep,uShallow;varying vec2 vUv;varying vec3 vW;',
      'void main(){',
      '  float edge=min(vUv.y,1.0-vUv.y);',
      '  float ripple=sin(vUv.x*24.0-uTime*uSpeed*9.0+vUv.y*6.0)*0.5+0.5;',
      '  float streak=smoothstep(0.55,0.95,ripple);',
      '  vec3 col=mix(uDeep,uShallow,0.35+0.4*streak);',
      '  float foam=1.0-smoothstep(0.0,0.14,edge);',
      '  col=mix(col,vec3(0.85,0.94,0.95),foam*0.65);',
      '  col+=vec3(0.25,0.45,0.5)*streak*0.18;',
      '  col=mix(col,col*vec3(0.6,0.72,0.8),(1.0-uDim)*0.8);',
      '  gl_FragColor=vec4(col,uOpacity);',
      '}'].join('\n')
  });
  const riverWidth=t=>.85+t*1.25;
  const river=ribbon(root,riverPts,riverWidth,riverMat,10);river.name='river';
  const glowMap=tex.dash.clone();glowMap.wrapS=glowMap.wrapT=T.RepeatWrapping;glowMap.repeat.set(10,1);glowMap.needsUpdate=true;
  const riverGlowMat=new T.MeshBasicMaterial({map:glowMap,color:0xa9f0f8,transparent:true,opacity:.28,blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide});
  const riverGlowPts=riverPts.map(p=>[p[0],p[1]+.13,p[2]]);
  const riverGlow=ribbon(root,riverGlowPts,t=>.5+t*.8,riverGlowMat,14);riverGlow.name='river-glow';riverGlow.renderOrder=5;

  function lake(cx,cz,rx,rz){
    const y=lakeLevel(cx,cz);
    const g=new T.CircleGeometry(1,56);g.rotateX(-Math.PI/2);g.scale(rx,1,rz);
    const u={uTime:{value:0},uDim:{value:1},uDeep:{value:new T.Color(0x245f71)},uShallow:{value:new T.Color(0x6bb6c4)}};
    const m=new T.ShaderMaterial({uniforms:u,transparent:true,
      vertexShader:'varying vec3 vW;void main(){vec4 wp=modelMatrix*vec4(position,1.0);vW=wp.xyz;gl_Position=projectionMatrix*viewMatrix*wp;}',
      fragmentShader:[
        'uniform float uTime,uDim;uniform vec3 uDeep,uShallow;varying vec3 vW;',
        'void main(){float r=length(vW.xz-vec2('+cx.toFixed(3)+','+cz.toFixed(3)+'));float w=sin(r*2.6-uTime*0.7)*0.5+0.5;vec3 col=mix(uDeep,uShallow,0.35+w*0.35);col+=vec3(0.5,0.7,0.7)*smoothstep(0.92,1.0,w)*0.12;col=mix(col,col*vec3(0.6,0.72,0.8),(1.0-uDim)*0.8);gl_FragColor=vec4(col,0.9);}'
      ].join('\n')});
    const mesh=new T.Mesh(g,m);mesh.position.set(cx,y,cz);mesh.renderOrder=4;root.add(mesh);return {mesh,u,rx,rz,cx,cz};
  }
  const lakePlain=lake(-4.5,-9.5,4.4,3.0);
  const lakeInland=lake(30,-8.5,2.7,2.0);

  const baseGeo=new T.PlaneGeometry(320,260,1,1);baseGeo.rotateX(-Math.PI/2);
  const baseTex=tex.road.clone();baseTex.repeat.set(38,32);baseTex.needsUpdate=true;
  const baseMat=new T.MeshStandardMaterial({map:baseTex,color:0x3f4b47,roughness:1,metalness:0});
  const basePlane=new T.Mesh(baseGeo,baseMat);basePlane.position.set(-10,BOTTOM-.06,-50);basePlane.receiveShadow=true;root.add(basePlane);
  const contact=new T.Mesh(new T.PlaneGeometry(96,64),new T.MeshBasicMaterial({map:tex.glow,color:0x000000,transparent:true,opacity:.26,depthWrite:false}));
  contact.rotation.x=-Math.PI/2;contact.position.set(-8,BOTTOM-.03,-2);contact.renderOrder=1;root.add(contact);

  /* ---------------- lighting / sky / environment ---------------- */
  const sunDir=new T.Vector3(-.68,.62,.38).normalize();
  sun.position.set(sunDir.x*95,sunDir.y*95,sunDir.z*95);
  sun.intensity=2.9;sun.color.setHex(0xffe7c4);
  hemi.intensity=.85;hemi.color.setHex(0xcfe7f5);hemi.groundColor.setHex(0x665a45);

  const skyUniforms={uZenith:{value:new T.Color(0x6fa3c4)},uHorizon:{value:new T.Color(0xd5e2e5)},uWarm:{value:new T.Color(0xffd6a0)},uSun:{value:sunDir.clone()},uDim:{value:1}};
  const skyMat=new T.ShaderMaterial({uniforms:skyUniforms,side:T.BackSide,depthWrite:false,fog:false,
    vertexShader:'varying vec3 vDir;void main(){vDir=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}',
    fragmentShader:[
      'uniform vec3 uZenith,uHorizon,uWarm,uSun;uniform float uDim;varying vec3 vDir;',
      'void main(){vec3 d=normalize(vDir);float h=clamp(d.y,0.0,1.0);',
      '  vec3 col=mix(uHorizon,uZenith,pow(h,0.35));',
      '  col=mix(vec3(0.62,0.68,0.66),col,smoothstep(-0.08,0.10,d.y));',
      '  float sunAmt=pow(max(dot(d,uSun),0.0),10.0);col=mix(col,uWarm,sunAmt*0.55);',
      '  float low=pow(max(0.0,1.0-abs(d.y)*3.4),3.0);col+=uWarm*low*0.14;',
      '  col=mix(col,vec3(0.30,0.38,0.44),(1.0-uDim)*0.55);',
      '  gl_FragColor=vec4(col,1.0);',
      '}'].join('\n')});
  const sky=new T.Mesh(new T.SphereGeometry(460,32,20),skyMat);sky.renderOrder=-100;root.add(sky);
  const sunGlow=new T.Sprite(new T.SpriteMaterial({map:tex.glow,color:0xffdfa8,transparent:true,opacity:.8,blending:T.AdditiveBlending,depthWrite:false}));
  sunGlow.position.copy(sunDir.clone().multiplyScalar(380));sunGlow.scale.set(90,90,1);sunGlow.renderOrder=-90;root.add(sunGlow);

  /* ---------------- cloud material & clusters ---------------- */
  function cloudMaterial(opacity){
    const m=new T.ShaderMaterial({
      uniforms:{uTime:{value:0},uOpacity:{value:opacity},uDim:{value:1},uLit:{value:new T.Color(0xf6f1e7)},uShade:{value:new T.Color(0x8499ac)},uTint:{value:new T.Color(0xffd2a0)},uSunW:{value:sunDir.clone()},uNoise:{value:tex.puff}},
      transparent:true,depthWrite:false,side:T.FrontSide,
      vertexShader:[
        'varying vec3 vN;varying vec3 vView;varying vec2 vUv;varying float vLy;',
        'void main(){vec4 wp=modelMatrix*vec4(position,1.0);vN=normalize(mat3(modelMatrix)*normal);vView=cameraPosition-wp.xyz;vUv=uv;vLy=normalize(position).y;gl_Position=projectionMatrix*viewMatrix*wp;}'
      ].join('\n'),
      fragmentShader:[
        'uniform float uTime,uOpacity,uDim;uniform vec3 uLit,uShade,uTint,uSunW;uniform sampler2D uNoise;',
        'varying vec3 vN;varying vec3 vView;varying vec2 vUv;varying float vLy;',
        'void main(){vec3 N=normalize(vN);vec3 V=normalize(vView);float ndv=abs(dot(N,V));',
        '  float ndl=clamp(dot(N,normalize(uSunW))*0.5+0.5,0.0,1.0);',
        '  float n=texture2D(uNoise,vUv*2.1+vec2(uTime*0.003,uTime*0.0015)).r;',
        '  float n2=texture2D(uNoise,vUv*4.9+vec2(-uTime*0.004,uTime*0.0022)).r;',
        '  vec3 col=mix(uShade,uLit,smoothstep(0.12,0.92,ndl*0.8+n*0.3));',
        '  col+=uTint*pow(max(0.0,dot(N,normalize(uSunW))),5.0)*0.45;',
        '  col*=0.84+0.16*vLy;',
        '  col=mix(col*vec3(0.48,0.56,0.68),col,clamp(uDim,0.35,1.0));',
        '  float a=uOpacity*smoothstep(0.02,0.68,ndv*0.60+n*0.26+n2*0.22);',
        '  gl_FragColor=vec4(col,a);',
        '}'].join('\n')
    });
    m.userData.baseOpacity=opacity;m.userData.dyn=opacity;
    return m;
  }
  const puffBase=new T.IcosahedronGeometry(1,2);
  function cloudCluster(cx,cy,cz,count,sx,sy,sz,scale,opacity,seed){
    const g=K.group(root,'cloud-cluster');const r=K.noise.mulberry32(seed);
    const mat=cloudMaterial(opacity);
    for(let i=0;i<count;i++){
      const rr=.55+r()*.9;
      const geometry=puffBase.clone();
      geometry.scale(scale[0]*rr*(.7+r()*.6),scale[1]*rr*(.45+r()*.45),scale[2]*rr*(.7+r()*.6));
      const puff=new T.Mesh(geometry,mat);
      puff.position.set((r()-.5)*sx,(r()-.5)*sy,(r()-.5)*sz);
      puff.rotation.set(r()*.3,r()*6.28,r()*.2);
      g.add(puff);
    }
    g.position.set(cx,cy,cz);g.userData.material=mat;return {group:g,mat};
  }

  /* ---------------- cycle groups ---------------- */
  const cycleOceanLand=K.group(root,'cycle-ocean-land');
  const cycleOceanOcean=K.group(root,'cycle-ocean-ocean');
  const cycleLandLand=K.group(root,'cycle-land-land');
  const cycles={oceanLand:cycleOceanLand,oceanOcean:cycleOceanOcean,landLand:cycleLandLand};
  const underground=K.group(root,'underground');
  cycleOceanLand.add(underground);
  cycleOceanLand.add(riverGlow);

  const cloudMain=cloudCluster(5,23,-3,32,13,3.6,9,[3.0,1.5,2.5],.30,11);cloudMain.group.parent.remove(cloudMain.group);cycleOceanLand.add(cloudMain.group);
  const cloudLow=cloudCluster(3,15.8,1,12,7,1.2,6,[2.0,.85,1.7],.17,15);cloudLow.group.parent.remove(cloudLow.group);cycleOceanLand.add(cloudLow.group);
  const cloudLee=cloudCluster(19,18.5,0,8,5,1.2,5,[2.4,.9,2.0],.18,12);cloudLee.group.parent.remove(cloudLee.group);cycleOceanLand.add(cloudLee.group);
  const cloudMarine=cloudCluster(-32,19,0,26,16,3.4,9,[3.2,1.4,2.7],.28,13);cloudMarine.group.parent.remove(cloudMarine.group);cycleOceanOcean.add(cloudMarine.group);
  const cloudInland=cloudCluster(29,19,-2,18,9,2.6,7,[2.8,1.2,2.4],.26,14);cycleLandLand.add(cloudInland.group);
  const cirrusMat=cloudMaterial(.15);
  const cirrusGroup=K.group(root,'cirrus');
  const wispRnd=K.noise.mulberry32(77);
  for(const w of [[[-16,29,-13],[22,.9,5]],[[10,31,-7],[18,.7,4]],[[-36,28,2],[17,.7,4]]]){
    for(let i=0;i<4;i++){
      const geo=puffBase.clone();
      geo.scale(w[1][0]*(.6+wispRnd()*.7),w[1][1]*(.7+wispRnd()*.5),w[1][2]*(.7+wispRnd()*.6));
      const puff=new T.Mesh(geo,cirrusMat);
      puff.position.set((wispRnd()-.5)*w[1][0]*.9,(wispRnd()-.5)*1.2,(wispRnd()-.5)*w[1][2]*1.2);
      puff.rotation.y=wispRnd()*6.28;cirrusGroup.add(puff);
    }
  }
  cirrusGroup.position.set(-16,29,-13);
  const cirrus2=K.group(root,'cirrus2');
  for(let i=0;i<4;i++){
    const geo=puffBase.clone();geo.scale(13*(.6+wispRnd()*.6),.6,.9);
    const puff=new T.Mesh(geo,cirrusMat);puff.position.set((wispRnd()-.5)*16,(wispRnd()-.5)*1.5,(wispRnd()-.5)*5);puff.rotation.y=wispRnd()*6.28;cirrus2.add(puff);
  }
  cirrus2.position.set(10,31,-7);
  const cirrus3=K.group(root,'cirrus3');
  for(let i=0;i<4;i++){
    const geo=puffBase.clone();geo.scale(12*(.6+wispRnd()*.6),.55,.9);
    const puff=new T.Mesh(geo,cirrusMat);puff.position.set((wispRnd()-.5)*15,(wispRnd()-.5)*1.4,(wispRnd()-.5)*5);puff.rotation.y=wispRnd()*6.28;cirrus3.add(puff);
  }
  cirrus3.position.set(-36,28,2);


  /* ---------------- particle systems ---------------- */
  function pointsSystem(parent,count,map,color,size,opacity,blending,slant){
    const g=new T.BufferGeometry();
    const positions=new Float32Array(count*3),aSize=new Float32Array(count),aAlpha=new Float32Array(count);
    g.setAttribute('position',new T.BufferAttribute(positions,3));
    g.setAttribute('aSize',new T.BufferAttribute(aSize,1));
    g.setAttribute('aAlpha',new T.BufferAttribute(aAlpha,1));
    const m=new T.ShaderMaterial({
      uniforms:{uMap:{value:map},uColor:{value:new T.Color(color)},uSize:{value:size},uOpacity:{value:opacity},uSlant:{value:slant||0}},
      transparent:true,depthWrite:false,blending:blending||T.AdditiveBlending,
      vertexShader:[
        'attribute float aSize;attribute float aAlpha;uniform float uSize,uOpacity;varying float vAlpha;',
        'void main(){vAlpha=aAlpha*uOpacity;vec4 mv=modelViewMatrix*vec4(position,1.0);gl_PointSize=aSize*uSize*(300.0/max(1.0,-mv.z));gl_Position=projectionMatrix*mv;}'
      ].join('\n'),
      fragmentShader:[
        'uniform sampler2D uMap;uniform vec3 uColor;uniform float uSlant;varying float vAlpha;',
        'void main(){vec2 uv=gl_PointCoord-0.5;float c=cos(uSlant),s=sin(uSlant);uv=mat2(c,-s,s,c)*uv+0.5;vec4 t=texture2D(uMap,uv);if(t.a<0.01)discard;gl_FragColor=vec4(uColor,t.a*vAlpha);}'
      ].join('\n')
    });
    const p=new T.Points(g,m);p.frustumCulled=false;parent.add(p);
    m.userData.dyn=opacity;
    return {points:p,mat:m,geo:g,positions,aSize,aAlpha,count};
  }

  function makeFlow(parent,curve,count,color,opts){
    opts=opts||{};
    const sys=pointsSystem(parent,count,opts.map||tex.glow,color,opts.size||2,opts.opacity||.8,opts.blending||T.AdditiveBlending,0);
    const seeds=[],lat=[],up=[],spd=[];
    for(let i=0;i<count;i++){
      seeds.push(rnd());lat.push((rnd()-.5)*(opts.spread||.5));up.push((rnd()-.5)*(opts.spreadY||.2));spd.push(.85+rnd()*.3);
      sys.aSize[i]=.7+rnd()*.9;sys.aAlpha[i]=.55+rnd()*.45;
    }
    sys.geo.attributes.aSize.needsUpdate=true;sys.geo.attributes.aAlpha.needsUpdate=true;
    sys.seeds=seeds;sys.lat=lat;sys.up=up;sys.spd=spd;sys.speed=opts.speed||.05;
    sys.parent=parent;
    sys.update=function(time,speed){
      const s=speed===undefined?sys.speed:speed;
      for(let i=0;i<count;i++){
        const t=(seeds[i]+time*s*spd[i])%1;
        const p=curve.getPointAt((t+1)%1);
        sys.positions[i*3]=p.x+lat[i];sys.positions[i*3+1]=p.y+up[i];sys.positions[i*3+2]=p.z+lat[i]*.5;
      }
      sys.geo.attributes.position.needsUpdate=true;
    };
    sys.setActive=function(n){const k=Math.max(0,Math.min(count,Math.round(n)));sys.geo.setDrawRange(0,k);sys.points.userData.active=k;};
    sys.setActive(count);
    return sys;
  }

  function makeRise(parent,count,sourceFn,color,opts){
    opts=opts||{};
    const sys=pointsSystem(parent,count,opts.map||tex.glow,color,opts.size||2.2,opts.opacity||.8,T.AdditiveBlending,0);
    const src=[],h=[],sway=[],phase=[],speed=[];
    for(let i=0;i<count;i++){src.push(sourceFn(i));h.push((opts.height||10)*(.65+rnd()*.7));sway.push((opts.sway||.6)*(.5+rnd()));phase.push(rnd()*6.28);speed.push(.7+rnd()*.6);sys.aSize[i]=1+rnd()*1.6;}
    sys.geo.attributes.aSize.needsUpdate=true;
    sys.update=function(time,activity){
      const a=clamp(activity,0,1.6);
      for(let i=0;i<count;i++){
        const p=((time*(.05+.05*Math.min(a,1.4))*speed[i]+phase[i])%1);
        const s=src[i];
        sys.positions[i*3]=s[0]+Math.sin(p*7+phase[i])*sway[i]*p;
        sys.positions[i*3+1]=s[1]+p*h[i];
        sys.positions[i*3+2]=s[2]+Math.cos(p*5+phase[i])*sway[i]*p*.6;
        sys.aAlpha[i]=smoothstep(0,.12,p)*(1-smoothstep(.72,1,p))*.95;
      }
      sys.geo.attributes.position.needsUpdate=true;sys.geo.attributes.aAlpha.needsUpdate=true;
      sys.geo.setDrawRange(0,Math.round(count*clamp(a/1.2,0,1)));
      sys.points.userData.activity=a;
      sys.points.visible=a>.01;
      sys.mat.userData.dyn=(opts.opacity||.8)*clamp(a,0,1.1);
    };
    return sys;
  }

  function makeRain(parent,count,region,color,opts){
    opts=opts||{};
    const sys=pointsSystem(parent,count,tex.streak,color,opts.size||2.4,.5,T.NormalBlending,0);
    const seeds=[],x0=[],z0=[],top=[],bottom=[],spd=[];
    for(let i=0;i<count;i++){
      const x=region.x0+rnd()*(region.x1-region.x0),z=region.z0+rnd()*(region.z1-region.z0);
      x0.push(x);z0.push(z);top.push(region.top+rnd()*2);
      bottom.push(region.ocean?0.1:H(x,z)+.12);
      seeds.push(rnd());spd.push(.8+rnd()*.5);sys.aSize[i]=1+rnd()*1.1;
    }
    sys.geo.attributes.aSize.needsUpdate=true;
    sys.update=function(time,intensity,slant){
      const act=clamp(intensity,0,1.15);
      for(let i=0;i<count;i++){
        const span=top[i]-bottom[i];
        const p=(seeds[i]+time*(.28+.15*spd[i])*spd[i])%1;
        sys.positions[i*3]=x0[i];
        sys.positions[i*3+1]=top[i]-p*span;
        sys.positions[i*3+2]=z0[i];
        sys.aAlpha[i]=act*(.3+.7*Math.sin(Math.PI*clamp(p,0,1)));
      }
      sys.geo.attributes.position.needsUpdate=true;
      sys.geo.attributes.aAlpha.needsUpdate=true;
      sys.geo.setDrawRange(0,Math.min(count,Math.round(count*act)));
      sys.mat.uniforms.uSlant.value=slant||0;
      sys.mat.userData.dyn=.8;
      sys.points.userData.intensity=act;
    };
    return sys;
  }

  // evaporation sources
  const nearOceanSources=[];for(let i=0;i<200;i++)nearOceanSources.push([-28+rnd()*13.5,.05,-16+rnd()*32]);
  const farOceanSources=[];for(let i=0;i<160;i++)farOceanSources.push([-45+rnd()*14,.05,-16+rnd()*32]);
  const evapNear=makeRise(cycleOceanLand,220,i=>nearOceanSources[i%nearOceanSources.length],0xcfeaf4,{map:tex.puff,height:11,sway:.7,size:2.1,opacity:.17});
  const evapFar=makeRise(cycleOceanOcean,170,i=>farOceanSources[i%farOceanSources.length],0xcfeaf4,{map:tex.puff,height:10,sway:.8,size:2.0,opacity:.15});
  const evapSources=[];for(let i=0;i<70;i++){const a=rnd()*6.28,r=Math.sqrt(rnd());evapSources.push([-4.5+Math.cos(a)*r*3.8,lakeLevel(-4.5,-9.5)+.05,-9.5+Math.sin(a)*r*2.6]);}
  for(let i=0;i<40;i++){const a=rnd()*6.28,r=Math.sqrt(rnd());evapSources.push([30+Math.cos(a)*r*2.2,lakeLevel(30,-8.5)+.05,-8.5+Math.sin(a)*r*1.6]);}
  const evapLand=makeRise(cycleLandLand,100,i=>evapSources[i%evapSources.length],0xcfe8c8,{map:tex.puff,height:7.5,sway:.6,size:1.8,opacity:.24});
  const treeCanopies=[];

  /* ---------------- vegetation / props ---------------- */
  function nearVillage(x,z){return x>-12.4&&x<-6.2&&z>6.5&&z<17.5;}
  function nearField(x,z){return x>-12&&x<-5&&z>-5&&z<3;}
  function nearRiver(x,z){return x<17&&Math.abs(z-riverZ(x))<3.0;}
  function nearLake2(x,z){const a=(x+4.5)/5.6,b=(z+9.5)/4.1;const c=(x-30)/3.4,d=(z+8.5)/2.8;return a*a+b*b<1||c*c+d*d<1;}
  function treeOk(x,z){return !nearVillage(x,z)&&!nearField(x,z)&&!nearRiver(x,z)&&!nearLake2(x,z)&&z<17.5;}
  function tooClose(x,z,arr,min){for(const a of arr){const dx=a[0]-x,dz=a[2]-z;if(dx*dx+dz*dz<min*min)return true;}return false;}

  const conifers=[],broad=[];
  for(let tries=0;tries<2400&&conifers.length<55;tries++){
    const x=1+rnd()*19,z=-17+rnd()*34;if(!treeOk(x,z)||tooClose(x,z,conifers,2.0))continue;
    const y=H(x,z),sl=slopeAt(x,z);if(y>9.7||sl>1.35)continue;
    conifers.push([x,y,z,.6+rnd()*.5]);
  }
  for(let tries=0;tries<1900&&conifers.length<80;tries++){
    const x=23+rnd()*14,z=-17+rnd()*34;if(!treeOk(x,z)||tooClose(x,z,conifers,2.2))continue;
    const y=H(x,z);if(y>8.8||slopeAt(x,z)>1.2)continue;
    conifers.push([x,y,z,.55+rnd()*.42]);
  }
  for(let tries=0;tries<1400&&broad.length<40;tries++){
    const x=-11.5+rnd()*13,z=-17+rnd()*34;if(!treeOk(x,z)||tooClose(x,z,broad,2.3))continue;
    if(x<3&&z>12.5)continue;
    const y=H(x,z);if(y>4.5||slopeAt(x,z)>.9)continue;
    broad.push([x,y,z,.62+rnd()*.48]);
  }
  for(let tries=0;tries<1300&&broad.length<45;tries++){
    const x=21+rnd()*15,z=-17+rnd()*34;if(!treeOk(x,z)||tooClose(x,z,broad,2.4))continue;
    const y=H(x,z);if(y>9||slopeAt(x,z)>1.0)continue;
    broad.push([x,y,z,.6+rnd()*.4]);
  }
  const trunkMat=M.bark.clone();trunkMat.color=new T.Color(0x8d7a62);
  function instanced(geo,mat,items,fn,parent,colorFn){
    const m=new T.InstancedMesh(geo,mat,items.length);m.castShadow=true;m.receiveShadow=true;const d=new T.Object3D(),col=new T.Color();
    items.forEach((it,i)=>{fn(d,it,i);d.updateMatrix();m.setMatrixAt(i,d.matrix);if(colorFn){colorFn(col,it,i);m.setColorAt(i,col);}});
    m.instanceMatrix.needsUpdate=true;if(m.instanceColor)m.instanceColor.needsUpdate=true;parent.add(m);return m;
  }
  const greenA=new T.Color(0xa9c48c),greenB=new T.Color(0xd8dfae),broadA=new T.Color(0xb4cf92),broadB=new T.Color(0xe2dfa9);
  const trunkGeo=new T.CylinderGeometry(.09,.14,1,6);trunkGeo.translate(0,.5,0);
  const coneGeo=new T.ConeGeometry(1,1,8);coneGeo.translate(0,.5,0);
  const canopyGeo=new T.IcosahedronGeometry(1,1);
  const trunkTint=(c,it)=>{const t=.5+.5*Math.sin(it[0]*2.1+it[2]);c.setHex(0xc2b197).lerp(new T.Color(0xe0d2b8),t);};
  const greenerTint=(c,it)=>{const t=.5+.5*Math.sin(it[0]*1.9+it[2]*2.3);c.copy(greenA).lerp(greenB,t);};
  const broadTint=(c,it)=>{const t=.5+.5*Math.sin(it[0]*1.3+it[2]*1.7);c.copy(broadA).lerp(broadB,t);};
  instanced(trunkGeo,trunkMat,conifers,(_d,it)=>{_d.position.set(it[0],it[1],it[2]);_d.rotation.y=it[0]*1.7;_d.scale.set(it[3],1.6*it[3],it[3]);},root,trunkTint);
  instanced(coneGeo,M.leaf,conifers,(_d,it)=>{_d.position.set(it[0],it[1]+it[3]*.55,it[2]);_d.rotation.y=it[2]*.7;_d.scale.set(it[3]*1.0,it[3]*2.0,it[3]*1.0);},root,greenerTint);
  instanced(coneGeo,M.leaf,conifers,(_d,it)=>{_d.position.set(it[0],it[1]+it[3]*1.55,it[2]);_d.rotation.y=it[2]*1.3;_d.scale.set(it[3]*.7,it[3]*1.7,it[3]*.7);},root,greenerTint);
  instanced(coneGeo,M.leaf,conifers,(_d,it)=>{_d.position.set(it[0],it[1]+it[3]*2.3,it[2]);_d.rotation.y=it[2]*1.7;_d.scale.set(it[3]*.42,it[3]*1.1,it[3]*.42);},root,greenerTint);
  instanced(trunkGeo,trunkMat,broad,(_d,it)=>{_d.position.set(it[0],it[1],it[2]);_d.rotation.y=it[0]*2.1;_d.scale.set(it[3]*1.2,1.9*it[3],it[3]*1.2);},root,trunkTint);
  instanced(canopyGeo,M.leaf,broad,(_d,it)=>{_d.position.set(it[0],it[1]+2.3*it[3],it[2]);_d.rotation.y=it[2]*.9;_d.scale.set(it[3]*1.18,it[3]*1.0,it[3]*1.16);},root,broadTint);
  instanced(canopyGeo,M.leaf,broad,(_d,it)=>{_d.position.set(it[0]+.34*it[3],it[1]+3.1*it[3],it[2]-.2*it[3]);_d.rotation.y=it[2];_d.scale.set(it[3]*.82,it[3]*.74,it[3]*.78);},root,broadTint);
  instanced(canopyGeo,M.leaf,broad,(_d,it)=>{_d.position.set(it[0]-.3*it[3],it[1]+3.3*it[3],it[2]+.3*it[3]);_d.rotation.y=it[2]*1.4;_d.scale.set(it[3]*.68,it[3]*.6,it[3]*.66);},root,broadTint);
  for(const t of broad){if(t[0]<2||t[0]>21)treeCanopies.push([t[0]+.1,H(t[0],t[2])+2.6*t[3],t[2]+.1]);}
  const trans=makeRise(cycleLandLand,Math.min(90,treeCanopies.length*3),i=>treeCanopies[i%treeCanopies.length],0xcfe6b8,{map:tex.puff,height:5,sway:.4,size:1.7,opacity:.24});

  // reeds
  const reeds=[];
  for(let i=0;i<260;i++){
    let x,z,y;
    if(i<130){z=-19+rnd()*38;x=shoreX(z)+.15+rnd()*1.4;y=Math.max(0,H(x,z)+.1);}
    else{x=-11+rnd()*24;z=riverZ(x)+(rnd()>.5?1:1)*(-1.1-rnd()*.9);y=H(x,z)+.1;}
    reeds.push([x,y,z,.6+rnd()*.8]);
  }
  const reedGeo=new T.ConeGeometry(.07,1,4);reedGeo.translate(0,.5,0);
  instanced(reedGeo,M.reed,reeds,(_d,it)=>{_d.position.set(it[0],it[1],it[2]);_d.rotation.z=(rnd()-.5)*.5;_d.scale.set(it[3]*1.6,it[3]*1.5,it[3]*1.6);},root,(c,it)=>{const t=.5+.5*Math.sin(it[0]*2.7);c.setHex(0x7f8646).lerp(new T.Color(0xa3a45e),t);});

  // rocks
  const rocks=[];
  for(let i=0;i<80;i++){
    let x,z,y;
    if(i<50){x=3+rnd()*25;z=-17+rnd()*34;y=H(x,z);if(y<7&&rnd()<.6)continue;}
    else{z=-19+rnd()*38;x=shoreX(z)-.2-rnd()*2.5;y=Math.max(-.2,H(x,z)+.25);}
    rocks.push([x,y,z,.35+rnd()*1.1,rnd()*3.14]);
  }
  const rockGeo=new T.IcosahedronGeometry(1,0);
  instanced(rockGeo,M.rock,rocks,(_d,it)=>{_d.position.set(it[0],it[1],it[2]);_d.rotation.set(it[4],it[4]*1.7,it[4]*.5);_d.scale.set(it[3]*1.3,it[3]*.8,it[3]);},root,(c,it)=>{const t=.5+.5*Math.sin(it[4]*2.2);c.setHex(0xd8d2c6).lerp(new T.Color(0xf0e8d8),t);});

  const tufts=[];
  for(let i=0;i<3200;i++){
    const x=-12+rnd()*49,z=-18+rnd()*36,y=H(x,z);
    if(y>9.2||slopeAt(x,z)>1.4)continue;
    if(nearVillage(x,z)||nearField(x,z)||nearLake2(x,z))continue;
    if(x<17&&Math.abs(z-riverZ(x))<.9)continue;
    tufts.push([x,y,z,.45+rnd()*.85]);
  }
  const grassGeo=new T.ConeGeometry(.07,1,4);grassGeo.translate(0,.5,0);
  const grassMat=M.grass.clone();grassMat.color=new T.Color(0xffffff);grassMat.envMapIntensity=.3;
  instanced(grassGeo,grassMat,tufts,(_d,it)=>{_d.position.set(it[0],it[1],it[2]);_d.rotation.y=it[0]*3.1;_d.scale.set(it[3]*.75,it[3],it[3]*.75);},root,(c,it)=>{const t=.5+.5*Math.sin(it[0]*2.3+it[2]*1.9);const dry=it[0]>16;c.setHex(dry?0xd6c99a:0xcfe0a8).lerp(new T.Color(dry?0xf2e6bd:0xf2f2c8),t);});
  const bushes=[];
  for(let i=0;i<260;i++){
    const x=-12+rnd()*49,z=-18+rnd()*36,y=H(x,z);
    if(y>9.4||slopeAt(x,z)>1.25)continue;
    if(nearVillage(x,z)||nearField(x,z)||nearLake2(x,z))continue;
    if(x<17&&Math.abs(z-riverZ(x))<1.7)continue;
    bushes.push([x,y,z,.3+rnd()*.52]);
  }
  instanced(canopyGeo,M.leaf,bushes,(_d,it)=>{_d.position.set(it[0],it[1]+it[3]*.55,it[2]);_d.rotation.y=it[2]*2.2;_d.scale.set(it[3]*1.5,it[3]*.95,it[3]*1.4);},root,(c,it)=>{const t=.5+.5*Math.sin(it[0]*1.8+it[2]);c.copy(broadA).lerp(broadB,t*.8);});

  // village
  const village=K.group(root,'village');
  const houseSpots=[[-10.9,12.4,.15,.95],[-9.1,14.6,-.2,1.05],[-11.4,9.8,.1,.9],[-8.4,10.6,-.12,.82],[-10.2,16.4,.1,.9],[-7.2,13.2,.25,.86],[-9.4,8.2,-.1,.78],[-12.2,14.2,.05,.8]];
  const roofShape=new T.Shape();roofShape.moveTo(-1.42,1.0);roofShape.lineTo(0,1.82);roofShape.lineTo(1.42,1.0);roofShape.closePath();
  const roofGeo=new T.ExtrudeGeometry(roofShape,{depth:2.5,bevelEnabled:false});
  roofGeo.translate(0,0,-1.25);roofGeo.rotateY(Math.PI/2);
  function house(x,z,rot,scale){
    const y=H(x,z);
    const g=K.group(village);
    const wall=K.box(g,0,.55,0,2.1,.9,2.6,M.wall);wall.castShadow=true;
    const roof=new T.Mesh(roofGeo,M.roof);roof.castShadow=true;g.add(roof);
    K.box(g,-.5,.62,1.33,.42,.5,.04,M.window);K.box(g,.42,.62,1.33,.42,.5,.04,M.window);
    K.box(g,.45,.58,-1.33,.36,.44,.04,M.window);
    g.position.set(x,y-.06,z);g.rotation.y=rot;g.scale.setScalar(scale*1.15);
  }
  for(const s of houseSpots)house(s[0],s[1],s[2],s[3]);
  // fields
  const fields=K.group(root,'fields');
  const fieldSpots=[[-9.5,.2,0],[-6.8,1.3,.08],[-10.4,-2.1,.05],[-7.6,-3.4,-.06],[-9.2,3.0,.04]];
  for(const f of fieldSpots){
    const x=f[0],z=f[1],y=H(x,z)+.05;
    const g=new T.PlaneGeometry(3.6,2.6);g.rotateX(-Math.PI/2);
    const m=new T.Mesh(g,M.field);m.position.set(x,y,z);m.rotation.y=f[2];m.receiveShadow=true;fields.add(m);
  }
  const cropMat=M.grass.clone();cropMat.color=new T.Color(0xe4dc96);cropMat.envMapIntensity=.3;
  const cropRows=[];
  for(const f of fieldSpots){const y=H(f[0],f[1])+.16;for(let k=0;k<6;k++){const lz=-1.05+k*.42;cropRows.push([f[0]+lz*Math.sin(f[2]),y,f[1]+lz*Math.cos(f[2]),f[2]]);}}
  instanced(new T.BoxGeometry(3.15,.12,.16),cropMat,cropRows,(_d,it)=>{_d.position.set(it[0],it[1],it[2]);_d.rotation.y=it[3];},root,(c,it)=>{c.setHex(0xe8e0a0);});
  // road (village -> pier)
  const roadPts=[];for(let i=0;i<=28;i++){const t=i/28;const x=-10.4+(-13.5+10.4)*t,z=12.5+3.3*t;roadPts.push([x,H(x,z)+.06,z]);}
  ribbon(root,roadPts,()=>1.2,M.road,5);
  // pier
  const pier=K.group(root,'pier');
  const deck=K.box(pier,-15.2,.62,14.5,3.6,.16,1.4,M.plank);
  for(let i=0;i<4;i++){K.cyl(pier,-16.6+i*1.1,.3,14.5,.08,.08,1.4,M.plank,6);K.cyl(pier,-16.6+i*1.1,.3,15.9,.08,.08,1.4,M.plank,6);}
  K.box(pier,-15.2,.95,13.8,3.6,.06,1.1,M.plank);

  /* ---------------- transport, rain, runoff, groundwater ---------------- */
  const transportCurve=K.curve([[-36,12.5,1],[-26,14,3],[-16,16.5,0],[-6,17.5,-1],[2,18.2,1],[8,18.6,2]]);
  const transport=makeFlow(cycleOceanLand,transportCurve,150,0xc3edf4,{map:tex.puff,size:2.4,opacity:.55,speed:.045,spread:1.4,spreadY:.8});
  const streamMatA=new T.MeshBasicMaterial({map:tex.dash.clone(),color:0xa9dcea,transparent:true,opacity:.32,blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide});
  streamMatA.map.wrapS=streamMatA.map.wrapT=T.RepeatWrapping;streamMatA.map.repeat.set(9,1);
  const streamA=K.tube(cycleOceanLand,transportCurve,.055,streamMatA,90,4);
  const streamMatB=streamMatA.clone();streamMatB.map=streamMatA.map.clone();streamMatB.map.needsUpdate=true;streamMatB.opacity=.22;
  const streamB=K.tube(cycleOceanLand,K.curve([[-37,10.5,-4],[-24,12.5,-2],[-12,15,1],[-2,16.5,2],[5,17.5,3]]),.045,streamMatB,80,4);

  const rainMain=makeRain(cycleOceanLand,520,{x0:1.5,x1:18,z0:-12,z1:12,top:17.5},0xa6d9ec,{size:2.6});
  const rainLee=makeRain(cycleOceanLand,120,{x0:18,x1:27,z0:-9,z1:9,top:16.5},0xa6d9ec,{size:2.2});
  const rainOcean=makeRain(cycleOceanOcean,280,{x0:-45,x1:-14.5,z0:-16,z1:16,top:15.5,ocean:true},0xa6d9ec,{size:2.8});
  const rainInland=makeRain(cycleLandLand,170,{x0:24,x1:36,z0:-14,z1:12,top:15.5},0xa6d9ec,{size:2.2});

  const runoff=makeFlow(cycleOceanLand,riverCurve,110,0xaef4fb,{size:2.2,opacity:.8,speed:.09,spread:0,spreadY:.06});
  const sheetCurves=[
    K.curve([[12,H(12,6)+.2,6],[9,H(9,5.2)+.15,5.2],[6,H(6,4.4)+.12,4.4],[3,H(3,4.1)+.1,4.1]]),
    K.curve([[11,H(11,-2)+.2,-2],[8,H(8,1)+.16,1],[5,H(5,3.6)+.12,3.6]]),
    K.curve([[14,H(14,9)+.2,9],[10,H(10,7)+.15,7],[7,H(7,5.2)+.12,5.2]])
  ];
  const sheet=sheetCurves.map(c=>makeFlow(cycleOceanLand,c,26,0xaef4fb,{size:1.4,opacity:.6,speed:.07,spread:.35,spreadY:.15}));

  const infiltrateSources=[];for(let i=0;i<10;i++){const x=-11+i*3.4;infiltrateSources.push([x,FRONT+.25]);}
  const infil=pointsSystem(cycleOceanLand,120,tex.streak,0xbfe8f8,1.5,.62,T.AdditiveBlending,0);
  const infilSeeds=[],infilX=[],infilZ=[],infilTop=[],infilDepth=[];
  for(let i=0;i<120;i++){
    const k=i%10,s=infiltrateSources[k];
    const x=s[0]+(rnd()-.5)*.32,z=(k<8?FRONT+.35:6);
    infilX.push(x);infilZ.push(z);infilTop.push(H(x,z>19?FRONT:z));infilDepth.push(3.6+rnd()*1.5);infilSeeds.push(rnd());
    infil.aSize[i]=.7+rnd()*.6;
  }
  infil.geo.attributes.aSize.needsUpdate=true;
  infil.update=function(time,intensity){
    const a=clamp(intensity,0,1.2);
    for(let i=0;i<120;i++){
      const p=(infilSeeds[i]+time*(.10+.10*a))%1;
      infil.positions[i*3]=infilX[i];
      infil.positions[i*3+1]=infilTop[i]-p*infilDepth[i];
      infil.positions[i*3+2]=infilZ[i];
      infil.aAlpha[i]=.9*(1-smoothstep(.85,1,p));
    }
    infil.geo.attributes.position.needsUpdate=true;infil.geo.attributes.aAlpha.needsUpdate=true;
    infil.geo.setDrawRange(0,Math.round(120*a));
    infil.mat.userData.dyn=.85;
    infil.points.userData.intensity=a;
  };

  const gwCurvePts=[];
  for(let i=0;i<=70;i++){
    const x=14-(14+14)*i/70;
    const y=H(x,FRONT)-3.35+Math.sin(i*.18)*.18;
    gwCurvePts.push([x,y,FRONT+.38]);
  }
  const gwCurve=K.curve(gwCurvePts);
  const groundwater=makeFlow(underground,gwCurve,80,0xb4a6ea,{size:1.4,opacity:.75,speed:.018,spread:.10,spreadY:.20});
  const gwLinePts=gwCurvePts.map(p=>new T.Vector3(p[0],p[1],p[2]));
  const gwMat=new T.LineDashedMaterial({color:0xa597e8,dashSize:.5,gapSize:.35,transparent:true,opacity:.7});
  const gwLine=new T.Line(new T.BufferGeometry().setFromPoints(gwLinePts),gwMat);gwLine.computeLineDistances();underground.add(gwLine);

  // hero droplet + trail
  const heroPts=[[-24,.25,5],[-24,6,5],[-22,12,4],[-16,15.5,1],[-8,17,0],[0,17.8,.5],[7,18.2,1.5],[10,14,3],[11,H(11,3)+.4,3],[9,H(9,4)+.2,4],[5,H(5,4.2)+.15,4.2],[0,H(0,4.6)+.12,4.6],[-5,H(-5,4.6)+.1,4.6],[-10,H(-10,4)+.08,4],[-13.6,.15,2.4],[-20,.1,3.5]];
  const heroCurve=K.curve(heroPts);
  const heroMat=new T.SpriteMaterial({map:tex.glow,color:0xd9fbff,transparent:true,opacity:.95,blending:T.AdditiveBlending,depthWrite:false});
  const hero=new T.Sprite(heroMat);hero.scale.set(2.6,2.6,1);
  const heroHalo=new T.Sprite(new T.SpriteMaterial({map:tex.glow,color:0xa9eaff,transparent:true,opacity:.22,blending:T.AdditiveBlending,depthWrite:false}));heroHalo.scale.set(6,6,1);cycleOceanLand.add(heroHalo);cycleOceanLand.add(hero);
  const trail=pointsSystem(cycleOceanLand,16,tex.glow,0xbfefff,1.2,.7,T.AdditiveBlending,0);
  for(let i=0;i<16;i++){trail.aSize[i]=1.8-i*.08;trail.aAlpha[i]=(1-i/16)*.72;}
  trail.geo.attributes.aSize.needsUpdate=true;trail.geo.attributes.aAlpha.needsUpdate=true;
  label('一滴水：海洋 → 大气 → 山地 → 海洋',-11,9,7,0,'accent');
  evapNear.points.name='evap-ocean-near';evapFar.points.name='evap-ocean-far';
  evapLand.points.name='evap-land';trans.points.name='transpiration';
  transport.points.name='transport-vapor';
  rainMain.points.name='rain-main';rainLee.points.name='rain-lee';
  rainOcean.points.name='rain-ocean';rainInland.points.name='rain-inland';
  runoff.points.name='river-runoff';sheet.forEach((s,i)=>{s.points.name='sheet-flow-'+i;});
  infil.points.name='infiltration';groundwater.points.name='groundwater';trail.points.name='hero-trail';

  /* ---------------- wind arrows ---------------- */
  const windGroup=K.group(root,'wind');windGroup.visible=true;
  function arrow(z,y){
    const pts=[[-34,y,z],[-28,y+.6,z],[-22,y+1,z],[-17,y+1.1,z]];
    const cv=K.curve(pts);
    const m=new T.MeshBasicMaterial({map:tex.dash.clone(),color:0xd8f2ff,transparent:true,opacity:.4,blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide});
    m.map.wrapS=m.map.wrapT=T.RepeatWrapping;m.map.repeat.set(6,1);m.userData.arrow=true;
    K.tube(windGroup,cv,.07,m,40,4);
    const coneMat=new T.MeshBasicMaterial({color:0xd8f2ff,transparent:true,opacity:.55,blending:T.AdditiveBlending,depthWrite:false});coneMat.userData.arrow=true;
    const cone=new T.Mesh(new T.ConeGeometry(.32,1.0,8),coneMat);
    cone.position.set(-16.6,y+1.1,z);cone.rotation.z=-Math.PI/2;windGroup.add(cone);
    return m;
  }
  const arrowMats=[arrow(-6,14),arrow(4,14.8),arrow(13,14.2)];

  /* ---------------- routes for three cycles ---------------- */
  function routeMaterial(color){
    const map=tex.dash.clone();map.wrapS=map.wrapT=T.RepeatWrapping;map.repeat.set(14,1);map.needsUpdate=true;
    const m=new T.MeshBasicMaterial({map,color,transparent:true,opacity:.85,blending:T.NormalBlending,depthWrite:false,side:T.DoubleSide});
    m.userData.routeMap=map;return m;
  }
  function makeRoute(parent,points,color){
    const cv=K.curve(points,true);
    const m=routeMaterial(color);
    const t=K.tube(parent,cv,.24,m,180,6);t.renderOrder=8;
    const haloM=m.clone();haloM.map=m.map.clone();haloM.map.needsUpdate=true;haloM.opacity=.13;haloM.userData.routeMap=haloM.map;
    const h=K.tube(parent,cv,.56,haloM,120,6);h.renderOrder=8;
    const bead=new T.Sprite(new T.SpriteMaterial({map:tex.glow,color,transparent:true,opacity:.9,blending:T.AdditiveBlending,depthWrite:false}));bead.scale.set(2.4,2.4,1);parent.add(bead);
    return {tube:t,halo:h,mat:m,haloMat:haloM,curve:cv,bead};
  }
  const routeOL=makeRoute(cycleOceanLand,[[-30,.8,6],[-28,8,5],[-24,14,3],[-16,17,1],[-6,18.5,0],[2,19,1],[8,19.5,2],[11,14,4],[10,7,4],[5,H(5,4.2)+.6,4.2],[0,H(0,4.6)+.5,4.6],[-6,H(-6,4.7)+.4,4.7],[-12,.8,4],[-22,.6,5]],0x4db7e8);
  const routeOO=makeRoute(cycleOceanOcean,[[-34,.6,4],[-33,8,3],[-30,14,2],[-27,17,4],[-27,9,7],[-30,3,8],[-34,.6,4]],0x54d6c0);
  const routeLL=makeRoute(cycleLandLand,[[28,H(28,3)+.5,3],[30,10,2],[32,15,4],[33,10,7],[31,H(31,6)+.5,6],[28,H(28,3)+.5,3]],0xe0ad55);
  const routes=[routeOL,routeOO,routeLL];routes.forEach(r=>{r.tube.visible=false;r.halo.visible=false;});

  /* ---------------- labels (scene anchors; visibility driven by stage) ---------------- */
  label('海洋',-26,4,10,0);
  label('海岸平原',-8,3,14,0);
  label('山地 · 迎风坡',11,15.5,7,0);
  label('内陆高原',26,8.6,9,0);
  label('大气水汽',-2,21.5,4,0);
  label('海面蒸发 ↑',-24,8,7,1);
  label('陆面蒸发与植物蒸腾',-3,8,-4,1);
  label('太阳辐射 · 供给能量',-28,22,1,1);
  label('向陆水汽输送 →',-12,19,4,2);
  label('迎风坡抬升',2,16.5,6,2);
  label('背风坡下沉 · 少雨',19,11.5,5,2);
  label('地形雨（迎风坡）',7,12.5,6,3);
  label('背风坡少雨',19,10.8,4,3);
  label('坡面汇流',6,7.5,6,4);
  label('河流',-1,3.8,4.2,4);
  label('汇入海洋',-12.5,2.6,7,4);
  label('表层土壤',-9,.6,20.6,5,'detail');
  label('包气带',-9,-.5,20.6,5,'detail');
  label('下渗 ↓',-5,.7,20.6,5,'detail');
  label('含水层',-7,-2.6,20.6,6,'detail');
  label('隔水层',-7,-4.2,20.6,6,'detail');
  label('地下径流（已加速）',-2,-2.9,20.6,6,'detail');
  label('基岩',-7,-9.0,20.6,6,'detail');
  label('海陆间循环',4,23.5,3,7,'cycle-a');
  label('海上内循环',-30,21,3,7,'cycle-b');
  label('陆地内循环',23,18,5,7,'cycle-c');

  /* ---------------- cycle highlight ---------------- */
  const cycleList=[
    {key:'ocean-land',group:cycleOceanLand,route:routeOL},
    {key:'ocean-ocean',group:cycleOceanOcean,route:routeOO},
    {key:'land-land',group:cycleLandLand,route:routeLL}
  ];
  cycleList.forEach(c=>{
    c.group.userData.lit=true;
    c.group.traverse(o=>{
      if(!o.material)return;
      const mats=Array.isArray(o.material)?o.material:[o.material];
      for(const m of mats){if(m.userData.dyn===undefined)m.userData.dyn=(m.uniforms&&m.uniforms.uOpacity)?m.uniforms.uOpacity.value:m.opacity;}
    });
  });
  function applyLevels(){
    for(const c of cycleList){
      const lvl=c.group.userData.lit?1:.10;
      const vis=!!c.group.userData.routeVisible;
      if(c.route){
        c.route.mat.userData.dyn=vis?(currentMode==='all'?.78:.95):0;
        c.route.haloMat.userData.dyn=vis?(currentMode==='all'?.14:.26):0;
        c.route.tube.visible=vis;c.route.halo.visible=vis;if(c.route.bead)c.route.bead.visible=vis;
      }
      c.group.traverse(o=>{
        if(!o.material)return;
        const mats=Array.isArray(o.material)?o.material:[o.material];
        for(const m of mats){
          const d=m.userData.dyn===undefined?(m.uniforms&&m.uniforms.uOpacity?m.uniforms.uOpacity.value:m.opacity):m.userData.dyn;
          if(m.uniforms&&m.uniforms.uOpacity)m.uniforms.uOpacity.value=d*lvl;
          else m.opacity=d*lvl;
        }
      });
    }
  }
  let currentMode='all';
  function setCycle(mode){
    currentMode=mode||'all';
    for(const c of cycleList)c.group.userData.lit=currentMode==='all'||currentMode===c.key;
    applyLevels();
  }

  /* ---------------- stage / camera / update ---------------- */
  const stageFactor={evap:1,transport:1,rain:1,runoff:1,infil:1,ground:1,cloud:1,oceanRain:1,landRain:1};
  const stageProfiles=[
    {evap:1,transport:1,rain:.5,runoff:1,infil:1,ground:1,cloud:1,oceanRain:.55,landRain:.6},
    {evap:1.35,transport:.5,rain:.35,runoff:.6,infil:.6,ground:.6,cloud:.9,oceanRain:.5,landRain:.5},
    {evap:.7,transport:1.45,rain:.5,runoff:.7,infil:.6,ground:.6,cloud:1,oceanRain:.6,landRain:.6},
    {evap:.5,transport:.6,rain:1.6,runoff:.8,infil:.8,ground:.7,cloud:1,oceanRain:.7,landRain:1},
    {evap:.7,transport:.8,rain:.65,runoff:1.6,infil:.6,ground:.6,cloud:.85,oceanRain:.5,landRain:.7},
    {evap:.15,transport:.2,rain:.9,runoff:.5,infil:1.6,ground:.35,cloud:.55,oceanRain:.1,landRain:.1},
    {evap:.1,transport:.1,rain:.3,runoff:.2,infil:.6,ground:1.6,cloud:.45,oceanRain:.05,landRain:.05},
    {evap:1,transport:1,rain:.65,runoff:1.1,infil:1,ground:1,cloud:1,oceanRain:.6,landRain:.7}
  ];
  function setStage(i){
    const r=i===7;
    for(const c of cycleList)if(c.route)c.group.userData.routeVisible=r;
    windGroup.visible=(i===2||i===7);
    Object.assign(stageFactor,stageProfiles[Math.max(0,Math.min(7,i))]);
    setCycle('all');
  }

  const targets=K.targets([
    {target:[2,0,0],distance:104,azimuth:.20,polar:.98},
    {target:[-10,4,4],distance:58,azimuth:.24,polar:1.06},
    {target:[0,10,0],distance:70,azimuth:.22,polar:1.08},
    {target:[6,11,0],distance:64,azimuth:.28,polar:1.04},
    {target:[2,3,2],distance:60,azimuth:.20,polar:.95},
    {target:[-8,-1.2,20],distance:32,azimuth:.08,polar:1.46},
    {target:[-7,-3.4,20],distance:34,azimuth:.05,polar:1.54},
    {target:[-1,0,0],distance:112,azimuth:.20,polar:.96}
  ]);

  let lastCycle='all';
  return {
    targets,
    setStage,
    setCutaway(open){underground.visible=!!open;},
    setCycle,
    update(time,dt,state){
      const values=state.values;
      const live=window.HydroModel.step(state.playing?dt:0,values,state.playing);
      const sunV=clamp(Number(values.sun)/70,0,1.45),humV=clamp(Number(values.humidity)/65,0,1.55),windV=clamp(Number(values.wind),0,10);
      const dimV=clamp(.35+.65*Math.min(1,sunV),.35,1);
      const E=live.E,P=live.P,runoffV=live.runoff,infilV=live.infiltration;
      const activity=E/45.5;

      sun.intensity=.30+3.50*Math.min(1.15,sunV);sun.color.setHex(0xffe4bd);
      hemi.intensity=.16+.30*Math.min(1,sunV);
      skyUniforms.uDim.value=dimV;sunGlow.material.opacity=.12+.68*Math.min(1,sunV);sunGlow.scale.setScalar(70+26*Math.min(1,sunV));
      oceanUniforms.uTime.value=time;oceanUniforms.uWind.value=windV;oceanUniforms.uDim.value=dimV;
      waterWallMat.uniforms.uTime.value=time;waterWallMat.uniforms.uDim.value=dimV;
      riverUniforms.uTime.value=time;riverGlowMat.map.offset.x=-time*.22;riverUniforms.uSpeed.value=.25+.65*clamp(runoffV/29.6,.1,1.2);riverUniforms.uDim.value=dimV;
      lakePlain.u.uTime.value=time;lakePlain.u.uDim.value=dimV;lakeInland.u.uTime.value=time;lakeInland.u.uDim.value=dimV;

      const SF=stageFactor;
      evapNear.update(time,activity*SF.evap);evapFar.update(time,activity*SF.evap);
      evapLand.update(time,activity*.85*SF.evap);trans.update(time,activity*.9*SF.evap);
      transport.mat.userData.dyn=.20+.38*clamp(humV,0,1.2);
      transport.update(time,.015+.062*(windV/10));
      transport.setActive((30+128*(windV/10)*clamp(humV,0,1.15))*SF.transport);
      transport.points.userData.speed=.015+.062*(windV/10);
      streamMatA.userData.dyn=.3+.55*(windV/10)*clamp(humV,0,1.2);
      streamMatB.userData.dyn=.2+.4*(windV/10)*clamp(humV,0,1.2);
      streamMatA.map.offset.x=-time*(.03+.06*(windV/10));streamMatB.map.offset.x=-time*(.025+.05*(windV/10));
      const slant=-windV*.022;
      rainMain.update(time,clamp(P/45.5,0,1.15)*SF.rain,slant);
      rainLee.update(time,clamp(P/45.5,0,1.15)*.18*SF.rain,slant);
      rainOcean.update(time,clamp(live.S/65,0,1.1)*SF.oceanRain,slant);
      rainInland.update(time,clamp(activity*.9,0,1)*SF.landRain,slant);

      runoff.update(time,.25+.6*clamp(runoffV/29.6,0,1.3));
      runoff.setActive(110*clamp(runoffV/29.6,.02,1.25)*SF.runoff);
      runoff.points.userData.activity=runoffV/29.6;
      sheet.forEach(s=>{s.update(time,.2+.5*clamp(runoffV/29.6,0,1.2));s.setActive(26*clamp(runoffV/29.6,0,1.2)*SF.runoff);});
      infil.update(time,infilV/15.925*SF.infil);
      groundwater.update(time,.012+.014*clamp(infilV/15.925,0,1));
      groundwater.setActive(80*clamp(infilV/15.925,0,1)*SF.ground);
      groundwater.points.userData.activity=infilV/15.925;
      underground.visible=state.cutaway!==false;

      const weatherS=clamp(live.S/65,0,1.25),weatherE=clamp(activity,0,1.2);
      const cloudSet=[[cloudMain,.40,weatherS],[cloudLow,.22,weatherS],[cloudLee,.24,weatherS],[cloudMarine,.38,weatherS],[cloudInland,.34,weatherE]];
      for(const [cl,base,weather] of cloudSet){
        cl.mat.userData.dyn=base*(.42+.58*weather)*dimV*SF.cloud;
        cl.mat.uniforms.uDim.value=dimV;
        cl.mat.uniforms.uSunW.value.copy(sunDir);
        cl.mat.uniforms.uTime.value=time;
      }
      cirrusMat.uniforms.uTime.value=time;cirrusMat.uniforms.uDim.value=dimV;cirrusMat.uniforms.uSunW.value.copy(sunDir);cirrusMat.uniforms.uOpacity.value=.14*(.35+.65*dimV);
      cloudMain.group.position.x=Math.sin(time*.035)*windV*.05;
      cloudLow.group.position.x=Math.sin(time*.04+.5)*windV*.04;
      cloudLee.group.position.x=Math.sin(time*.03+1)*windV*.04;
      cloudMarine.group.position.x=Math.sin(time*.04)*windV*.06;
      cloudInland.group.position.x=Math.sin(time*.028+2)*windV*.03;

      arrowMats.forEach(m=>{m.map.offset.x=-time*(.05+.12*(windV/10));});
      windGroup.traverse(o=>{if(o.material&&o.material.userData&&o.material.userData.arrow)o.material.opacity=.12+.5*(windV/10);});

      const heroP=(.18+time*.035)%1;const hp=heroCurve.getPointAt(heroP);hero.position.copy(hp);heroHalo.position.copy(hp);
      for(let i=0;i<16;i++){const t=(heroP-i*.006+1)%1;const p=heroCurve.getPointAt(t);trail.positions[i*3]=p.x;trail.positions[i*3+1]=p.y;trail.positions[i*3+2]=p.z;}
      trail.geo.attributes.position.needsUpdate=true;trail.mat.userData.dyn=.8;

      routes.forEach((rt,i)=>{rt.mat.map.offset.x=-time*.12;rt.haloMat.map.offset.x=-time*.12;const bp=rt.curve.getPointAt((time*.045+i*.31)%1);rt.bead.position.copy(bp);rt.bead.material.userData.dyn=.9;});

      const mode=state.cycle||'all';if(mode!==lastCycle){lastCycle=mode;setCycle(mode);}else applyLevels();

      foamMat.map.offset.x=-time*.03;foamMat.opacity=.38+.2*Math.sin(time*.7);
      applyLevels();
    }
  };
};
})();
