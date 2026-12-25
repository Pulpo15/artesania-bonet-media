// Piezas en milímetros reales, apoyadas en y=0 y con el frente hacia +z.
import * as T from './lib/three.module.min.js';
import {RoundedBoxGeometry} from './lib/RoundedBoxGeometry.js';
import {mergeGeometries} from './lib/BufferGeometryUtils.js';
let sem=7;const az=()=>(sem=(sem*16807)%2147483647)/2147483647,en=(a,b)=>a+(b-a)*az();
export const semilla=n=>{sem=n};export{az,en};
const L=new T.TextureLoader();
const tex=(u,c)=>{const t=L.load(new URL(u,import.meta.url).href,()=>dispatchEvent(new Event('abe-textura')));t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=2;if(c)t.colorSpace=T.SRGBColorSpace;return t};
const lienzo=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;t.colorSpace=T.SRGBColorSpace;t.anisotropy=2;return t};
export{lienzo};
const madera=tex('img/madera.jpg',1);
const gajo=lienzo(64,256,(x,w,h)=>{x.fillStyle='#e85a0c';x.fillRect(0,0,w,h);const g=x.createLinearGradient(0,0,w,0);g.addColorStop(0,'#c9430c');g.addColorStop(.22,'#e85a0c00');g.addColorStop(.78,'#e85a0c00');g.addColorStop(1,'#c9430c');x.fillStyle=g;x.fillRect(0,0,w,h);x.strokeStyle='#fff3dc';x.lineCap='round';x.lineWidth=3.5;x.beginPath();x.moveTo(32,30);x.lineTo(32,226);for(let y=52;y<222;y+=26){x.moveTo(17,y-13);x.lineTo(32,y);x.lineTo(47,y-13)}x.stroke()});
const std=o=>new T.MeshStandardMaterial({vertexColors:true,...o});
const M={madera:std({map:madera,roughness:.78}),mate:std({roughness:.8,side:T.DoubleSide}),brillo:std({roughness:.28,side:T.DoubleSide}),satinado:std({roughness:.48,side:T.DoubleSide,envMapIntensity:.6}),metal:std({roughness:.28,metalness:.9}),mandarina:std({map:gajo,roughness:.38})};
// une todas las partes de un mismo material en una sola malla
class Obra{constructor(){this.g={}}
 pon(m,geo,color,mat,f){let g=geo.index?geo:geo;const n=g.attributes.position.count,c=new Float32Array(n*3),k=new T.Color(color),q=new T.Color(),P=g.attributes.position,N=g.attributes.normal;
  for(let i=0;i<n;i++){q.copy(k);if(f)f(q,P.getX(i),P.getY(i),P.getZ(i),N.getX(i),N.getY(i),N.getZ(i));c[i*3]=q.r;c[i*3+1]=q.g;c[i*3+2]=q.b}
  g.setAttribute('color',new T.BufferAttribute(c,3));if(!g.index){g.setIndex([...Array(n).keys()])}if(mat)g.applyMatrix4(mat);(this.g[m]??=[]).push(g);return this}
 fin(){const o=new T.Group();for(const m in this.g){const x=new T.Mesh(mergeGeometries(this.g[m]),M[m]);x.castShadow=x.receiveShadow=true;o.add(x)}return o}}
