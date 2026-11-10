/* 共享角色体型库：蛋仔(保留) / 方块人 / 胶囊人 / 火柴人。
   build(type,body,cap) 返回外层 Group；userData.rig 为内层（供步行 bob）。 */
window.EGGY_CHARACTERS=(()=>{ 'use strict';
const T=window.THREE;
const M=(c,o={})=>new T.MeshStandardMaterial(Object.assign({color:c,roughness:.55,metalness:.05},o));
const put=(rig,geo,m,x=0,y=0,z=0,sx=1,sy=1,sz=1,rz=0)=>{const e=new T.Mesh(geo,m);e.position.set(x,y,z);e.scale.set(sx,sy,sz);e.rotation.z=rz;rig.add(e);return e;};
const eyes=(rig,y,z,r=.09,pr=.045,dx=.18)=>{for(const s of [-1,1]){put(rig,new T.SphereGeometry(r,12,10),M(0xffffff),s*dx,y,z);put(rig,new T.SphereGeometry(pr,10,8),M(0x22333a),s*dx,y,z+r*.6);}};
const wrap=rig=>{const g=new T.Group();g.add(rig);g.userData.rig=rig;return g;};

function egg(body,cap){const rig=new T.Group();
 put(rig,new T.SphereGeometry(.55,24,18),M(body),0,.66,0,1,1.12,1);
 put(rig,new T.SphereGeometry(.40,24,14,0,Math.PI*2,0,Math.PI/2),M(cap),0,1.10,0,1,.72,1);
 put(rig,new T.CylinderGeometry(.40,.40,.09,24),M(0xf4f6f4),0,1.06,0);
 eyes(rig,.80,.50);
 for(const s of [-1,1])put(rig,new T.SphereGeometry(.12,12,10),M(0x43c6ac),s*.56,.62,0);
 const r=put(rig,new T.TorusGeometry(.46,.035,10,32),M(0xf4f6f4),0,.06,0);r.rotation.x=Math.PI/2;
 return wrap(rig);}

function block(body,cap){const rig=new T.Group();const h=c=>M(c,{roughness:.7,metalness:.08});
 put(rig,new T.BoxGeometry(.70,.75,.42),h(body),0,.78,0);
 put(rig,new T.BoxGeometry(.50,.45,.45),h(0xf2d3b3),0,1.38,0);
 put(rig,new T.BoxGeometry(.54,.12,.49),h(cap),0,1.66,0);
 put(rig,new T.BoxGeometry(.58,.05,.52),h(cap),0,1.60,.02);
 for(const s of [-1,1]){put(rig,new T.BoxGeometry(.12,.14,.05),M(0xffffff),s*.13,1.40,.23);put(rig,new T.BoxGeometry(.06,.07,.04),M(0x22333a),s*.13,1.40,.26);}
 for(const s of [-1,1]){put(rig,new T.BoxGeometry(.14,.55,.14),h(body),s*.44,.85,0);put(rig,new T.BoxGeometry(.13,.13,.13),h(0x43c6ac),s*.44,.52,0);put(rig,new T.BoxGeometry(.17,.40,.18),h(0x3a4a52),s*.18,.20,0);put(rig,new T.BoxGeometry(.20,.10,.26),h(0x22333a),s*.18,.05,.04);}
 return wrap(rig);}

function capsule(body,cap){const rig=new T.Group();const v=c=>M(c,{roughness:.4});
 put(rig,new T.CapsuleGeometry(.34,.50,8,16),v(body),0,.78,0);
 put(rig,new T.SphereGeometry(.30,20,14),v(0xf2d3b3),0,1.38,0);
 put(rig,new T.SphereGeometry(.31,20,12,0,Math.PI*2,0,Math.PI/2),v(cap),0,1.44,0,1,.7,1);
 eyes(rig,1.38,.26,.07,.035,.12);
 for(const s of [-1,1]){put(rig,new T.CapsuleGeometry(.08,.40,6,10),v(body),s*.42,.85,0,1,1,1,s*.25);put(rig,new T.SphereGeometry(.09,10,8),v(0x43c6ac),s*.50,.58,0);put(rig,new T.CapsuleGeometry(.09,.30,6,10),v(0x3a4a52),s*.16,.25,0);put(rig,new T.SphereGeometry(.10,10,8),v(0x22333a),s*.16,.06,.05);}
 return wrap(rig);}

function stick(body,cap){const rig=new T.Group();const l=c=>M(c,{roughness:.6});
 put(rig,new T.SphereGeometry(.22,18,14),l(body),0,1.45,0);
 put(rig,new T.CylinderGeometry(.05,.05,.62,10),l(body),0,1.02,0);
 eyes(rig,1.48,.18,.06,.03,.09);
 for(const s of [-1,1]){put(rig,new T.CylinderGeometry(.035,.035,.55,8),l(body),s*.26,1.05,0,1,1,1,s*.55);put(rig,new T.SphereGeometry(.06,10,8),l(0x43c6ac),s*.42,.82,0);put(rig,new T.CylinderGeometry(.04,.04,.62,8),l(body),s*.12,.36,0,1,1,1,s*.12);put(rig,new T.SphereGeometry(.07,10,8),l(0x22333a),s*.16,.06,.03);}
 const hat=put(rig,new T.ConeGeometry(.24,.18,12),l(cap),0,1.70,0);
 return wrap(rig);}

const TYPES=[{id:'egg',name:'蛋仔'},{id:'block',name:'方块人'},{id:'capsule',name:'胶囊人'},{id:'stick',name:'火柴人'}];
const BUILD={egg,block,capsule,stick};
return {TYPES,build:(type,body,cap)=>(BUILD[type]||egg)(body,cap)};
})();