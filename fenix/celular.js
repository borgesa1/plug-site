/* Celular: mapa na horizontal, sem motor 3D. A passagem do drone usa a mesma câmera da filmagem. */
{
const $=i=>document.getElementById(i),calmo=matchMedia('(prefers-reduced-motion:reduce)').matches,cena=$('cena'),palco=document.querySelector('.palco'),dr=$('dr'),vi=$('vi'),LACO=6.5,KS=[[0.0,8.424,8.3063,-0.5446,0.4202,0.356,-0.0222],[0.5,8.4298,8.3051,-0.5375,0.419,0.356,-0.0223],[1.0,8.4697,8.3087,-0.4972,0.4124,0.3561,-0.0224],[1.5,8.5595,8.3109,-0.4004,0.397,0.3563,-0.0227],[2.0,8.6986,8.3188,-0.2441,0.3726,0.3568,-0.023],[2.5,8.8773,8.3257,-0.0373,0.3406,0.3572,-0.0239],[3.0,9.0748,8.3362,0.2126,0.3033,0.3579,-0.0245],[3.5,9.2712,8.3449,0.4806,0.2643,0.3586,-0.0254],[4.0,9.444,8.3542,0.7467,0.2269,0.3594,-0.0259],[4.5,9.5872,8.3594,0.9793,0.1948,0.3599,-0.0266],[5.0,9.6895,8.3645,1.1562,0.1706,0.3604,-0.027],[5.5,9.7503,8.3668,1.2713,0.1553,0.3607,-0.0273],[6.0,9.777,8.367,1.3223,0.1486,0.3608,-0.0272],[6.5,9.7812,8.366,1.332,0.1474,0.3607,-0.0271],[7.0,9.7934,8.3658,1.3441,0.1471,0.3607,-0.0272],[7.5,9.8314,8.3656,1.3851,0.1457,0.3605,-0.0273],[8.0,9.8919,8.3662,1.4516,0.1436,0.3603,-0.0273],[8.5,9.9724,8.3672,1.5395,0.1408,0.3601,-0.0274],[9.0,10.0687,8.3673,1.6483,0.1373,0.3598,-0.0273],[9.5,10.1779,8.3671,1.7737,0.1332,0.3594,-0.0273],[10.0,10.294,8.3652,1.9095,0.1287,0.3588,-0.0271],[10.5,10.4118,8.3662,2.0444,0.1244,0.3585,-0.0272],[11.0,10.5263,8.3675,2.1778,0.1202,0.3581,-0.0273],[11.5,10.6347,8.3674,2.3057,0.1161,0.3577,-0.0272],[12.0,10.7288,8.3694,2.4188,0.1125,0.3575,-0.0272],[12.5,10.8086,8.3703,2.5108,0.1096,0.3572,-0.0273],[13.0,10.8665,8.3707,2.5817,0.1074,0.357,-0.0272],[13.5,10.9028,8.3697,2.6268,0.1059,0.3568,-0.0271],[14.0,10.9155,8.3701,2.6385,0.1056,0.3568,-0.0272]];
addEventListener('resize',()=>{if(innerWidth>=821)location.reload()});
const SIT={livre:['Disponível','#B9DE6A','#2A110B'],reservado:['Reservada','#FFC44D','#2A110B'],vendido:['Vendida','#3E6B4B','#ffffff']};
let sel=LOTES.find(l=>l.q==3&&l.n==14);
/* mapa: imagem única, x de 0 a 4807 e y de -40 a 1210 */
const MW=4807,MH=1250,MY=-40,CORTE=2900,V=.45;
const voo=document.createElement('div');voo.className='voo';voo.innerHTML='<i></i>';palco.prepend(voo);
const rola=document.createElement('div');rola.className='rola';rola.innerHTML='<div class="chao"><svg viewBox="0 -40 4807 1250" aria-hidden="true"><polygon id="marcaL"/><text id="marcaT"/></svg></div>';$('ui').prepend(rola);$('c').remove();
const chao=rola.firstChild;rola.setAttribute('role','group');rola.setAttribute('aria-label','Mapa das unidades. Arraste para os lados e toque em uma unidade, ou use as setas da ficha.');rola.tabIndex=0;
const zap=l=>'Olá! Vi no site do Fênix a unidade '+l.n+' da quadra '+l.q+'. Quero saber o valor e as condições de pagamento.';
function ficha(){const l=sel,[t,c,k]=SIT[l.s];$('ficha').innerHTML=`<div class="cab"><button class="st" data-d="-1" aria-label="Unidade anterior"><svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7"/></svg></button><div class="nm"><h3>Unidade ${l.n}</h3><span class="sit" style="--c:${c};--k:${k}">${t}</span><p>Quadra ${l.q}, ${l.rua}</p></div><button class="st" data-d="1" aria-label="Próxima unidade"><svg viewBox="0 0 24 24"><path d="M9 5l7 7-7 7"/></svg></button></div>${l.s!='vendido'?`<a class="b" href="https://wa.me/?text=${encodeURIComponent(zap(l))}" target="_blank" rel="noopener">Quero saber desta unidade</a>`:'<button class="b pt">Ver uma livre aqui perto</button>'}`}
$('ficha').onclick=e=>{const s=e.target.closest('.st');if(s){const L=LOTES.filter(l=>l.q==sel.q),d=+s.dataset.d;escolhe(L[(L.indexOf(sel)+d+L.length)%L.length],1);$('ficha').querySelector(`[data-d="${d}"]`).focus({preventScroll:true})}
 if(e.target.closest('.pt')){const l=sel;escolhe(LOTES.filter(x=>x.s=='livre').sort((a,b)=>Math.hypot(a.c[0]-l.c[0],a.c[1]-l.c[1])-Math.hypot(b.c[0]-l.c[0],b.c[1]-l.c[1]))[0],1)}};
const chips=()=>{$('qs').innerHTML='<span>Quadra</span>'+[1,2,3,4,5].map(q=>`<button data-q="${q}" aria-label="Quadra ${q}" aria-pressed="${q==sel.q}">${q}</button>`).join('')};
$('qs').onclick=e=>{const b=e.target.closest('button');if(b)escolhe(LOTES.find(l=>l.q==b.dataset.q&&l.s=='livre'),1)};
function destaca(){const l=sel,p=$('marcaL'),t=$('marcaT');p.setAttribute('points',l.p.map(v=>v.join()).join(' '));t.setAttribute('x',l.c[0]);t.setAttribute('y',l.c[1]);t.textContent=l.n}
function escolhe(l,vai){if(!l)return;sel=l;ficha();chips();destaca();if(vai)rola.scrollTo({left:l.c[0]*sc-W/2,behavior:calmo?'auto':'smooth'})}
chao.onclick=e=>{const b=chao.getBoundingClientRect(),x=(e.clientX-b.left)/sc,y=(e.clientY-b.top)/sc+MY,d=l=>{let c=false;for(let i=0,j=l.p.length-1;i<l.p.length;j=i++){const[a,q]=l.p[i],[m,f]=l.p[j];if((q>y)!=(f>y)&&x<(m-a)*(y-q)/(f-q)+a)c=!c}return c};escolhe(LOTES.find(d))};
/* medidas: a caixa fica na área visível com a barra do Safari aberta */
let W,H,topo,sc,CE,F28;
function mede(){const b=palco.getBoundingClientRect();W=b.width;H=b.height;const u=$('ui').offsetHeight;topo=document.querySelector('.topo').offsetHeight;const alt=u-topo-$('ficha').offsetHeight+14;sc=alt/MH;rola.style.top=topo+'px';rola.style.height=alt+'px';chao.style.width=MW*sc+'px';chao.style.height=alt+'px';F28=H/2/Math.tan(14*Math.PI/180);ult=-1}
let ult=-1,p=0,antes=0,tocando=false,rolou=false;
/* câmera */
const sub=(a,b)=>a.map((v,i)=>v-b[i]),dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],crz=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],nor=a=>{const n=Math.hypot(...a);return a.map(v=>v/n)},mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t),sm=(a,b,x)=>{x=Math.min(1,Math.max(0,(x-a)/(b-a)));return x*x*(3-2*x)};
const X=x=>(x-2403.5)*.01,Z=y=>(y-460)*.01;
function pose(t){const z=KS.length-1,F0=KS[z][0];if(t>F0)t=Math.max(LACO,2*F0-t);const i=Math.min(z-1,Math.floor(t/.5)),u=Math.min(1,(t-KS[i][0])/(KS[i+1][0]-KS[i][0])),k=KS[i].map((v,n)=>v+(KS[i+1][n]-v)*u),[,x,y,zz,a,b,r]=k,f=[-Math.cos(a)*Math.cos(b),-Math.sin(b),Math.sin(a)*Math.cos(b)],R=nor(crz(f,[0,1,0])),K=crz(R,f);return[[x,y,zz],[x+f[0]*23,y+f[1]*23,zz+f[2]*23],K.map((v,n)=>v*Math.cos(r)-R[n]*Math.sin(r))]}
function plano(v){const[c0,a0,u0]=pose(calmo?8:dr.currentTime||0),es=Math.max(W/520,H/900),xm=(rola.scrollLeft+W/2)/sc,ym=MY+(H/2-topo)/sc,d=F28*.01/sc,c=mix(c0,[X(xm),d,Z(ym)+.001],v),al=mix(a0,[X(xm),0,Z(ym)],v),up=mix(u0,[0,0,-1],v),f=nor(sub(al,c)),R=nor(crz(f,up)),K=crz(R,f);
 const ang=Math.atan(H/2/(1175.13*es)),F=H/2/Math.tan(ang+(14*Math.PI/180-ang)*v),cx=W/2+((W-520*es)/2+60*es-W/2)*(1-v),cy=H/2,r1=f.map((w,i)=>cx*w+F*R[i]),r2=f.map((w,i)=>cy*w-F*K[i]),e=.01/V,o=[X(0)-c[0],-c[1],Z(MY)-c[2]],n=dot(f,o)||1,q=x=>(x/n).toFixed(9);
 voo.style.transform=`matrix3d(${[r1[0]*e,r2[0]*e,0,f[0]*e,r1[2]*e,r2[2]*e,0,f[2]*e,0,0,n,0,dot(r1,o),dot(r2,o),0,n].map(q)})`}
