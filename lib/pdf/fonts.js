'use strict';

const path = require('path');

const diretorioDeFontes = path.join(__dirname, '../boleto/fontes');

const FONTES = {
  normal: path.join(diretorioDeFontes, 'Times New Roman.ttf'),
  negrito: path.join(diretorioDeFontes, 'Times New Roman Bold.ttf'),
  italico: path.join(diretorioDeFontes, 'Times New Roman Italic.ttf'),
  'negrito-italico': path.join(
    diretorioDeFontes,
    'Times New Roman Bold Italic.ttf'
  ),
  codigoDeBarras: path.join(diretorioDeFontes, 'Code25I.ttf'),
};

function registerFonts(pdf) {
  Object.keys(FONTES).forEach(function (nome) {
    pdf.registerFont(nome, FONTES[nome]);
  });
  return pdf;
}

module.exports = {
  FONTES,
  diretorioDeFontes,
  registerFonts,
};
