const $=s=>document.querySelector(s),Z0=50,f=(x,d=3)=>(+x).toFixed(d),dB=x=>x>1e-9?f(-20*Math.log10(x),2):"∞",r2=Math.SQRT1_2,L=(a,b)=>10*Math.log10(a/b);
function diag(n,lab,mode){const P=[];if(mode=='t'&&n>1)P.push(...[[40,110],[260,110],[150,30],[150,190]].slice(0,n));else for(let k=0;k<n;k++){const a=-Math.PI/2+k*2*Math.PI/n;P.push([150+105*Math.cos(a),110+85*Math.sin(a)])}
let s='<svg viewBox="0 0 300 220" class="dg"><rect x="95" y="65" width="110" height="90" rx="10" fill="#cfe3f7" stroke="#036"/>';
P.forEach((p,i)=>{s+=`<line x1="150" y1="110" x2="${p[0]}" y2="${p[1]}" stroke="#036" stroke-width="6"/><circle cx="${p[0]}" cy="${p[1]}" r="13" fill="#036"/><text x="${p[0]}" y="${p[1]+4}" fill="#fff" text-anchor="middle" font-size="12">P${i+1}</text>`;if(lab&&lab[i])s+=`<text x="${p[0]}" y="${p[1]<110?p[1]-18:p[1]+30}" text-anchor="middle" font-size="11" fill="#900">${lab[i]}</text>`});return s+'</svg>'}
function plot(c,S,o){const g=c.getContext('2d'),W=c.width,H=c.height,m=60;g.fillStyle='#fff';g.fillRect(0,0,W,H);const xs=S.flatMap(s=>s.x),ys=S.flatMap(s=>s.y),X0=Math.min(...xs),X1=Math.max(...xs),Y0=o.ymin??Math.min(...ys),Y1=o.ymax??Math.max(...ys),lx=v=>o.log?Math.log10(v):v,px=x=>m+(lx(x)-lx(X0))/(lx(X1)-lx(X0))*(W-m-10),py=y=>H-28-(y-Y0)/((Y1-Y0)||1)*(H-44);g.font='11px sans-serif';
for(let i=0;i<=5;i++){const y=Y0+(Y1-Y0)*i/5,xv=o.log?Math.pow(10,lx(X0)+(lx(X1)-lx(X0))*i/5):X0+(X1-X0)*i/5;g.strokeStyle='#ddd';g.beginPath();g.moveTo(m,py(y));g.lineTo(W-10,py(y));g.stroke();g.fillStyle='#333';g.fillText(f(y,1),6,py(y)+4);g.fillText(f(xv,2),px(xv)-12,H-12)}
S.forEach(s=>{g.strokeStyle=s.c;g.lineWidth=2;g.beginPath();s.x.forEach((x,i)=>i?g.lineTo(px(x),py(s.y[i])):g.moveTo(px(x),py(s.y[i])));g.stroke()})}
const fld=(id,l,v,mn,mx,st,u)=>`<label>${l}: <input id="${id}" type="number" value="${v}" min="${mn}" max="${mx}" step="${st}"> ${u||''}</label>`,
sel=(id,l,o)=>`<label>${l}: <select id="${id}">${o.map(x=>`<option value="${x[0]}">${x[1]}</option>`).join('')}</select></label>`,
VF=fld('v','Input voltage',1,0.1,5,0.1,'V (0.1–5)'),RUN='<button class="run" onclick="run()">Run</button><div id="msg"></div><div id="out"></div>';
function vin(){const v=parseFloat($('#v').value);if(!(v>=0.1&&v<=5)){$('#msg').textContent='⚠ Caution: set the input voltage within the range 100 mV to 5 V.';$('#out').innerHTML='';return null}$('#msg').textContent='';return v}
function M(a,b,c){return a.map((x,i)=>[Math.abs(x),b&&b[i]!=null?b[i]:(x<0?180:0)])}
const e=.01,SM={E:[[.5,.5,r2],[.5,.5,-r2],[r2,-r2,0]],H:[[.5,-.5,r2],[-.5,.5,r2],[r2,r2,0]],Mg:[[e,e,r2,r2],[e,e,r2,-r2],[r2,r2,e,e],[r2,-r2,e,e]]};
// S[out][in]
function sparamUI(exp){const dc=exp==5;$('#sim').innerHTML=(exp==2?sel('ty','Tee type',[['E','E-plane tee'],['H','H-plane tee']]):'')+VF+(dc?fld('cc','Coupling C',10,3,40,1,'dB')+fld('ii','Isolation',30,10,60,1,'dB'):sel('ip','Input port',(exp==2?[3,1,2]:[3,1,2,4]).map(x=>[x,'Port '+x])))+RUN}
function run(){const x=EXP_ID;if(x<=3||x==5)return runS(x);({4:runC,6:runA,7:runP,8:runF,9:runF,10:runD})[x]()}
function runS(x){const V=vin();if(!V)return;let S,n,ph={},roles,ip,mode='t';
if(x==2){S=SM[$('#ty').value];n=3;roles={il:[3,[1,2]],c:[1,3],i:[2,1]};ip=+$('#ip').value}
else if(x==3){S=SM.Mg;n=4;roles={il:[3,[1,2]],c:[1,3],i:[4,3]};ip=+$('#ip').value}
else{const C=+$('#cc').value,I=+$('#ii').value,k=Math.pow(10,-C/20);S=[[.02,0,0,0],[Math.sqrt(1-k*k),.02,0,0],[k,0,.02,0],[Math.pow(10,-I/20),0,0,.02]];S.forEach((r,i)=>r.forEach((_,j)=>{if(i>j)S[j][i]=S[i][j]}));n=4;ph={'3,1':-90,'1,3':-90};ip=1;roles={il:[1,[2]],c:[3,1],i:[4,1]}}
const Pn=v=>v*v/(2*Z0)*1000,sg=(o,i)=>S[o-1][i-1],T=(o,i)=>Math.abs(sg(o,i))*V,lab=[];let rows='';
for(let o=1;o<=n;o++){const a=Math.abs(sg(o,ip)),p=ph[`${o},${ip}`]??(sg(o,ip)<0?180:0);lab[o-1]=f(a*V,3)+' V';rows+=`<tr><td>Port ${o}${o==ip?' (input/reflected)':''}</td><td>${f(a,3)}</td><td>${f(a*V,3)}</td><td>${a>1e-9?p+'°':'—'}</td><td>${f(Pn(a*V),3)}</td><td>${dB(a)}</td></tr>`}
const Pin=Pn(V),Po=roles.il[1].reduce((s,o)=>s+Pn(T(o,roles.il[0])),0),Pc=Pn(T(roles.c[0],roles.c[1])),Pi=Pn(T(roles.i[0],roles.i[1])),IL=L(Pin,Po),C=L(Pin,Pc),I=L(Pin,Pi),D=I-C;
$('#out').innerHTML=`<div style="display:flex;flex-wrap:wrap;gap:20px;align-items:center">${diag(n,lab,'t')}<div>Input at Port ${ip}, Vin = ${f(V,2)} V, Pin = ${f(Pin,3)} mW</div></div>
<table><tr><th>Port</th><th>|S|</th><th>Voltage (V)</th><th>Phase</th><th>Power (mW)</th><th>Loss (dB)</th></tr>${rows}</table>
<h3>Performance parameters (role ports: IL in P${roles.il[0]}→P${roles.il[1].join('+P')}, C: P${roles.c[1]}→P${roles.c[0]}, I: P${roles.i[1]}→P${roles.i[0]})</h3>
<table><tr><th>Parameter</th><th>Formula</th><th>Calculation</th><th>Value</th></tr>
<tr><td>Insertion loss</td><td>10 log(Pin/Pout)</td><td>10 log(${f(Pin,3)}/${f(Po,3)})</td><td>${f(IL,2)} dB</td></tr>
<tr><td>Coupling factor</td><td>10 log(Pin/Pc)</td><td>10 log(${f(Pin,3)}/${f(Pc,3)})</td><td>${f(C,2)} dB</td></tr>
<tr><td>Isolation</td><td>10 log(Pin/Piso)</td><td>10 log(${f(Pin,3)}/${f(Pi,5)})</td><td>${f(I,2)} dB</td></tr>
<tr><td>Directivity</td><td>I − C</td><td>${f(I,2)} − ${f(C,2)}</td><td>${f(D,2)} dB</td></tr></table>`}
function runC(){const V=vin();if(!V)return;const n=+$('#np').value,ip=+$('#ip').value,IL=+$('#il').value,t=Math.pow(10,-IL/20),lk=.01,lab=[];let rows='';
for(let o=1;o<=n;o++){const a=o==(ip%n)+1?t:lk;lab[o-1]=f(a*V,3)+' V';rows+=`<tr><td>Port ${o}</td><td>${f(a*V,4)}</td><td>${dB(a)}</td></tr>`}
$('#out').innerHTML=`${diag(n,lab)}<table><tr><th>Port</th><th>Output voltage (V)</th><th>Loss (dB)</th></tr>${rows}</table><p class=f>Vout(P${ip%n+1}) = ${f(V,2)} × 10<sup>−${IL}/20</sup> = ${f(V*t,4)} V; other ports are isolated (40 dB leakage assumed).</p>`}
function circUI(){const n=+($('#np')?.value||3);$('#sim').innerHTML=sel('np','Ports',[[3,3],[4,4]])+sel('ip','Input port',Array.from({length:n},(_,i)=>[i+1,'Port '+(i+1)]))+VF+fld('il','Insertion loss',0.5,0,3,0.1,'dB')+RUN;$('#np').value=n;$('#np').onchange=circUI}
function wave(V,fG,ph){const T=1/fG,x=[],a=[],b=[];for(let i=0;i<=300;i++){const t=3*T*i/300;x.push(t);a.push(V*Math.sin(2*Math.PI*fG*t))}return{x,a}}
function runA(){const V=vin();if(!V)return;const A=+$('#at').value,k=Math.pow(10,-A/20),fG=+$('#fq').value,w=wave(V,fG);
$('#out').innerHTML=`<p class=f>Vout = ${f(V,2)} × 10<sup>−${A}/20</sup> = ${f(V*k,4)} V &nbsp; | &nbsp; Pin = ${f(V*V/100*1000,3)} mW, Pout = ${f((V*k)**2/100*1000,4)} mW</p><canvas id=c width=720 height=300></canvas><p>Blue: input, Red: output. x-axis: time in ns, y-axis: volts.</p>`;
plot($('#c'),[{x:w.x.map(t=>t*1e0),y:w.a,c:'#1565c0'},{x:w.x,y:w.a.map(y=>y*k),c:'#c62828'}],{ymin:-V,ymax:V})}
function runP(){const V=vin();if(!V)return;const p=+$('#ph').value,fG=+$('#fq').value,w=wave(V,fG),l0=0.3/fG,lg=l0/Math.sqrt(1-Math.pow(l0/(2*.02286),2)),dl=p*lg/360;
$('#out').innerHTML=`<p class=f>λ0 = ${f(l0*1000,2)} mm, λg = ${f(lg*1000,2)} mm (WR-90), Δl = ${p}°×λg/360° = ${f(dl*1000,2)} mm</p><canvas id=c width=720 height=300></canvas><p>Blue: input, Red: output shifted by ${p}° (lag). x-axis: time in ns.</p>`;
plot($('#c'),[{x:w.x,y:w.a,c:'#1565c0'},{x:w.x,y:w.x.map(t=>V*Math.sin(2*Math.PI*fG*t-p*Math.PI/180)),c:'#c62828'}],{ymin:-V,ymax:V})}
function Hs(s,n){let r=[1,0];for(let k=1;k<=n;k++){const a=Math.PI*(2*k+n-1)/(2*n),dr=s[0]-Math.cos(a),di=s[1]-Math.sin(a),m=dr*dr+di*di,ir=dr/m,ii=-di/m;r=[r[0]*ir-r[1]*ii,r[0]*ii+r[1]*ir]}return r}
function runF(){const x=EXP_ID,ty=$('#ft').value,n=+$('#n').value;let f1,f2,fc;if(x==8){fc=+$('#fc').value;f1=fc/10;f2=fc*10;if(!(fc>0))return $('#msg').textContent='⚠ Enter a positive cutoff frequency.'}else{f1=+$('#f1').value;f2=+$('#f2').value;if(!(f1>0&&f2>f1))return $('#msg').textContent='⚠ Lower cutoff must be positive and less than upper cutoff.'}$('#msg').textContent='';
const f0=x==8?fc:Math.sqrt(f1*f2),B=(f2-f1)/f0,lo=x==8?fc/10:f1/4,hi=x==8?fc*10:f2*4,F=[],M=[],P=[];
for(let i=0;i<=400;i++){const q=lo*Math.pow(hi/lo,i/400),u=q/f0;let s;if(ty=='LPF')s=[0,u];else if(ty=='HPF')s=[0,-1/u];else if(ty=='BPF')s=[0,(u-1/u)/B];else{const d=u-1/u;s=[0,-B/(Math.abs(d)<1e-9?1e-9:d)]}
const h=Hs(s,n);F.push(q);M.push(Math.max(-80,20*Math.log10(Math.hypot(...h))));P.push(Math.atan2(h[1],h[0])*180/Math.PI)}
$('#out').innerHTML=`<p class=f>${ty}, Butterworth order ${n}, ${x==8?'fc = '+fc:'f1 = '+f1+', f2 = '+f2+', f0 = √(f1·f2) = '+f(f0,3)+', BW = '+f(f2-f1,3)} GHz, roll-off = ${20*n} dB/decade</p><h4>Magnitude response |H| (dB) vs frequency (GHz, log)</h4><canvas id=c1 width=720 height=280></canvas><h4>Phase response (degrees) vs frequency (GHz, log)</h4><canvas id=c2 width=720 height=280></canvas>`;
plot($('#c1'),[{x:F,y:M,c:'#1565c0'}],{log:1,ymin:-80,ymax:0});plot($('#c2'),[{x:F,y:P,c:'#c62828'}],{log:1,ymin:-180,ymax:180})}
function runD(){const V=vin();if(!V)return;const n=+$('#np').value,r=[...Array(n)].map((_,i)=>+$('#r'+i).value||0),S=r.reduce((a,b)=>a+b,0);if(!(r.every(x=>x>0)))return $('#msg').textContent='⚠ Enter positive ratios.';const lab=[f(V,2)+' V (in)'];let rows='';
r.forEach((q,i)=>{const p=q/S,v=V*Math.sqrt(p);lab.push(f(v,3)+' V');rows+=`<tr><td>Port ${i+2}</td><td>${q}</td><td>${f(p*100,2)} %</td><td>${f(v,4)}</td><td>${f(v*v/100*1000,3)}</td><td>${f(L(1,p),2)}</td></tr>`});
$('#out').innerHTML=`${diag(n+1,lab)}<table><tr><th>Output</th><th>Ratio</th><th>Power share</th><th>Voltage (V)</th><th>Power (mW)</th><th>Split (dB)</th></tr>${rows}</table><p class=f>Vk = ${f(V,2)}·√(rk/Σr), Σr = ${S}; total output power = Pin = ${f(V*V/100*1000,3)} mW</p>`}
function divUI(){const n=+($('#np')?.value||3),o=[...Array(n)].map((_,i)=>fld('r'+i,'Ratio P'+(i+2),i+1,0.1,100,0.1)).join('');$('#sim').innerHTML=sel('np','Output ports',[2,3,4,5,6].map(x=>[x,x]))+o+VF+RUN;$('#np').value=n;$('#np').onchange=divUI}
function study(){$('#sim').innerHTML=DEV.map(d=>`<div class=dev>${diag(d[1],null,d[1]>2?'t':'')}<div><h3>${d[0]}</h3><p>${d[2]}</p><span class=f>${d[3]}</span><p>Ports: ${d[1]}</p></div></div>`).join('')+`<h3>General parameters</h3><p class=f>RL = −20 log|S11|, IL = −20 log|S21|, VSWR = (1+|Γ|)/(1−|Γ|), λg = λ0/√(1−(λ0/2a)²)</p>`}
const UI={1:study,2:()=>sparamUI(2),3:()=>sparamUI(3),4:circUI,5:()=>sparamUI(5),6:()=>{$('#sim').innerHTML=VF+fld('at','Attenuation',10,0,60,1,'dB')+fld('fq','Frequency',10,8.2,12.4,0.1,'GHz')+RUN},7:()=>{$('#sim').innerHTML=VF+fld('ph','Phase shift',90,0,360,5,'°')+fld('fq','Frequency',10,8.2,12.4,0.1,'GHz')+RUN},
8:()=>{$('#sim').innerHTML=sel('ft','Filter',[['LPF','Low pass'],['HPF','High pass']])+fld('fc','Cutoff',10,0.1,100,0.1,'GHz')+fld('n','Order',2,1,6,1)+RUN},9:()=>{$('#sim').innerHTML=sel('ft','Filter',[['BPF','Band pass'],['BSF','Band stop']])+fld('f1','Lower cutoff',8,0.1,100,0.1,'GHz')+fld('f2','Upper cutoff',12,0.1,100,0.1,'GHz')+fld('n','Order',2,1,6,1)+RUN},10:divUI};
const EXP_ID=+document.body.dataset.exp;
if(EXP_ID){const E=EXP[EXP_ID],li=a=>'<ol>'+a.map(x=>'<li>'+x+'</li>').join('')+'</ol>',S=[['aim','Aim','<p>'+E.aim+'</p>'],['theory','Theory','<p>'+E.theory+'</p><p><i>'+COMMON+'</i></p>'],['pre','Prelab',li(E.pre)],['proc','Procedure',li(E.proc)],['sim',EXP_ID==1?'Devices':'Simulation',''],['post','Postlab',li(E.post)],['ref','References',li(REF)]];
$('#nav').innerHTML='<a href="index.html#exps">&lt; Back</a>'+S.map((s,i)=>`<button data-i="${i}">${s[1]}</button>`).join('');
$('#main').innerHTML=`<div class="card"><h1>${E.t.toUpperCase()}</h1>`+S.map((s,i)=>`<div class="sec" id="s${i}">${s[0]=='sim'?'<h3>'+s[1]+'</h3><div id="sim"></div>':s[2]}</div>`).join('')+'</div>';
const go=i=>{document.querySelectorAll('.sec').forEach((e,j)=>e.classList.toggle('on',i==j));document.querySelectorAll('#nav button').forEach((e,j)=>e.classList.toggle('on',i==j))};
document.querySelectorAll('#nav button').forEach(b=>b.onclick=()=>go(+b.dataset.i));UI[EXP_ID]();go(0);document.title=E.t+' – Virtual Lab'}
