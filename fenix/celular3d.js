/* Celular em 3D leve: luz e sombra já gravadas nas imagens do chão, peças unidas, e só desenha quando algo muda.
   Se o aparelho não abrir o 3D, entra o celular.js (mapa plano). */
(()=>{
const $=i=>document.getElementById(i),T=window.THREE,cv=$('c');
const plano=()=>{const e=document.createElement('script');e.src='celular.js?v=5';document.body.append(e)};
let r;try{if(!T)throw 0;r=new T.WebGLRenderer({canvas:cv,antialias:true,alpha:true,powerPreference:'high-performance'})}catch(e){return plano()}
const calmo=matchMedia('(prefers-reduced-motion:reduce)').matches,cena=$('cena'),palco=document.querySelector('.palco'),dr=$('dr'),vi=$('vi'),LACO=6.5,KS=[[0.0,8.424,8.3063,-0.5446,0.4202,0.356,-0.0222],[0.5,8.4298,8.3051,-0.5375,0.419,0.356,-0.0223],[1.0,8.4697,8.3087,-0.4972,0.4124,0.3561,-0.0224],[1.5,8.5595,8.3109,-0.4004,0.397,0.3563,-0.0227],[2.0,8.6986,8.3188,-0.2441,0.3726,0.3568,-0.023],[2.5,8.8773,8.3257,-0.0373,0.3406,0.3572,-0.0239],[3.0,9.0748,8.3362,0.2126,0.3033,0.3579,-0.0245],[3.5,9.2712,8.3449,0.4806,0.2643,0.3586,-0.0254],[4.0,9.444,8.3542,0.7467,0.2269,0.3594,-0.0259],[4.5,9.5872,8.3594,0.9793,0.1948,0.3599,-0.0266],[5.0,9.6895,8.3645,1.1562,0.1706,0.3604,-0.027],[5.5,9.7503,8.3668,1.2713,0.1553,0.3607,-0.0273],[6.0,9.777,8.367,1.3223,0.1486,0.3608,-0.0272],[6.5,9.7812,8.366,1.332,0.1474,0.3607,-0.0271],[7.0,9.7934,8.3658,1.3441,0.1471,0.3607,-0.0272],[7.5,9.8314,8.3656,1.3851,0.1457,0.3605,-0.0273],[8.0,9.8919,8.3662,1.4516,0.1436,0.3603,-0.0273],[8.5,9.9724,8.3672,1.5395,0.1408,0.3601,-0.0274],[9.0,10.0687,8.3673,1.6483,0.1373,0.3598,-0.0273],[9.5,10.1779,8.3671,1.7737,0.1332,0.3594,-0.0273],[10.0,10.294,8.3652,1.9095,0.1287,0.3588,-0.0271],[10.5,10.4118,8.3662,2.0444,0.1244,0.3585,-0.0272],[11.0,10.5263,8.3675,2.1778,0.1202,0.3581,-0.0273],[11.5,10.6347,8.3674,2.3057,0.1161,0.3577,-0.0272],[12.0,10.7288,8.3694,2.4188,0.1125,0.3575,-0.0272],[12.5,10.8086,8.3703,2.5108,0.1096,0.3572,-0.0273],[13.0,10.8665,8.3707,2.5817,0.1074,0.357,-0.0272],[13.5,10.9028,8.3697,2.6268,0.1059,0.3568,-0.0271],[14.0,10.9155,8.3701,2.6385,0.1056,0.3568,-0.0272]];
addEventListener('resize',()=>{if(innerWidth>=821)location.reload()});
const SIT={livre:['Disponível','#B9DE6A','#2A110B'],reservado:['Reservada','#FFC44D','#2A110B'],vendido:['Vendida','#3E6B4B','#ffffff']};
let sel=LOTES.find(l=>l.q==3&&l.n==14),xm=sel.c[0],xa=null,vel=0,sujo=3,sobe=1,geral=true,g=1;
const zap=l=>'Olá! Vi no site do Fênix a unidade '+l.n+' da quadra '+l.q+'. Quero saber o valor e as condições de pagamento.';
function ficha(){if(geral){$('ficha').innerHTML='<div class="cab"><div class="nm"><h3>Visão geral</h3><p>199 unidades. Toque em uma quadra.</p></div></div><a class="b" href="https://wa.me/?text='+encodeURIComponent('Olá! Vim pelo site do Fênix e quero marcar uma visita para conhecer o condomínio.')+'" target="_blank" rel="noopener">Quero conhecer o condomínio</a>';return}const l=sel,[t,c,k]=SIT[l.s];$('ficha').innerHTML=`<div class="cab"><button class="st" data-d="-1" aria-label="Unidade anterior"><svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7"/></svg></button><div class="nm"><h3>Unidade ${l.n}</h3><span class="sit" style="--c:${c};--k:${k}">${t}</span><p>Quadra ${l.q}, ${l.rua}</p></div><button class="st" data-d="1" aria-label="Próxima unidade"><svg viewBox="0 0 24 24"><path d="M9 5l7 7-7 7"/></svg></button></div>${l.s!='vendido'?`<a class="b" href="https://wa.me/?text=${encodeURIComponent(zap(l))}" target="_blank" rel="noopener">Quero saber desta unidade</a>`:'<button class="b pt">Ver uma livre aqui perto</button>'}`}
$('ficha').onclick=e=>{const s=e.target.closest('.st');if(s){const L=LOTES.filter(l=>l.q==sel.q),d=+s.dataset.d;escolhe(L[(L.indexOf(sel)+d+L.length)%L.length],1);$('ficha').querySelector(`[data-d="${d}"]`).focus({preventScroll:true})}
 if(e.target.closest('.pt')){const l=sel;escolhe(LOTES.filter(x=>x.s=='livre').sort((a,b)=>Math.hypot(a.c[0]-l.c[0],a.c[1]-l.c[1])-Math.hypot(b.c[0]-l.c[0],b.c[1]-l.c[1]))[0],1)}};
const chips=()=>{$('qs').innerHTML=`<button class="tudo" data-q="0" aria-pressed="${geral}">Tudo</button><span>Quadra</span>`+[1,2,3,4,5].map(q=>`<button data-q="${q}" aria-label="Quadra ${q}" aria-pressed="${!geral&&q==sel.q}">${q}</button>`).join('')};
const vaiQ=q=>{if(!q){geral=true;ficha();chips();vel=0;xa=null;sujo=3}else escolhe(LOTES.find(l=>l.q==q&&l.s=='livre'),1)};
$('qs').onclick=e=>{const b=e.target.closest('button');if(b)vaiQ(+b.dataset.q)};
/* nomes das quadras sobre a visão geral */
const rot=document.createElement('div');rot.className='rot';rot.innerHTML=[1,2,3,4,5].map(q=>`<button data-q="${q}">Quadra ${q}</button>`).join('');$('ui').prepend(rot);rot.onclick=e=>{const b=e.target.closest('button');if(b)vaiQ(+b.dataset.q)};
const RP=[[930,40],[1560,645],[2350,1190],[3250,-60],[3250,645]];
function escolhe(l,vai){if(!l)return;const veio=geral;sel=l;geral=false;ficha();chips();marca();vel=0;if(veio&&g>.95){xm=prende(l.c[0]);xa=null}else if(vai||veio)xa=prende(l.c[0])}
/* cena */
const X0=4807/2,U=.01,X=x=>(x-X0)*U,Z=y=>(y-460)*U,S=new T.Scene(),cam=new T.PerspectiveCamera(28,1,1,200);
let pr=Math.min(devicePixelRatio,2.5);r.setPixelRatio(pr);r.outputColorSpace=T.SRGBColorSpace;
const cargas=[],tx=u=>{const t=new T.TextureLoader();let ok;cargas.push(new Promise(f=>ok=f));const q=t.load(u,()=>{sujo=3;ok()},undefined,ok);q.colorSpace=T.SRGBColorSpace;q.anisotropy=Math.min(8,r.capabilities.getMaxAnisotropy());return q};
const dentro=new T.MeshBasicMaterial({map:tx('chao-dentro.webp?v=5')}),fora=new T.MeshBasicMaterial({map:tx('chao-fora.webp?v=5')}),cor1=new T.MeshBasicMaterial({vertexColors:true}),mats=[dentro,fora,cor1];
const buf=()=>({p:[],u:[],c:[]}),malha=(b,m)=>{const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(b.p,3));if(b.u.length)g.setAttribute('uv',new T.Float32BufferAttribute(b.u,2));if(b.c.length)g.setAttribute('color',new T.Float32BufferAttribute(b.c,3));const o=new T.Mesh(g,m);S.add(o);return o};
const C=new T.Color(),tinta=(b,c,f,n)=>{C.set(c).multiplyScalar(f);for(let i=0;i<n;i++)b.c.push(C.r,C.g,C.b)};
const chao=(m,y0,y1,h)=>{const b=buf();[[0,y1],[4807,y1],[4807,y0],[0,y1],[4807,y0],[0,y0]].forEach(([x,y])=>{b.p.push(X(x),h,Z(y));b.u.push(x/4807,(y1-y)/(y1-y0))});return malha(b,m)};
chao(fora,-430,1310,-.015);chao(dentro,-40,1210,0);
/* unidades em relevo: topo usa a imagem, lateral tem cor fixa */
const ALT=l=>l.s=='vendido'?.05:.14,lote=(l,h,t,q,base=0)=>{const P=l.p,n=P.length;for(let i=1;i<n-1;i++)[0,i+1,i].forEach(j=>{const[x,y]=P[j];t.p.push(X(x),h,Z(y));t.u.push(x/4807,(1210-y)/1250)});for(let i=0;i<n;i++){const[a,b]=P[i],[c,d]=P[(i+1)%n],s=d==b?(c<a?.62:1):.8;[[a,base,b],[c,base,d],[c,h,d],[a,base,b],[c,h,d],[a,h,b]].forEach(([x,y,z])=>q.p.push(X(x),y,Z(z)));tinta(q,l.s=='vendido'?'#2f5439':l.s=='reservado'?'#c98a1f':'#7fa83c',s,6)}};
dentro.side=cor1.side=T.DoubleSide;
const tp=buf(),ld=buf();LOTES.forEach(l=>lote(l,ALT(l),tp,ld));malha(tp,dentro);
const caixa=(b,x1,y1,x2,y2,h,c,y=0)=>{const[a,d,e,f]=[X(x1),X(x2),Z(y1),Z(y2)],t=y+h;[[[a,t,e],[a,t,f],[d,t,f],[d,t,e],1],[[a,y,f],[d,y,f],[d,t,f],[a,t,f],.72],[[a,y,e],[a,y,f],[a,t,f],[a,t,e],.9],[[d,y,e],[d,y,f],[d,t,f],[d,t,e],.6],[[a,y,e],[d,y,e],[d,t,e],[a,t,e],.9]].forEach(([p,q,s,u,k])=>{b.p.push(...p,...q,...s,...p,...s,...u);tinta(b,c,k,6)})};
[[118,680,250,705,.55,'#F4EEE2'],[118,805,250,830,.55,'#F4EEE2'],[165,738,205,772,.5,'#5b4c43'],[95,668,275,842,.13,'#F7F2E8',.55],[4505,55,4672,170,.5,'#F4EEE2'],[4497,47,4680,178,.1,'#8E3721',.5],[4560,530,4636,600,.38,'#F4EEE2']].forEach(v=>caixa(ld,...v));
malha(ld,cor1);
{const b=buf();caixa(b,0,-430,4807,1310,1,'#6B2413',-1.04);malha(b,cor1)}
/* árvores */
{let s=5;const Y0=-430,a=()=>(s=(s*16807)%2147483647)/2147483647,P=[],to=x=>x<566?428-(x-150)*.58:186-(x-566)*.0378,rua=x=>x<820?500-x*.634:-20-(x-820)*1.32;
while(P.length<620){const x=30+a()*4680,y=Y0+20+a()*(to(Math.max(150,x))-Y0-55);if(x<1160&&Math.abs(y-rua(x))<62+x*.01)continue;P.push([x,y,.7+a()*.9])}
[[360,700],[420,720],[385,790],[430,800],[350,770],[545,560],[545,640],[545,720]].forEach(([x,y])=>P.push([x,y,.55]));
for(let y=240;y<800;y+=92)for(let x=4460;x<4640;x+=72)if(!(y>500&&y<630&&x>4530))P.push([x,y,.5]);
const ge=new T.IcosahedronGeometry(.3,1),n=ge.attributes.normal,c=[];for(let i=0;i<n.count;i++){const k=Math.max(.42,.78+.55*(n.getY(i)*.62-n.getX(i)*.42-n.getZ(i)*.2));c.push(k,k,k*.96)}ge.setAttribute('color',new T.Float32BufferAttribute(c,3));
const im=new T.InstancedMesh(ge,cor1,P.length),o=new T.Object3D();P.forEach(([x,y,z],i)=>{o.position.set(X(x),.24*z,Z(y));o.scale.set(z,z*(.9+a()*.5),z);a();o.updateMatrix();im.setMatrixAt(i,o.matrix);im.setColorAt(i,C.set(['#2f6a3c','#3b7d47','#4b8f50','#28592f'][a()*4|0]))});im.frustumCulled=false;S.add(im)}
/* unidade tocada: sobe, ganha contorno branco e uma casa de referência atrás do número */
const alto=new T.Group();S.add(alto);const casa=new T.Group();{const b=buf(),tri=(v,c,k)=>{v.forEach(p=>b.p.push(...p));tinta(b,c,k,v.length)},telha=(x,x2,z,z2,y,h)=>{const m=(x+x2)/2,B='#D9572B';tri([[x,y,z],[x,y,z2],[m,h,z2],[x,y,z],[m,h,z2],[m,h,z]],B,1.12);tri([[x2,y,z2],[x2,y,z],[m,h,z],[x2,y,z2],[m,h,z],[m,h,z2]],B,.74)};
 caixa(b,X0-25,428,X0+12,492,.27,'#FFF8EC');tri([[-.25,.27,.32],[.12,.27,.32],[-.065,.47,.32]],'#FFF8EC',.78);telha(-.29,.16,-.37,.37,.25,.5);
 caixa(b,X0+12,440,X0+29,478,.2,'#F3E6D2');caixa(b,X0+11,437,X0+31,481,.03,'#E8DCC8',.2);
 tri([[-.13,0,.325],[-.02,0,.325],[-.02,.19,.325],[-.13,0,.325],[-.02,.19,.325],[-.13,.19,.325]],'#5b3a29',1);tri([[.15,0,.185],[.26,0,.185],[.26,.15,.185],[.15,0,.185],[.26,.15,.185],[.15,.15,.185]],'#8fb6c4',1);const m=malha(b,cor1);S.remove(m);casa.add(m)}alto.add(casa);
let peca=[];const branco=new T.MeshBasicMaterial({color:'#fff',side:T.DoubleSide});
function marca(){peca.forEach(m=>{alto.remove(m);m.geometry.dispose()});const t=buf(),q=buf(),w=buf(),h=.16,P=sel.p,c=sel.c,xs=P.map(p=>p[0]),ys=P.map(p=>p[1]),lx=Math.max(...xs)-Math.min(...xs),ly=Math.max(...ys)-Math.min(...ys),fx=1-14/lx,fy=1-14/ly;lote(sel,h,t,q,-.16);P.forEach((a,i)=>{const b=P[(i+1)%P.length],d=v=>[c[0]+(v[0]-c[0])*fx,c[1]+(v[1]-c[1])*fy],e=d(a),f=d(b);[a,b,f,a,f,e].forEach(([x,y])=>w.p.push(X(x),h+.006,Z(y)))});
 peca=[malha(t,dentro),malha(q,cor1),malha(w,branco)];peca.forEach(m=>{S.remove(m);alto.add(m)});const deitado=lx>150;casa.visible=sel.s!='vendido';casa.position.set(X(c[0]+(deitado?-62:0)),h,Z(c[1]+(deitado?2:-63)));casa.scale.setScalar(deitado?.92:1);sobe=calmo?1:0;sujo=3}
/* postes acesos no começo */
const luz=(()=>{const c=document.createElement('canvas');c.width=c.height=64;const q=c.getContext('2d'),h=q.createRadialGradient(32,32,0,32,32,32);h.addColorStop(0,'rgba(255,214,140,.95)');h.addColorStop(.35,'rgba(255,180,90,.4)');h.addColorStop(1,'rgba(255,160,70,0)');q.fillStyle=h;q.fillRect(0,0,64,64);const p=[];for(let x=600;x<4340;x+=190)p.push(X(x),.2,Z(415),X(x+60),.2,Z(876));for(let y=180;y<860;y+=150)p.push(X(2293),.2,Z(y));const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));const m=new T.Points(g,new T.PointsMaterial({map:new T.CanvasTexture(c),size:1.9,transparent:true,depthWrite:false,blending:T.AdditiveBlending}));S.add(m);return m})();
/* câmera: começa na posição real do drone e termina inclinada sobre o mapa */
let W,H,topo,pe,INC=.79,GI=Math.PI/2-.19,D=33,ZC=0,porU=.4,DG=60,IG=.5,GG=-.2;const V=()=>new T.Vector3(),AG=V(),pos=V(),alvo=V(),cima=V(),tmp=V();
const pose=t=>{const z=KS.length-1,F0=KS[z][0];if(t>F0)t=Math.max(LACO,2*F0-t);const i=Math.min(z-1,Math.floor(t/.5)),u=Math.min(1,(t-KS[i][0])/(KS[i+1][0]-KS[i][0]));return KS[i].map((v,n)=>v+(KS[i+1][n]-v)*u)};
const olha=(a,d,inc,giro,rolo)=>{pos.set(a.x+d*Math.cos(inc)*Math.cos(giro),a.y+d*Math.sin(inc),a.z+d*Math.cos(inc)*Math.sin(giro));cam.up.set(0,1,0);cam.position.copy(pos);cam.lookAt(a);if(rolo)cam.rotateZ(rolo);cam.updateMatrixWorld()};
const naTela=y=>{tmp.set(0,.1,Z(y)).project(cam);return(1-tmp.y)*H/2};
function mede(){const b=palco.getBoundingClientRect();W=b.width;H=b.height;topo=document.querySelector('.topo').offsetHeight;pe=$('ui').offsetHeight-$('ficha').offsetHeight;r.setSize(W,H,false);cam.aspect=W/H;cam.fov=28;cam.clearViewOffset();cam.updateProjectionMatrix();
 let a=8,z=70;for(let k=0;k<26;k++){D=(a+z)/2;let e=-30,f=30;for(let n=0;n<26;n++){ZC=(e+f)/2;olha(alvo.set(0,0,ZC),D,INC,GI);(naTela(1165)+naTela(-10))/2>(topo+pe)/2?e=ZC:f=ZC}olha(alvo.set(0,0,ZC),D,INC,GI);naTela(1165)-naTela(-10)>pe-topo-10?a=D:z=D}
 tmp.set(1,.1,Z(600)).project(cam);porU=tmp.x*W/2*U;xm=prende(xm);
 const Q=[[60,430],[570,0],[4300,-120],[4740,-60],[4640,1230],[60,1230]];let p0=10,p1=140;for(let k=0;k<22;k++){DG=(p0+p1)/2;let c;for(let n=0;n<14;n++){olha(AG,DG,IG,GG);c=[1e9,-1e9,1e9,-1e9];Q.forEach(([x,y])=>{tmp.set(X(x),.2,Z(y)).project(cam);const a=(tmp.x+1)*W/2,b=(1-tmp.y)*H/2;c=[Math.min(c[0],a),Math.max(c[1],a),Math.min(c[2],b),Math.max(c[3],b)]});const u=DG*2*Math.tan(14*Math.PI/180)/H;AG.z-=((c[0]+c[1])/2-W/2)*u*.8;AG.x+=((c[2]+c[3])/2-(topo+pe)/2)*u*.9}c[1]-c[0]>W-8||c[3]-c[2]>pe-topo-44?p0=DG:p1=DG}ult=-1;sujo=3}
