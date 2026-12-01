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