const mt=(x,y,z,rx=0,ry=0,rz=0,s=1)=>new T.Matrix4().compose(new T.Vector3(x,y,z),new T.Quaternion().setFromEuler(new T.Euler(rx,ry,rz)),new T.Vector3(...(s.length?s:[s,s,s])));
const V=(x,y,z)=>new T.Vector3(x,y,z);
// listón entre dos esquinas; la veta sigue el eje g
function liston(o,[x0,x1],[y0,y1],[z0,z1],g,color,giro){const w=x1-x0,h=y1-y0,d=z1-z0,b=new RoundedBoxGeometry(w,h,d,2,Math.min(.45,w/4,h/4,d/4)),P=b.attributes.position,N=b.attributes.normal,U=b.attributes.uv,a=en(0,1),e=en(0,1);
 for(let i=0;i<P.count;i++){const p=[P.getX(i),P.getY(i),P.getZ(i)],n=[N.getX(i),N.getY(i),N.getZ(i)].map(Math.abs),k=n.indexOf(Math.max(...n)),r=[0,1,2].filter(j=>j!==k);let u,v;if(k===g){u=p[r[0]]*.25;v=p[r[1]]}else{u=p[g];v=p[r.find(j=>j!==g)]}U.setXY(i,u/46+a,v/30+e)}
 const t=en(.88,1.1);
 o.pon('madera',b,color,mt((x0+x1)/2,(y0+y1)/2,(z0+z1)/2,...(giro||[])),(q,x,y,z,nx,ny,nz)=>{const m=Math.max(Math.abs(nx),Math.abs(ny),Math.abs(nz));q.multiplyScalar(t);if(m<.97)q.lerp(new T.Color('#c89a6c'),.45);else if(Math.abs([nx,ny,nz][g])>.9)q.multiplyScalar(.82)});return o}
const tubo=(o,m,ps,r,c,seg=24,lad=6,cerrado=false)=>o.pon(m,new T.TubeGeometry(new T.CatmullRomCurve3(ps,cerrado),seg,r,lad,cerrado),c);
const cil=(o,m,a,b,r0,r1,c,lad=14)=>{const d=b.clone().sub(a),g=new T.CylinderGeometry(r1,r0,d.length(),lad);return o.pon(m,g,c,new T.Matrix4().compose(a.clone().add(b).multiplyScalar(.5),new T.Quaternion().setFromUnitVectors(V(0,1,0),d.normalize()),V(1,1,1)))};
function sup(nu,nv,f){const p=[],u=[],I=[];for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++){p.push(...f(i/nu,j/nv));u.push(i/nu,j/nv)}
 for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){const a=j*(nu+1)+i,b=a+nu+1;I.push(a,b,a+1,a+1,b,b+1)}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(u,2));g.setIndex(I);g.computeVertexNormals();
 const N=g.attributes.normal;for(let j=0;j<=nv;j++){const a=j*(nu+1),b=a+nu,d=Math.hypot(p[a*3]-p[b*3],p[a*3+1]-p[b*3+1],p[a*3+2]-p[b*3+2]);if(d<1e-4){const v=V(N.getX(a)+N.getX(b),N.getY(a)+N.getY(b),N.getZ(a)+N.getZ(b)).normalize();N.setXYZ(a,v.x,v.y,v.z);N.setXYZ(b,v.x,v.y,v.z)}}return g}
const esfera=(r,seg=24)=>new T.SphereGeometry(r,seg,Math.round(seg*.7));

