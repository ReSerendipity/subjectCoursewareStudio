/* Shared procedural geometry; no network assets or renderer ownership. */
(function () {
  'use strict';
  const TAU = Math.PI * 2;
  function conic(angle, height, extent = 8, samples = 1600) {
    const m = Math.tan(angle * Math.PI / 180), k = 1 / Math.sqrt(3);
    const segments = []; let run = [], previous = null;
    function finish() { if (run.length > 1) segments.push(run); run = []; previous = null; }
    for (let i = 0; i <= samples; i++) {
      const phi = i / samples * TAU, den = 1 - m * k * Math.cos(phi);
      const y = height / den, p = [k * y * Math.cos(phi), y, k * y * Math.sin(phi)];
      if (!Number.isFinite(y) || Math.abs(y) > extent || Math.abs(den) < 1e-10) { finish(); continue; }
      if (previous && (previous[1] * y < 0 || Math.hypot(...p.map((v, j) => v - previous[j])) > 0.9)) finish();
      run.push(p); previous = p;
    }
    finish();
    if (segments.length > 1) {
      const first = segments[0], last = segments[segments.length - 1];
      if (Math.hypot(...first[0].map((v, j) => v - last[last.length - 1][j])) < 1e-7) {
        segments[0] = last.concat(first.slice(1)); segments.pop();
      }
    }
    return segments;
  }
  function create(ctx) {
    const T = ctx.THREE, root = ctx.root, cache = new Map(), geo = new Map();
    const v = p => new T.Vector3(...p);
    const material = (color, options = {}) => {
      if (color && color.isMaterial) return color;
      const key = JSON.stringify([color, options]);
      if (!cache.has(key)) cache.set(key, new T.MeshStandardMaterial({color, roughness: 0.58, metalness: 0.12, ...options}));
      return cache.get(key);
    };
    const colors = {silver:0xc5d1d6, white:0xeeeae0, copper:0xb76a36, dark:0x293d49, blue:0x4696b1, gold:0xedb553, grass:0x738c57, wood:0x805a39, brick:0xa96149};
    const M = {};
    Object.keys(colors).forEach(k => M[k] = material(colors[k],{metalness:['silver','copper'].includes(k)?0.7:0.08}));
    M.glass = material(0xaedfe5,{transparent:true,opacity:0.2,depthWrite:false,side:T.DoubleSide,metalness:0.1,roughness:0.24});
    const group = (parent = root, x = 0, y = 0, z = 0) => {const g=new T.Group();g.position.set(x,y,z);parent.add(g);return g;};
    function mesh(parent, geometry, mat, position = [0,0,0], scale) {
      const o = new T.Mesh(geometry,material(mat));o.position.set(...position);if(scale)o.scale.set(...scale);
      o.castShadow = !o.material.transparent; o.receiveShadow = true;parent.add(o);return o;
    }
    function geometry(key, build) {if(!geo.has(key))geo.set(key,build());return geo.get(key);}
    function box(p,x,y,z,w,h,d,mat=M.white) {return mesh(p,geometry('box',()=>new T.BoxGeometry(1,1,1)),mat,[x,y,z],[w,h,d]);}
    function sphere(p,x,y,z,r,mat=M.white,scale=[1,1,1]) {return mesh(p,geometry('sphere',()=>new T.SphereGeometry(1,16,10)),mat,[x,y,z],scale.map(s=>s*r));}
    function cyl(p,x,y,z,r,h,mat=M.silver,rt=r,segments=20) {
      return mesh(p,geometry(`cy${r}/${rt}/${h}/${segments}`,()=>new T.CylinderGeometry(rt,r,h,segments)),mat,[x,y,z]);
    }
    function ring(p,x,y,z,r,tube=0.06,mat=M.silver,axis='y') {
      const o=mesh(p,geometry(`ring${r}/${tube}`,()=>new T.TorusGeometry(r,tube,6,40)),mat,[x,y,z]);
      if(axis==='y')o.rotation.x=Math.PI/2;if(axis==='x')o.rotation.y=Math.PI/2;return o;
    }
    function beam(p,a,b,width=0.08,mat=M.silver,square=false) {
      const A=v(a),B=v(b),d=B.clone().sub(A),len=d.length();
      const o=square?box(p,0,0,0,width,len,width,mat):cyl(p,0,0,0,width,len,mat,width,8);
      o.position.copy(A.add(B).multiplyScalar(.5));o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),d.normalize());return o;
    }
    function batch(p,g,mat,items) {
      const o=new T.InstancedMesh(g,material(mat),items.length),dummy=new T.Object3D();
      items.forEach((it,i)=>{dummy.position.set(...(it.p||[0,0,0]));dummy.scale.set(...(it.s||[1,1,1]));dummy.rotation.set(...(it.r||[0,0,0]));if(it.q)dummy.quaternion.copy(it.q);dummy.updateMatrix();o.setMatrixAt(i,dummy.matrix);if(it.c!==undefined)o.setColorAt(i,new T.Color(it.c));});
      o.castShadow=!o.material.transparent;o.receiveShadow=true;p.add(o);return o;
    }
    function beams(p,segments,width=.06,mat=M.silver) {
      return batch(p,geometry('beamUnit',()=>new T.CylinderGeometry(1,1,1,6)),mat,segments.map(([a,b])=>{
        const A=v(a),B=v(b),d=B.clone().sub(A);return {p:A.add(B).multiplyScalar(.5).toArray(),s:[width,d.length(),width],q:new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),d.normalize())};
      }));
    }
    function path(points,closed=false,smooth=true) {
      const ps=points.map(v);
      if(smooth)return new T.CatmullRomCurve3(ps,closed,'centripetal');
      const c=new T.CurvePath();for(let i=1;i<ps.length;i++)c.add(new T.LineCurve3(ps[i-1],ps[i]));if(closed)c.add(new T.LineCurve3(ps[ps.length-1],ps[0]));return c;
    }
    function pipe(p,points,r=.1,mat=M.copper,closed=false,smooth=true) {
      const curve=typeof points.getPoint==='function'?points:path(points,closed,smooth);
      const o=mesh(p,new T.TubeGeometry(curve,Math.max(24,Math.min(140,Math.round(curve.getLength()*5))),r,8,closed),mat);
      o.userData.curve=curve;return o;
    }
    function line(p,points,color=0x78909b,closed=false) {
      const ps=closed?points.concat([points[0]]):points;
      const l=new T.Line(new T.BufferGeometry().setFromPoints(ps.map(v)),color&&color.isMaterial?color:new T.LineBasicMaterial({color}));p.add(l);return l;
    }
    function particles(p,curve,color=0x5bccdd,count=14,r=.12,arrows=false) {
      const g=arrows?new T.ConeGeometry(r,r*3,7):geometry('particle',()=>new T.SphereGeometry(1,8,6));
      const m=material(color,{emissive:color,emissiveIntensity:.35,roughness:.32});
      const o=new T.InstancedMesh(g,m,count);o.frustumCulled=false;p.add(o);
      const dummy=new T.Object3D(),up=new T.Vector3(0,1,0);
      const update=(time,speed=.08,amount=1,facing=speed)=>{
        o.count=Math.max(0,Math.min(count,Math.round(count*amount)));
        for(let i=0;i<o.count;i++){
          const u=((i/count+time*speed)%1+1)%1;
          dummy.position.copy(curve.getPointAt(u));
          if(arrows)dummy.quaternion.setFromUnitVectors(up,curve.getTangentAt(u).multiplyScalar(facing<0?-1:1).normalize());
          dummy.scale.setScalar(arrows?1:r);dummy.updateMatrix();o.setMatrixAt(i,dummy.matrix);
        }o.instanceMatrix.needsUpdate=true;
      };update(0);return {mesh:o,update,curve};
    }
    function ladder(p,x,y,z,height,width=.5) {
      const seg=[[[x-width/2,y,z],[x-width/2,y+height,z]],[[x+width/2,y,z],[x+width/2,y+height,z]]];
      for(let h=0;h<height;h+=.3)seg.push([[x-width/2,y+h,z],[x+width/2,y+h,z]]);return beams(p,seg,.035);
    }
    function platform(p,x,y,z,w,d,legs=false) {
      box(p,x,y,z,w,.16,d,M.silver);const seg=[];
      for(const zz of [-d/2,d/2]){
        seg.push([[x-w/2,y+.8,z+zz],[x+w/2,y+.8,z+zz]]);
        for(let xx=-w/2;xx<=w/2+.01;xx+=Math.max(.7,w/4))seg.push([[x+xx,y,z+zz],[x+xx,y+.8,z+zz]]);
      }
      for(const xx of [-w/2,w/2]){seg.push([[x+xx,y+.8,z-d/2],[x+xx,y+.8,z+d/2]]);if(legs)for(const zz of [-d/2,d/2])seg.push([[x+xx,0,z+zz],[x+xx,y,z+zz]]);}
      beams(p,seg,.035,M.silver);
    }
    function wheel(p,x,y,z,r=.5,mat=M.dark,spokes=8) {
      const g=group(p,x,y,z);ring(g,0,0,0,r,.09,mat,'z');cyl(g,0,0,0,.14,.24,mat).rotation.x=Math.PI/2;
      const seg=[];for(let i=0;i<spokes;i++){const a=i/spokes*TAU;seg.push([[0,0,0],[r*Math.cos(a),r*Math.sin(a),0]]);}beams(g,seg,.035,mat);return g;
    }
    function grove(p,positions,seed=1) {
      const trunks=[],tops=[];positions.forEach(([x,y,z,s=1],i)=>{
        trunks.push({p:[x,y+s*.65,z],s:[.12*s,1.3*s,.12*s]});
        for(let j=0;j<3;j++)tops.push({p:[x+Math.sin(i*3+j+seed)*.3*s,y+(1.2+j*.33)*s,z+Math.cos(i+j)*.25*s],s:[s*(.65-j*.09),s*.65,s*(.65-j*.09)],c:[0x53744b,0x6e8a55,0x3d6e58][(i+j)%3]});
      });
      batch(p,geometry('treeTrunk',()=>new T.CylinderGeometry(.65,1,1,7)),M.wood,trunks);
      batch(p,geometry('treeTop',()=>new T.IcosahedronGeometry(1,1)),material(0xffffff,{roughness:1}),tops);
    }
    function terrain(p,w,d,height,color=0x829471,nx=48,nz=32) {
      const g=new T.PlaneGeometry(w,d,nx,nz);g.rotateX(-Math.PI/2);
      const a=g.attributes.position,c=[];
      for(let i=0;i<a.count;i++){
        const x=a.getX(i),z=a.getZ(i),y=height(x,z);a.setY(i,y);
        const col=new T.Color(typeof color==='function'?color(x,y,z):color);col.multiplyScalar(.93+.07*Math.sin(x*2.1+z*3.7));c.push(col.r,col.g,col.b);
      }
      g.setAttribute('color',new T.Float32BufferAttribute(c,3));g.computeVertexNormals();return mesh(p,g,material(0xffffff,{vertexColors:true,roughness:.95}));
    }
    function water(p,x,y,z,w,d,color=0x538b9a) {
      const g=new T.PlaneGeometry(w,d,48,28);g.rotateX(-Math.PI/2);
      const o=mesh(p,g,material(color,{metalness:.36,roughness:.24,transparent:true,opacity:.87,side:T.DoubleSide}),[x,y,z]);o.castShadow=false;
      const a=g.attributes.position;
      return {mesh:o,update(t,amp=.04){for(let i=0;i<a.count;i++)a.setY(i,amp*(Math.sin(a.getX(i)*2.2+t*.7)+.4*Math.sin(a.getZ(i)*3.7-t*.5)));a.needsUpdate=true;g.computeVertexNormals();}};
    }
    function building(p,x,z,w,d,h,color=M.white,roof=0x496b76) {
      const g=group(p,x,0,z);box(g,0,h/2,0,w,h,d,color);box(g,0,h+.09,0,w+.15,.18,d+.15,roof);
      const windows=[];for(let ix=-w/2+.4;ix<w/2-.2;ix+=.6)for(let yy=.75;yy<h-.15;yy+=.8){windows.push({p:[ix,yy,d/2+.015],s:[.37,.4,.035]});windows.push({p:[ix,yy,-d/2-.015],s:[.37,.4,.035]});}
      batch(g,geometry('box',()=>new T.BoxGeometry(1,1,1)),material(0x355b6c,{metalness:.35}),windows);box(g,0,.5,d/2+.04,.6,1,.05,M.dark);return g;
    }
    function person(p,x,y,z,robe=0x5d8897,seated=false) {
      const g=group(p,x,y,z);cyl(g,0,seated?.43:.65,0,seated?.22:.18,seated?.6:.8,robe,.12,10);
      sphere(g,0,seated?.94:1.23,0,.18,0xd8ac89);sphere(g,0,seated?1.06:1.35,-.025,.16,0x343435,[1,.6,1]);
      const arms=seated?[[[-.14,.6,0],[-.32,.45,.3]],[[.14,.6,0],[.25,.55,.35]]]:[[[-.13,.94,0],[-.27,.45,.03]],[[.13,.94,0],[.26,.45,.03]]];
      beams(g,arms,.065,robe);if(seated){box(g,0,.17,.2,.45,.25,.58,robe);}else beams(g,[[[-.08,.4,0],[-.08,.04,0]],[[.08,.4,0],[.08,.04,0]]],.07,M.dark);return g;
    }
    function road(p,x,z,w,d) {
      box(p,x,.04,z,w,.08,d,0x4b5455);const items=[];
      if(w>d)for(let xx=-w/2+.5;xx<w/2;xx+=1.5)items.push({p:[x+xx,.088,z],s:[.7,.01,.055]});
      else for(let zz=-d/2+.5;zz<d/2;zz+=1.5)items.push({p:[x,.088,z+zz],s:[.055,.01,.7]});
      batch(p,geometry('box',()=>new T.BoxGeometry(1,1,1)),M.white,items);
    }
    function texture(text,background='#edf0e9',foreground='#244454',w=512,h=128) {
      if(typeof document==='undefined'||!document.createElement)return null;
      const canvas=document.createElement('canvas');canvas.width=w;canvas.height=h;
      const c=canvas.getContext('2d');if(!c)return null;
      c.fillStyle=background;c.fillRect(0,0,w,h);c.fillStyle=foreground;c.font=`600 ${Math.min(h*.55,w/(text.length*.62))}px sans-serif`;c.textAlign='center';c.textBaseline='middle';c.fillText(text,w/2,h/2,w*.95);
      const t=new T.CanvasTexture(canvas);t.colorSpace=T.SRGBColorSpace;return t;
    }
    function sign(p,text,x,y,z,w=3,h=.6,bg='#edf0e9',fg='#244454') {
      const tex=texture(text,bg,fg),mat=new T.MeshBasicMaterial({color:tex?0xffffff:0xe9efea,map:tex,side:T.DoubleSide});
      return mesh(p,new T.PlaneGeometry(w,h),mat,[x,y,z]);
    }
    function highlight(groups) {
      const membership=new Map(),variants=new Map(),entries=[];
      groups.forEach((g,i)=>{if(g)g.traverse(o=>{
        if(o.isMesh&&!Array.isArray(o.material)&&o.material.emissive&&!o.material.transparent){
          if(!membership.has(o))membership.set(o,[]);membership.get(o).push(i);
        }
      });});
      membership.forEach((indices,o)=>{
        const original=o.material,key=indices.join(',');
        if(!variants.has(original))variants.set(original,new Map());
        const byStage=variants.get(original);
        if(!byStage.has(key)){
          const m=original.clone();byStage.set(key,m);
          entries.push({m,indices,color:m.emissive.clone(),intensity:m.emissiveIntensity});
        }
        o.material=byStage.get(key);
      });
      const accent=new T.Color(0x66b6bb);
      return index=>entries.forEach(({m,indices,color,intensity})=>{
        m.emissive.copy(color);m.emissiveIntensity=intensity;
        if(index>0&&indices.includes(index)){m.emissive.lerp(accent,.32);m.emissiveIntensity=Math.max(.4,intensity);}
      });
    }
    function targets(points,dist=20) {return points.map((p,i)=>({target:p,distance:i?dist:38,azimuth:.55,polar:1.05}));}
    function setText(anchor,text){if(anchor&&anchor.userData&&anchor.userData.element)anchor.userData.element.textContent=text;}
    function disposeGroup(g){while(g.children.length){const c=g.children[0];c.traverse(o=>{if(o.geometry)o.geometry.dispose();});g.remove(c);}}
    return {T,root,M,material,mesh,group,box,sphere,cyl,ring,beam,beams,batch,path,pipe,line,particles,ladder,platform,wheel,grove,terrain,water,building,person,road,texture,sign,highlight,targets,setText,disposeGroup,v,TAU};
  }
  window.SceneKit = {create,conic};
}());
