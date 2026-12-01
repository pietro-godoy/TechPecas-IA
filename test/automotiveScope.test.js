const test=require('node:test');
const assert=require('node:assert/strict');
const {automotiveQuery,automotiveOffer}=require('../src/utils/searchRelevance');
test('bloqueia buscas fora do segmento',()=>{for(const q of ["celular","televisão","notebook","geladeira","tênis","celular motor","smartphone automotivo","de para"])assert.equal(automotiveQuery(q),false,q);});
test('aceita peças e acessórios automotivos',()=>{for(const q of ["pastilha de freio","filtro de óleo","vela de ignição","batente fechadura porta","suporte veicular para celular","central multimídia automotiva","amortecedor","pneu","farol"])assert.equal(automotiveQuery(q),true,q);});
test('rejeita telefone anunciado como resultado de acessório',()=>{assert.equal(automotiveOffer('suporte veicular para celular','Celular smartphone 128GB'),false);assert.equal(automotiveOffer('suporte veicular para celular','Suporte veicular para celular universal'),true);});
test('rejeita produto externo de categoria incompatível',()=>{assert.equal(automotiveOffer('bateria','Bateria notebook Dell'),false);assert.equal(automotiveOffer('bateria','Bateria automotiva 60Ah'),true);});