const prende=x=>{const m=W/2/porU*.9;return Math.min(4807-m,Math.max(m,x))};
let ult=-1,p=0,antes=0,tocando=false,lento=0;
const sm=(a,b,x)=>{x=Math.min(1,Math.max(0,(x-a)/(b-a)));return x*x*(3-2*x)},mx=(a,b,t)=>a+(b-a)*t;
function desenha(v,noite){const e=g*g*(3-2*g),fx=mx(X(xm),AG.x,e),fz=mx(ZC,AG.z,e),fd=mx(D,DG,e)+Math.sin(Math.PI*e)*4,fi=mx(INC,IG,e),fg=mx(GI,GG,e);const[,x,y,z,a,b,ro]=pose(calmo?8:dr.currentTime||0),es=Math.max(W/520,H/900),d0=23;alvo.set(mx(x-Math.cos(a)*Math.cos(b)*d0,fx,v),mx(y-Math.sin(b)*d0,0,v),mx(z+Math.sin(a)*Math.cos(b)*d0,fz,v));
 const ang=2*Math.atan(H/2/(1175.13*es))*180/Math.PI;cam.fov=mx(ang,28,v);olha(alvo,mx(d0,fd,v),mx(b,fi,v),mx(-a,fg,v),ro*(1-v));
 if(v<1)cam.setViewOffset(W,H,-((W-520*es)/2+60*es-W/2)*(1-v),0,W,H);else if(cam.view)cam.clearViewOffset();cam.updateProjectionMatrix();
 C.setRGB(mx(1,.3,noite),mx(1,.31,noite),mx(1,.36,noite));mats.forEach(m=>m.color.copy(C));luz.visible=noite>.01;luz.material.opacity=noite;alto.visible=g<.5;r.render(S,cam);if(v==1&&g>0){rot.style.opacity=Math.max(0,g*3-2);rot.style.visibility=g>.68?'visible':'hidden';[...rot.children].forEach((b,i)=>{tmp.set(X(RP[i][0]),.2,Z(RP[i][1])).project(cam);b.style.transform=`translate(${Math.min(W-52,Math.max(52,(tmp.x+1)*W/2)).toFixed(1)}px,${((1-tmp.y)*H/2).toFixed(1)}px) translate(-50%,-50%)`})}else rot.style.visibility='hidden'}
