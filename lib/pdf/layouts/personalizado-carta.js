'use strict';

const { getImageSize, scaleImageSize } = require('../personalizacao');

/** Cabeçalho personalizado: banner auto-escalado + texto da carta. */
function buildPersonalizadoCarta(opts) {
  const {
    cabecalhoImagem,
    texto,
    left,
    right,
    topY,
    maxImageHeight,
    tamanhoFonteTexto,
  } = opts;

  const L = left != null ? left : 20;
  const R = right != null ? right : 575;
  const y0 = topY != null ? topY : 20;
  const maxH = maxImageHeight != null ? maxImageHeight : 120;
  const fontSize = tamanhoFonteTexto != null ? tamanhoFonteTexto : 10;
  const contentWidth = R - L;

  const ops = [];
  let cursorY = y0;
  let drawnHeight = 0;

  if (cabecalhoImagem) {
    const size = getImageSize(cabecalhoImagem);
    const scaled = scaleImageSize(
      size && size.width,
      size && size.height,
      contentWidth,
      maxH
    );

    ops.push({
      type: 'image',
      path: cabecalhoImagem,
      x: L,
      y: cursorY,
      options: {
        width: scaled.width,
        height: scaled.height,
      },
    });

    drawnHeight = scaled.height;
    cursorY += drawnHeight + 10;
  }

  if (texto) {
    ops.push({
      type: 'text',
      text: texto,
      x: L,
      y: cursorY,
      font: 'normal',
      size: fontSize,
      options: {
        width: contentWidth,
        align: 'left',
        lineGap: 2,
      },
    });

    const linhas = String(texto).split(/\r?\n/);
    let totalLinhas = 0;
    linhas.forEach(function (linha) {
      const charsPorLinha = Math.max(
        1,
        Math.floor(contentWidth / (fontSize * 0.5))
      );
      totalLinhas += Math.max(
        1,
        Math.ceil(String(linha).length / charsPorLinha)
      );
    });
    cursorY += totalLinhas * (fontSize + 4) + 8;
  }

  return {
    ops: ops,
    coords: {
      left: L,
      right: R,
      topY: y0,
      bottomY: cursorY,
      imageHeight: drawnHeight,
    },
  };
}

module.exports = { buildPersonalizadoCarta };
