'use strict';

const bankFlags = require('../bank-flags');
const { i25 } = require('../barcode-i25');
const { fields } = require('../fields');

/**
 * Conteúdo da ficha de compensação (logo → valor cobrado).
 */
function buildFichaConteudo(opts) {
  const {
    banco,
    boleto,
    beneficiario,
    pagador,
    datas,
    titulos,
    codigoDeBarras,
    linhaDigitavel,
    exibirCip,
    exibirCampoUnidadeBeneficiaria,
    margemDoSegundoBloco,
    margemDoSegundoBlocoLayout,
    alturaDoLogotipoDoBanco,
    linha21,
    linha212,
    espacoEntreLinhas,
    diferencaEntreTituloEValor,
    tamanhoDaLinhaDigitavel,
    tamanhoDoCodigoDeBarras,
    tamanhoDaFonteDoTitulo,
    tamanhoDaFonte,
  } = opts;

  const segundaLinha2 = linha21 - 20.25;
  const terceiraLinha = segundaLinha2 + 38;
  const tituloDaTerceiraLinha = terceiraLinha - diferencaEntreTituloEValor;
  const tituloDaTerceiraLinhaLateral = terceiraLinha - diferencaEntreTituloEValor;
  const colunaLateral = 440;
  const tamanhoDasCelulasADireita = 124.5;

  const quartaLinha = terceiraLinha + 24;
  const tituloDaQuartaLinhaLateral = quartaLinha - diferencaEntreTituloEValor;

  const quintaLinha = quartaLinha + espacoEntreLinhas;
  const tituloDaQuintaLinha = quintaLinha - diferencaEntreTituloEValor;
  const tituloDaQuintaLinhaLateral = quintaLinha - diferencaEntreTituloEValor;

  const tituloDataDocumento = margemDoSegundoBloco;
  const tituloNumeroDoDocumento = tituloDataDocumento + 68;
  const tituloCip = tituloNumeroDoDocumento;
  const tituloEspecieDoc = tituloNumeroDoDocumento + 90;
  const tituloAceite = tituloEspecieDoc + 86;
  const tituloDataProcessamento = tituloAceite + 61;

  const sextaLinha = quintaLinha + espacoEntreLinhas;
  const tituloDaSextaLinha = sextaLinha - diferencaEntreTituloEValor;
  const tituloUsoDoBancoX = margemDoSegundoBloco;
  const tituloCarteira = tituloUsoDoBancoX + 105;
  const tituloEspecieMoeda = tituloCarteira + 77;
  const tituloQuantidadeMoeda = tituloEspecieMoeda + 77;
  const tituloValorMoeda = tituloQuantidadeMoeda + 92;

  const setimaLinhaLateral = sextaLinha + espacoEntreLinhas;
  const tituloDaSetimaLinha = tituloDaSextaLinha + espacoEntreLinhas;
  const tituloDaSetimaLinhaLateral =
    setimaLinhaLateral - diferencaEntreTituloEValor;
  const oitavaLinhaLateral = setimaLinhaLateral + espacoEntreLinhas;
  const tituloDaOitavaLinhaLateral =
    oitavaLinhaLateral - diferencaEntreTituloEValor;
  const nonaLinhaLateral = oitavaLinhaLateral + espacoEntreLinhas;
  const tituloDaNonaLinhaLateral = nonaLinhaLateral - diferencaEntreTituloEValor;
  const decimaLinhaLateral = nonaLinhaLateral + espacoEntreLinhas;
  const tituloDaDecimaLinhaLateral =
    decimaLinhaLateral - diferencaEntreTituloEValor;
  const decimaPrimLinhaLateral = decimaLinhaLateral + espacoEntreLinhas;
  const tituloDaDecimaPrimLinhaLateral =
    decimaPrimLinhaLateral - diferencaEntreTituloEValor;

  const ops = [];

  ops.push({
    type: 'image',
    path: banco.getImagem(),
    x: margemDoSegundoBlocoLayout,
    y: segundaLinha2 - 5,
    options: { height: alturaDoLogotipoDoBanco },
  });

  if (bankFlags.deveImprimirNome(banco)) {
    ops.push({
      type: 'text',
      text: bankFlags.getNomeBanco(banco),
      x: margemDoSegundoBlocoLayout + 26,
      y: segundaLinha2,
      font: 'negrito',
      size: tamanhoDaLinhaDigitavel,
      options: { lineBreak: false, width: 100, align: 'left' },
    });
  }

  ops.push({
    type: 'text',
    text: banco.getNumeroFormatadoComDigito(),
    x: margemDoSegundoBlocoLayout + 131,
    y: segundaLinha2,
    font: 'negrito',
    size: tamanhoDaLinhaDigitavel,
    options: { lineBreak: false, width: 39.8, align: 'center' },
  });

  ops.push({
    type: 'text',
    text: linhaDigitavel,
    x: margemDoSegundoBlocoLayout + 145,
    y: segundaLinha2,
    font: 'negrito',
    size: tamanhoDaLinhaDigitavel,
    options: { lineBreak: false, width: 400, align: 'right' },
  });

  ops.push({
    type: 'text',
    text: i25(codigoDeBarras),
    x: margemDoSegundoBlocoLayout,
    y: linha212 + 3.5,
    font: 'codigoDeBarras',
    size: tamanhoDoCodigoDeBarras,
    options: { lineBreak: false, width: 340, align: 'left' },
  });

  ops.push({
    type: 'text',
    text: titulos.localDoPagamento,
    x: margemDoSegundoBloco,
    y: tituloDaTerceiraLinha - 7,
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
      y:
        terceiraLinha + 2 - tamanhoDaFonte + indice * tamanhoDaFonte,
      font: 'normal',
      size: tamanhoDaFonteDoTitulo + 3,
      options: { lineBreak: false, width: 400, align: 'left' },
    });
  });

  Array.prototype.push.apply(
    ops,
    fields([
      {
        title: 'Vencimento',
        value: datas.getVencimentoFormatado(),
        x: colunaLateral,
        y: terceiraLinha,
        titleY: tituloDaTerceiraLinhaLateral - 7,
        titleSize: tamanhoDaFonteDoTitulo,
        valueSize: tamanhoDaFonte,
        width: tamanhoDasCelulasADireita,
        valueAlign: 'right',
      },
      {
        title: 'Beneficiário',
        value: beneficiario.getIdentificacao(),
        x: margemDoSegundoBloco,
        y: quartaLinha,
        titleY: tituloDaQuartaLinhaLateral,
        titleSize: tamanhoDaFonteDoTitulo,
        valueSize: tamanhoDaFonte,
        titleOptions: { lineBreak: false, width: 294, align: 'left' },
        valueOptions: { lineBreak: false, width: 400, align: 'left' },
      },
      {
        title: titulos.agenciaECodigoDoBeneficiario,
        value: banco.getAgenciaECodigoBeneficiario(boleto),
        x: colunaLateral,
        y: quartaLinha,
        titleY: tituloDaQuartaLinhaLateral,
        titleSize: tamanhoDaFonteDoTitulo,
        valueSize: tamanhoDaFonte,
        width: tamanhoDasCelulasADireita,
        valueAlign: 'right',
      },
    ])
  );

  [
    [titulos.dataDocumento, tituloDataDocumento],
    [titulos.numeroDoDocumento, tituloNumeroDoDocumento],
    [titulos.especieDoDocumento, tituloEspecieDoc],
    ['Aceite', tituloAceite],
    [titulos.dataDeProcessamento, tituloDataProcessamento],
    [titulos.nossoNumero, colunaLateral],
  ].forEach(function (pair) {
    ops.push({
      type: 'text',
      text: pair[0],
      x: pair[1],
      y:
        pair[1] === colunaLateral
          ? tituloDaQuintaLinhaLateral
          : tituloDaQuintaLinha,
      font: 'negrito',
      size: tamanhoDaFonteDoTitulo,
      options: { lineBreak: false, width: 294, align: 'left' },
    });
  });

  ops.push({
    type: 'text',
    text: datas.getDocumentoFormatado(),
    x: margemDoSegundoBloco,
    y: quintaLinha,
    font: 'normal',
    size: tamanhoDaFonte,
    options: { lineBreak: false, width: 61.5, align: 'left' },
  });
  ops.push({
    type: 'text',
    text: boleto.getNumeroDoDocumentoFormatado(),
    x: margemDoSegundoBloco + 68,
    y: quintaLinha,
    font: 'normal',
    size: tamanhoDaFonte,
    options: { lineBreak: false, width: 84, align: 'left' },
  });
  ops.push({
    type: 'text',
    text: boleto.getEspecieDocumento(),
    x: margemDoSegundoBloco + 68 + 90,
    y: quintaLinha,
    font: 'normal',
    size: tamanhoDaFonte,
    options: { lineBreak: false, width: 81, align: 'center' },
  });
  ops.push({
    type: 'text',
    text: boleto.getAceiteFormatado(),
    x: margemDoSegundoBloco + 68 + 90 + 86,
    y: quintaLinha,
    font: 'normal',
    size: tamanhoDaFonte,
    options: { lineBreak: false, width: 55, align: 'center' },
  });
  ops.push({
    type: 'text',
    text: datas.getProcessamentoFormatado(),
    x: margemDoSegundoBloco + 68 + 90 + 86 + 61.5,
    y: quintaLinha,
    font: 'normal',
    size: tamanhoDaFonte,
    options: { lineBreak: false, width: 93.5, align: 'left' },
  });
  ops.push({
    type: 'text',
    text: beneficiario.getNossoNumero(),
    x: colunaLateral,
    y: quintaLinha,
    font: 'normal',
    size: tamanhoDaFonte,
    options: {
      lineBreak: false,
      width: tamanhoDasCelulasADireita,
      align: 'right',
    },
  });

  ops.push({
    type: 'text',
    text: 'Uso do Banco',
    x: tituloUsoDoBancoX,
    y: tituloDaSextaLinha,
    font: 'negrito',
    size: tamanhoDaFonteDoTitulo,
    options: { lineBreak: false, width: 294, align: 'left' },
  });

  if (exibirCip) {
    ops.push({
      type: 'text',
      text: 'CIP',
      x: tituloCip,
      y: tituloDaSextaLinha,
      font: 'negrito',
      size: tamanhoDaFonteDoTitulo,
      options: { lineBreak: false, width: 31, align: 'left' },
    });
  }

  [
    [titulos.carteira, tituloCarteira],
    [titulos.especie, tituloEspecieMoeda],
    [titulos.quantidade, tituloQuantidadeMoeda],
    [titulos.valor, tituloValorMoeda],
    [
      titulos.igualDoValorDoDocumento + titulos.valorDoDocumento,
      colunaLateral,
    ],
  ].forEach(function (pair) {
    ops.push({
      type: 'text',
      text: pair[0],
      x: pair[1],
      y: tituloDaSextaLinha,
      font: 'negrito',
      size: tamanhoDaFonteDoTitulo,
      options: {
        lineBreak: false,
        width: pair[1] === colunaLateral ? tamanhoDasCelulasADireita : 294,
        align: 'left',
      },
    });
  });

  ops.push({
    type: 'text',
    text: banco.getCarteiraTexto(beneficiario),
    x: margemDoSegundoBloco + 104.5,
    y: sextaLinha,
    font: 'normal',
    size: tamanhoDaFonte,
    options: { lineBreak: false, width: 71, align: 'center' },
  });
  ops.push({
    type: 'text',
    text: boleto.getEspecieMoeda(),
    x: margemDoSegundoBloco + 104.5 + 77,
    y: sextaLinha,
    font: 'normal',
    size: tamanhoDaFonte,
    options: { lineBreak: false, width: 71, align: 'center' },
  });
  ops.push({
    type: 'text',
    text: boleto.getValorFormatadoBRL(),
    x: colunaLateral,
    y: sextaLinha,
    font: 'normal',
    size: tamanhoDaFonte,
    options: {
      lineBreak: false,
      width: tamanhoDasCelulasADireita,
      align: 'right',
    },
  });

  ops.push({
    type: 'text',
    text: titulos.instrucoes,
    x: margemDoSegundoBloco,
    y: tituloDaSetimaLinha,
    font: 'negrito',
    size: tamanhoDaFonteDoTitulo,
    options: { lineBreak: false, width: 294, align: 'left' },
  });

  const instrucaoY = tituloDaSetimaLinha + 12;
  (boleto.getInstrucoes() || []).forEach(function (instrucao, indice) {
    ops.push({
      type: 'text',
      text: instrucao,
      x: margemDoSegundoBloco,
      y: instrucaoY + indice * tamanhoDaFonte,
      font: 'normal',
      size: tamanhoDaFonte,
      options: { lineBreak: false, width: 400, align: 'left' },
    });
  });

  if (exibirCampoUnidadeBeneficiaria) {
    ops.push({
      type: 'text',
      text: 'Unidade Beneficiária',
      x: 30,
      y: tituloDaSetimaLinha + 70,
      font: 'negrito',
      size: tamanhoDaFonteDoTitulo,
      options: { lineBreak: false, width: 294, align: 'left' },
    });
  }

  ops.push({
    type: 'text',
    text: 'Pagador',
    x: 30,
    y: tituloDaSetimaLinha + 115,
    font: 'negrito',
    size: tamanhoDaFonteDoTitulo,
    options: { lineBreak: false, width: 294, align: 'left' },
  });
  ops.push({
    type: 'text',
    text: pagador.getIdentificacao(),
    x: 30,
    y: tituloDaSetimaLinha + 115 + 10,
    font: 'normal',
    size: tamanhoDaFonte,
    options: { lineBreak: false, width: 535, align: 'left' },
  });

  const enderecoDoPagador = pagador.getEndereco && pagador.getEndereco();
  let espacamento = tamanhoDaFonte;
  if (enderecoDoPagador) {
    if (enderecoDoPagador.getPrimeiraLinha()) {
      ops.push({
        type: 'text',
        text: enderecoDoPagador.getPrimeiraLinha(),
        x: 30,
        y: tituloDaSetimaLinha + 115 + 10 + espacamento,
        font: 'normal',
        size: tamanhoDaFonte,
        options: { lineBreak: false, width: 535, align: 'left' },
      });
      espacamento += espacamento;
    }
    if (enderecoDoPagador.getSegundaLinha()) {
      ops.push({
        type: 'text',
        text: enderecoDoPagador.getSegundaLinha(),
        x: 30,
        y: tituloDaSetimaLinha + 115 + 10 + espacamento,
        font: 'normal',
        size: tamanhoDaFonte,
        options: { lineBreak: false, width: 535, align: 'left' },
      });
    }
  }

  ops.push({
    type: 'text',
    text: 'Código de Baixa',
    x: 370,
    y: tituloDaSetimaLinha + 159,
    font: 'negrito',
    size: tamanhoDaFonteDoTitulo,
    options: { lineBreak: false, width: 294, align: 'left' },
  });
  ops.push({
    type: 'text',
    text: 'Autenticação Mecânica',
    x: 360,
    y: tituloDaSetimaLinha + 171.5,
    font: 'negrito',
    size: tamanhoDaFonteDoTitulo,
    options: { lineBreak: false, width: 294, align: 'left' },
  });
  ops.push({
    type: 'text',
    text: 'FICHA DE COMPENSAÇÃO',
    x: 421,
    y: tituloDaSetimaLinha + 171.5,
    font: 'negrito',
    size: tamanhoDaFonteDoTitulo + 1,
    options: { lineBreak: false, width: 150, align: 'right' },
  });

  Array.prototype.push.apply(
    ops,
    fields([
      {
        title: '(-) Desconto / Abatimento',
        value: boleto.getValorDescontosFormatadoBRL(),
        x: colunaLateral,
        y: setimaLinhaLateral,
        titleY: tituloDaSetimaLinhaLateral,
        titleSize: tamanhoDaFonteDoTitulo,
        valueSize: tamanhoDaFonte,
        width: tamanhoDasCelulasADireita,
        valueAlign: 'right',
      },
      {
        title: '(-) Outras Deduções',
        value: boleto.getValorDeducoesFormatadoBRL(),
        x: colunaLateral,
        y: oitavaLinhaLateral,
        titleY: tituloDaOitavaLinhaLateral,
        titleSize: tamanhoDaFonteDoTitulo,
        valueSize: tamanhoDaFonte,
        titleOptions: { lineBreak: false, width: 294, align: 'left' },
        valueOptions: { lineBreak: false, width: 294, align: 'left' },
      },
      {
        title: titulos.moraMulta,
        value: boleto.getValorMoraMultaJurosFormatadoBRL(),
        x: colunaLateral,
        y: tituloDaNonaLinhaLateral + 7,
        titleY: tituloDaNonaLinhaLateral,
        titleSize: tamanhoDaFonteDoTitulo,
        valueSize: tamanhoDaFonte,
        width: tamanhoDasCelulasADireita,
        valueAlign: 'right',
        titleOptions: { lineBreak: false, width: 294, align: 'left' },
      },
      {
        title: '(+) Outros Acréscimos',
        x: colunaLateral,
        y: decimaLinhaLateral,
        titleY: tituloDaDecimaLinhaLateral,
        titleSize: tamanhoDaFonteDoTitulo,
        titleOptions: { lineBreak: false, width: 294, align: 'left' },
      },
      {
        title: '(=) Valor Cobrado',
        value: boleto.getValorCobradoFormatadoBRL(),
        x: colunaLateral,
        y: tituloDaDecimaPrimLinhaLateral + 7,
        titleY: tituloDaDecimaPrimLinhaLateral,
        titleSize: tamanhoDaFonteDoTitulo,
        valueSize: tamanhoDaFonte,
        width: tamanhoDasCelulasADireita,
        valueAlign: 'right',
        titleOptions: { lineBreak: false, width: 294, align: 'left' },
      },
    ])
  );

  return {
    ops,
    coords: {
      segundaLinha2,
      terceiraLinha,
      quartaLinha,
      quintaLinha,
      sextaLinha,
      setimaLinhaLateral,
      oitavaLinhaLateral,
      nonaLinhaLateral,
      decimaLinhaLateral,
      decimaPrimLinhaLateral,
      colunaLateral,
      tamanhoDasCelulasADireita,
      tituloCip,
    },
  };
}

module.exports = { buildFichaConteudo };
