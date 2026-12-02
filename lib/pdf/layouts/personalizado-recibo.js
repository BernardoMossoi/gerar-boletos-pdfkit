'use strict';

const bankFlags = require('../bank-flags');
const { fields } = require('../fields');
const { buildPersonalizadoReciboGrid } = require('./personalizado-grid');

function enderecoLinha(pessoa) {
  const end = pessoa && pessoa.getEndereco && pessoa.getEndereco();
  if (!end) {
    return '';
  }
  if (end.getEnderecoCompleto) {
    return end.getEnderecoCompleto();
  }
  return '';
}

/** Recibo do Pagador do modelo personalizado A4. */
function buildPersonalizadoRecibo(opts) {
  const {
    banco,
    boleto,
    datas,
    titulos,
    linhaDigitavel,
    zeroLinha,
    left,
    right,
    cor,
    tamanhoDaFonteDoTitulo,
    tamanhoDaFonte,
    tamanhoDaLinhaDigitavel,
  } = opts;

  const titleSize = tamanhoDaFonteDoTitulo != null ? tamanhoDaFonteDoTitulo : 6;
  const valueSize = tamanhoDaFonte != null ? tamanhoDaFonte : 8;
  const digSize = tamanhoDaLinhaDigitavel != null ? tamanhoDaLinhaDigitavel : 10;

  const grid = buildPersonalizadoReciboGrid({
    zeroLinha: zeroLinha,
    left: left,
    right: right,
    cor: cor,
  });

  const c = grid.coords;
  const ops = grid.ops.slice();
  const beneficiario = boleto.getBeneficiario();
  const pagador = boleto.getPagador();

  ops.push({
    type: 'image',
    path: banco.getImagem(),
    x: c.left,
    y: c.headerY - 2,
    options: { height: 14 },
  });

  if (bankFlags.deveImprimirNome(banco)) {
    ops.push({
      type: 'text',
      text: bankFlags.getNomeBanco(banco),
      x: c.left + 50,
      y: c.headerY + 2,
      font: 'negrito',
      size: digSize - 2,
      options: { lineBreak: false, width: 40, align: 'left' },
    });
  }

  ops.push({
    type: 'text',
    text: '| ' + banco.getNumeroFormatadoComDigito() + ' |',
    x: c.left + 75,
    y: c.headerY + 1,
    font: 'negrito',
    size: digSize,
    options: { lineBreak: false, width: 55, align: 'left' },
  });

  ops.push({
    type: 'text',
    text: linhaDigitavel,
    x: c.left + 135,
    y: c.headerY + 1,
    font: 'negrito',
    size: digSize,
    options: {
      lineBreak: false,
      width: c.right - c.left - 140,
      align: 'right',
    },
  });

  Array.prototype.push.apply(
    ops,
    fields([
      {
        title: 'Vencimento',
        value: datas.getVencimentoFormatado(),
        x: c.c1 + 2,
        y: c.row1 + 9,
        titleY: c.row1 + 1,
        titleSize: titleSize,
        valueSize: valueSize,
        width: c.c2 - c.c1 - 4,
      },
      {
        title: titulos.agenciaECodigoDoBeneficiario,
        value: banco.getAgenciaECodigoBeneficiario(boleto),
        x: c.c2 + 2,
        y: c.row1 + 9,
        titleY: c.row1 + 1,
        titleSize: titleSize,
        valueSize: valueSize,
        width: c.c3 - c.c2 - 4,
      },
      {
        title: titulos.numeroDoDocumento,
        value: boleto.getNumeroDoDocumento(),
        x: c.c3 + 2,
        y: c.row1 + 9,
        titleY: c.row1 + 1,
        titleSize: titleSize,
        valueSize: valueSize,
        width: c.c4 - c.c3 - 4,
      },
      {
        title: titulos.nossoNumero,
        value: banco.getNossoNumeroECodigoDocumento(boleto),
        x: c.c4 + 2,
        y: c.row1 + 9,
        titleY: c.row1 + 1,
        titleSize: titleSize,
        valueSize: valueSize,
        width: c.right - c.c4 - 4,
      },
      {
        title: titulos.valorDoDocumento,
        value: boleto.getValorFormatadoBRL(),
        x: c.c1 + 2,
        y: c.row2 + 9,
        titleY: c.row2 + 1,
        titleSize: titleSize,
        valueSize: valueSize,
        width: c.c2 - c.c1 - 4,
      },
      {
        title: '(-) Descontos',
        value: boleto.getValorDescontosFormatadoBRL(),
        x: c.c2 + 2,
        y: c.row2 + 9,
        titleY: c.row2 + 1,
        titleSize: titleSize,
        valueSize: valueSize,
        width: c.c3 - c.c2 - 4,
      },
      {
        title: '(+) Acréscimos',
        value: boleto.getValorMoraMultaJurosFormatadoBRL(),
        x: c.c3 + 2,
        y: c.row2 + 9,
        titleY: c.row2 + 1,
        titleSize: titleSize,
        valueSize: valueSize,
        width: c.c4 - c.c3 - 4,
      },
      {
        title: '(=) Valor Cobrado',
        value: boleto.getValorCobradoFormatadoBRL(),
        x: c.c4 + 2,
        y: c.row2 + 9,
        titleY: c.row2 + 1,
        titleSize: titleSize,
        valueSize: valueSize,
        width: c.right - c.c4 - 4,
      },
    ])
  );

  ops.push({
    type: 'text',
    text: 'Pagador',
    x: c.left + 2,
    y: c.row3 + 1,
    font: 'negrito',
    size: titleSize,
    options: { lineBreak: false, width: 50, align: 'left' },
  });
  ops.push({
    type: 'text',
    text: pagador.getIdentificacao(),
    x: c.left + 50,
    y: c.row3 + 1,
    font: 'normal',
    size: valueSize,
    options: { lineBreak: false, width: c.right - c.left - 54, align: 'left' },
  });
  ops.push({
    type: 'text',
    text: enderecoLinha(pagador),
    x: c.left + 50,
    y: c.row3 + 11,
    font: 'normal',
    size: valueSize - 1,
    options: { lineBreak: false, width: c.right - c.left - 54, align: 'left' },
  });

  ops.push({
    type: 'text',
    text: 'Sacador/Avalista',
    x: c.left + 2,
    y: c.row4 + 1,
    font: 'negrito',
    size: titleSize,
    options: { lineBreak: false, width: 70, align: 'left' },
  });

  ops.push({
    type: 'text',
    text: 'Beneficiário',
    x: c.left + 2,
    y: c.row5 + 1,
    font: 'negrito',
    size: titleSize,
    options: { lineBreak: false, width: 55, align: 'left' },
  });
  ops.push({
    type: 'text',
    text: beneficiario.getIdentificacao(),
    x: c.left + 50,
    y: c.row5 + 1,
    font: 'normal',
    size: valueSize,
    options: { lineBreak: false, width: 380, align: 'left' },
  });
  ops.push({
    type: 'text',
    text: enderecoLinha(beneficiario),
    x: c.left + 50,
    y: c.row5 + 12,
    font: 'normal',
    size: valueSize - 1,
    options: { lineBreak: false, width: 380, align: 'left' },
  });
  ops.push({
    type: 'text',
    text: 'Autenticação Mecânica',
    x: c.c4,
    y: c.row5 + 1,
    font: 'negrito',
    size: titleSize,
    options: {
      lineBreak: false,
      width: c.right - c.c4 - 2,
      align: 'right',
    },
  });

  return { ops: ops, coords: c };
}

module.exports = { buildPersonalizadoRecibo };
