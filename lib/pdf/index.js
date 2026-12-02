'use strict';

const { i25 } = require('./barcode-i25');
const { generateQRCode } = require('./qrcode');
const { formatCpfCnpj } = require('./format');
const { registerFonts, FONTES, diretorioDeFontes } = require('./fonts');
const bankFlags = require('./bank-flags');
const { pdfDefaultsBase, createPdfDocument, finalizePdf } = require('./document');
const { renderLayout, lines } = require('./render-layout');
const { field, fields } = require('./fields');
const { TITULOS_PADRAO, resolveTitulos } = require('./titulos');
const personalizacao = require('./personalizacao');

module.exports = {
  i25,
  generateQRCode,
  formatCpfCnpj,
  registerFonts,
  FONTES,
  diretorioDeFontes,
  bankFlags,
  pdfDefaultsBase,
  createPdfDocument,
  finalizePdf,
  renderLayout,
  lines,
  field,
  fields,
  TITULOS_PADRAO,
  resolveTitulos,
  personalizacao,
};
