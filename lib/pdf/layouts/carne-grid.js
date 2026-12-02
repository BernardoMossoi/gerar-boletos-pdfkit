'use strict';

const { lines } = require('../render-layout');

/**
 * Grade do carnê: canhoto (esquerda) + ficha (direita) + linhas de corte.
 */
function buildCarneGrid(opts) {
  const { espacoEntreLinhas, cor } = opts;

  const zeroLinha = 105;
  const zeroLinha1 = 105;

  const linha1 = zeroLinha + espacoEntreLinhas;
  const linha2 = linha1 + espacoEntreLinhas;
  const linha3 = linha2 + espacoEntreLinhas;
  const linha4 = linha3 + espacoEntreLinhas;
  const linha5 = linha4 + espacoEntreLinhas;
  const linha6 = linha5 + espacoEntreLinhas;
  const linha7 = linha6 + espacoEntreLinhas;
  const linha8 = linha7 + espacoEntreLinhas;
  const linha9 = linha8 + espacoEntreLinhas;
  const linha10 = linha9 + espacoEntreLinhas;

  const Layout2linha1 = zeroLinha1 + espacoEntreLinhas;
  const Layout2linha2 = Layout2linha1 + espacoEntreLinhas;
  const Layout2linha3 = Layout2linha2 + espacoEntreLinhas;
  const Layout2linha4 = Layout2linha3 + espacoEntreLinhas;

  const camposLaterais = 450;
  const Layout2linhaLateral1 = Layout2linha4 + espacoEntreLinhas;
  const Layout2linhaLateral2 = Layout2linhaLateral1 + espacoEntreLinhas;
  const Layout2linhaLateral3 = Layout2linhaLateral2 + espacoEntreLinhas;
  const Layout2linhaLateral4 = Layout2linhaLateral3 + espacoEntreLinhas;
  const Layout2linhaLateral5 = Layout2linhaLateral4 + espacoEntreLinhas;
  const Layout2linhaLateral6 =
    Layout2linhaLateral5 + espacoEntreLinhas + espacoEntreLinhas;

  const colunaSuperior = 237;
  const colunaSuperior1 = colunaSuperior + 33;

  const colunaLinhaDataDocumento = 207;
  const colunaLinhaDataDocumento1 = colunaLinhaDataDocumento + 60;
  const colunaLinhaDataDocumento2 = colunaLinhaDataDocumento1 + 60;
  const colunaLinhaDataDocumento3 = colunaLinhaDataDocumento2 + 60;

  const colunaLinhaUsoDoBanco = 207;
  const colunaLinhaUsoDoBanco1 = colunaLinhaUsoDoBanco + 60;
  const colunaLinhaUsoDoBanco2 = colunaLinhaUsoDoBanco1 + 60;
  const colunaLinhaUsoDoBanco3 = colunaLinhaUsoDoBanco2 + 60;

  const colunaLateral1 = 450;
  const colunaLateral2 = 572;

  const margemDaLinhaSeparadoraCorte = 16;
  const linhaSeparadora =
    Layout2linhaLateral6 + margemDaLinhaSeparadoraCorte + 20;
  const colunaSeparadoraX = 140;

  const canhotoLeft = 15;
  const canhotoRight = 130;
  const fichaLeft = 150;
  const fichaRight = 572;

  const horizontal = [
    { x1: canhotoLeft, y1: zeroLinha, x2: canhotoRight, y2: zeroLinha },
    { x1: fichaLeft, y1: zeroLinha1, x2: fichaRight, y2: zeroLinha1 },
    { x1: canhotoLeft, y1: linha1, x2: canhotoRight, y2: linha1 },
    { x1: canhotoLeft, y1: linha2, x2: canhotoRight, y2: linha2 },
    { x1: canhotoLeft, y1: linha3, x2: canhotoRight, y2: linha3 },
    { x1: canhotoLeft, y1: linha4, x2: canhotoRight, y2: linha4 },
    { x1: canhotoLeft, y1: linha5, x2: canhotoRight, y2: linha5 },
    { x1: canhotoLeft, y1: linha6, x2: canhotoRight, y2: linha6 },
    { x1: canhotoLeft, y1: linha7, x2: canhotoRight, y2: linha7 },
    { x1: canhotoLeft, y1: linha8, x2: canhotoRight, y2: linha8 },
    { x1: canhotoLeft, y1: linha9, x2: canhotoRight, y2: linha9 },
    { x1: canhotoLeft, y1: linha10, x2: canhotoRight, y2: linha10 },
    { x1: fichaLeft, y1: Layout2linha1, x2: fichaRight, y2: Layout2linha1 },
    { x1: fichaLeft, y1: Layout2linha2, x2: fichaRight, y2: Layout2linha2 },
    { x1: fichaLeft, y1: Layout2linha3, x2: fichaRight, y2: Layout2linha3 },
    { x1: fichaLeft, y1: Layout2linha4, x2: fichaRight, y2: Layout2linha4 },
    {
      x1: camposLaterais,
      y1: Layout2linhaLateral1,
      x2: fichaRight,
      y2: Layout2linhaLateral1,
    },
    {
      x1: camposLaterais,
      y1: Layout2linhaLateral2,
      x2: fichaRight,
      y2: Layout2linhaLateral2,
    },
    {
      x1: camposLaterais,
      y1: Layout2linhaLateral3,
      x2: fichaRight,
      y2: Layout2linhaLateral3,
    },
    {
      x1: camposLaterais,
      y1: Layout2linhaLateral4,
      x2: fichaRight,
      y2: Layout2linhaLateral4,
    },
    {
      x1: fichaLeft,
      y1: Layout2linhaLateral5,
      x2: fichaRight,
      y2: Layout2linhaLateral5,
    },
    {
      x1: fichaLeft,
      y1: Layout2linhaLateral6,
      x2: fichaRight,
      y2: Layout2linhaLateral6,
    },
  ];

  const vertical = [
    {
      x1: colunaSuperior,
      y1: zeroLinha1 - 17,
      x2: colunaSuperior,
      y2: zeroLinha1,
    },
    {
      x1: colunaSuperior1,
      y1: zeroLinha1 - 17,
      x2: colunaSuperior1,
      y2: zeroLinha1,
    },
    {
      x1: colunaLinhaDataDocumento,
      y1: Layout2linha2,
      x2: colunaLinhaDataDocumento,
      y2: Layout2linha3,
    },
    {
      x1: colunaLinhaDataDocumento1,
      y1: Layout2linha2,
      x2: colunaLinhaDataDocumento1,
      y2: Layout2linha3,
    },
    {
      x1: colunaLinhaDataDocumento2,
      y1: Layout2linha2,
      x2: colunaLinhaDataDocumento2,
      y2: Layout2linha3,
    },
    {
      x1: colunaLinhaDataDocumento3,
      y1: Layout2linha2,
      x2: colunaLinhaDataDocumento3,
      y2: Layout2linha3,
    },
    {
      x1: colunaLinhaUsoDoBanco,
      y1: Layout2linha3,
      x2: colunaLinhaUsoDoBanco,
      y2: Layout2linha4,
    },
    {
      x1: colunaLinhaUsoDoBanco1,
      y1: Layout2linha3,
      x2: colunaLinhaUsoDoBanco1,
      y2: Layout2linha4,
    },
    {
      x1: colunaLinhaUsoDoBanco2,
      y1: Layout2linha3,
      x2: colunaLinhaUsoDoBanco2,
      y2: Layout2linha4,
    },
    {
      x1: colunaLinhaUsoDoBanco3,
      y1: Layout2linha3,
      x2: colunaLinhaUsoDoBanco3,
      y2: Layout2linha4,
    },
    {
      x1: colunaLateral1,
      y1: zeroLinha1 - 0.5,
      x2: colunaLateral1,
      y2: Layout2linhaLateral5,
    },
    {
      x1: colunaLateral2,
      y1: zeroLinha1 - 0.5,
      x2: colunaLateral2,
      y2: Layout2linhaLateral6,
    },
  ];

  const ops = lines(horizontal.concat(vertical), cor);

  ops.push({
    type: 'line',
    x1: 27,
    y1: linhaSeparadora,
    x2: 572,
    y2: linhaSeparadora,
    color: cor,
    dash: { length: 3, space: 5 },
  });

  ops.push({
    type: 'line',
    x1: colunaSeparadoraX,
    y1: zeroLinha1 - 17,
    x2: colunaSeparadoraX,
    y2: linhaSeparadora - 7,
    color: cor,
    dash: { length: 3, space: 5 },
  });

  return {
    ops,
    coords: {
      zeroLinha,
      zeroLinha1,
      linha1,
      linha2,
      linha3,
      linha4,
      linha5,
      linha6,
      linha7,
      linha8,
      linha9,
      linha10,
      Layout2linha1,
      Layout2linha2,
      Layout2linha3,
      Layout2linha4,
      camposLaterais,
      Layout2linhaLateral1,
      Layout2linhaLateral2,
      Layout2linhaLateral3,
      Layout2linhaLateral4,
      Layout2linhaLateral5,
      Layout2linhaLateral6,
      colunaSuperior,
      colunaSuperior1,
      colunaLinhaDataDocumento,
      colunaLinhaDataDocumento1,
      colunaLinhaDataDocumento2,
      colunaLinhaDataDocumento3,
      colunaLinhaUsoDoBanco,
      colunaLinhaUsoDoBanco1,
      colunaLinhaUsoDoBanco2,
      colunaLinhaUsoDoBanco3,
      colunaLateral1,
      colunaLateral2,
      linhaSeparadora,
      colunaSeparadoraX,
    },
  };
}

module.exports = { buildCarneGrid };
