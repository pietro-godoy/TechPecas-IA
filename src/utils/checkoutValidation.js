const UFS=new Set('AC AL AP AM BA CE DF ES GO MA MT MS MG PA PB PR PE PI RJ RN RS RO RR SC SP SE TO'.split(' '));
function validDocument(value){
  const v=typeof value==='string'?value.trim():'';
  return /^(?:\d{11}|\d{14}|\d{3}\.\d{3}\.\d{3}-\d{2}|\d{2}\.\d{3}\.\d{3}\/\d{4}-\d{2})$/.test(v);
}
function validateAddress(a){
  const val=k=>typeof a?.[k]==='string'?a[k].trim():'';
  if(!/^\d{5}-?\d{3}$/.test(val('cep')))return 'Informe um CEP com 8 dígitos.';
  if(!UFS.has(val('estado').toUpperCase()))return 'Selecione uma UF brasileira válida.';
  if(!/^[\p{L}\p{M}][\p{L}\p{M} .’'-]{1,59}$/u.test(val('cidade')))return 'Informe uma cidade válida, de 2 a 60 caracteres.';
  if(!/^(?:\d{1,10}|s\/n)$/i.test(val('numero')))return 'Informe o número residencial (até 10 dígitos) ou S/N.';
  if(!val('logradouro')||val('logradouro').length>120)return 'Informe o endereço (até 120 caracteres).';
  if(val('complemento').length>60)return 'Complemento deve ter até 60 caracteres.';
  return null;
}
function validPhone(value){
  if(value===undefined||value===null||value==='')return true;
  if(typeof value!=='string')return false;
  return /^(?:\d{10,11}|\(\d{2}\) \d{4,5}-\d{4})$/.test(value.trim());
}
module.exports={validDocument,validateAddress,validPhone};
