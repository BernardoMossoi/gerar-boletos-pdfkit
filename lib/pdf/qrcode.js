'use strict';

const QRCode = require('qrcode');

async function generateQRCode(text) {
  if (!text) {
    return null;
  }

  try {
    return await QRCode.toDataURL(text);
  } catch (err) {
    console.error('Erro ao gerar o QR Code:', err);
    return null;
  }
}

module.exports = { generateQRCode };