const cor=(a,b,t)=>'rgb('+a.map((v,i)=>Math.round(v+(b[i]-v)*t))+')';
function quadro(ag){const dt=Math.min(60,ag-antes||16);antes=ag;const top=cena.getBoundingClientRect().top,a=Math.min(1,Math.max(0,-top/(cena.offsetHeight-H)));p+=(a-p)*(calmo?1:1-Math.exp(-dt/70));if(Math.abs(a-p)<.0004)p=a;
 const vo=1-sm(.16,.3,p),v=sm(.27,.7,p),noite=1-sm(.3,.58,p);
 if(xa!==null){const d=xa-xm;xm+=d*(calmo?1:1-Math.exp(-dt/130));if(Math.abs(d)<.5){xm=xa;xa=null}sujo=2}else if(!dedo&&Math.abs(vel)>.01){xm=prende(xm+vel*dt);vel*=Math.exp(-dt/330);sujo=2}
 {const a=geral?1:0;if(g!=a){const d=dt/(calmo?1:900);g=a?Math.min(1,g+d):Math.max(0,g-d);sujo=2}}
 if(sobe<1){sobe=Math.min(1,sobe+dt/420);sujo=2}const k=1-Math.pow(1-sobe,3);alto.position.y=.3*k;casa.scale.y=Math.max(.02,k)*1.1;
 if(p!=ult||(vo>0&&vo<1&&!dr.paused))sujo=Math.max(sujo,1);
 if(sujo>0&&top>-cena.offsetHeight){sujo--;if(vo<1||!pronto){desenha(v,noite);pronto=true}}
 if(p!=ult){const ab=1-sm(.02,.12,p),ui=sm(.58,.7,p);dr.style.opacity=vo;dr.style.visibility=vo?'visible':'hidden';$('som').style.opacity=1-sm(.04,.15,p);$('abre').style.opacity=ab;$('abre').style.visibility=ab<.02?'hidden':'visible';palco.style.backgroundColor=cor([22,17,14],[168,63,37],1-noite);$('marca').classList.toggle('br',p>.43);$('ui').classList.toggle('on',ui>.02);document.querySelector('.topo').style.opacity=$('ficha').style.opacity=ui;ult=p;
  if(!calmo&&tocando){if(!vo&&!dr.paused)dr.pause();else if(vo&&dr.paused)dr.play().catch(()=>{})}}
 /* só baixa a qualidade se estiver lento de verdade; 30 quadros por segundo é o normal no modo de pouca energia */
 if(sujo>0){if(dt<250)lento=lento*.94+dt*.06;if(lento>46&&pr>1.5){pr=1.5;r.setPixelRatio(pr);r.setSize(W,H,false);sujo=3;lento=0}}
 requestAnimationFrame(quadro)}
