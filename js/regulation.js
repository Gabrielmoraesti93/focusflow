/* FocusFlow — regulation.js: respiração, aterramento, checklist e frases.
   Usa S, salvar, render, confete, esc e uid definidos em app.js. */
const TEC={box:[['Inspire',4],['Segure',4],['Solte',4],['Segure',4]],'478':[['Inspire',4],['Segure',7],['Solte',8]]};
const esperar=ms=>new Promise(r=>setTimeout(r,ms));
let resp={tec:'box',tok:0,ativo:false,ciclos:0},fi=0,at=0;

/* ---- Respiração guiada ---- */
function paraResp(){resp.tok++;resp.ativo=false;const b=$('#bola');b.style.transitionDuration='1s';b.style.transform='';
  $('#fase').textContent='Comece quando quiser.';$('#conta').textContent='';$('#btnResp').textContent='Começar'}
async function iniciaResp(){
  const tok=++resp.tok;resp.ativo=true;resp.ciclos=0;$('#ciclos').textContent='Ciclos: 0';$('#btnResp').textContent='Parar';
  const b=$('#bola');
  while(resp.tok===tok){
    for(const [nome,seg] of TEC[resp.tec]){
      $('#fase').textContent=nome;b.style.transitionDuration=seg+'s';
      if(nome==='Inspire')b.style.transform='scale(1)';
      if(nome==='Solte')b.style.transform='scale(.6)';
      for(let s=seg;s>0;s--){$('#conta').textContent=s;await esperar(1000);if(resp.tok!==tok)return}
    }
    resp.ciclos++;$('#ciclos').textContent='Ciclos: '+resp.ciclos;
  }
}

/* ---- Aterramento 5-4-3-2-1 ---- */
const SENT=[[5,'coisas que você consegue ver'],[4,'coisas que você consegue tocar'],[3,'sons que você consegue ouvir'],[2,'cheiros que você consegue sentir'],[1,'gosto que você percebe agora']];
function renderAt(){
  const fim=at>=SENT.length;
  $('#passoAt').innerHTML=fim?'<b>🌿</b>Você chegou ao agora. Respire com calma.':`<b>${SENT[at][0]}</b>${SENT[at][1]}`;
  $('#btnAt').textContent=fim?'Recomeçar':'Próximo';
}

/* ---- Checklist e frases (chamado por render() em app.js) ---- */
function renderRegulagem(){
  $('#listaSair').innerHTML=S.checklist.map(c=>`<div class="linha">${item('sair:'+c.id,c.t)}<button class="x" data-a="delsair" data-id="${c.id}" aria-label="Remover ${esc(c.t)}">×</button></div>`).join('');
  $('#frase').textContent=S.frases.length?S.frases[fi%S.frases.length]:'Respire. Você está fazendo o que dá.';
  $('#listaFrases').innerHTML=S.frases.map((f,i)=>`<div class="linha"><span class="txt">${esc(f)}</span><button class="x" data-a="delfrase" data-i="${i}" aria-label="Remover frase">×</button></div>`).join('');
}

$('#aba-reg').addEventListener('click',e=>{
  const b=e.target.closest('[data-a]');if(!b)return;const a=b.dataset.a;
  if(a==='resp')return resp.ativo?paraResp():iniciaResp();
  if(a==='tec'){paraResp();resp.tec=b.dataset.t;document.querySelectorAll('[data-a=tec]').forEach(x=>x.setAttribute('aria-pressed',x===b));return}
  if(a==='at'){at=at>=SENT.length?0:at+1;return renderAt()}
  if(a==='outra'){fi=S.frases.length?(fi+1+Math.floor(Math.random()*Math.max(1,S.frases.length-1)))%S.frases.length:0}
  if(a==='marca'){const k=b.dataset.k;S.feitos[k]=!S.feitos[k];if(S.feitos[k])confete(e.clientX,e.clientY)}
  if(a==='delsair')S.checklist=S.checklist.filter(c=>c.id!==b.dataset.id);
  if(a==='delfrase')S.frases.splice(Number(b.dataset.i),1);
  render();
});
aoEnviar('#formSair',f=>S.checklist.push({id:uid(),t:f.get('t').trim()}));
aoEnviar('#formFrase',f=>S.frases.push(f.get('t').trim()));
paraResp();renderAt();renderRegulagem();