export function carpintero(){semilla(11);const o=new Obra,c='#8d5f43',li=(x,y,z,g,k=c,r)=>liston(o,x,y,z,g,k,r);
 li([-31.5,29.2],[20.8,67.5],[-20.8,-16.8],0);li([-26.7,-20.1],[31,72],[-17,-13],1);li([17.4,24],[31,72],[-17,-13],1);li([-32.4,29.9],[61.8,67.7],[-13.1,-9.4],0);
 li([-31.5,29.2],[20.8,31.5],[-16.9,5.8],0);li([3.2,32],[22,30.8],[5.6,10.9],0);
 li([16,25.6],[4.2,30.4],[9.3,12.9],1,'#6d4a35',[.225]);
 const pata=(x0,x1,za,zb)=>{const zm=(za+zb)/2;li([x0,x1],[0,21.4],[zm-3.1,zm+3.1],1,c,[Math.atan2(za-zb,21)])};
 pata(-27.8,-24.4,-.4,3);pata(22.4,25.8,-.4,3);pata(-27.8,-24.4,-14.2,-16.8);pata(22.4,25.8,-14.2,-16.8);
 li([-32,-27.6],[6.6,12.7],[-27,8.4],2);li([25.6,30],[6.6,12.7],[-27,8.4],2);
 cil(o,'madera',V(20,24,13),V(20,24,26.8),3.4,3.4,'#2c2524',20);
 li([-29.8,-19.8],[31.4,35.6],[-11,4],2,'#dcb083');li([-29,-22.6],[34,45],[-4.2,-1.8],1,'#2b2422',[.45]);
 for(const[x,z]of[[-14.4,1],[-11.2,1.6],[-8,1]]){cil(o,'metal',V(x,32.1,z),V(x+1.6,32.1,z-13),.18,.5,'#c9cccf',8);cil(o,'metal',V(x+1.6,32.1,z-13),V(x+1.7,32.1,z-13.7),1,1,'#dfe2e4',10)}
 cil(o,'madera',V(3.8,34.2,-7.6),V(21.6,34.2,-9.8),2.8,2.8,'#dfb488',20);cil(o,'madera',V(12.2,34,-8),V(9.4,32.6,3),.95,1,'#dfb488',10);
 cil(o,'madera',V(18.2,33.3,12.4),V(25,33.3,-4),1.8,1.5,'#2b2422',14);cil(o,'metal',V(25,33.3,-4),V(30.6,33.1,-17.5),.75,.35,'#c4c7ca',10);
 return o.fin()}

function mandarina(o,x,y,z,r,ry=0){const g=sup(50,12,(u,v)=>{const a=u*Math.PI*2,p=v*Math.PI,l=Math.abs(Math.sin(a*5)),k=r*(.9+.1*Math.pow(l,.55)),h=Math.sin(p),e=1-.24*Math.exp(-p*p*9);return[-Math.cos(a)*k*h,Math.cos(p)*r*.9*e,Math.sin(a)*k*h]});const U=g.attributes.uv;for(let i=0;i<U.count;i++)U.setXY(i,U.getX(i)*10,1-U.getY(i));o.pon('mandarina',g,'#ffffff',mt(x,y,z,0,ry))}
function brizna(p,d,l,r){const P=[],N=[],I=[];const lado=V(-d.z,0,d.x).normalize();if(!lado.length())lado.set(1,0,0);const up=lado.clone().cross(d).normalize();const q=[p,p.clone().addScaledVector(d,l*.5).addScaledVector(lado,en(-.25,.25)*l),p.clone().addScaledVector(d,l*.85).add(V(en(-.3,.3)*l,en(-.35,.05)*l,en(-.3,.3)*l))];
 q.forEach((c,j)=>{const s=r*[1,.85,.35][j];for(let k=0;k<3;k++){const a=k*2.094,n=lado.clone().multiplyScalar(Math.cos(a)).addScaledVector(up,Math.sin(a));P.push(c.x+n.x*s,c.y+n.y*s,c.z+n.z*s);N.push(n.x,n.y,n.z)}});
 for(let j=0;j<2;j++)for(let k=0;k<3;k++){const a=j*3+k,b=j*3+(k+1)%3;I.push(a,b,a+3,b,b+3,a+3)}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('normal',new T.Float32BufferAttribute(N,3));g.setAttribute('uv',new T.Float32BufferAttribute(new Array(18).fill(0),2));g.setIndex(I);return g}
