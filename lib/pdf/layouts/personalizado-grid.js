'use strict';

const path = require('path');
const { lines } = require('../render-layout');

const TESOURA_PADRAO = path.join(
  __dirname,
  '../../boleto/imagens/tesoura128.png'
);

/** Separadores tracejados do modelo personalizado. */
function buildPersonalizadoGrid(opts) {
  const {
    left,
    right,
    yAposCarta,
    yAposRecibo,
    ocultarRecibo,
    cor,
    tesouraPath,
  } = opts;

  const L = left != null ? left : 20;
  const R = right != null ? right : 575;
  const tesoura = tesouraPath || TESOURA_PADRAO;
  const ops = [];

  ops.push({
    type: 'line',
    x1: L,
    y1: yAposCarta,
    x2: R,
    y2: yAposCarta,
    dash: true,
    color: cor,
  });
  ops.push({
    type: 'image',
    path: tesoura,
    x: L,
    y: yAposCarta - 3.2,
    options: { width: 10 },
  });

  if (!ocultarRecibo && yAposRecibo != null) {
    ops.push({
      type: 'line',
      x1: L,
      y1: yAposRecibo,
      x2: R,
      y2: yAposRecibo,
      dash: true,
      color: cor,
    });
    ops.push({
      type: 'image',
      path: tesoura,
      x: L,
      y: yAposRecibo - 3.2,
      options: { width: 10 },
    });
  }

  return {
    ops: ops,
    coords: { left: L, right: R, yAposCarta, yAposRecibo },
  };
}

/** Grade do recibo: 4 colunas + pagador/sacador/beneficiário. */
function buildPersonalizadoReciboGrid(opts) {
  const { zeroLinha, left, right, cor } = opts;
  const L = left != null ? left : 20;
  const R = right != null ? right : 575;

  const headerY = zeroLinha;
  const row1 = headerY + 18; // vencimento / agência / nº doc / nosso número
  const row2 = row1 + 18; // valores
  const row3 = row2 + 18; // pagador
  const row4 = row3 + 28; // sacador
  const row5 = row4 + 18; // beneficiário
  const bottom = row5 + 28;

  const c1 = L;
  const c2 = 160;
  const c3 = 300;
  const c4 = 440;

  const horizontal = [
    { x1: L, y1: row1, x2: R, y2: row1 },
    { x1: L, y1: row2, x2: R, y2: row2 },
    { x1: L, y1: row3, x2: R, y2: row3 },
    { x1: L, y1: row4, x2: R, y2: row4 },
    { x1: L, y1: row5, x2: R, y2: row5 },
    { x1: L, y1: bottom, x2: R, y2: bottom },
  ];

  const vertical = [
    { x1: L, y1: row1, x2: L, y2: bottom },
    { x1: R, y1: row1, x2: R, y2: bottom },
    { x1: c2, y1: row1, x2: c2, y2: row3 },
    { x1: c3, y1: row1, x2: c3, y2: row3 },
    { x1: c4, y1: row1, x2: c4, y2: row3 },
  ];

  return {
    ops: lines(horizontal.concat(vertical), cor),
    coords: {
      left: L,
      right: R,
      headerY,
      row1,
      row2,
      row3,
      row4,
      row5,
      bottomY: bottom,
      c1,
      c2,
      c3,
      c4,
    },
  };
}

/** Grade da ficha de compensação do modelo personalizado. */
function buildPersonalizadoFichaGrid(opts) {
  const { zeroLinha, left, right, cor } = opts;
  const L = left != null ? left : 20;
  const R = right != null ? right : 575;
  const lat = 450;
  const mid = 370;

  const headerY = zeroLinha;
  const r1 = headerY + 18; // local / vencimento
  const r2 = r1 + 18; // beneficiário / cpf / agência
  const r3 = r2 + 18; // endereço / espécie / aceite / nosso nº
  const r4 = r3 + 18; // uso banco / carteira / ...
  const r5 = r4 + 18; // início instruções + desconto
  // células laterais um pouco mais altas para título + valor não colarem na linha
  const r6 = r5 + 20;
  const r7 = r6 + 20;
  const r8 = r7 + 20;
  const r9 = r8 + 20;
  const r10 = r9 + 20; // valor cobrado / fim instruções laterais
  const r11 = r10 + 18; // pagador / nº documento
  const r12 = r11 + 18; // data documento
  const r13 = r12 + 18; // sacador / data processamento
  const r14 = r13 + 18; // fim grade (antes do barcode)
  const barcodeBottom = r14 + 55;

  const horizontal = [
    { x1: L, y1: r1, x2: R, y2: r1 },
    { x1: L, y1: r2, x2: R, y2: r2 },
    { x1: L, y1: r3, x2: R, y2: r3 },
    { x1: L, y1: r4, x2: R, y2: r4 },
    { x1: L, y1: r5, x2: R, y2: r5 },
    { x1: lat, y1: r6, x2: R, y2: r6 },
    { x1: lat, y1: r7, x2: R, y2: r7 },
    { x1: lat, y1: r8, x2: R, y2: r8 },
    { x1: lat, y1: r9, x2: R, y2: r9 },
    { x1: lat, y1: r10, x2: R, y2: r10 },
    { x1: L, y1: r11, x2: R, y2: r11 },
    { x1: lat, y1: r12, x2: R, y2: r12 },
    { x1: L, y1: r13, x2: R, y2: r13 },
    { x1: L, y1: r14, x2: R, y2: r14 },
  ];

  const vertical = [
    { x1: L, y1: r1, x2: L, y2: r14 },
    { x1: R, y1: r1, x2: R, y2: r14 },
    { x1: lat, y1: r1, x2: lat, y2: r14 },
    { x1: mid, y1: r2, x2: mid, y2: r4 },
    { x1: 420, y1: r3, x2: 420, y2: r4 },
    { x1: 100, y1: r4, x2: 100, y2: r5 },
    { x1: 175, y1: r4, x2: 175, y2: r5 },
    { x1: 260, y1: r4, x2: 260, y2: r5 },
    { x1: mid, y1: r4, x2: mid, y2: r5 },
  ];

  return {
    ops: lines(horizontal.concat(vertical), cor),
    coords: {
      left: L,
      right: R,
      colunaLateral: lat,
      mid,
      headerY,
      r1,
      r2,
      r3,
      r4,
      r5,
      r6,
      r7,
      r8,
      r9,
      r10,
      r11,
      r12,
      r13,
      r14,
      barcodeBottom,
      bottomY: barcodeBottom,
    },
  };
}

module.exports = {
  buildPersonalizadoGrid,
  buildPersonalizadoReciboGrid,
  buildPersonalizadoFichaGrid,
};
