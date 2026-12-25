const $=id=>document.getElementById(id),N='ABC',COL=['#e60023','#0074e8','#0a9d58','#f28c00','#8e44ec'];
const add=(a,b)=>[a[0]+b[0],a[1]+b[1]],sub=(a,b)=>[a[0]-b[0],a[1]-b[1]],mul=(a,k)=>[a[0]*k,a[1]*k],len=a=>Math.hypot(...a),unit=a=>mul(a,1/(len(a)||1));
const ang=(u,v)=>Math.acos(Math.max(-1,Math.min(1,u[0]*v[0]+u[1]*v[1])))*180/Math.PI;
function build(a,b){const r=Math.PI/180,s=Math.sin((a+b)*r),ac=Math.sin(b*r)/s;
 let p=[[0,0],[1,0],[ac*Math.cos(a*r),-ac*Math.sin(a*r)]];
 const xs=p.map(q=>q[0]),ys=p.map(q=>q[1]),x=Math.min(...xs),y=Math.min(...ys),w=Math.max(...xs)-x,h=Math.max(...ys)-y,k=Math.min(400/w,280/h);
 return p.map(q=>[300+(q[0]-x-w/2)*k,230+(q[1]-y-h/2)*k])}
const blank=(a,b)=>({P:build(a,b),arc:{},tick:{},hs:{},ha:{},ext:{},cev:{},lab:{},deg:false});
let S=blank(70,55),mode='arc',color=COL[0],count=1;
function angles(P){const a=[0,1].map(i=>Math.round(ang(unit(sub(P[(i+1)%3],P[i])),unit(sub(P[(i+2)%3],P[i])))));return [...a,180-a[0]-a[1]]}
const line=(a,b,c='#222',w=2.5,x='')=>`<line x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}" stroke="${c}" stroke-width="${w}" stroke-linecap="round" ${x}/>`;
const text=(p,t,c='#222',s=18)=>`<text x="${p[0]}" y="${p[1]}" fill="${c}" font-size="${s}" font-weight="600" text-anchor="middle" dominant-baseline="middle">${String(t).replace(/&/g,'&amp;').replace(/</g,'&lt;')}</text>`;
const arcPath=(V,u,v,r)=>{const a=add(V,mul(u,r)),b=add(V,mul(v,r));return `M${a} A${r} ${r} 0 0 ${u[0]*v[1]-u[1]*v[0]>0?1:0} ${b}`};
function angleMark(V,u,v,m,c,r=28){let s='';
 if(Math.abs(ang(u,v)-90)<.6){const a=add(V,mul(u,20)),b=add(V,mul(v,20));return `<path d="M${a} L${add(a,mul(v,20))} L${b}" fill="none" stroke="${c}" stroke-width="2.5"/>`}
 for(let i=0;i<m;i++)s+=`<path d="${arcPath(V,u,v,r+i*6)}" fill="none" stroke="${c}" stroke-width="2.5"/>`;return s}
function ticks(a,b,n,c){const d=unit(sub(b,a)),q=[-d[1],d[0]],m=mul(add(a,b),.5);let s='';
 for(let i=0;i<n;i++){const o=add(m,mul(d,(i-(n-1)/2)*7));s+=line(add(o,mul(q,9)),sub(o,mul(q,9)),c,3)}return s}