const cor=(a,b,t)=>'rgb('+a.map((v,i)=>Math.round(v+(b[i]-v)*t))+')';
function quadro(ag){const dt=Math.min(60,ag-antes||16);antes=ag;const top=cena.getBoundingClientRect().top,alvo=Math.min(1,Math.max(0,-top/(cena.offsetHeight-H)));p+=(alvo-p)*(calmo?1:1-Math.exp(-dt/70));if(Math.abs(alvo-p)<.0004)p=alvo;
 const vo=1-sm(.16,.3,p),v=sm(.27,.68,p);
 if(p!=ult||(vo>0&&vo<1)){const ab=1-sm(.02,.12,p),ui=sm(.6,.72,p),fim=p>=.685;dr.style.opacity=vo;dr.style.visibility=vo?'visible':'hidden';$('som').style.opacity=1-sm(.04,.15,p);$('abre').style.opacity=ab;$('abre').style.visibility=ab<.02?'hidden':'visible';
  const vv=vo<1&&!fim;voo.style.visibility=vv?'visible':'hidden';if(vv){plano(v);voo.firstChild.style.opacity=.5*(1-sm(.3,.56,p))}
  palco.style.backgroundColor=cor([22,17,14],[168,63,37],sm(.3,.56,p));$('marca').classList.toggle('br',p>.42);$('ui').classList.toggle('on',ui>.02);document.querySelector('.topo').style.opacity=$('ficha').style.opacity=ui;rola.style.visibility=fim?'visible':'hidden';ult=p;
  if(!calmo&&tocando){if(!vo&&!dr.paused)dr.pause();else if(vo&&dr.paused)dr.play().catch(()=>{})}}
 requestAnimationFrame(quadro)}
