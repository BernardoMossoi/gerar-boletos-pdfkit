'use strict';

const Pdf = require('pdfkit');
const { Base64Encode } = require('base64-stream');
const { registerFonts } = require('./fonts');

const pdfDefaultsBase = {
  ajusteY: -80,
  ajusteX: 0,
  autor: '',
  titulo: '',
  criador: '',
  imprimirSequenciaDoBoleto: true,
  corDoLayout: 'black',
  alturaDaPagina: 600,
  larguraDaPagina: 844.68,
  exibirCampoUnidadeBeneficiaria: false,
  informacoesPersonalizadas: function () {},
};

function createPdfDocument(args) {
  const pdf = new Pdf({
    size: [args.alturaDaPagina, args.larguraDaPagina],
    info: {
      Author: args.autor,
      Title: args.titulo,
      Creator: args.criador,
    },
  });

  if (args.stream) {
    pdf.pipe(args.stream);
  }

  registerFonts(pdf);
  return pdf;
}

function finalizePdf(pdf, args) {
  return new Promise(function (resolve) {
    if (args.base64) {
      let finalString = '';
      const stream = pdf.pipe(new Base64Encode());

      pdf.end();

      stream.on('data', function (chunk) {
        finalString += chunk;
      });

      stream.on('end', function () {
        resolve(finalString);
      });
      return;
    }

    pdf.end();
    resolve(pdf);
  });
}

module.exports = {
  pdfDefaultsBase,
  createPdfDocument,
  finalizePdf,
};