// sides 0..2 лежат напротив вершин; углы 0..2 внутренние, 3..5 внешние
function corner(P,k){const i=k%3,V=P[i],a=unit(sub(P[(i+1)%3],V)),b=unit(sub(P[(i+2)%3],V));return k<3?[V,a,b]:[V,a,mul(b,-1)]}
function draw(S,live){const P=S.P,A=angles(P),G=mul(add(add(P[0],P[1]),P[2]),1/3);let s='',hit='';
 for(let k=0;k<6;k++){const i=k%3;if(k>2&&!S.ext[i])continue;const [V,u,v]=corner(P,k);
  if(k>2)s+=line(V,add(V,mul(v,90)),'#222',2,'stroke-dasharray="7 6"');
  const w=`M${V} L${add(V,mul(u,48))} ${arcPath(V,u,v,48).replace(/^M\S+ /,'')} Z`;
  if(S.ha[k])s+=`<path d="${w}" fill="${S.ha[k]}" opacity=".3"/>`;
  if(S.arc[k])s+=angleMark(V,u,v,S.arc[k][0],S.arc[k][1]);
  const t=S.lab[k]||(S.deg||(k>2)?(k<3?A[i]:180-A[i])+'°':'');
  if(t)s+=text(add(V,mul(unit(add(u,v)),66)),t,S.arc[k]?S.arc[k][1]:'#222',17);
  hit+=`<path data-a="${k}" d="${w}" fill="transparent"/>`}
 for(let i=0;i<3;i++){const a=P[(i+1)%3],b=P[(i+2)%3];
  if(S.hs[i])s+=line(a,b,S.hs[i],11,'opacity=".45"');s+=line(a,b);
  if(S.tick[i])s+=ticks(a,b,...S.tick[i]);hit+=line(a,b,'transparent',20,`data-s="${i}"`)}
 for(const key in S.cev){if(!S.cev[key])continue;const t=key[0],i=+key[1],V=P[i],B=P[(i+1)%3],C=P[(i+2)%3],d=sub(C,B);let D,c;
  if(t=='m'){D=mul(add(B,C),.5);c=COL[1]}
  if(t=='h'){const e=sub(V,B);D=add(B,mul(d,(e[0]*d[0]+e[1]*d[1])/len(d)**2));c=COL[2]}
  if(t=='b'){const x=len(sub(B,V)),y=len(sub(C,V));D=mul(add(mul(B,y),mul(C,x)),1/(x+y));c=COL[4]}
  s+=line(V,D,c,3);
  if(t=='m')s+=ticks(B,D,2,c)+ticks(D,C,2,c);
  if(t=='h'){const out=len(sub(D,B))+len(sub(D,C))>len(d)+1;if(out)s+=line(len(sub(D,B))<len(sub(D,C))?B:C,D,'#222',2,'stroke-dasharray="6 5"');
   const far=len(sub(D,B))>len(sub(D,C))?B:C;s+=angleMark(D,unit(sub(V,D)),unit(sub(far,D)),1,c)}
  if(t=='b'){const m=unit(sub(D,V));s+=angleMark(V,unit(sub(B,V)),m,1,c,40)+angleMark(V,m,unit(sub(C,V)),1,c,45)}
  s+=text(add(D,mul(unit(sub(D,V)),18)),{m:'M',h:'H',b:'L'}[t],c)}
 P.forEach((V,i)=>{const o=unit(sub(V,G));s+=text(add(V,mul(o,24)),N[i],'#222',22)+`<circle cx="${V[0]}" cy="${V[1]}" r="5" fill="#222"/>`;
  hit+=`<circle data-v="${i}" cx="${V[0]}" cy="${V[1]}" r="13" fill="transparent" style="cursor:grab"/>`});
 return s+(live?hit:'')}
function kind(){const A=angles(S.P),l=[0,1,2].map(i=>len(sub(S.P[(i+1)%3],S.P[(i+2)%3]))),eq=(a,b)=>Math.abs(a-b)<Math.max(a,b)*.008;
 const n=[eq(l[0],l[1]),eq(l[1],l[2]),eq(l[0],l[2])].filter(Boolean).length,m=Math.max(...A);
 return (m==90?'Прямоугольный':m>90?'Тупоугольный':'Остроугольный')+(n>1?', равносторонний':n?', равнобедренный':'')+`. ∠A + ∠B + ∠C = ${A.join('° + ')}° = 180°`}
function render(){$('svg').innerHTML=draw(S,true);$('info').textContent=kind();$('deg').className=S.deg?'on':''}
let drag=null;const svg=$('svg');
svg.onpointerdown=e=>{const d=e.target.dataset;
 if(d.v){drag=+d.v;svg.setPointerCapture(e.pointerId);return}
 const k=d.a??d.s;if(k==null)return;const isA=d.a!=null;
 if(mode=='light'){const o=isA?S.ha:S.hs;o[k]=o[k]==color?null:color}
 else{const o=isA?S.arc:S.tick,x=o[k];o[k]=x&&x[0]==count&&x[1]==color?null:[count,color]}render()};
