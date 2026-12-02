'use strict';

const bankFlags = require('../bank-flags');
const { fields } = require('../fields');

/**
 * Cabeçalho + campos do canhoto esquerdo do carnê.
 */
function buildCarneCanhotoContent(opts) {
  const {
    banco,
    boleto,
    beneficiario,
    pagador,
    datas,
    titulos,
    linhaDigitavel,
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
    margemDoSegundoBlocoLayout,
    alturaDoLogotipoDoBanco,
    tamanhoDaLinhaDigitavel,
    tamanhoDaFonteDoTitulo,
    tamanhoDaFonte,
    tamanhoDaFontes,
  } = opts;

  const logoSupeirior = zeroLinha - 17.25;
  const logoSupeirior1 = zeroLinha1 - 17.25;
  const tamanhoDasCelulasADireita = 104.5;

  const ops = [];

  ops.push({
    type: 'image',
    path: banco.getImagem(),
    x: margemDoSegundoBlocoLayout,
    y: logoSupeirior,
    options: { height: alturaDoLogotipoDoBanco },
  });

  if (bankFlags.deveImprimirNome(banco)) {
    ops.push({
      type: 'text',
      text: bankFlags.getNomeBanco(banco),
      x: margemDoSegundoBlocoLayout + 26,
      y: linha1,
      font: 'negrito',
      size: tamanhoDaLinhaDigitavel,
      options: { lineBreak: false, width: 100, align: 'left' },
    });
  }

  ops.push({
    type: 'image',
    path: banco.getImagem(),
    x: margemDoSegundoBlocoLayout + 135,
    y: logoSupeirior1,
    options: { height: alturaDoLogotipoDoBanco },
  });

  ops.push({
    type: 'text',
    text: banco.getNumeroFormatadoComDigito(),
    x: margemDoSegundoBlocoLayout + 220,
    y: logoSupeirior1 + 4,
    font: 'negrito',
    size: tamanhoDaLinhaDigitavel,
    options: { lineBreak: false, align: 'center' },
  });

  ops.push({
    type: 'text',
    text: linhaDigitavel,
    x: margemDoSegundoBlocoLayout + 260,
    y: logoSupeirior1 + 4,
    font: 'negrito',
    size: tamanhoDaLinhaDigitavel,
    options: { lineBreak: false, width: 400 },
  });

  Array.prototype.push.apply(
    ops,
    fields([
      {
        title: 'Vencimento',
        value: datas.getVencimentoFormatado(),
        x: margemDoSegundoBlocoLayout,
        y: zeroLinha + 7,
        titleY: zeroLinha,
        titleFont: 'normal',
        titleSize: tamanhoDaFonteDoTitulo,
        valueFont: 'negrito',
        valueSize: tamanhoDaFontes,
        width: tamanhoDasCelulasADireita,
        valueAlign: 'right',
        titleOptions: { lineBreak: false, align: 'left' },
      },
      {
        title: titulos.agenciaECodigoDoBeneficiario,
        value: banco.getAgenciaECodigoBeneficiario(boleto),
        x: margemDoSegundoBlocoLayout,
        y: linha1 + 7,
        titleY: linha1,
        titleFont: 'normal',
        titleSize: tamanhoDaFonteDoTitulo,
        valueFont: 'negrito',
        valueSize: tamanhoDaFonte,
        width: tamanhoDasCelulasADireita,
        valueAlign: 'right',
      },
      {
        title: titulos.nossoNumero,
        value: beneficiario.getNossoNumero(),
        x: margemDoSegundoBlocoLayout,
        y: linha2 + 7,
        titleY: linha2,
        titleFont: 'normal',
        titleSize: tamanhoDaFonteDoTitulo,
        valueFont: 'negrito',
        valueSize: tamanhoDaFonte,
        width: tamanhoDasCelulasADireita,
        valueAlign: 'right',
        titleOptions: { lineBreak: false, width: 294, align: 'left' },
      },
      {
        title: titulos.igualDoValorDoDocumento + titulos.valorDoDocumento,
        value: boleto.getValorFormatadoBRL(),
        x: margemDoSegundoBlocoLayout,
        y: linha3 + 7,
        titleY: linha3,
        titleFont: 'normal',
        titleSize: tamanhoDaFonteDoTitulo,
        valueFont: 'negrito',
        valueSize: tamanhoDaFontes,
        width: tamanhoDasCelulasADireita,
        valueAlign: 'right',
      },
      {
        title: '(-) Desconto / Abatimento',
        value: boleto.getValorDescontosFormatadoBRL(),
        x: margemDoSegundoBlocoLayout,
        y: linha4 + 7,
        titleY: linha4,
        titleFont: 'normal',
        titleSize: tamanhoDaFonteDoTitulo,
        valueFont: 'negrito',
        valueSize: tamanhoDaFonte,
        width: tamanhoDasCelulasADireita,
        valueAlign: 'right',
      },
      {
        title: titulos.moraMulta,
        value: boleto.getValorMoraMultaJurosFormatadoBRL(),
        x: margemDoSegundoBlocoLayout,
        y: linha6 + 7,
        titleY: linha6,
        titleFont: 'normal',
        titleSize: tamanhoDaFonteDoTitulo,
        valueFont: 'negrito',
        valueSize: tamanhoDaFonte,
        width: tamanhoDasCelulasADireita,
        valueAlign: 'right',
        titleOptions: { lineBreak: false, width: 294, align: 'left' },
      },
      {
        title: '(-) Outras Deduções',
        value: boleto.getValorDeducoesFormatadoBRL(),
        x: margemDoSegundoBlocoLayout,
        y: linha5 + 7,
        titleY: linha5,
        titleFont: 'normal',
        titleSize: tamanhoDaFonteDoTitulo,
        valueFont: 'negrito',
        valueSize: tamanhoDaFonte,
        titleOptions: { lineBreak: false, width: 294, align: 'left' },
        valueOptions: { lineBreak: false, width: 294, align: 'left' },
      },
      {
        title: '(+) Outros Acréscimos',
        x: margemDoSegundoBlocoLayout,
        y: linha7,
        titleY: linha7,
        titleFont: 'normal',
        titleSize: tamanhoDaFonteDoTitulo,
        titleOptions: { lineBreak: false, width: 294, align: 'left' },
      },
      {
        title: '(=) Valor Cobrado',
        value: boleto.getValorCobradoFormatadoBRL(),
        x: margemDoSegundoBlocoLayout,
        y: linha8 + 7,
        titleY: linha8,
        titleFont: 'normal',
        titleSize: tamanhoDaFonteDoTitulo,
        valueFont: 'negrito',
        valueSize: tamanhoDaFonte,
        width: tamanhoDasCelulasADireita,
        valueAlign: 'right',
        titleOptions: { lineBreak: false, width: 294, align: 'left' },
      },
      {
        title: titulos.numeroDoDocumento,
        value: boleto.getNumeroDoDocumentoFormatado(),
        x: margemDoSegundoBlocoLayout,
        y: linha9 + 7,
        titleY: linha9,
        titleFont: 'negrito',
        titleSize: tamanhoDaFonteDoTitulo,
        valueFont: 'normal',
        valueSize: tamanhoDaFonte,
        width: tamanhoDasCelulasADireita,
        valueAlign: 'right',
        titleOptions: { lineBreak: false, width: 294, align: 'left' },
      },
    ])
  );

  ops.push({
    type: 'text',
    text: 'Pagador',
    x: 20,
    y: linha10,
    font: 'negrito',
    size: tamanhoDaFonteDoTitulo,
    options: { lineBreak: false, width: 294, align: 'left' },
  });
  ops.push({
    type: 'text',
    text: pagador.getNomeSomente
      ? pagador.getNomeSomente()
      : pagador.getIdentificacao(),
    x: 20,
    y: linha10 + 7,
    font: 'normal',
    size: tamanhoDaFonte,
    options: { lineBreak: true, width: 100, align: 'left' },
  });

  return {
    ops,
    coords: {
      logoSupeirior,
      logoSupeirior1,
      tamanhoDasCelulasADireita,
    },
  };
}

module.exports = { buildCarneCanhotoContent };
