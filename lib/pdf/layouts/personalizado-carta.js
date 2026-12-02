'use strict';

/** Cabeçalho personalizado: banner, texto da carta e QR opcional. */
function buildPersonalizadoCarta(opts) {
  const {
    cabecalhoImagem,
    texto,
    qrCodeBuffer,
    left,
    right,
    topY,
    maxImageHeight,
    tamanhoFonteTexto,
  } = opts;

  const L = left != null ? left : 20;
  const R = right != null ? right : 575;
  const y0 = topY != null ? topY : 20;
  const imgH = maxImageHeight != null ? maxImageHeight : 70;
  const fontSize = tamanhoFonteTexto != null ? tamanhoFonteTexto : 10;
  const contentWidth = R - L;
  const qrSize = 72;
  const gap = 10;

  const ops = [];
  let cursorY = y0;

  const hasQr = Boolean(qrCodeBuffer);
  const imageMaxWidth = hasQr ? contentWidth - qrSize - gap : contentWidth;

  if (cabecalhoImagem) {
    ops.push({
      type: 'image',
      path: cabecalhoImagem,
      x: L,
      y: cursorY,
      options: { fit: [imageMaxWidth, imgH], align: 'left', valign: 'top' },
    });
  }

  if (hasQr) {
    ops.push({
      type: 'image',
      path: qrCodeBuffer,
      x: R - qrSize,
      y: cursorY,
      options: { width: qrSize, height: qrSize },
    });
    ops.push({
      type: 'text',
      text: 'PAGUE COM PIX',
      x: R - qrSize,
      y: cursorY + qrSize + 2,
      font: 'negrito',
      size: 7,
      options: { width: qrSize, align: 'center', lineBreak: false },
    });
  }

  const blocoImagemAltura = hasQr
    ? Math.max(cabecalhoImagem ? imgH : 0, qrSize + 12)
    : cabecalhoImagem
      ? imgH
      : 0;

  cursorY += blocoImagemAltura + (blocoImagemAltura ? 12 : 0);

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
      const charsPorLinha = Math.max(1, Math.floor(contentWidth / (fontSize * 0.5)));
      totalLinhas += Math.max(1, Math.ceil(String(linha).length / charsPorLinha));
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
    },
  };
}

module.exports = { buildPersonalizadoCarta };