svg.onpointermove=e=>{if(drag==null)return;const p=new DOMPoint(e.clientX,e.clientY).matrixTransform(svg.getScreenCTM().inverse());
 const P=S.P.slice();P[drag]=[Math.max(30,Math.min(570,p.x)),Math.max(30,Math.min(430,p.y))];
 const [a,b,c]=P;if(Math.abs((b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]))>4000){S.P=P;render()}};
svg.onpointerup=svg.onpointercancel=()=>drag=null;
function btn(box,t,fn,cls=''){const b=document.createElement('button');b.textContent=t;b.className=cls;b.onclick=()=>fn(b);$(box).append(b);return b}
function group(box,list,cur,set){list.forEach(([t,v])=>btn(box,t,b=>{[...$(box).children].forEach(x=>x.classList.remove('on'));b.classList.add('on');set(v)},v==cur?'on':''))}
function fresh(a,b){S=blank(a,b);$('ia').value=a;$('ib').value=b;$('story').hidden=true;syncUI();render()}
[['Остроугольный',70,55],['Тупоугольный',30,25],['Прямоугольный',90,35],['Равнобедренный',50,50],['Равносторонний',60,60]].forEach(([t,a,b])=>btn('types',t,()=>fresh(a,b)));
$('build').onclick=()=>{const a=+$('ia').value,b=+$('ib').value;if(a>0&&b>0&&a+b<180)fresh(a,b);else alert('Оба угла больше 0°, а их сумма меньше 180°.')};
group('modes',[['Дуги и штрихи','arc'],['Подсветка','light']],'arc',v=>mode=v);
COL.forEach(c=>{const b=btn('colors','',b=>{color=c;[...$('colors').children].forEach(x=>x.classList.remove('on'));b.classList.add('on')},'dot'+(c==color?' on':''));b.style.background=c;b.setAttribute('aria-label','Цвет '+c)});
group('counts',[['1 дуга / штрих',1],['2',2],['3',3]],1,v=>count=v);
const toggles=[];
function toggle(td,t,obj,key){const b=document.createElement('button');b.textContent=t;b.onclick=()=>{S[obj][key]=!S[obj][key];syncUI();render()};td.append(b);toggles.push(()=>b.className=S[obj][key]?'on':'')}
[0,1,2].forEach(i=>{const tr=$('tools').insertRow();tr.insertCell().textContent=N[i];
 [['Медиана','cev','m'+i],['Высота','cev','h'+i],['Биссектриса','cev','b'+i]].forEach(x=>toggle(tr.insertCell(),...x));
 const r=$('tools').insertRow();r.insertCell();const c=r.insertCell();c.colSpan=3;toggle(c,'Внешний угол при '+N[i],'ext',i)});
