'use strict';

const path = require('path');
const { lines } = require('../render-layout');

/**
 * Grade da ficha de compensação (bloco inferior do boleto normal),
 * incluindo linha tracejada e ícone de tesoura.
 */
function buildFichaGrid(opts) {
  const {
    espacoEntreLinhas,
    linha7,
    exibirCip,
    exibirCampoUnidadeBeneficiaria,
    cor,
    tesouraPath,
  } = opts;

  const margemDaLinhaSeparadora = 16;
  const divisoresVerticais = linha7 + 2 * margemDaLinhaSeparadora - 4;
  const margemDoSegundoBloco = 30;
  const margemDoSegundoBlocoLayout = margemDoSegundoBloco - 4;
  const alturaDoLogotipoDoBanco = 20;

  const linha21 = divisoresVerticais + alturaDoLogotipoDoBanco + 4;
  const linha22 = linha21 + espacoEntreLinhas + 8;
  const linha23 = linha22 + espacoEntreLinhas;
  const linha24 = linha23 + espacoEntreLinhas;
  const linha25 = linha24 + espacoEntreLinhas;
  const camposLaterais = 434;
  const linha26 = linha25 + espacoEntreLinhas;
  const linha27 = linha26 + espacoEntreLinhas;
  const linha28 = linha27 + espacoEntreLinhas;
  const linha28_2 = linha28 + 12.4;
  const linha29 = linha28 + espacoEntreLinhas;
  const linha211 = linha29 + espacoEntreLinhas + 0.4;
  const linha212 = linha211 + 56.6;

  const coluna21 = margemDoSegundoBlocoLayout + 0.5;
  const coluna22 = 571 - 0.5;
  const coluna23 = camposLaterais;
  const coluna24 = 93.5;
  const coluna25 = coluna24 + 92.5;
  const coluna26 = coluna25 + 84.5;
  const coluna27 = coluna26 + 61;
  const coluna28 = margemDoSegundoBlocoLayout + 106;
  const coluna29 = coluna28 + 76.5;
  const coluna210 = coluna29 + 77;
  const coluna211 = coluna210 + 92;
  const coluna212 = 154;
  const coluna213 = coluna212 + 1;
  const coluna214 = coluna213 + 1;
  const coluna215 = coluna214 + 41.5;
  const coluna216 = coluna215 + 1;
  const coluna217 = coluna216 + 1;
  const linhaSeparadora = linha7 + margemDaLinhaSeparadora;

  const left = margemDoSegundoBlocoLayout;
  const right = 571;

  const horizontal = [
    { x1: left, y1: linha21, x2: right, y2: linha21 },
    { x1: left, y1: linha22, x2: right, y2: linha22 },
    { x1: left, y1: linha23, x2: right, y2: linha23 },
    { x1: left, y1: linha24, x2: right, y2: linha24 },
    { x1: left, y1: linha25, x2: right, y2: linha25 },
    { x1: camposLaterais, y1: linha26, x2: right, y2: linha26 },
    { x1: camposLaterais, y1: linha27, x2: right, y2: linha27 },
    { x1: camposLaterais, y1: linha28, x2: right, y2: linha28 },
  ];

  if (exibirCampoUnidadeBeneficiaria) {
    horizontal.push({
      x1: left,
      y1: linha28_2,
      x2: camposLaterais,
      y2: linha28_2,
    });
  }

  horizontal.push(
    { x1: camposLaterais, y1: linha29, x2: right, y2: linha29 },
    { x1: left, y1: linha211, x2: right, y2: linha211 },
    { x1: left, y1: linha212, x2: right, y2: linha212 }
  );

  const vertical = [
    { x1: coluna21, y1: linha21, x2: coluna21, y2: linha212 },
    { x1: coluna22, y1: linha21, x2: coluna22, y2: linha212 },
    { x1: coluna23, y1: linha21, x2: coluna23, y2: linha211 },
    { x1: coluna24, y1: linha23, x2: coluna24, y2: linha24 },
  ];

  if (exibirCip) {
    vertical.push({
      x1: coluna24,
      y1: linha24,
      x2: coluna24,
      y2: linha25,
    });
  }

  vertical.push(
    { x1: coluna25, y1: linha23, x2: coluna25, y2: linha24 },
    { x1: coluna26, y1: linha23, x2: coluna26, y2: linha24 },
    { x1: coluna27, y1: linha23, x2: coluna27, y2: linha24 },
    { x1: coluna28, y1: linha24, x2: coluna28, y2: linha25 },
    { x1: coluna29, y1: linha24, x2: coluna29, y2: linha25 },
    { x1: coluna210, y1: linha24, x2: coluna210, y2: linha25 },
    { x1: coluna211, y1: linha24, x2: coluna211, y2: linha25 },
    {
      x1: coluna212,
      y1: divisoresVerticais,
      x2: coluna212,
      y2: linha21,
    },
    {
      x1: coluna213,
      y1: divisoresVerticais,
      x2: coluna213,
      y2: linha21,
    },
    {
      x1: coluna214,
      y1: divisoresVerticais,
      x2: coluna214,
      y2: linha21,
    },
    {
      x1: coluna215,
      y1: divisoresVerticais,
      x2: coluna215,
      y2: linha21,
    },
    {
      x1: coluna216,
      y1: divisoresVerticais,
      x2: coluna216,
      y2: linha21,
    },
    {
      x1: coluna217,
      y1: divisoresVerticais,
      x2: coluna217,
      y2: linha21,
    }
  );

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

  const caminhoTesoura =
    tesouraPath ||
    path.join(__dirname, '../../boleto/imagens/tesoura128.png');

  ops.push({
    type: 'image',
    path: caminhoTesoura,
    x: margemDoSegundoBlocoLayout,
    y: linhaSeparadora - 3.2,
    options: { width: 10 },
  });

  return {
    ops,
    coords: {
      margemDaLinhaSeparadora,
      divisoresVerticais,
      margemDoSegundoBloco,
      margemDoSegundoBlocoLayout,
      alturaDoLogotipoDoBanco,
      linha21,
      linha22,
      linha23,
      linha24,
      linha25,
      linha26,
      linha27,
      linha28,
      linha28_2,
      linha29,
      linha211,
      linha212,
      camposLaterais,
      coluna21,
      coluna22,
      coluna23,
      coluna24,
      coluna25,
      coluna26,
      coluna27,
      coluna28,
      coluna29,
      coluna210,
      coluna211,
      coluna212,
      coluna215,
      linhaSeparadora,
    },
  };
}

module.exports = { buildFichaGrid };
