/* FocusFlow — app.js: estado, painel "Hoje", resets e confete.
   Tudo fica só no localStorage deste aparelho. */
const KEY='focusflow:v1';
const $=s=>document.querySelector(s);
const esc=t=>String(t).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const brl=n=>n.toLocaleString('pt-BR',{style:'currency',currency:'BRL'});
const uid=()=>Math.random().toString(36).slice(2,8);
const hoje=()=>{const d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
const HIG={manha:['Manhã',['Lavar o rosto','Escovar os dentes','Desodorante']],tarde:['Tarde',['Escovar os dentes','Hidratar o rosto']],noite:['Noite',['Tomar banho','Escovar os dentes']]};
const REFS=['Café da manhã','Almoço','Jantar'];
const MSG=['Um passo pequeno já conta.','Você já começou. Isso é o mais difícil.','Bom ritmo. Feito é melhor que perfeito.','Quase lá, sem pressa.','Dia completo! Descanse sem culpa. 💚'];

/* ---- Estado e armazenamento ---- */
const padrao=()=>({dia:hoje(),mes:hoje().slice(0,7),baixa:false,meds:[],feitos:{},agua:0,teto:0,gastos:[],
  checklist:['Chaves','Carteira','Celular e carregador','Remédios','Água'].map(t=>({id:uid(),t})),
  frases:['Feito é melhor que perfeito.','Hoje o essencial já é o bastante.','Pausas também fazem parte do caminho.','Seu ritmo é válido. Um passo pequeno ainda é um passo.','Você não precisa dar conta de tudo agora.']});
let S;
try{S=JSON.parse(localStorage.getItem(KEY))}catch(e){}
S=Object.assign(padrao(),S||{});
function salvar(){try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}}
/* Reset: dia novo zera marcações e água; mês novo zera gastos */
function virar(){const h=hoje();
  if(S.dia!==h){S.dia=h;S.feitos={};S.agua=0}
  if(S.mes!==h.slice(0,7)){S.mes=h.slice(0,7);S.gastos=[]}}

/* ---- Confete discreto (desligado se o aparelho pede menos movimento) ---- */
function confete(x,y){
  if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  const c=$('#confete'),g=c.getContext('2d');c.width=innerWidth;c.height=innerHeight;
  const cor=['#B8A6F0','#7FD1C7','#F2B88C','#A8D5A2','#8FB8E8'];
  const p=Array.from({length:22},()=>({x,y,vx:(Math.random()-.5)*5,vy:-Math.random()*5-1,r:3+Math.random()*3,c:cor[Math.random()*5|0]}));
  let t=0;(function f(){g.clearRect(0,0,c.width,c.height);if(++t>70)return;
    p.forEach(o=>{o.x+=o.vx;o.y+=o.vy;o.vy+=.15;g.globalAlpha=1-t/70;g.fillStyle=o.c;g.beginPath();g.arc(o.x,o.y,o.r,0,7);g.fill()});
    requestAnimationFrame(f)})();
}