const inputs=[0,1,2,3,4,5].map(k=>{const i=document.createElement('input');i.className='t';i.placeholder=(k>2?'внеш. ':'∠')+N[k%3];i.setAttribute('aria-label',i.placeholder);i.oninput=()=>{S.lab[k]=i.value;render()};$('labs').append(i);return i});
function syncUI(){toggles.forEach(f=>f());inputs.forEach((e,k)=>e.value=S.lab[k]||'')}
$('deg').onclick=()=>{S.deg=!S.deg;render()};
$('clear').onclick=()=>{S={...blank(70,55),P:S.P};$('story').hidden=true;syncUI();render()};
$('save').onclick=()=>{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 460" width="900" height="690" font-family="sans-serif"><rect width="600" height="460" fill="#fff"/>${draw(S)}</svg>`],{type:'image/svg+xml'}));a.download='treugolnik.svg';a.click()};

// Примеры. Каждый шаг: [текст, изменения чертежа]. hs/ha действуют только на своём шаге.
const R=COL[0],B=COL[1],G=COL[2],Y=COL[3];
const EX=[
{t:'Сумма углов треугольника',a:[44,67],bg:'#ffe3e6',s:[
 ['В треугольнике ABC ∠A = 44°, ∠B = 67°. Найдите ∠C.',{lab:{0:'44°',1:'67°',2:'?'},ha:{2:Y}}],
 ['Отметим известные углы. Сумма всех углов треугольника равна 180°.',{arc:{0:[1,R],1:[2,B]},ha:{0:R,1:B}}],
 ['∠C = 180° − 44° − 67° = 69°. Ответ: 69.',{lab:{2:'69°'},arc:{2:[3,G]},ha:{2:G}}]]},
{t:'Внешний угол равнобедренного',a:[57,66],bg:'#e2efff',s:[
 ['В треугольнике ABC AB = BC. Внешний угол при вершине C равен 123°. Найдите ∠B.',{tick:{0:[1,R],2:[1,R]},ext:{2:true},lab:{5:'123°',1:'?'},ha:{5:Y}}],
 ['Внешний и внутренний углы при C смежные: ∠C = 180° − 123° = 57°.',{lab:{2:'57°'},ha:{2:B,5:Y}}],
 ['AB = BC, значит углы при основании AC равны: ∠A = ∠C = 57°.',{lab:{0:'57°'},arc:{0:[1,B],2:[1,B]},hs:{0:R,2:R}}],
 ['∠B = 180° − 57° − 57° = 66°. Ответ: 66.',{lab:{1:'66°'},ha:{1:G}}]]},
{t:'Биссектриса угла',a:[68,60],bg:'#eee6ff',s:[
 ['AL — биссектриса треугольника ABC, ∠BAC = 68°. Найдите ∠BAL.',{lab:{0:'68°'},cev:{b0:true}}],
 ['Биссектриса делит угол пополам, поэтому ∠BAL = ∠LAC.',{hs:{2:B,1:B}}],
 ['∠BAL = 68° : 2 = 34°. Ответ: 34.',{lab:{0:'34° + 34°'},ha:{0:G}}]]},
{t:'Медиана',a:[55,65],bg:'#e0f5e9',s:[
 ['BM — медиана треугольника ABC, AC = 14. Найдите AM.',{cev:{m1:true},hs:{1:Y}}],
 ['Медиана приходит в середину стороны: AM = MC (двойные штрихи).',{hs:{1:B}}],
 ['AM = 14 : 2 = 7. Ответ: 7.',{}]]},
{t:'Высота и острый угол',a:[46,64],bg:'#fff0d6',s:[
 ['В остроугольном треугольнике ABC проведена высота BH, ∠BAC = 46°. Найдите ∠ABH.',{cev:{h1:true},lab:{0:'46°'}}],
 ['BH ⟂ AC, поэтому треугольник ABH прямоугольный: ∠AHB = 90°.',{hs:{2:Y},ha:{0:R}}],
 ['Острые углы дают в сумме 90°: ∠ABH = 90° − 46° = 44°. Ответ: 44.',{lab:{1:'∠ABH = 44°'}}]]},
{t:'Прямоугольный треугольник',a:[21,69],bg:'#ffe3f3',s:[
 ['Один острый угол прямоугольного треугольника равен 21°. Найдите другой.',{arc:{2:[1,R]},lab:{0:'21°',1:'?'}}],
 ['∠C = 90°, значит ∠A + ∠B = 90°.',{ha:{0:B,1:Y},hs:{2:R}}],
 ['∠B = 90° − 21° = 69°. Ответ: 69.',{lab:{1:'69°'},ha:{1:G}}]]}];
function scene(e,n){const s=blank(...e.a);for(let i=0;i<=n;i++){const d=e.s[i][1];for(const k of ['arc','tick','ext','cev','lab'])Object.assign(s[k],d[k])}
 s.hs={...e.s[n][1].hs};s.ha={...e.s[n][1].ha};return s}
function show(e,n){S=scene(e,n);const box=$('story');box.hidden=false;box.innerHTML=`<b>${e.t}. Шаг ${n+1} из ${e.s.length}</b><p>${e.s[n][0]}</p><div class="row" id="nav"></div>`;
 if(n)btn('nav','Назад',()=>show(e,n-1));if(n<e.s.length-1)btn('nav','Следующий шаг',()=>show(e,n+1),'r');btn('nav','Закрыть разбор',()=>box.hidden=true);syncUI();render()}
EX.forEach(e=>{const b=btn('pins','',()=>{show(e,0);$('story').scrollIntoView({behavior:'smooth'})},'pin');
 b.innerHTML=`<div style="background:${e.bg}"><svg viewBox="20 20 560 420">${draw(scene(e,0))}</svg></div><b>${e.t}</b>`});
syncUI();render();
