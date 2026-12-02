'use strict';

const { i25 } = require('../barcode-i25');
const { fields } = require('../fields');
const { formatCpfCnpj } = require('../format');

/**
 * Conteúdo da ficha direita do carnê (lado 2).
 */
function buildCarneFichaContent(opts) {
  const {
    banco,
    boleto,
    beneficiario,
    pagador,
    datas,
    titulos,
    codigoDeBarras,
    zeroLinha1,
    Layout2linha1,
    Layout2linha2,
    Layout2linha3,
    Layout2linha4,
    Layout2linhaLateral1,
    Layout2linhaLateral2,
    Layout2linhaLateral3,
    Layout2linhaLateral4,
    Layout2linhaLateral5,
    Layout2linhaLateral6,
    margemDoSegundoBloco,
    margemDoSegundoBlocoLayout,
    tamanhoDasCelulasADireita,
    tamanhoDaFonteDoTitulo,
    tamanhoDaFonte,
    tamanhoDaFontes,
    tamanhoDoCodigoDeBarras,
  } = opts;

  const colunaLateralDireita = 455;
  const tituloDataDocumento = margemDoSegundoBlocoLayout + 135;
  const tituloNumeroDoDocumento = tituloDataDocumento + 58;
  const tituloEspecieDoc = tituloNumeroDoDocumento + 60;
  const tituloAceite = tituloEspecieDoc + 70;
  const tituloDataProcessamento = tituloAceite + 50;
  const tituloUsoDoBancoX = margemDoSegundoBloco + 135;
  const tituloCarteira = tituloUsoDoBancoX + 65;
  const tituloEspecieMoeda = tituloCarteira + 60;
  const tituloQuantidadeMoeda = tituloEspecieMoeda + 60;
  const tituloValorMoeda = tituloQuantidadeMoeda + 65;

  const ops = [];

  ops.push({
    type: 'text',
    text: titulos.localDoPagamento,
    x: margemDoSegundoBlocoLayout + 135,
    y: zeroLinha1,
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
      x: margemDoSegundoBlocoLayout + 135,
      y: zeroLinha1 + tamanhoDaFonte + indice * tamanhoDaFonte,
      font: 'normal',
      size: tamanhoDaFonteDoTitulo + 2,
      options: { lineBreak: false, width: 400, align: 'left' },
    });
  });

  ops.push({
    type: 'text',
    text: 'Beneficiário',
    x: margemDoSegundoBlocoLayout + 135,
    y: Layout2linha1,
    font: 'negrito',
    size: tamanhoDaFonteDoTitulo,
    options: { lineBreak: false, width: 294, align: 'left' },
  });
  ops.push({
    type: 'text',
    text: beneficiario.getIdentificacaoCompleta
      ? beneficiario.getIdentificacaoCompleta()
      : beneficiario.getIdentificacao(),
    x: margemDoSegundoBlocoLayout + 175,
    y: Layout2linha1,
    font: 'normal',
    size: tamanhoDaFonte - 1,
    options: { lineBreak: false, width: 285, align: 'left' },
  });

  [
    [titulos.dataDocumento, tituloDataDocumento],
    [titulos.numeroDoDocumento, tituloNumeroDoDocumento],
    [titulos.especieDoDocumento, tituloEspecieDoc],
    ['Aceite', tituloAceite],
    [titulos.dataDeProcessamento, tituloDataProcessamento],
  ].forEach(function (pair) {
    ops.push({
      type: 'text',
      text: pair[0],
      x: pair[1],
      y: Layout2linha2,
      font: 'negrito',
      size: tamanhoDaFonteDoTitulo,
      options: { lineBreak: false, width: 294, align: 'left' },
    });
  });

  ops.push({
    type: 'text',
    text: datas.getDocumentoFormatado(),
    x: margemDoSegundoBlocoLayout + 135,
    y: Layout2linha2 + 7,
    font: 'normal',
    size: tamanhoDaFonte,
    options: { lineBreak: false, width: 61.5, align: 'left' },
  });
  ops.push({
    type: 'text',
    text: boleto.getNumeroDoDocumentoFormatado(),
    x: margemDoSegundoBlocoLayout + 135 + 65,
    y: Layout2linha2 + 7,
    font: 'normal',
    size: tamanhoDaFonte,
    options: { lineBreak: false, width: 84, align: 'left' },
  });
  ops.push({
    type: 'text',
    text: boleto.getEspecieDocumento(),
    x: margemDoSegundoBloco + 68 + 90 + 70,
    y: Layout2linha2 + 7,
    font: 'normal',
    size: tamanhoDaFonte,
    options: { lineBreak: false, width: 81, align: 'center' },
  });
  ops.push({
    type: 'text',
    text: boleto.getAceiteFormatado(),
    x: margemDoSegundoBloco + 68 + 90 + 145,
    y: Layout2linha2 + 7,
    font: 'normal',
    size: tamanhoDaFonte,
    options: { lineBreak: false, width: 55, align: 'center' },
  });
  ops.push({
    type: 'text',
    text: datas.getProcessamentoFormatado(),
    x: margemDoSegundoBloco + 68 + 90 + 215,
    y: Layout2linha2 + 7,
    font: 'normal',
    size: tamanhoDaFonte,
    options: { lineBreak: false, width: 93.5, align: 'left' },
  });

  [
    ['Uso do Banco', tituloUsoDoBancoX],
    [titulos.carteira, tituloCarteira],
    [titulos.especie, tituloEspecieMoeda],
    [titulos.quantidade, tituloQuantidadeMoeda],
    [titulos.valor, tituloValorMoeda],
  ].forEach(function (pair) {
    ops.push({
      type: 'text',
      text: pair[0],
      x: pair[1],
      y: Layout2linha3,
      font: 'negrito',
      size: tamanhoDaFonteDoTitulo,
      options: { lineBreak: false, width: 294, align: 'left' },
    });
  });

  ops.push({
    type: 'text',
    text: banco.getCarteiraTexto(beneficiario),
    x: margemDoSegundoBlocoLayout + 135 + 44,
    y: Layout2linha3 + 7,
    font: 'normal',
    size: tamanhoDaFonte,
    options: { lineBreak: false, width: 71, align: 'center' },
  });
  ops.push({
    type: 'text',
    text: boleto.getEspecieMoeda(),
    x: margemDoSegundoBloco + 135 + 100,
    y: Layout2linha3 + 7,
    font: 'normal',
    size: tamanhoDaFonte,
    options: { lineBreak: false, width: 71, align: 'center' },
  });

  ops.push({
    type: 'text',
    text: titulos.instrucoes,
    x: margemDoSegundoBloco + 135,
    y: Layout2linha4,
    font: 'negrito',
    size: tamanhoDaFonteDoTitulo,
    options: { lineBreak: false, width: 294, align: 'left' },
  });

  const instrucaoY = Layout2linha4 + 12;
  (boleto.getInstrucoes() || []).forEach(function (instrucao, indice) {
    ops.push({
      type: 'text',
      text: instrucao,
      x: margemDoSegundoBloco + 135,
      y: instrucaoY + indice * tamanhoDaFonte,
      font: 'normal',
      size: tamanhoDaFonte,
      options: { lineBreak: false, width: 400, align: 'left' },
    });
  });

  Array.prototype.push.apply(
    ops,
    fields([
      {
        title: 'Vencimento',
        value: datas.getVencimentoFormatado(),
        x: colunaLateralDireita,
        y: zeroLinha1 + 7,
        titleY: zeroLinha1 + 1,
        titleFont: 'normal',
        titleSize: tamanhoDaFonteDoTitulo,
        valueFont: 'negrito',
        valueSize: tamanhoDaFontes,
        width: tamanhoDasCelulasADireita,
        valueAlign: 'right',
      },
      {
        title: titulos.agenciaECodigoDoBeneficiario,
        value: banco.getAgenciaECodigoBeneficiario(boleto),
        x: colunaLateralDireita,
        y: Layout2linha1 + 7,
        titleY: Layout2linha1 + 1,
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
        x: colunaLateralDireita,
        y: Layout2linha2 + 7,
        titleY: Layout2linha2,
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
        x: colunaLateralDireita,
        y: Layout2linha3 + 7,
        titleY: Layout2linha3,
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
        x: colunaLateralDireita,
        y: Layout2linha4 + 7,
        titleY: Layout2linha4,
        titleFont: 'normal',
        titleSize: tamanhoDaFonteDoTitulo,
        valueFont: 'negrito',
        valueSize: tamanhoDaFonte,
        width: tamanhoDasCelulasADireita,
        valueAlign: 'right',
      },
      {
        title: '(-) Outras Deduções',
        value: boleto.getValorDeducoesFormatadoBRL(),
        x: colunaLateralDireita,
        y: Layout2linhaLateral1 + 7,
        titleY: Layout2linhaLateral1,
        titleFont: 'normal',
        titleSize: tamanhoDaFonteDoTitulo,
        valueFont: 'negrito',
        valueSize: tamanhoDaFonte,
        titleOptions: { lineBreak: false, width: 294, align: 'left' },
        valueOptions: { lineBreak: false, width: 294, align: 'left' },
      },
      {
        title: titulos.moraMulta,
        value: boleto.getValorMoraMultaJurosFormatadoBRL(),
        x: colunaLateralDireita,
        y: Layout2linhaLateral2 + 7,
        titleY: Layout2linhaLateral2,
        titleFont: 'normal',
        titleSize: tamanhoDaFonteDoTitulo,
        valueFont: 'negrito',
        valueSize: tamanhoDaFonte,
        width: tamanhoDasCelulasADireita,
        valueAlign: 'right',
        titleOptions: { lineBreak: false, width: 294, align: 'left' },
      },
      {
        title: '(+) Outros Acréscimos',
        x: colunaLateralDireita,
        y: Layout2linhaLateral3,
        titleY: Layout2linhaLateral3,
        titleFont: 'normal',
        titleSize: tamanhoDaFonteDoTitulo,
        titleOptions: { lineBreak: false, width: 294, align: 'left' },
      },
      {
        title: '(=) Valor Cobrado',
        value: boleto.getValorCobradoFormatadoBRL(),
        x: colunaLateralDireita,
        y: Layout2linhaLateral4 + 7,
        titleY: Layout2linhaLateral4,
        titleFont: 'normal',
        titleSize: tamanhoDaFonteDoTitulo,
        valueFont: 'negrito',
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
    x: margemDoSegundoBlocoLayout + 135,
    y: Layout2linhaLateral5,
    font: 'negrito',
    size: tamanhoDaFonteDoTitulo,
    options: { lineBreak: false, width: 294, align: 'left' },
  });
  ops.push({
    type: 'text',
    text: pagador.getIdentificacao(),
    x: margemDoSegundoBlocoLayout + 135,
    y: Layout2linhaLateral5 + 7,
    font: 'normal',
    size: tamanhoDaFonte,
    options: { lineBreak: false, width: 294, align: 'left' },
  });

  const enderecoDoPagador = pagador.getEndereco && pagador.getEndereco();
  let espacamento = tamanhoDaFonte;
  if (enderecoDoPagador) {
    if (enderecoDoPagador.getPrimeiraLinha()) {
      ops.push({
        type: 'text',
        text: enderecoDoPagador.getPrimeiraLinha(),
        x: margemDoSegundoBlocoLayout + 135,
        y: Layout2linhaLateral5 + 10 + espacamento,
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
        x: margemDoSegundoBlocoLayout + 135,
        y: Layout2linhaLateral5 + 10 + espacamento,
        font: 'normal',
        size: tamanhoDaFonte,
        options: { lineBreak: false, width: 535, align: 'left' },
      });
    }
  }

  ops.push({
    type: 'text',
    text: 'Autenticação Mecânica',
    x: colunaLateralDireita + 12,
    y: Layout2linhaLateral6 + 7,
    font: 'negrito',
    size: tamanhoDaFonteDoTitulo + 1,
    options: {
      lineBreak: false,
      width: tamanhoDasCelulasADireita,
      align: 'left',
    },
  });
  ops.push({
    type: 'text',
    text: 'FICHA DE COMPENSAÇÃO',
    x: colunaLateralDireita,
    y: Layout2linhaLateral6,
    font: 'negrito',
    size: tamanhoDaFonteDoTitulo + 1,
    options: {
      lineBreak: false,
      width: tamanhoDasCelulasADireita,
      align: 'right',
    },
  });

  ops.push({
    type: 'text',
    text: i25(codigoDeBarras),
    x: margemDoSegundoBlocoLayout + 135,
    y: Layout2linhaLateral6 + 4.5,
    font: 'codigoDeBarras',
    size: tamanhoDoCodigoDeBarras,
    options: { lineBreak: false, width: 345, align: 'left' },
  });

  return {
    ops,
    coords: {
      colunaLateralDireita,
      cpfCnpjLabel: formatCpfCnpj(
        pagador._registroNacional ||
          (pagador.getRegistroNacional && pagador.getRegistroNacional())
      ),
    },
  };
}

module.exports = { buildCarneFichaContent };
