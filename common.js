// Funções usadas pela página pública e pelo painel.
(function(){
const B = window.BOLAO;
B.pix = {tipo:'cpf',chave:'',nome:'',cidade:''};
document.querySelectorAll('[data-bolao]').forEach(e=>e.textContent=B.nome);
document.title=document.title.replace('Bolão da Galera',B.nome);
const $ = id => document.getElementById(id);
const brl = n => (n||0).toLocaleString('pt-BR',{style:'currency',currency:'BRL'});
const configurado = !!B && !/SEU-PROJETO/.test(B.supabaseUrl) && !/COLE_AQUI/.test(B.supabaseKey);
const sb = configurado && window.supabase ? window.supabase.createClient(B.supabaseUrl, B.supabaseKey) : null;

/* PIX copia e cola (BR Code estático com valor) */
const tlv = (id,v) => id + String(v.length).padStart(2,'0') + v;
const limpa = (s,n) => (s||'').normalize('NFD').replace(/[̀-ͯ]/g,'').replace(/[^A-Za-z0-9 ]/g,'').trim().toUpperCase().slice(0,n);
function crc16(s){let c=0xFFFF;for(let i=0;i<s.length;i++){c^=s.charCodeAt(i)<<8;for(let j=0;j<8;j++)c=(c&0x8000)?((c<<1)^0x1021)&0xFFFF:(c<<1)&0xFFFF}return c.toString(16).toUpperCase().padStart(4,'0')}
function chave(){
  const p=B.pix||{}, k=(p.chave||'').trim();
  if(p.tipo==='cpf') return k.replace(/\D/g,'');
  if(p.tipo==='tel'){const d=k.replace(/\D/g,'');return k.startsWith('+')?'+'+d:'+55'+d.replace(/^55(?=\d{10,11}$)/,'')}
  if(p.tipo==='email') return k.toLowerCase();
  return k;
}
function brcode(){
  const k=chave(); if(!k) return '';
  let p=tlv('00','01')+tlv('26',tlv('00','br.gov.bcb.pix')+tlv('01',k))+tlv('52','0000')+tlv('53','986')+tlv('54',Number(B.valor).toFixed(2));
  p+=tlv('58','BR')+tlv('59',limpa(B.pix.nome,25)||'BOLAO')+tlv('60',limpa(B.pix.cidade,15)||'BRASIL')+tlv('62',tlv('05','***'))+'6304';
  return p+crc16(p);
}

async function copiar(txt,el){
  try{await navigator.clipboard.writeText(txt);el.textContent='copiado!'}
  catch(e){const t=document.createElement('textarea');t.value=txt;document.body.append(t);t.select();try{document.execCommand('copy');el.textContent='copiado!'}catch(_){el.textContent='não deu pra copiar automático.'}t.remove()}
  setTimeout(()=>el.textContent='',4000);
}

function bolas(j){
  const r=document.createElement('div');r.className='balls';
  j.split(' ').forEach(n=>{const b=document.createElement('span');b.className='ball';b.textContent=n;r.append(b)});
  return r;
}

function diasPro(){const h=new Date();h.setHours(0,0,0,0);return Math.ceil((new Date(B.sorteio+'T00:00:00')-h)/864e5)}

function stats(pessoas){
  const pagos=pessoas.filter(p=>p.pago).length;
  $('sGente').textContent=pessoas.length;
  $('sPagos').textContent=pagos;
  $('sFaltam').textContent=pessoas.length-pagos;
  $('sValor').textContent=brl(pagos*B.valor);
  $('barra').style.width=(pessoas.length?pagos/pessoas.length*100:0)+'%';
}

async function carregar(){
  const {data,error}=await sb.from('participantes').select('id,nome,jogos,pago,criado').order('criado',{ascending:false});
  if(error) throw error;
  return data;
}

/* PIX e valor salvos no painel (tabela config) */
async function carregarPix(){
  if(!sb) return B.pix;
  const {data,error}=await sb.from('config').select('tipo,chave,nome,cidade,valor').eq('id',1).maybeSingle();
  if(!error && data){
    if(data.chave) B.pix={tipo:data.tipo,chave:data.chave,nome:data.nome,cidade:data.cidade};
    if(Number(data.valor)>0) B.valor=Number(data.valor);
  }
  return B.pix;
}

window.UT={$,brl,sb,configurado,brcode,chave,copiar,bolas,diasPro,stats,carregar,carregarPix};
})();
