'use strict';

const { getImageSize, scaleImageSize } = require('../personalizacao');

/** Rodapé personalizado após o código de barras (imagem auto-escalada e/ou texto). */
function buildPersonalizadoRodape(opts) {
  const {
    rodapeImagem,
    texto,
    left,
    right,
    topY,
    maxImageHeight,
    pageBottom,
    tamanhoFonteTexto,
  } = opts;

  const L = left != null ? left : 20;
  const R = right != null ? right : 575;
  const y0 = topY != null ? topY : 620;
  const bottom = pageBottom != null ? pageBottom : 830;
  const fontSize = tamanhoFonteTexto != null ? tamanhoFonteTexto : 8;
  const contentWidth = R - L;
  const available = Math.max(24, bottom - y0);
  const maxH = Math.min(
    maxImageHeight != null ? maxImageHeight : 80,
    available - (texto ? 20 : 0)
  );

  const ops = [];
  let cursorY = y0;

  if (rodapeImagem && maxH > 0) {
    const size = getImageSize(rodapeImagem);
    const scaled = scaleImageSize(
      size && size.width,
      size && size.height,
      contentWidth,
      maxH
    );

    ops.push({
      type: 'image',
      path: rodapeImagem,
      x: L,
      y: cursorY,
      options: {
        width: scaled.width,
        height: scaled.height,
      },
    });
    cursorY += scaled.height + 6;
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
    const linhas = String(texto).split(/\r?\n/).length;
    cursorY += linhas * (fontSize + 3);
  }

  return {
    ops: ops,
    coords: {
      left: L,
      right: R,
      topY: y0,
      bottomY: cursorY,
    },
  };
}

module.exports = { buildPersonalizadoRodape };
