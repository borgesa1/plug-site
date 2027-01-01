/* Lotes redesenhados a partir do mapa de julho de 2024. Conferir com a planta oficial.
   Cada lote: q quadra, n número, p contorno, c centro, rua, nota. Situação é EXEMPLO. */
const LOTES=[];
{
const topo=x=>186-(x-566)*.0378,P=78.65;
const add=(q,n,p,rua,nota='')=>{const c=[0,1].map(i=>p.reduce((s,v)=>s+v[i],0)/p.length);LOTES.push({q,n,p,c,rua,nota})};
const ret=(a,b,c,d)=>[[a,b],[c,b],[c,d],[a,d]];
const mata='Fundos para a área verde',lazer='Em frente à área de lazer prevista';
/* quadra 1 */
const E=[[150,428],[215,390],[290,345],[375,297],[470,240],[566,186]],I=[[300,632],[372,598],[440,560],[464,498],[488,424],[566,383]];
for(let i=0;i<5;i++)add(1,i+1,[E[i],E[i+1],I[i+1],I[i]],'Entrada do condomínio','Terreno em curva, perto da entrada');
for(let i=0;i<19;i++){const a=566+i*P,b=a+P;add(1,6+i,[[a,topo(a)],[b,topo(b)],[b,383],[a,383]],'Rua das Rosas',mata)}
const col=(q,ns,x1,x2,ys,rua,nota)=>ns.forEach((n,i)=>add(q,n,[[x1,ys[i](x1)],[x2,ys[i](x2)],[x2,ys[i+1](x2)],[x1,ys[i+1](x1)]],rua,i==0&&q!=2&&q!=5?(nota?nota+'. ':'')+mata:nota));
const k=v=>()=>v;
col(1,[25,26,27],2060,2262,[topo,k(218),k(302),k(383)],'Rua dos Ipês','');
/* quadra 2 */
for(let i=0;i<19;i++){const a=566+i*P;add(2,1+i,ret(a,450,a+P,643),'Rua das Rosas');add(2,43-i,ret(a,643,a+P,840),'Rua das Rochas')}
const y5=[450,528,606,684,762,840].map(k);
col(2,[20,21,22,23,24],2060,2262,y5,'Rua dos Ipês','');
/* quadra 3 */
for(let i=0;i<52;i++){const a=248+i*78.7,b=i==51?4369:a+78.7;add(3,i+1,i?ret(a,910,b,1110):[[a,862],[b,910],[b,1110],[a,1110]],'Rua das Rochas',i==51?'Ao lado da área de lazer prevista':'')}
/* quadras 4 e 5 */
const R=(4103-2526)/20;
col(4,[1,2,3],2325,2526,[topo,k(216),k(300),k(383)],'Rua dos Ipês','');
for(let i=0;i<20;i++){const a=2526+i*R,b=a+R;add(4,4+i,[[a,topo(a)],[b,topo(b)],[b,383],[a,383]],'Rua das Rosas',mata);add(5,6+i,ret(a,450,b,643),'Rua das Rosas');add(5,50-i,ret(a,643,b,840),'Rua das Rochas')}
col(4,[24,25,26,27],4103,4300,[topo,k(136),k(219),k(301),k(383)],'Rua das Hortências',lazer);
col(5,[1,2,3,4,5],2325,2526,y5,'Rua dos Ipês','');col(5,[26,27,28,29,30],4103,4300,y5,'Rua das Hortências',lazer);
/* situação de exemplo, sorteio fixo */
let s=77;LOTES.sort((a,b)=>a.q-b.q||a.n-b.n).forEach(l=>{s=(s*1103515245+12345)%2147483648;const r=s/2147483648;l.s=r<.3?'vendido':r<.37?'reservado':'livre'});
}
