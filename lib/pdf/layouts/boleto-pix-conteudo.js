'use strict';

/**
 * Bloco PIX (QR + copia-e-cola) acima do recibo.
 * Recebe o buffer da imagem já gerado (async fica no orquestrador).
 */
function buildPixContent(opts) {
  const {
    pixQrCode,
    qrCodeBuffer,
    informativos,
    titulos,
    margemDoSegundoBloco,
    tamanhoDaFonte,
  } = opts;

  const pixLinha0 = 95;
  const ops = [];

  if (qrCodeBuffer) {
    ops.push({
      type: 'image',
      path: qrCodeBuffer,
      x: 480,
      y: pixLinha0,
      options: { width: 90 },
    });
  }

  ops.push({
    type: 'text',
    text: titulos.informativo,
    x: 250,
    y: pixLinha0,
    font: 'negrito',
    size: 10,
    options: { lineBreak: false, width: 294, align: 'left' },
  });

  const instrucaoY = pixLinha0 + 12;
  (informativos || []).forEach(function (informativo, indice) {
    ops.push({
      type: 'text',
      text: informativo,
      x: margemDoSegundoBloco,
      y: instrucaoY + indice * tamanhoDaFonte,
      font: 'normal',
      size: tamanhoDaFonte,
      options: { lineBreak: false, width: 400, align: 'left' },
    });
  });

  ops.push({
    type: 'text',
    text:
      'Pague agora via PIX, basta acessar o aplicativo de sua instituição financeira',
    x: 30,
    y: pixLinha0 + 66,
    size: 10,
    options: { lineBreak: false, width: 350, align: 'left' },
  });

  ops.push({
    type: 'text',
    text: 'PIX copia e cola',
    x: 30,
    y: pixLinha0 + 75,
    font: 'negrito',
    size: 10,
    options: { lineBreak: false, width: 294, align: 'left' },
  });

  ops.push({
    type: 'rect',
    x: 27,
    y: pixLinha0 + 88,
    width: 545,
    height: 23,
    fill: '#DFDFDF',
  });

  ops.push({
    type: 'text',
    text: pixQrCode,
    x: 32,
    y: pixLinha0 + 90,
    font: 'negrito',
    size: 6,
    fillColor: 'black',
    options: { lineBreak: false, width: 500, align: 'left' },
  });

  ops.push({
    type: 'rect',
    x: 27,
    y: pixLinha0 - 10,
    width: 545,
    height: 120,
    stroke: true,
  });

  return {
    ops,
    coords: {
      pixLinha0,
      altura: 120,
    },
  };
}

module.exports = { buildPixContent };
