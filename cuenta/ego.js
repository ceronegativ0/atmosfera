(function(){
var el=document.getElementById('egoMapa'),dd=document.getElementById('egoDatos');if(!el||!dd)return;
var D;try{D=JSON.parse(dd.textContent)}catch(e){return}
var N=D.n,COL=D.col,GRIS='#9aa3ad',R=6,n=N.length,i;
function esc(s){return String(s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
var gr=[];for(i=0;i<n;i++)gr.push(0);
D.e.forEach(function(e){gr[e[0]]++;gr[e[1]]++});
var con=[],sin=[];for(i=0;i<n;i++)(gr[i]?con:sin).push(i);
if(!con.length)return;
var ix={};con.forEach(function(v,k){ix[v]=k});
var nMut=D.e.filter(function(e){return e[2]}).length,nUno=D.e.length-nMut;
var modo=D.e.length>60?0:2;   // 0 sin líneas (solo al pasar el ratón), 1 solo mutuos, 2 todas
function disp(m,A,G){var X=[],Y=[],it,a,b,cen={};
for(a=0;a<m;a++){var an=2*Math.PI*((a*37)%m)/m;X.push(Math.cos(an));Y.push(Math.sin(an))}
var K=4.2/Math.sqrt(m+1),T=320;
for(it=0;it<T;it++){var t=.1*(1-it/T)+.003,dx=[],dy=[],sx={},sy={},sn={};for(a=0;a<m;a++){dx.push(0);dy.push(0);if(G[a]>=0){sx[G[a]]=(sx[G[a]]||0)+X[a];sy[G[a]]=(sy[G[a]]||0)+Y[a];sn[G[a]]=(sn[G[a]]||0)+1}}
for(a=0;a<m;a++)for(b=a+1;b<m;b++){var ex=X[a]-X[b],ey=Y[a]-Y[b],d=Math.sqrt(ex*ex+ey*ey)||.01,mu=(G[a]>=0&&G[a]===G[b])?1:1.7,f=mu*K*K/d;dx[a]+=ex/d*f;dy[a]+=ey/d*f;dx[b]-=ex/d*f;dy[b]-=ey/d*f}
A.forEach(function(e){var p=e[0],q=e[1],ex=X[p]-X[q],ey=Y[p]-Y[q],d=Math.sqrt(ex*ex+ey*ey)||.01,fa=d*d/K*(e[2]?1.2:.3);dx[p]-=ex/d*fa;dy[p]-=ey/d*fa;dx[q]+=ex/d*fa;dy[q]+=ey/d*fa});
for(a=0;a<m;a++){if(G[a]>=0){var g=G[a],qx=sx[g]/sn[g]-X[a],qy=sy[g]/sn[g]-Y[a];dx[a]+=qx*1.4;dy[a]+=qy*1.4}
dx[a]-=X[a]*.12;dy[a]-=Y[a]*.12;var l=Math.sqrt(dx[a]*dx[a]+dy[a]*dy[a])||1,st=Math.min(l,t);X[a]+=dx[a]/l*st;Y[a]+=dy[a]/l*st}}
function pct(v,q){var w=v.slice().sort(function(u,z){return u-z});return w[Math.min(w.length-1,Math.max(0,Math.round(q*(w.length-1))))]}
var x0=pct(X,.04),x1=pct(X,.96),y0=pct(Y,.04),y1=pct(Y,.96),sc=Math.min(500/((x1-x0)||1),330/((y1-y0)||1)),cx=(x0+x1)/2,cy=(y0+y1)/2,o=[];
for(a=0;a<m;a++){var px=300+(X[a]-cx)*sc,py=200+(Y[a]-cy)*sc;o.push([Math.min(Math.max(px,24),576),Math.min(Math.max(py,24),376)])}return o}
var P=disp(con.length,D.e.map(function(e){return [ix[e[0]],ix[e[1]],e[2]]}),con.map(function(v){return N[v][2]}));
var cx0=0,cy0=0;P.forEach(function(p){cx0+=p[0];cy0+=p[1]});cx0/=P.length;cy0/=P.length;
var REL={m:'se siguen mutuamente con esta cuenta',s:'esta cuenta la sigue',f:'sigue a esta cuenta'};
function forma(v,x,y,etq){var c=N[v],col=c[2]>=0?COL[c[2]]:GRIS,t=esc(c[0])+(c[2]>=0?' · '+esc(D.ley[c[2]][0]):'')+' · '+REL[c[3]],f;
if(c[3]==='m')f='<circle cx="'+x.toFixed(1)+'" cy="'+y.toFixed(1)+'" r="'+R+'" fill="'+col+'"/>';
else if(c[3]==='s')f='<rect x="'+(x-R+.5).toFixed(1)+'" y="'+(y-R+.5).toFixed(1)+'" width="'+(2*R-1)+'" height="'+(2*R-1)+'" fill="'+col+'"/>';
else f='<path d="M'+x.toFixed(1)+' '+(y-R-1.5).toFixed(1)+'L'+(x+R+1.5).toFixed(1)+' '+y.toFixed(1)+'L'+x.toFixed(1)+' '+(y+R+1.5).toFixed(1)+'L'+(x-R-1.5).toFixed(1)+' '+y.toFixed(1)+'Z" fill="'+col+'"/>';
return '<a href="'+esc(c[1])+'.html" data-v="'+v+'">'+f+(etq?'<text x="'+x.toFixed(1)+'" y="'+(y+R+12).toFixed(1)+'" text-anchor="middle">'+esc(c[0].length>22?c[0].slice(0,21)+'…':c[0])+'</text>':'')+'<title>'+t+'</title></a>'}
var ley=D.ley.map(function(l,k){return '<span><i style="background:'+COL[k]+'"></i>'+esc(l[0])+' ('+l[1]+')</span>'}).join('');
if(D.otras)ley+='<span><i style="background:'+GRIS+'"></i>Otras o sin formación ('+D.otras+')</span>';
var forms='<span>● se siguen mutuamente con esta cuenta</span><span>■ esta cuenta las sigue</span><span>◆ siguen a esta cuenta</span><span><b class="fm-est">✱</b> '+esc(D.nom)+' (posición central, sin líneas)</span>';
function dibuja(){
var E=modo===1?D.e.filter(function(e){return e[2]}):D.e,flechas=modo===2&&E.length<=150,etiquetas=n<=14,o=[],H=390;
o.push('<defs><marker id="egoFl" viewBox="0 0 6 6" refX="5" refY="3" markerWidth="5" markerHeight="5" orient="auto"><path class="ms-fl" d="M0 0L6 3L0 6z"/></marker></defs>');
E.forEach(function(e){var a=P[ix[e[0]]],b=P[ix[e[1]]],at=' data-a="'+e[0]+'" data-b="'+e[1]+'"';
if(e[2]||!flechas){o.push('<line class="fm-e'+(e[2]?' fm-m':'')+'"'+at+' x1="'+a[0].toFixed(1)+'" y1="'+a[1].toFixed(1)+'" x2="'+b[0].toFixed(1)+'" y2="'+b[1].toFixed(1)+'"/>');return}
var dx=b[0]-a[0],dy=b[1]-a[1],d=Math.sqrt(dx*dx+dy*dy)||1;
o.push('<line class="fm-e"'+at+' x1="'+a[0].toFixed(1)+'" y1="'+a[1].toFixed(1)+'" x2="'+(b[0]-dx/d*(R+3)).toFixed(1)+'" y2="'+(b[1]-dy/d*(R+3)).toFixed(1)+'" marker-end="url(#egoFl)"/>')});
con.forEach(function(v,k){o.push(forma(v,P[k][0],P[k][1],etiquetas))});
o.push('<g class="fm-yo"><path d="'+estrella(cx0,cy0,13,5.5)+'"/><text x="'+cx0.toFixed(1)+'" y="'+(cy0+27).toFixed(1)+'" text-anchor="middle" class="fm-yo-t">'+esc(D.nom.length>26?D.nom.slice(0,25)+'…':D.nom)+'</text></g>');
o.push('<g id="egoHov" pointer-events="none"></g>');
if(sin.length){var cols=Math.floor(560/17),fila=0;o.push('<text class="fm-cab" x="8" y="'+(H+6)+'" text-anchor="start">Sin seguimientos con las demás ('+sin.length+')</text>');
sin.forEach(function(v,k){fila=Math.floor(k/cols);o.push(forma(v,20+(k%cols)*17,H+28+fila*17,false))});H+=40+(fila+1)*17}
var ctl='<label class="fm-ctl">Líneas entre cuentas: <select id="egoModo"><option value="0"'+(modo===0?' selected':'')+'>ninguna (solo al pasar el ratón)</option><option value="1"'+(modo===1?' selected':'')+'>solo seguimientos mutuos ('+nMut+')</option><option value="2"'+(modo===2?' selected':'')+'>todos los seguimientos ('+D.e.length+')</option></select></label>';
el.innerHTML=ctl+'<svg class="fm'+(modo===0?' fm-sinl':'')+'" viewBox="0 0 600 '+H+'" role="group" aria-label="Mapa de las cuentas conectadas con '+esc(D.nom)+' y de sus seguimientos entre ellas">'+o.join('')+'</svg><div class="fm-ley">'+ley+'</div><div class="fm-ley">'+forms+'</div>'+
'<p class="nota">Cada punto es una cuenta conectada con esta; las líneas son seguimientos entre ellas (continua y oscura si se siguen mutuamente; clara, con flecha, si solo una sigue a la otra). Las que más se siguen quedan más cerca, y la posición es orientativa. Por defecto no se dibujan las líneas: pasa el ratón (o el foco del teclado) por un punto para ver sus seguimientos con las demás, o elige arriba qué líneas mostrar. El color es la formación política y todos los puntos son del mismo tamaño. Cada punto enlaza con su ficha.</p>';
var cb=document.getElementById('egoModo');cb.onchange=function(){modo=+cb.value;dibuja()};
var svg=el.querySelector('svg'),hov=document.getElementById('egoHov');
function resalta(v){var ls=svg.querySelectorAll('.fm-e'),k,vec={};
for(k=0;k<ls.length;k++){var a=+ls[k].getAttribute('data-a'),b=+ls[k].getAttribute('data-b'),on=(a===v||b===v);
ls[k].classList.toggle('fm-on',on);if(on){vec[a]=1;vec[b]=1}}
svg.classList.add('fm-foco');
var as=svg.querySelectorAll('a[data-v]');for(k=0;k<as.length;k++){var w=+as[k].getAttribute('data-v');as[k].classList.toggle('fm-on',w===v||!!vec[w])}
var p=P[ix[v]];if(p&&!(n<=14)){var c=N[v],s=c[0].length>30?c[0].slice(0,29)+'…':c[0];hov.innerHTML='<text x="'+Math.min(Math.max(p[0],70),530).toFixed(1)+'" y="'+(p[1]-12).toFixed(1)+'" text-anchor="middle" class="fm-hov">'+esc(s)+'</text>'}}
function quita(){svg.classList.remove('fm-foco');hov.innerHTML='';svg.querySelectorAll('.fm-on').forEach(function(x){x.classList.remove('fm-on')})}
svg.querySelectorAll('a[data-v]').forEach(function(a){var v=+a.getAttribute('data-v');
if(ix[v]===undefined)return;
a.addEventListener('mouseenter',function(){resalta(v)});a.addEventListener('mouseleave',quita);
a.addEventListener('focus',function(){resalta(v)});a.addEventListener('blur',quita)})}
function estrella(x,y,r1,r2){var s=[],k;for(k=0;k<10;k++){var r=k%2?r2:r1,an=-Math.PI/2+k*Math.PI/5;s.push((k?'L':'M')+(x+r*Math.cos(an)).toFixed(1)+' '+(y+r*Math.sin(an)).toFixed(1))}return s.join('')+'Z'}
dibuja()})();
