function norm(value){return String(value||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();}
const stop=new Set(['de','da','do','das','dos','para','com','e','a','o','um','uma','autopeca','autopecas']);
function tokens(v){return norm(v).split(' ').filter(x=>x&&!stop.has(x));}
function has(text,word){return (' '+text+' ').includes(' '+word+' ')||(' '+text+' ').includes(' '+word+'s ');}
function matchesPart(term,title){
  const t=norm(term), n=norm(title);
  if(!t||!n)return false;
  if(/\b(batente|contra fechadura|contrafechadura|fecho)\b/.test(t)&&/\b(fechadura|porta)\b/.test(t)){
    return /\b(batentes?|contra fechadura|contrafechadura|striker|fecho)\b/.test(n)&&/\b(portas?|fechadura|striker|fecho)\b/.test(n)&&!/\b(alto falantes?|falantes?|macanetas?|puxadores?|amortecedores?|dobradicas?)\b/.test(n);
  }
  const words=tokens(t);
  return words.length>0&&words.every(w=>has(n,w)|| (w.endsWith('s')&&has(n,w.slice(0,-1))));
}
function vehicleStatus(title,{marca,modelo,ano}={}){
  if(!modelo)return 'nao_informado';
  const n=norm(title), m=norm(modelo);
  if(!(' '+n+' ').includes(' '+m+' '))return 'nao_confirmado';
  const years=[...n.matchAll(/\b(?:19|20)\d{2}\b/g)].map(x=>Number(x[0]));
  const y=Number(ano);
  if(y&&years.length&&!years.includes(y)){
    // An explicit range may span the requested year.
    const range=String(title).match(/((?:19|20)\d{2})\s*(?:a|ate|até|[-–/])\s*((?:19|20)\d{2})/gi)||[];
    if(!range.some(r=>{const z=r.match(/\d{4}/g).map(Number);return y>=z[0]&&y<=z[1];}))return 'ano_divergente';
  }
  return 'modelo_mencionado';
}
function relevantOffer(term,product,vehicle){
  if(!matchesPart(term,product.title))return false;
  if(vehicle?.modelo&&vehicleStatus(product.title,vehicle)!=='modelo_mencionado')return false;
  return true;
}
module.exports={matchesPart,vehicleStatus,relevantOffer,norm,tokens};
 // Escopo conservador: só pesquisas com evidência explícita de peça/acessório.
 const automotive=/\b(?:freios?|pastilhas?|discos? de freio|filtros?|velas?|ignicao|amortecedor(?:es)?|suspensao|embreagem|cambio|radiador|alternador|motor|motores|baterias?|pneus?|rodas?|rolamentos?|correias?|bombas?|injetor(?:es)?|bicos? injetor(?:es)?|sensor(?:es)?|juntas?|retentor(?:es)?|buchas?|pivos?|terminais?|bieletas?|coifas?|semi eixo|semieixo|homocineticas?|escapamentos?|catalisadores?|silenciosos?|farol|farois|lanternas?|retrovisores?|parachoques?|para choques?|capo|grade|parabrisa|para brisa|palhetas?|limpador(?:es)?|fechaduras?|batentes?|macanetas?|dobradicas?|carter|oleo|lubrificantes?|aditivos?|fusivel|fusiveis|reles?|chicotes?|central multimidia|multimidia automotiva|tapetes?|calotas?|volantes?|direcao|pistoes?|pistao|aneis|bielas?|virabrequim|cabecote|valvulas?|termostatos?|tuchos?|turbinas?|turbo|compressor|condensador|evaporador|ventoinhas?|reservatorios?|mangueiras?|coxins?|tensor(?:es)?|polias?|coletor|carburador|bobinas?|distribuidor|arranque|partida|cintos? de seguranca|airbags?|engates?|bagageiros?|estribos?|protetor de carter|limpa contato|fluido de freio|kit de distribuicao)\b/;
 const context=/\b(?:automotiv[oa]s?|veicular(?:es)?|para (?:carro|carros|veiculo|veiculos|automovel|automoveis|moto|motos|caminhao|caminhoes)|de (?:carro|veiculo|automovel))\b/;
 const unrelated=/\b(?:celular(?:es)?|smartphones?|iphone|notebooks?|laptops?|tablets?|televis(?:ao|oes)|tvs?|geladeiras?|freezers?|micro ondas|roupas?|tenis|sapatos?|perfumes?|videogames?|consoles?|computadores?|monitores?|smartwatch|relogios?)\b/;
 const accessory=/\b(?:suportes?|carregador(?:es)?|adaptador(?:es)?|cabos?|transmissor(?:es)?|organizador(?:es)?|capas?|holders?)\b/;
 function automotiveQuery(value){
   const n=norm(value);
   if(!n)return false;
   if(unrelated.test(n))return context.test(n)&&accessory.test(n)&&!/\b(?:notebooks?|laptops?|geladeiras?|freezers?|roupas?|tenis|sapatos?|perfumes?)\b/.test(n);
   return automotive.test(n)||context.test(n)&&/\b(?:pecas?|acessorios?|suportes?|carregador(?:es)?|adaptador(?:es)?|cabos?|lampadas?|lampadas led|som|radio|camera|cadeirinha|compressor|aspirador|limpeza|cera|shampoo)\b/.test(n);
 }
 function automotiveOffer(term,title){
   if(!automotiveQuery(term)||!automotiveQuery(title))return false;
   const n=norm(title);
   if(unrelated.test(n)&&!(context.test(n)&&accessory.test(n)))return false;
   return true;
 }
 module.exports.automotiveQuery=automotiveQuery;
 module.exports.automotiveOffer=automotiveOffer;