/* vídeo: no modo de pouca energia o iPhone só deixa tocar depois do primeiro toque */
dr.addEventListener('playing',()=>tocando=true);dr.onended=()=>{dr.currentTime=LACO;dr.play().catch(()=>{})};
const tenta=()=>{if(!calmo&&!tocando)dr.play().catch(()=>{});if(!calmo&&perto&&vi.paused)vi.play().catch(()=>{})};let perto=false;['touchend','click'].forEach(n=>addEventListener(n,tenta,{passive:true}));
new IntersectionObserver(e=>{perto=e[0].isIntersecting;if(perto){if(!vi.src)vi.src='visita.mp4?v=4';if(!calmo)vi.play().catch(()=>{})}else vi.pause()},{rootMargin:'300px'}).observe(vi);
$('ver').onclick=e=>{e.preventDefault();scrollTo({top:cena.offsetTop+(cena.offsetHeight-H)*.78,behavior:calmo?'auto':'smooth'})};
ficha();chips();destaca();mede();rola.scrollLeft=sel.c[0]*sc-W/2;document.fonts.ready.then(()=>{const m=(rola.scrollLeft+W/2)/sc;mede();rola.scrollLeft=m*sc-W/2});addEventListener('resize',()=>{if(innerWidth!=W){const m=(rola.scrollLeft+W/2)/sc;mede();rola.scrollLeft=m*sc-W/2}});
requestAnimationFrame(quadro);
}