export function musgo(o,n,sitio,claro,oscuro){for(let i=0;i<n;i++){const s=sitio(),d=V(en(-1,1),en(-.15,.9),en(-1,1)).normalize(),c=new T.Color(oscuro).lerp(new T.Color(claro),Math.min(1,Math.max(0,s[3]+en(-.3,.3))));o.pon('mate',brizna(V(s[0],s[1],s[2]),d,en(2.4,4.6),en(.42,.66)),c)}}
export function naranjas(){semilla(23);const o=new Obra,c='#6f5648',li=(x,y,z,g,k=c)=>liston(o,x,y,z,g,k);
 li([-17.6,-9.5],[0,59],[-18.2,-9.8],1);li([18.6,26.7],[0,59],[-18.2,-9.8],1);li([-17.6,-9.5],[0,8.6],[-10,12.4],2);li([18.6,26.7],[0,8.6],[-10,12.4],2);
 li([-21.5,31],[8.4,13.5],[-9.9,12.4],0,'#7f6655');li([-21,31.5],[37.3,42],[-9.9,12.4],0,'#7f6655');
 cil(o,'madera',V(-21.5,55,-8.5),V(30,54.2,-8.5),1.2,1.2,'#c08f62',12);
 mandarina(o,-11,50.6,4.6,7.9,.3);mandarina(o,26,48.2,8,6.9,.1);mandarina(o,19.5,48.2,-3.2,6.7,.7);mandarina(o,23,19.6,4,6.7,.2);
 // cáscara abierta en picos
 o.pon('brillo',sup(48,10,(u,v)=>{const a=u*Math.PI*2,b=1.2+.33*Math.sin(a*4+.6)+.1*Math.sin(a*9),p=b+(Math.PI-b)*v,k=8.6*(1-.12*v*v)+.16*Math.sin(a*31+v*40)*Math.sin(v*47);return[-11+Math.cos(a)*Math.sin(p)*k,50.4+Math.cos(p)*8.5,4.6-Math.sin(a)*Math.sin(p)*k]}),'#cf3a0c',null,(q,x,y)=>{q.multiplyScalar(en(.88,1.1));if(y>51.5)q.lerp(new T.Color('#f58a2c'),Math.min(.6,(y-51.5)*.2))});
 {const s=new T.Shape(),ex=[],inn=[];for(let i=0;i<=34;i++){const t=i/34,a=-.6+t*7.4,r=4.3-t*2.6;ex.push([Math.cos(a)*r,Math.sin(a)*r]);inn.push([Math.cos(a)*(r-.95),Math.sin(a)*(r-.95)])}[...ex,...inn.reverse()].forEach((p,i)=>i?s.lineTo(...p):s.moveTo(...p));
  o.pon('brillo',new T.ExtrudeGeometry(s,{depth:7.5,bevelSize:.25,bevelThickness:.4,bevelSegments:2,curveSegments:1}),'#e8481d',mt(6.5,46.6,2,0,1,0))}
 cil(o,'metal',V(-1.5,42.7,7.6),V(3,42.9,3.5),1.15,.9,'#b9bec4',12);cil(o,'metal',V(3,42.9,3.5),V(6,42.7,-1),.8,.2,'#dfe3e8',8);
 for(const[x,y,z,t]of[[-18.4,20.8,7.2,1],[-3.6,22.6,4,0],[9.2,19.6,8,1]]){o.pon('brillo',esfera(5),'#b55a12',mt(x,y,z),(q,X,Y,Z)=>q.lerp(new T.Color('#e08a24'),.35+.35*Math.sin(X*1.9+Y)*Math.sin(Z*1.7+X)));if(t)cil(o,'mate',V(x,y+4.4,z),V(x+.7,y+7.2,z-.3),.42,.5,'#1c1a18',7);else o.pon('mate',new T.CircleGeometry(.9,12),'#1c1a18',mt(x,y+5.02,z,-Math.PI/2))}
 for(const[x,y,z,a,b,d]of[[-12,13.8,2,12,3,7],[4,13.8,2,12,3,7],[2,16,-5,11,5,4]])o.pon('mate',esfera(1,14),'#4a6a16',mt(x,y,z,0,0,0,[a,b,d]));
 musgo(o,700,()=>{const at=az()<.42,x=at?en(-10,14):en(-25,17),z=at?en(-9,-1):en(-6,13.6),y=at?en(16,23.5):en(12.5,17.8);return[x,y,z,at?.1:.75]},'#8fb52a','#2f5512');
 const v='#a5c536';tubo(o,'mate',[V(-5,17,5),V(-11,26,2),V(-18,29.5,1),V(-25,28,3)],.62,v,26);tubo(o,'mate',[V(-20,18,4),V(-27,22,5),V(-31,27,5),V(-33.6,28,4)],.55,v,22);tubo(o,'mate',[V(-20,13,9),V(-26,10,11),V(-28,8,10),V(-25,6.8,12)],.5,v,18);
 for(const p of[[-18,29.5,1],[-22,29,2],[-25,28,3],[-28,23.4,5],[-31,27,5],[-33,28,4],[-27,9.6,11],[-25,6.8,12]])for(let i=0;i<3;i++){const a=V(...p),b=V(en(-2.2,1.6),en(-2,2.4),en(-1.8,1.8));tubo(o,'mate',[a,a.clone().addScaledVector(b,.6),a.clone().add(b).add(V(.5,-.4,.3))],.3,v,5,4)}
 return o.fin()}

