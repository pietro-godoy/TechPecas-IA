const {norm,automotiveQuery}=require('./searchRelevance');
// Base inicial de modelos comuns no Brasil; não é uma base oficial FIPE.
const models={
  chevrolet:'onix|onix plus|prisma|corsa|classic|celta|agile|montana|spin|tracker|cruze|s10|s 10|blazer|trailblazer|astra|vectra|meriva|zafira|opala|chevette|omega|kadett|monza|captiva|camaro|silverado|equino x|equinox|bolt|joy|cobalt',
  volkswagen:'gol|voyage|saveiro|polo|virtus|fox|crossfox|spacefox|up|golf|jetta|passat|santana|fusca|kombi|brasilia|parati|t cross|nivus|taos|tiguan|amarok|tcross|pointer|logus|quantum|bora',
  fiat:'uno|mille|palio|siena|grand siena|strada|toro|argo|cronos|mobi|pulse|fastback|doblo|fiorino|idea|punto|linea|bravo|stilo|tipo|tempra|147|ducato|freemont|500|titano|weekend',
  ford:'ka|fiesta|focus|ecosport|ranger|fusion|territory|bronco|mustang|escort|verona|belina|corcel|del rey|pampa|courier|f 1000|f1000|f 250|f250|edge|maverick|transit',
  toyota:'corolla|corolla cross|hilux|sw4|etios|yaris|rav|rav4|rav 4|camry|prius|bandeirante|land cruiser|supra',
  honda:'civic|city|fit|hr v|hrv|cr v|crv|wr v|wrv|accord|zr v|zrv|cg|cg 160|cg 150|biz|pop|pcx|elite|bros|xre|cb|cb 300|cb 500|nx|africa twin|hornet',
  hyundai:'hb20|hb20s|creta|tucson|ix35|i30|azera|elantra|santa fe|veloster|sonata|hr|kona|ioniq',
  renault:'kwid|sandero|logan|duster|oroch|captur|clio|megane|scenic|symbol|fluence|master|kangoo|kardian|stepway',
  nissan:'march|versa|sentra|kicks|frontier|livina|tiida|altima|leaf|x trail',
  peugeot:'106|206|207|208|2008|307|308|3008|408|5008|partner|expert|boxer|hoggar',
  citroen:'c3|c3 aircross|aircross|c4|c4 cactus|c4 lounge|c4 pallas|c4 picasso|xsara|berlingo|jumper|jumpy|basalt',
  jeep:'renegade|compass|commander|wrangler|cherokee|grand cherokee|gladiator',
  mitsubishi:'l200|triton|lancer|asx|outlander|pajero|pajero sport|eclipse cross|airtrek',
  kia:'picanto|rio|cerato|sportage|sorento|soul|bongo|carnival|stinger|niro|ev5|ev9',
  suzuki:'jimny|vitara|grand vitara|sx4|swift|s cross|bandit|gsx|v strom|burgman|hayabusa',
  bmw:'serie 1|serie 2|serie 3|serie 4|serie 5|serie 7|118i|120i|320i|328i|330i|x1|x2|x3|x4|x5|x6|x7|i3|i4|ix|m3|m4|m5|g 310|r 1250|r 1300|f 850',
  'mercedes benz':'classe a|classe b|classe c|classe e|classe s|a200|c180|c200|c250|c300|e200|gla|glb|glc|gle|gls|sprinter|vito|actros|atego|accelo|axor',
  audi:'a1|a3|a4|a5|a6|a7|a8|q3|q5|q7|q8|tt|rs3|rs4|rs5|e tron',
  volvo:'xc40|xc60|xc90|s60|s90|v40|v60|ex30|ex90|fh|fm|vm',
  byd:'dolphin|dolphin mini|seal|song plus|song pro|yuan plus|yuan pro|han|tan|shark|king',
  'gwm':'haval h6|h6|ora 03|tank 300|poer',
  'chery':'qq|cielo|face|fulwin|tiggo|tiggo 2|tiggo 3x|tiggo 5x|tiggo 7|tiggo 8|arrizo 5|arrizo 6',
  ram:'1500|2500|3500|rampage|classic',
  landrover:'defender|discovery|discovery sport|range rover|evoque|velar|freelander',
  yamaha:'factor|fazer|fazer 250|fz15|fz25|lander|xtz|xt 660|nmax|neo|fluo|mt 03|mt 07|mt 09|r3|r15|tenere|ybr',
  kawasaki:'ninja|z300|z400|z650|z900|versys|vulcan',
  triumph:'tiger|trident|street triple|speed triple|bonneville|rocket|scrambler',
  scania:'r|g|p|s|l|113|124|r 450|r 500|p 320',
  iveco:'daily|tect or|tector|stralis|hi way|s way',
  'man':'tgx|tgs', 
  mini:'cooper|countryman|clubman',
  porsche:'911|cayenne|macan|panamera|taycan|boxster|cayman',
  lexus:'ux|nx|rx|es|is|ls',
  subaru:'impreza|forester|outback|legacy|xv|wrx',
  jac:'j2|j3|j5|j6|t40|t50|t60|t80|e js1|e jv5',
  dodge:'journey|charger|challenger|durango|ram',
  tesla:'model 3|model y|model s|model x|cybertruck',
  mazda:'3|6|mx 5|cx 3|cx 5|cx 30|miata'
};
const aliases={'vw':'volkswagen','gm':'chevrolet','general motors':'chevrolet','mercedes':'mercedes benz','mercedesbenz':'mercedes benz','land rover':'landrover','caoa chery':'chery','great wall':'gwm','haval':'gwm','harley davidson':'harley davidson'};
models['harley davidson']='iron|sportster|fat boy|street glide|road glide|heritage|low rider|pan america';
const VEHICLE_MSG='Veículo não identificado. Informe uma marca, modelo e ano de um veículo válido da base atual.';
function validateVehicle({marca,modelo,ano,versao}={},optional=false){
 if(optional&&!marca&&!modelo&&!ano)return null;
 const b=norm(marca),m=norm(modelo),raw=String(ano??'').trim(),y=Number(raw);
 if(!b||!m||!Object.hasOwn(models,aliases[b]||b)||!models[aliases[b]||b].split('|').includes(m))return VEHICLE_MSG;
 if(!/^\d{4}$/.test(raw)||!Number.isInteger(y)||y<1900||y>new Date().getFullYear()+1)return 'Informe um ano de veículo válido.';
 if(String(versao||'').length>100)return 'A versão deve ter até 100 caracteres.';
 return null;
}
function problemOutsideScope(value){
 const n=norm(value);
 // Não bloqueia "não carrega" ou acessórios do carro; exige contexto explícito de eletrônico.
 return /\b(?:xiaomi|iphone|smartphone|notebook|tablet|playstation|computador|geladeira|televisao|celular)\b/.test(n)&&!/\b(?:carro|veiculo|automotivo|multimidia|bluetooth|painel|carregador veicular|usb do carro)\b/.test(n);
}
function filterDiagnosis(result){
 if(!result||typeof result!=='object'||Array.isArray(result))return null;
 if(result.fora_escopo===true)return null;
 const components=(Array.isArray(result.componentes)?result.componentes:[]).filter(c=>c&&typeof c.nome==='string'&&automotiveQuery(c.nome)&&!problemOutsideScope(c.nome)).slice(0,4).map(c=>({nome:c.nome.slice(0,160),motivo:typeof c.motivo==='string'?c.motivo.slice(0,600):'',termos_busca:(Array.isArray(c.termos_busca)?c.termos_busca:[]).filter(t=>typeof t==='string'&&automotiveQuery(t)&&!problemOutsideScope(t)).slice(0,3)}));
 if(!components.length)return null;
 if(problemOutsideScope(result.resumo)||problemOutsideScope(result.orientacao))return null;
 return {resumo:typeof result.resumo==='string'?result.resumo.slice(0,800):'',orientacao:typeof result.orientacao==='string'?result.orientacao.slice(0,800):'',componentes:components};
}
module.exports={validateVehicle,problemOutsideScope,filterDiagnosis};