/* ---- Desenho da tela ---- */
const item=(k,t)=>`<button class="item" data-a="marca" data-k="${k}" aria-pressed="${!!S.feitos[k]}"><span class="caixa">✓</span><span>${esc(t)}</span></button>`;
function render(){
  const foco=document.activeElement&&document.activeElement.dataset&&document.activeElement.dataset.k;
  virar();salvar();
  const d=new Date(),h=d.getHours();
  $('#saudacao').textContent=(h<12?'Bom dia':h<18?'Boa tarde':'Boa noite')+' · '+d.toLocaleDateString('pt-BR',{weekday:'long',day:'numeric',month:'long'});
  document.body.classList.toggle('baixa',S.baixa);
  $('#btnBaixa').setAttribute('aria-pressed',S.baixa);
  const meds=[...S.meds].sort((a,b)=>a.hora.localeCompare(b.hora));
  $('#listaMeds').innerHTML=meds.length?meds.map(m=>`<div class="linha">${item('med:'+m.id,m.nome+' · '+m.hora)}<button class="x" data-a="delmed" data-id="${m.id}" aria-label="Remover ${esc(m.nome)}">×</button></div>`).join(''):'<p class="dica">Nenhum remédio cadastrado ainda.</p>';
  $('#listaHig').innerHTML=Object.entries(HIG).map(([t,[n,its]])=>`<h3>${n}</h3>`+its.map((x,i)=>item('hig:'+t+i,x)).join('')).join('');
  $('#listaRef').innerHTML=REFS.map((x,i)=>item('ref:'+i,x)).join('');
  $('#agua').textContent='💧 '+S.agua+(S.agua===1?' copo':' copos');
  /* Finanças */
  const gasto=S.gastos.reduce((s,g)=>s+g.v,0);
  if(document.activeElement!==$('#teto'))$('#teto').value=S.teto||'';
  $('#barra').style.width=(S.teto?Math.min(100,gasto/S.teto*100):0)+'%';
  $('#resumoFin').textContent='Gasto até agora: '+brl(gasto)+(S.teto?(gasto<=S.teto?' · Ainda cabem '+brl(S.teto-gasto):' · Passou um pouco do teto. Tudo bem, é só um dado para ajustar.'):'');
  $('#listaGastos').innerHTML=S.gastos.slice(-5).reverse().map(g=>`<div class="linha"><span class="txt">${esc(g.d)} · ${brl(g.v)}</span><button class="x" data-a="delgasto" data-id="${g.id}" aria-label="Remover gasto">×</button></div>`).join('');
  /* Anel: remédios + autocuidado (+ refeições se não estiver em baixa energia). Água e finanças ficam de fora. */
  const ks=[...meds.map(m=>'med:'+m.id),...Object.entries(HIG).flatMap(([t,[n,its]])=>its.map((x,i)=>'hig:'+t+i)),...(S.baixa?[]:REFS.map((x,i)=>'ref:'+i))];
  const ok=ks.filter(k=>S.feitos[k]).length,p=ks.length?ok/ks.length:0;
  $('#arco').style.strokeDashoffset=326.7*(1-p);
  $('#arco').style.stroke=p>=1?'#A8D5A2':p>=.34?'#7FD1C7':'#E3B97A';
  $('#anelTxt').textContent=ok+'/'+ks.length;
  $('#msg').textContent=p>=1?MSG[4]:p>=.67?MSG[3]:p>=.34?MSG[2]:ok?MSG[1]:MSG[0];
  if(typeof renderRegulagem==='function')renderRegulagem();
  if(foco){const el=document.querySelector(`[data-k="${foco}"]`);if(el)el.focus()}
}

/* ---- Ações ---- */
$('#aba-hoje').addEventListener('click',e=>{
  const b=e.target.closest('[data-a]');if(!b)return;const a=b.dataset.a;
  if(a==='marca'){const k=b.dataset.k;S.feitos[k]=!S.feitos[k];if(S.feitos[k])confete(e.clientX,e.clientY)}
  else if(a==='delmed')S.meds=S.meds.filter(m=>m.id!==b.dataset.id);
  else if(a==='delgasto')S.gastos=S.gastos.filter(g=>g.id!==b.dataset.id);
  else if(a==='agua')S.agua=Math.max(0,S.agua+Number(b.dataset.d));
  render();
});
function aoEnviar(id,fn){$(id).addEventListener('submit',e=>{e.preventDefault();fn(new FormData(e.target));e.target.reset();render()})}
aoEnviar('#formMed',f=>S.meds.push({id:uid(),nome:f.get('nome').trim(),hora:f.get('hora')}));
aoEnviar('#formGasto',f=>S.gastos.push({id:uid(),d:f.get('d').trim(),v:parseFloat(f.get('v'))||0}));
$('#teto').addEventListener('change',e=>{S.teto=parseFloat(e.target.value)||0;render()});
$('#btnBaixa').addEventListener('click',()=>{S.baixa=!S.baixa;render()});
function aba(n){['hoje','reg'].forEach(x=>{$('#aba-'+x).hidden=x!==n;$('#t-'+x).setAttribute('aria-selected',x===n)});scrollTo(0,0)}
document.querySelectorAll('nav button').forEach(b=>b.addEventListener('click',()=>aba(b.dataset.aba)));
/* Ao voltar para o app, confere se o dia/mês virou */
document.addEventListener('visibilitychange',()=>{if(!document.hidden)render()});
setInterval(()=>{if(S.dia!==hoje()||S.mes!==hoje().slice(0,7))render()},60000);
/* PWA: service worker (só funciona em http/https) */
try{if('serviceWorker' in navigator&&location.protocol.startsWith('http'))navigator.serviceWorker.register('sw.js').catch(()=>{})}catch(e){}
render();
