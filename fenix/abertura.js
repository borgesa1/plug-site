/* Abertura: a ave abre as asas, as serras entram, o nome nasce atrás delas e as luzes se acendem.
   A imagem do chão fica na mesma posição em que a maquete começa, para a passagem ser exata. */
window.ABRE=(()=>{
const $=i=>document.getElementById(i),palco=document.querySelector('.palco'),cena=$('cena'),dr=$('dr'),terra=$('terra'),nome=$('nome'),calmo=matchMedia('(prefers-reduced-motion:reduce)').matches;
Object.defineProperties(dr,{currentTime:{get:()=>14,set(){}},paused:{value:true},ended:{value:true}});dr.play=()=>Promise.resolve();dr.pause=()=>{};
let W,H,S,topo,serra,corpo,k=1,p=0,mx=0,my=0,ax=0,ay=0,ult='';
function mede(){const b=palco.getBoundingClientRect();W=b.width;H=b.height;const cel=W<821,cw=cel?520:1600,es=Math.max(W/cw,H/900),w=cw*es,h=900*es*2250/2160;topo=(H-900*es)/2-900*es*90/2160;terra.style.width=w+'px';terra.style.height=h+'px';terra.style.left=(W-w)/2+'px';
 const vis=cel?document.documentElement.clientHeight:H,margem=(cel?112:112);corpo=Math.min(W*(cel?.4:.34),vis*(cel?.3:.4));nome.style.setProperty('--corpo',corpo+'px');
 serra=margem+corpo*.93+(cel?vis*.03:0);if(cel)serra=Math.max(serra,vis*.36);/* linha das serras, medida na imagem */
 S=serra-(topo+900*es*.066);palco.style.setProperty('--serra',serra+'px');ult=''}
const sm=(a,b,x)=>{x=Math.min(1,Math.max(0,(x-a)/(b-a)));return x*x*(3-2*x)};
let antes=0;function quadro(t){const dt=Math.min(60,t-antes||16);antes=t;const a=Math.min(1,Math.max(0,-cena.getBoundingClientRect().top/(cena.offsetHeight-H)));p+=(a-p)*(calmo?1:1-Math.exp(-dt/85));if(Math.abs(a-p)<.0003)p=a;ax+=(mx-ax)*.06;ay+=(my-ay)*.06;
 const pc=Math.min(p,.4),q=pc.toFixed(4)+ax.toFixed(3)+ay.toFixed(3);if(q!=ult){ult=q;k=1-sm(0,.145,p);const y=topo+S*k;terra.style.transform=`translate3d(${(ax*-9*k).toFixed(2)}px,${(y+ay*-5*k).toFixed(2)}px,0)`;$('alto').style.transform=`translate3d(0,${(-S*(1-k)).toFixed(1)}px,0)`;nome.style.transform=`translate3d(${(ax*6*k).toFixed(2)}px,${(serra-corpo*.865-(1-k)*(S-corpo*1.1-16)+ay*3*k).toFixed(2)}px,0)`;$('ave').style.opacity=1-sm(.03,.1,p);$('marca').style.opacity=sm(.09,.15,p)}
 requestAnimationFrame(quadro)}
if(!calmo&&matchMedia('(pointer:fine)').matches)addEventListener('pointermove',e=>{mx=e.clientX/innerWidth*2-1;my=e.clientY/innerHeight*2-1},{passive:true});
mede();addEventListener('resize',()=>{if(palco.getBoundingClientRect().width!=W||W>820)mede()});requestAnimationFrame(quadro);
/* entrada */
let solta;const pronto=new Promise(r=>solta=r),espera=ms=>new Promise(r=>setTimeout(r,ms));
if(calmo||scrollY>60)solta();else{palco.classList.add('entra');const img=terra.querySelector('img');
 Promise.race([Promise.all([document.fonts.load('40px Nome','FÊNIX'),document.fonts.load('40px Mao','C'),document.fonts.load('40px Titulo'),img.decode().catch(()=>{}),espera(1350)]),espera(5000)]).then(()=>{mede();palco.classList.remove('entra');palco.classList.add('vai');setTimeout(()=>{palco.classList.remove('vai');solta()},5800);setTimeout(solta,4500)});
 ['wheel','touchmove','keydown'].forEach(n=>addEventListener(n,()=>setTimeout(solta,300),{once:true,passive:true}))}
$('ver').onclick=e=>{e.preventDefault();solta();const v=setInterval(()=>{if($('ver').dataset.ok){clearInterval(v);$('ver').click()}},80)};
return{pronto}})();