function pimiento(o,x,y,z,r,al,rx,rz,ry){const m=mt(x,y,z,rx,ry,rz);o.pon('satinado',sup(30,12,(u,v)=>{const a=u*Math.PI*2,p=v*Math.PI,l=.84+.16*Math.pow(Math.abs(Math.cos(a*2.5)),.7),k=Math.pow(Math.sin(p),.62)*r*l*(1-.12*v),e=1-.3*Math.exp(-p*p*5)-.1*Math.exp(-((Math.PI-p)**2)*6);return[-Math.cos(a)*k,Math.cos(p)*al*e,Math.sin(a)*k]}),'#f09a00',m,(q,X,Y,Z)=>{const h=Math.hypot(X,Z)/r;q.lerp(new T.Color('#c46f00'),Math.max(0,.75-h)*.5)});
 o.pon('brillo',sup(16,8,(u,v)=>{const a=u*Math.PI*2,k=(1-v)*r*.36*(1+.12*Math.cos(a*5))+.25*(1-v*v);return[-Math.cos(a)*k+v*v*r*.12,al*.62+v*r*.78,Math.sin(a)*k]}),'#2f9e2b',m)}
export function cesta(){semilla(5);const o=new Obra,E=(a,rx,rz,y)=>V(Math.cos(a)*rx,y,Math.sin(a)*rz),P2=Math.PI*2,C=['#8a3a1f','#9c4a26','#7a321c','#b57436'];
 o.pon('mate',sup(56,9,(u,v)=>{const a=u*P2,w=.35*Math.sin(v*21+Math.sin(a*3)*1.4),s=12.2+4*v+w,t=9.6+3.6*v+w,arco=Math.max(0,1-((a-Math.PI/2)/.36)**2)*2.2;return[Math.cos(a)*s,Math.max(1+v*12,1+arco*(1-v)+v*12),Math.sin(a)*t]}),'#d8c493',null,(q,x,y)=>q.multiplyScalar(.86+.14*Math.sin(y*3.2)));
 o.pon('mate',new T.CircleGeometry(1,40),'#6b4426',mt(0,12,0,-Math.PI/2,0,0,[15.2,12,1]));o.pon('mate',new T.CircleGeometry(1,40),'#5a3a22',mt(0,.8,0,-Math.PI/2,0,0,[12,9.4,1]));
 for(let k=0;k<3;k++)for(let w=0;w<5;w++){const ps=[],n=7,f=k*P2/3,d=(w-2)*.78;for(let i=0;i<126;i++){const a=i/126*P2,h=n*a+f,y=Math.sin(h)*2.5,r=Math.sin(2*h)*1.05,dy=2.5*Math.cos(h)*n/17,m=Math.hypot(1,dy);ps.push(E(a,17.6+r-d*0+.35*Math.sin(w*2),13.6+r+.35*Math.sin(w*2),14.6+y+d/m*1.05))}tubo(o,'mate',ps,.6,C[(w+k)%4],126,4,true)}
 for(const y of[.6,1.55])tubo(o,'mate',Array.from({length:40},(_,i)=>E(i/40*P2,12.9,10.2,y)),.6,y<1?'#9c4a26':'#b57436',56,5,true);
 for(const a of[.72,2.42,3.86,5.56])for(const s of[-.045,.045])tubo(o,'mate',[E(a+s,13.6,10.9,.7),E(a+s*1.3,14.8,11.9,6),E(a+s*.6,17.2,13.8,13)],.62,s<0?'#8a3a1f':'#7a321c',12);
 for(const a of[.72,2.42,3.86,5.56]){const p=E(a,13.4,10.7,.9);o.pon('mate',new T.TorusGeometry(1.1,.5,6,14),'#8a3a1f',mt(p.x,p.y+.3,p.z,1.3,-a,0))}
 pimiento(o,10,20,-.5,5,5.6,0,-.04,.2);pimiento(o,-10.2,17.6,3.2,4.7,4.4,.35,.42,0);pimiento(o,-1.2,18,6,4.7,4.3,1.05,.1,.4);pimiento(o,7.4,16.6,7.2,4.5,4.1,1.15,-.15,.2);pimiento(o,-6.8,18.6,-5,4.9,4.6,-.4,.12,.5);pimiento(o,1.8,18.8,-5.4,4.8,4.7,-.45,-.1,.1);pimiento(o,-.3,15.6,.2,4.6,4.2,.1,0,.3);
 return o.fin()}

