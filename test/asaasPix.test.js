'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { attachPix } = require('../src/utils/asaasPix');
const base = {ok:true,paymentId:'pay_test',billingType:'PIX',invoiceUrl:'https://sandbox.asaas.com/i/test'};
test('Pix: recupera QR da cobrança existente', async () => {
  const result = await attachPix(base, async endpoint => {assert.equal(endpoint,'/payments/pay_test/pixQrCode');return {encodedImage:'YWJj',payload:'pix-teste'};});
  assert.equal(result.pix.payload,'pix-teste');assert.equal(result.pixUnavailable,false);
});
test('Pix: falha HTTP preserva cobrança e link sem expor erro', async () => {
  const logs=[]; const result=await attachPix(base,async()=>{throw Object.assign(new Error('dado privado'),{status:400});},(...args)=>logs.push(args));
  assert.equal(result.ok,true);assert.equal(result.paymentId,base.paymentId);assert.equal(result.invoiceUrl,base.invoiceUrl);assert.equal(result.pixUnavailable,true);assert.equal(result.pix,null);assert.equal(logs[0][1].httpStatus,400);assert.ok(!JSON.stringify(logs).includes('dado privado'));
});
test('Pix: resposta vazia mantém cobrança', async()=>{const r=await attachPix(base,async()=>({}),()=>{});assert.equal(r.pixUnavailable,true);assert.equal(r.invoiceUrl,base.invoiceUrl);});
test('Cartão não solicita QR',async()=>{const r=await attachPix({...base,billingType:'CREDIT_CARD'},async()=>assert.fail('QR indevido'));assert.equal(r.billingType,'CREDIT_CARD');});
test('Pix: timeout mantém o link',async()=>{const r=await attachPix(base,async()=>{throw Object.assign(new Error('timeout'),{name:'AbortError'});},()=>{});assert.equal(r.pixUnavailable,true);assert.equal(r.invoiceUrl,base.invoiceUrl);});

test('Pix: registra códigos estruturados sem descrições e sem dados livres', async () => {
  const logs=[];
  const result=await attachPix(base,async()=>{throw Object.assign(new Error('segredo'),{status:400,asaas:{errors:[{code:'invalid_pix_key',description:'dados privados'},{code:'invalid_pix_key'},{code:'12345678901'},{code:'texto com dados'},{description:'senha'}]}});},(...args)=>logs.push(args));
  assert.equal(result.pixUnavailable,true);
  assert.deepEqual(logs[0][1].errorCodes,['invalid_pix_key']);
  assert.ok(!JSON.stringify(logs).includes('dados privados'));
  assert.ok(!JSON.stringify(logs).includes('segredo'));
});
test('Pix: erro sem códigos não impede recuperação pelo link',async()=>{const logs=[];const r=await attachPix(base,async()=>{throw {status:400,asaas:{errors:[null,{code:42}]}};},(...args)=>logs.push(args));assert.deepEqual(logs[0][1].errorCodes,[]);assert.equal(r.invoiceUrl,base.invoiceUrl);});
