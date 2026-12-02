'use strict';

const { lines } = require('../render-layout');

/**
 * Grade do recibo do pagador (bloco superior do boleto normal).
 * Retorna ops + coords usadas pelo restante do gerador.
 */
function buildReciboGrid(opts) {
  const {
    espacoEntreLinhas,
    zeroLinha,
    exibirReciboCompleto,
    exibirCip,
    cor,
  } = opts;

  const linha1 = zeroLinha + 45;
  const linha2 = linha1 + espacoEntreLinhas;
  const linha3 = linha2 + espacoEntreLinhas;
  const linha4Opcional = exibirReciboCompleto
    ? linha3 + espacoEntreLinhas
    : linha3;
  const linha5 = linha4Opcional + espacoEntreLinhas;
  const linhaTeste = linha5 + espacoEntreLinhas;
  const linha6 = linhaTeste + 90;
  const linha7 = linha6 + 50;
  const linhaLateral1 = linhaTeste + espacoEntreLinhas;
  const linhaLateral2 = linhaLateral1 + espacoEntreLinhas;
  const linhaLateral3 = linhaLateral2 + espacoEntreLinhas;

  const coluna1 = 27;
  const coluna5 = 572;
  const fimLinhaCurta = exibirReciboCompleto ? 572 : 329;

  const colunaLateralLayout1 = 434;
  const coluna001 = 93.5;
  const coluna002 = coluna001 + 92.5;
  const coluna003 = coluna002 + 84.5;
  const coluna004 = coluna003 + 61;
  const coluna24 = 93.5;
  const coluna281 = 26 + 106;
  const coluna291 = coluna281 + 76.5;
  const coluna2101 = coluna291 + 77;
  const coluna2111 = coluna2101 + 92;
  const colunaSuperior = 154;
  const colunaSuperior2 = colunaSuperior + 41.5;

  const horizontal = [
    { x1: 27, y1: linha1, x2: 572, y2: linha1 },
    { x1: 27, y1: linha2, x2: 572, y2: linha2 },
    { x1: 27, y1: linha3, x2: fimLinhaCurta, y2: linha3 },
  ];

  if (exibirReciboCompleto) {
    horizontal.push({
      x1: 27,
      y1: linha4Opcional,
      x2: 572,
      y2: linha4Opcional,
    });
  }

  horizontal.push(
    { x1: 27, y1: linha5, x2: fimLinhaCurta, y2: linha5 },
    { x1: 434, y1: linhaTeste, x2: 572, y2: linhaTeste },
    { x1: 27, y1: linha6, x2: 572, y2: linha6 },
    { x1: 27, y1: linha7, x2: 572, y2: linha7 },
    { x1: 434, y1: linhaLateral1, x2: 571, y2: linhaLateral1 },
    { x1: 434, y1: linhaLateral2, x2: 571, y2: linhaLateral2 },
    { x1: 434, y1: linhaLateral3, x2: 571, y2: linhaLateral3 }
  );

  const vertical = [
    { x1: coluna1, y1: linha1 - 0.5, x2: coluna1, y2: linha7 },
    { x1: coluna5, y1: linha1 - 0.5, x2: coluna5, y2: linha7 },
    {
      x1: colunaLateralLayout1,
      y1: linha1,
      x2: colunaLateralLayout1,
      y2: linha6,
    },
    { x1: coluna001, y1: linha3, x2: coluna001, y2: linha4Opcional },
    { x1: coluna002, y1: linha3, x2: coluna002, y2: linha4Opcional },
    { x1: coluna003, y1: linha3, x2: coluna003, y2: linha4Opcional },
    { x1: coluna004, y1: linha3, x2: coluna004, y2: linha4Opcional },
    { x1: coluna24, y1: linha4Opcional, x2: coluna24, y2: linha5 },
  ];

  if (exibirCip) {
    // Mantém o stroke duplicado do layout legado quando CIP está ativo
    vertical.push({
      x1: coluna24,
      y1: linha4Opcional,
      x2: coluna24,
      y2: linha5,
    });
  }

  vertical.push(
    { x1: coluna281, y1: linha4Opcional, x2: coluna281, y2: linha5 },
    { x1: coluna291, y1: linha4Opcional, x2: coluna291, y2: linha5 },
    { x1: coluna2101, y1: linha4Opcional, x2: coluna2101, y2: linha5 },
    { x1: coluna2111, y1: linha4Opcional, x2: coluna2111, y2: linha5 },
    { x1: colunaSuperior, y1: linha1 - 25, x2: colunaSuperior, y2: linha1 },
    { x1: colunaSuperior2, y1: linha1 - 25, x2: colunaSuperior2, y2: linha1 }
  );

  return {
    ops: lines(horizontal.concat(vertical), cor),
    coords: {
      linha1,
      linha2,
      linha3,
      linha4Opcional,
      linha5,
      linhaTeste,
      linha6,
      linha7,
      linhaLateral1,
      linhaLateral2,
      linhaLateral3,
      coluna1,
      coluna5,
      colunaLateralLayout1,
      colunaSuperior,
      colunaSuperior2,
      exibirCip: Boolean(exibirCip),
    },
  };
}

module.exports = { buildReciboGrid };