let pronto=false,dedo=null;
/* arrastar e tocar */
cv.addEventListener('pointerdown',e=>{if(p<.62)return;dedo={x:e.clientX,y:e.clientY,x0:e.clientX,t:performance.now(),m:0};vel=0;xa=null});
cv.addEventListener('pointermove',e=>{if(!dedo)return;const n=performance.now(),d=-(e.clientX-dedo.x)/porU,dt=Math.max(1,n-dedo.t);dedo.m=Math.max(dedo.m,Math.abs(e.clientX-dedo.x0),Math.abs(e.clientY-dedo.y));if(dedo.m<6||geral)return;if(!dedo.ok){dedo.ok=1;dedo.x=e.clientX;dedo.t=n;return}xm=prende(xm+d);vel=vel*.6+d/dt*.4;dedo.x=e.clientX;dedo.t=n;sujo=2});
const solta=e=>{if(!dedo)return;const d=dedo;dedo=null;if(performance.now()-d.t>90)vel=0;if(e.type=='pointerup'&&d.m<8){const b=cv.getBoundingClientRect(),rc=new T.Raycaster();rc.setFromCamera(new T.Vector2((e.clientX-b.left)/W*2-1,1-(e.clientY-b.top)/H*2),cam);const o=rc.ray.origin,q=rc.ray.direction,t=(.12-o.y)/q.y,x=(o.x+q.x*t)/U+X0,y=(o.z+q.z*t)/U+460;escolhe(LOTES.find(l=>{let c=false;for(let i=0,j=l.p.length-1;i<l.p.length;j=i++){const[a,f]=l.p[i],[g,h]=l.p[j];if((f>y)!=(h>y)&&x<(g-a)*(y-f)/(h-f)+a)c=!c}return c})||(geral?LOTES.map(l=>[Math.hypot(l.c[0]-x,l.c[1]-y),l]).sort((a,b)=>a[0]-b[0]).filter(v=>v[0]<220).map(v=>v[1])[0]:null))}else if(e.type=='pointercancel')vel=0};
cv.addEventListener('pointerup',solta);cv.addEventListener('pointercancel',solta);
cv.addEventListener('webglcontextlost',e=>{e.preventDefault()});cv.addEventListener('webglcontextrestored',()=>sujo=3);
/* vídeo: no modo de pouca energia o iPhone só deixa tocar depois do primeiro toque */
dr.addEventListener('playing',()=>tocando=true);dr.onended=()=>{dr.currentTime=LACO;dr.play().catch(()=>{})};
const tenta=()=>{if(!calmo&&!tocando)dr.play().catch(()=>{});if(!calmo&&perto&&vi.paused)vi.play().catch(()=>{})};let perto=false;['touchend','click'].forEach(n=>addEventListener(n,tenta,{passive:true}));
new IntersectionObserver(e=>{perto=e[0].isIntersecting;if(perto){if(!vi.src)vi.src='visita.mp4?v=4';if(!calmo)vi.play().catch(()=>{})}else vi.pause()},{rootMargin:'300px'}).observe(vi);
$('ver').onclick=e=>{e.preventDefault();scrollTo({top:cena.offsetTop+(cena.offsetHeight-H)*.78,behavior:calmo?'auto':'smooth'})};
ficha();chips();marca();mede();document.fonts.ready.then(mede);addEventListener('resize',()=>{if(innerWidth!=W)mede()});
Promise.all(cargas).then(()=>{pronto=false;sujo=3});requestAnimationFrame(quadro);
})();