export function gallina(D){const z=atob(D.bin),B=new Uint8Array(z.length);for(let i=0;i<z.length;i++)B[i]=z.charCodeAt(i);const b=B.buffer,g=new T.Group();g.scale.set(7.94,8.38,7.94);g.position.y=-.67*8.38;
 const p=o=>std(o),wm=p({map:madera,roughness:.65}),mm={'Madera':wm,'Base negra':p({roughness:.4}),'Paja':p({map:tex('img/paja.jpg',1),roughness:.55,side:T.DoubleSide}),'Yeso blanco':p({roughness:.5}),'Rojo esmalte':p({roughness:.22}),'Naranja':p({roughness:.3}),'Ojo blanco':p({roughness:.25}),'Pupila':p({roughness:.15}),'Huevo':p({roughness:.38})};
 for(const e of D.meshes){const G=new T.BufferGeometry(),n=e.p[1]/3,q=new Uint16Array(b,...e.p),P=new Float32Array(n*3),c8=new Uint8Array(b,...e.c),c=new Float32Array(n*3),n8=new Int8Array(b,...e.q);for(let i=0;i<n*3;i++){P[i]=e.lo[i%3]+q[i]/65535*e.sz[i%3];c[i]=(c8[i]/255)**2;if(e.m==='Madera')c[i]=Math.min(1,[.24,.12,.068][i%3]*1.25)}
  G.setAttribute('position',new T.BufferAttribute(P,3));G.setAttribute('normal',new T.BufferAttribute(n8,3,true));G.setAttribute('color',new T.BufferAttribute(c,3));
  if(e.u){const u=new Uint16Array(b,...e.u),f=new Float32Array(n*2);for(let i=0;i<n*2;i++)f[i]=e.ul[i%2]+u[i]/65535*e.us[i%2];G.setAttribute('uv',new T.BufferAttribute(f,2))}
  G.setIndex(new T.BufferAttribute(new Uint16Array(b,...e.i),1));const x=new T.Mesh(G,mm[e.m]);x.castShadow=x.receiveShadow=true;g.add(x)}
 const o=new T.Group();o.add(g);return o}
