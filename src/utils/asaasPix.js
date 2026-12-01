'use strict';

// A cobrança já existe: falhas no QR não devem transformar a operação em falha.
async function attachPix(response, request, log = console.warn) {
  if (response.billingType !== 'PIX' || !response.paymentId) return response;
  try {
    const qr = await request('/payments/' + encodeURIComponent(response.paymentId) + '/pixQrCode');
    const encodedImage = typeof qr?.encodedImage === 'string' && /^[A-Za-z0-9+/]+={0,2}$/.test(qr.encodedImage) ? qr.encodedImage : null;
    const payload = typeof qr?.payload === 'string' && qr.payload.trim() ? qr.payload : null;
    if (!encodedImage && !payload) throw new Error('PIX_EMPTY');
    return { ...response, pix: { encodedImage, payload, expirationDate: qr.expirationDate || null }, pixUnavailable: false };
  } catch (error) {
    const status = Number(error?.status);
    const codes = Array.isArray(error?.asaas?.errors) ? [...new Set(error.asaas.errors.map(item => item?.code).filter(code => typeof code === 'string' && /^[a-z][a-z_]{1,79}$/i.test(code) && code.includes('_')))].slice(0, 5) : [];
    log('Asaas: QR Pix indisponível', { errorCodes: codes, httpStatus: Number.isInteger(status) && status >= 400 && status <= 599 ? status : null, timeout: error?.name === 'AbortError' });
    return { ...response, pix: null, pixUnavailable: true };
  }
}

module.exports = { attachPix };
