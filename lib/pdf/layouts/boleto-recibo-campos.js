'use strict';

const { fields } = require('../fields');
const { formatCpfCnpj } = require('../format');

/**
 * Campos do recibo a partir da linha de datas até autenticação / laterais.
 * Coordenadas alinhadas ao layout legado.
 */
function buildReciboCamposContent(opts) {
  const {
    banco,
    boleto,
    beneficiario,
    pagador,
    datas,
    titulos,
    exibirCip,
    exibirCampoUnidadeBeneficiaria,
    margemDoSegundoBloco,
    colunaLateral,
    tamanhoDasCelulasADireita,
    quartaLinha1,
    espacoEntreLinhas,
    diferencaEntreTituloEValor,
    tamanhoDaFonteDoTitulo,
    tamanhoDaFonte,
  } = opts;

  const quintaLinha1 = quartaLinha1 + espacoEntreLinhas;
  const tituloDaQuintaLinha1 = quintaLinha1 - diferencaEntreTituloEValor;
  const tituloDaQuintaLinhaLateral1 = quintaLinha1 - diferencaEntreTituloEValor;

  const tituloDataDocumento = margemDoSegundoBloco;
  const tituloNumeroDoDocumento = tituloDataDocumento + 68;
  const tituloCip = tituloNumeroDoDocumento;
  const tituloEspecieDoc = tituloNumeroDoDocumento + 90;
  const tituloAceite = tituloEspecieDoc + 86;
  const tituloDataProcessamento = tituloAceite + 61;

  const sextaLinha1 = quintaLinha1 + espacoEntreLinhas;
  const tituloDaSextaLinha1 = sextaLinha1 - diferencaEntreTituloEValor;
  const tituloUsoDoBancoX = margemDoSegundoBloco;
  const tituloCarteira = tituloUsoDoBancoX + 105;
  const tituloEspecieMoeda = tituloCarteira + 77;
  const tituloQuantidadeMoeda = tituloEspecieMoeda + 77;
  const tituloValorMoeda = tituloQuantidadeMoeda + 92;

  const setimaLinhaLateral1 = sextaLinha1 + espacoEntreLinhas;
  const tituloDaSetimaLinha1 = tituloDaSextaLinha1 + espacoEntreLinhas;
  const tituloDaSetimaLinhaLateral1 =
    setimaLinhaLateral1 - diferencaEntreTituloEValor;

  const oitavaLinhaLateral1 = setimaLinhaLateral1 + espacoEntreLinhas;
  const tituloDaOitavaLinhaLateral1 =
    oitavaLinhaLateral1 - diferencaEntreTituloEValor;
  const nonaLinhaLateral1 = oitavaLinhaLateral1 + espacoEntreLinhas;
  const tituloDaNonaLinhaLateral1 =
    nonaLinhaLateral1 - diferencaEntreTituloEValor;
  const decimaLinhaLateral1 = nonaLinhaLateral1 + espacoEntreLinhas;
  const tituloDaDecimaLinhaLateral1 =
    decimaLinhaLateral1 - diferencaEntreTituloEValor;
  const decimaPrimLinhaLateral1 = decimaLinhaLateral1 + espacoEntreLinhas;
  const tituloDaDecimaPrimLinhaLateral1 =
    decimaPrimLinhaLateral1 - diferencaEntreTituloEValor;

  const ops = [];

  // Títulos da quinta linha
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
      y: pair[1] === colunaLateral ? tituloDaQuintaLinhaLateral1 : tituloDaQuintaLinha1,
      font: 'negrito',
      size: tamanhoDaFonteDoTitulo,
      options: { lineBreak: false, width: 294, align: 'left' },
    });
  });

  // Valores da quinta linha
  ops.push({
    type: 'text',
    text: datas.getDocumentoFormatado(),
    x: margemDoSegundoBloco,
    y: quintaLinha1,
    font: 'normal',
    size: tamanhoDaFonte,
    options: { lineBreak: false, width: 61.5, align: 'left' },
  });
  ops.push({
    type: 'text',
    text: boleto.getNumeroDoDocumentoFormatado(),
    x: margemDoSegundoBloco + 68,
    y: quintaLinha1,
    font: 'normal',
    size: tamanhoDaFonte,
    options: { lineBreak: false, width: 84, align: 'left' },
  });
  ops.push({
    type: 'text',
    text: boleto.getEspecieDocumento(),
    x: margemDoSegundoBloco + 68 + 90,
    y: quintaLinha1,
    font: 'normal',
    size: tamanhoDaFonte,
    options: { lineBreak: false, width: 81, align: 'center' },
  });
  ops.push({
    type: 'text',
    text: boleto.getAceiteFormatado(),
    x: margemDoSegundoBloco + 68 + 90 + 86,
    y: quintaLinha1,
    font: 'normal',
    size: tamanhoDaFonte,
    options: { lineBreak: false, width: 55, align: 'center' },
  });
  ops.push({
    type: 'text',
    text: datas.getProcessamentoFormatado(),
    x: margemDoSegundoBloco + 68 + 90 + 86 + 61.5,
    y: quintaLinha1,
    font: 'normal',
    size: tamanhoDaFonte,
    options: { lineBreak: false, width: 93.5, align: 'left' },
  });
  ops.push({
    type: 'text',
    text: beneficiario.getNossoNumero(),
    x: colunaLateral,
    y: quintaLinha1,
    font: 'normal',
    size: tamanhoDaFonte,
    options: {
      lineBreak: false,
      width: tamanhoDasCelulasADireita,
      align: 'right',
    },
  });

  // Sexta linha - títulos
  ops.push({
    type: 'text',
    text: 'Uso do Banco',
    x: tituloUsoDoBancoX,
    y: tituloDaSextaLinha1,
    font: 'negrito',
    size: tamanhoDaFonteDoTitulo,
    options: { lineBreak: false, width: 294, align: 'left' },
  });

  if (exibirCip) {
    ops.push({
      type: 'text',
      text: 'CIP',
      x: tituloCip,
      y: tituloDaSextaLinha1,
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
      y: tituloDaSextaLinha1,
      font: 'negrito',
      size: tamanhoDaFonteDoTitulo,
      options: {
        lineBreak: false,
        width:
          pair[1] === colunaLateral ? tamanhoDasCelulasADireita : 294,
        align: 'left',
      },
    });
  });

  ops.push({
    type: 'text',
    text: banco.getCarteiraTexto(beneficiario),
    x: margemDoSegundoBloco + 104.5,
    y: sextaLinha1,
    font: 'normal',
    size: tamanhoDaFonte,
    options: { lineBreak: false, width: 71, align: 'center' },
  });
  ops.push({
    type: 'text',
    text: boleto.getEspecieMoeda(),
    x: margemDoSegundoBloco + 104.5 + 77,
    y: sextaLinha1,
    font: 'normal',
    size: tamanhoDaFonte,
    options: { lineBreak: false, width: 71, align: 'center' },
  });
  ops.push({
    type: 'text',
    text: boleto.getValorFormatadoBRL(),
    x: colunaLateral,
    y: sextaLinha1,
    font: 'normal',
    size: tamanhoDaFonte,
    options: {
      lineBreak: false,
      width: tamanhoDasCelulasADireita,
      align: 'right',
    },
  });

  // Instruções + pagador
  ops.push({
    type: 'text',
    text: titulos.instrucoes,
    x: margemDoSegundoBloco,
    y: tituloDaSetimaLinha1,
    font: 'negrito',
    size: tamanhoDaFonteDoTitulo,
    options: { lineBreak: false, width: 294, align: 'left' },
  });

  const instrucaoY = tituloDaSetimaLinha1 + 12;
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
      y: tituloDaSetimaLinha1 + 70,
      font: 'negrito',
      size: tamanhoDaFonteDoTitulo,
      options: { lineBreak: false, width: 294, align: 'left' },
    });
  }

  ops.push({
    type: 'text',
    text: 'Pagador',
    x: 30,
    y: tituloDaSetimaLinha1 + 115,
    font: 'negrito',
    size: tamanhoDaFonteDoTitulo,
    options: { lineBreak: false, width: 294, align: 'left' },
  });
  ops.push({
    type: 'text',
    text: pagador.getIdentificacao(),
    x: 30,
    y: tituloDaSetimaLinha1 + 115 + 10,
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
        x: 30,
        y: tituloDaSetimaLinha1 + 115 + 10 + espacamento,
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
        y: tituloDaSetimaLinha1 + 115 + 10 + espacamento,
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
    y: tituloDaSetimaLinha1 + 150,
    font: 'negrito',
    size: tamanhoDaFonteDoTitulo,
    options: { lineBreak: false, width: 294, align: 'left' },
  });
  ops.push({
    type: 'text',
    text: 'Autenticação Mecânica',
    x: 360,
    y: tituloDaSetimaLinha1 + 165,
    font: 'negrito',
    size: tamanhoDaFonteDoTitulo,
    options: { lineBreak: false, width: 294, align: 'left' },
  });
  ops.push({
    type: 'text',
    text: 'FICHA DE COMPENSAÇÃO',
    x: 421,
    y: tituloDaSetimaLinha1 + 165,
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
        y: setimaLinhaLateral1,
        titleY: tituloDaSetimaLinhaLateral1,
        titleSize: tamanhoDaFonteDoTitulo,
        valueSize: tamanhoDaFonte,
        width: tamanhoDasCelulasADireita,
        valueAlign: 'right',
      },
      {
        title: '(-) Outras Deduções',
        value: boleto.getValorDeducoesFormatadoBRL(),
        x: colunaLateral,
        y: oitavaLinhaLateral1,
        titleY: tituloDaOitavaLinhaLateral1,
        titleSize: tamanhoDaFonteDoTitulo,
        valueSize: tamanhoDaFonte,
        titleOptions: { lineBreak: false, width: 294, align: 'left' },
        valueOptions: { lineBreak: false, width: 294, align: 'left' },
      },
      {
        title: titulos.moraMulta,
        value: boleto.getValorMoraMultaJurosFormatadoBRL(),
        x: colunaLateral,
        y: tituloDaNonaLinhaLateral1 + 7,
        titleY: tituloDaNonaLinhaLateral1,
        titleSize: tamanhoDaFonteDoTitulo,
        valueSize: tamanhoDaFonte,
        width: tamanhoDasCelulasADireita,
        valueAlign: 'right',
        titleOptions: { lineBreak: false, width: 294, align: 'left' },
      },
      {
        title: '(+) Outros Acréscimos',
        x: colunaLateral,
        y: decimaLinhaLateral1,
        titleY: tituloDaDecimaLinhaLateral1,
        titleSize: tamanhoDaFonteDoTitulo,
        titleOptions: { lineBreak: false, width: 294, align: 'left' },
      },
      {
        title: '(=) Valor Cobrado',
        value: boleto.getValorCobradoFormatadoBRL(),
        x: colunaLateral,
        y: tituloDaDecimaPrimLinhaLateral1 + 7,
        titleY: tituloDaDecimaPrimLinhaLateral1,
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
      quintaLinha1,
      tituloDaQuintaLinha1,
      tituloDaQuintaLinhaLateral1,
      tituloDataDocumento,
      tituloNumeroDoDocumento,
      tituloCip,
      tituloEspecieDoc,
      tituloAceite,
      tituloDataProcessamento,
      sextaLinha1,
      tituloDaSextaLinha1,
      tituloUsoDoBancoX,
      tituloCarteira,
      tituloEspecieMoeda,
      tituloQuantidadeMoeda,
      tituloValorMoeda,
      setimaLinhaLateral1,
      tituloDaSetimaLinha1,
      tituloDaSetimaLinhaLateral1,
      oitavaLinhaLateral1,
      tituloDaOitavaLinhaLateral1,
      nonaLinhaLateral1,
      tituloDaNonaLinhaLateral1,
      decimaLinhaLateral1,
      tituloDaDecimaLinhaLateral1,
      decimaPrimLinhaLateral1,
      tituloDaDecimaPrimLinhaLateral1,
      cpfCnpjLabel: formatCpfCnpj(
        pagador._registroNacional ||
          (pagador.getRegistroNacional && pagador.getRegistroNacional())
      ),
    },
  };
}

module.exports = { buildReciboCamposContent };
