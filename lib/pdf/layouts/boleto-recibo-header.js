'use strict';

const { field, fields } = require('../fields');

/**
 * Cabeçalho do recibo + primeira fileira de campos laterais/principais.
 * Retorna ops + coords auxiliares para o restante do conteúdo ainda imperativo.
 */
function buildReciboHeaderContent(opts) {
  const {
    banco,
    boleto,
    datas,
    titulos,
    margemDoSegundoBloco,
    margemDoSegundoBlocoLayout,
    alturaDoLogotipoDoBanco,
    linha1,
    linha2,
    espacoEntreLinhas,
    tamanhoDaLinhaDigitavel,
    tamanhoDaFonteDoTitulo,
    tamanhoDaFonte,
  } = opts;

  const segundaLinha3 = linha1 - 20.25;
  const primeiraLinha = linha1 + 9;
  const diferencaEntreTituloEValor = 10;
  const colunaLateralLinhaSuperior = 440;
  const LinhaBaseBloco1 = linha2 - 20.25;
  const linhaSuperiorLayout1 = LinhaBaseBloco1 + 9;
  const tituloDaTerceiraLinhaLateral1 =
    linhaSuperiorLayout1 - diferencaEntreTituloEValor;
  const colunaLateral = 440;
  const tamanhoDasCelulasADireita = 124.5;

  const ops = [];

  ops.push({
    type: 'image',
    path: banco.getImagem(),
    x: margemDoSegundoBlocoLayout,
    y: segundaLinha3 - 5,
    options: { height: alturaDoLogotipoDoBanco },
  });

  ops.push({
    type: 'text',
    text: 'Recibo do Pagador',
    x: margemDoSegundoBlocoLayout + 145,
    y: segundaLinha3,
    font: 'negrito',
    size: tamanhoDaLinhaDigitavel,
    options: { lineBreak: false, width: 400, align: 'right' },
  });

  ops.push({
    type: 'text',
    text: banco.getNumeroFormatadoComDigito(),
    x: margemDoSegundoBlocoLayout + 131,
    y: linha1 - 20.25,
    font: 'negrito',
    size: tamanhoDaLinhaDigitavel,
    options: { lineBreak: false, width: 39.8, align: 'center' },
  });

  ops.push({
    type: 'text',
    text: titulos.localDoPagamento,
    x: margemDoSegundoBloco,
    y: primeiraLinha - 7,
    font: 'negrito',
    size: tamanhoDaFonteDoTitulo,
    options: { lineBreak: false, width: 294, align: 'left' },
  });

  (boleto.getLocaisDePagamento() || []).forEach(function (localDePagamento, indice) {
    if (indice > 1) {
      return;
    }
    ops.push({
      type: 'text',
      text: localDePagamento,
      x: margemDoSegundoBloco,
      y: primeiraLinha + 2,
      font: 'normal',
      size: tamanhoDaFonteDoTitulo + 2,
      options: { lineBreak: false, width: 400, align: 'left' },
    });
  });

  Array.prototype.push.apply(
    ops,
    field({
      title: 'Vencimento',
      value: datas.getVencimentoFormatado(),
      x: colunaLateralLinhaSuperior,
      y: linhaSuperiorLayout1,
      titleY: tituloDaTerceiraLinhaLateral1,
      titleSize: tamanhoDaFonteDoTitulo,
      valueSize: tamanhoDaFonte,
      width: tamanhoDasCelulasADireita,
      valueAlign: 'right',
    })
  );

  const quartaLinha1 = LinhaBaseBloco1 + 30;
  const tituloDaQuartaLinhaLateral1 = quartaLinha1 - diferencaEntreTituloEValor;

  Array.prototype.push.apply(
    ops,
    fields([
      {
        title: 'Beneficiário',
        value: boleto.getBeneficiario().getIdentificacao(),
        x: margemDoSegundoBloco,
        y: quartaLinha1,
        titleY: tituloDaQuartaLinhaLateral1,
        titleSize: tamanhoDaFonteDoTitulo,
        valueSize: tamanhoDaFonte,
        width: 400,
        titleOptions: { lineBreak: false, width: 294, align: 'left' },
        valueOptions: { lineBreak: false, width: 400, align: 'left' },
      },
      {
        title: titulos.agenciaECodigoDoBeneficiario,
        value: banco.getAgenciaECodigoBeneficiario(boleto),
        x: colunaLateral,
        y: quartaLinha1,
        titleY: tituloDaQuartaLinhaLateral1,
        titleSize: tamanhoDaFonteDoTitulo,
        valueSize: tamanhoDaFonte,
        width: tamanhoDasCelulasADireita,
        valueAlign: 'right',
      },
    ])
  );

  return {
    ops,
    coords: {
      segundaLinha3,
      primeiraLinha,
      diferencaEntreTituloEValor,
      colunaLateralLinhaSuperior,
      LinhaBaseBloco1,
      linhaSuperiorLayout1,
      tituloDaTerceiraLinhaLateral1,
      colunaLateral,
      tamanhoDasCelulasADireita,
      quartaLinha1,
      tituloDaQuartaLinhaLateral1,
      espacoEntreLinhas,
    },
  };
}

module.exports = { buildReciboHeaderContent };
