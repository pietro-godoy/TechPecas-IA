const test=require('node:test');
const assert=require('node:assert/strict');
const {validDocument,validateAddress,validPhone}=require('../src/utils/checkoutValidation');
const base={cep:'01234-567',estado:'SP',cidade:'São Paulo',numero:'123',logradouro:'Rua Exemplo'};
test('CPF e CNPJ: formatos e comprimentos',()=>{for(const v of ['00000000000','00000000000000','000.000.000-00','00.000.000/0000-00'])assert.equal(validDocument(v),true);for(const v of ['123','123456789012','123456789012345','abc12345678901',null])assert.equal(validDocument(v),false);});
test('CEP: oito dígitos, com ou sem hífen',()=>{assert.equal(validateAddress(base),null);assert.equal(validateAddress({...base,cep:'01234567'}),null);assert.ok(validateAddress({...base,cep:'1234567'}));assert.ok(validateAddress({...base,cep:'123456789'}));});
test('UF deve existir',()=>{assert.equal(validateAddress({...base,estado:'DF'}),null);assert.ok(validateAddress({...base,estado:'XX'}));});
test('Cidade e número têm limites e aceitam acentos e S/N',()=>{assert.equal(validateAddress({...base,cidade:"Santa Bárbara d'Oeste",numero:'S/N'}),null);assert.ok(validateAddress({...base,cidade:'A'.repeat(101)}));assert.ok(validateAddress({...base,cidade:'123'}));assert.ok(validateAddress({...base,numero:'12345678901'}));assert.ok(validateAddress({...base,numero:'abc'}));});

test('Telefone nacional aceita DDD e 8 ou 9 dígitos locais',()=>{for(const v of ['','11912345678','(11) 91234-5678','(11) 1234-5678'])assert.equal(validPhone(v),true);for(const v of ['123','123456789012','abc1234567890',123])assert.equal(validPhone(v),false);});
test('Limites de cidade, endereço e complemento',()=>{assert.ok(validateAddress({...base,cidade:'A'.repeat(61)}));assert.ok(validateAddress({...base,logradouro:'A'.repeat(121)}));assert.ok(validateAddress({...base,complemento:'A'.repeat(61)}));assert.equal(validateAddress({...base,cidade:'A'.repeat(60),logradouro:'A'.repeat(120),complemento:'A'.repeat(60)}),null);});
