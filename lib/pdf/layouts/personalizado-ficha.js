'use strict';

const bankFlags = require('../bank-flags');
const { i25 } = require('../barcode-i25');
const { fields } = require('../fields');
const { buildPersonalizadoFichaGrid } = require('./personalizado-grid');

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

/** Ficha de Compensação do modelo personalizado A4. */
function buildPersonalizadoFicha(opts) {
  const {
    banco,
    boleto,
    beneficiario,
    pagador,
    datas,
    titulos,
    codigoDeBarras,
    linhaDigitavel,
    zeroLinha,
    left,
    right,
    cor,
    tamanhoDaFonteDoTitulo,
    tamanhoDaFonte,
    tamanhoDaLinhaDigitavel,
    tamanhoDoCodigoDeBarras,
    qrCodeBuffer,
  } = opts;

  const titleSize = tamanhoDaFonteDoTitulo != null ? tamanhoDaFonteDoTitulo : 6;
  const valueSize = tamanhoDaFonte != null ? tamanhoDaFonte : 8;
  const digSize = tamanhoDaLinhaDigitavel != null ? tamanhoDaLinhaDigitavel : 10;
  const barcodeSize =
    tamanhoDoCodigoDeBarras != null ? tamanhoDoCodigoDeBarras : 32;

  const grid = buildPersonalizadoFichaGrid({
    zeroLinha: zeroLinha,
    left: left,
    right: right,
    cor: cor,
  });

  const c = grid.coords;
  const ops = grid.ops.slice();
  const latW = c.right - c.colunaLateral - 4;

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

  const localPagamento = (boleto.getLocaisDePagamento() || [])[0] || '';

  Array.prototype.push.apply(
    ops,
    fields([
      {
        title: 'Local de Pagamento',
        value: localPagamento,
        x: c.left + 2,
        y: c.r1 + 9,
        titleY: c.r1 + 1,
        titleSize: titleSize,
        valueSize: valueSize,
        width: c.colunaLateral - c.left - 6,
      },
      {
        title: 'Vencimento',
        value: datas.getVencimentoFormatado(),
        x: c.colunaLateral + 2,
        y: c.r1 + 9,
        titleY: c.r1 + 1,
        titleSize: titleSize,
        valueSize: valueSize,
        width: latW,
        valueAlign: 'right',
      },
      {
        title: 'Beneficiário',
        value: beneficiario.getNome
          ? beneficiario.getNome()
          : beneficiario.getIdentificacao(),
        x: c.left + 2,
        y: c.r2 + 9,
        titleY: c.r2 + 1,
        titleSize: titleSize,
        valueSize: valueSize,
        width: c.mid - c.left - 6,
      },
      {
        title: 'CPF/CNPJ do Beneficiário',
        value: beneficiario.getRegistroNacional
          ? beneficiario.getRegistroNacional()
          : '',
        x: c.mid + 2,
        y: c.r2 + 9,
        titleY: c.r2 + 1,
        titleSize: titleSize,
        valueSize: valueSize,
        width: c.colunaLateral - c.mid - 4,
      },
      {
        title: titulos.agenciaECodigoDoBeneficiario,
        value: banco.getAgenciaECodigoBeneficiario(boleto),
        x: c.colunaLateral + 2,
        y: c.r2 + 9,
        titleY: c.r2 + 1,
        titleSize: titleSize,
        valueSize: valueSize,
        width: latW,
        valueAlign: 'right',
      },
      {
        title: 'Endereço do Beneficiário',
        value: enderecoLinha(beneficiario),
        x: c.left + 2,
        y: c.r3 + 9,
        titleY: c.r3 + 1,
        titleSize: titleSize,
        valueSize: valueSize - 1,
        width: c.mid - c.left - 6,
      },
      {
        title: titulos.especieDoDocumento,
        value: boleto.getEspecieDocumento(),
        x: c.mid + 2,
        y: c.r3 + 9,
        titleY: c.r3 + 1,
        titleSize: titleSize,
        valueSize: valueSize,
        width: 46,
      },
      {
        title: 'Aceite',
        value: boleto.getAceiteFormatado(),
        x: 422,
        y: c.r3 + 9,
        titleY: c.r3 + 1,
        titleSize: titleSize,
        valueSize: valueSize,
        width: 24,
      },
      {
        title: titulos.nossoNumero,
        value: banco.getNossoNumeroECodigoDocumento(boleto),
        x: c.colunaLateral + 2,
        y: c.r3 + 9,
        titleY: c.r3 + 1,
        titleSize: titleSize,
        valueSize: valueSize,
        width: latW,
        valueAlign: 'right',
      },
      {
        title: 'Uso do Banco',
        value: '',
        x: c.left + 2,
        y: c.r4 + 9,
        titleY: c.r4 + 1,
        titleSize: titleSize,
        valueSize: valueSize,
        width: 94,
      },
      {
        title: titulos.carteira,
        value: banco.getCarteiraTexto(beneficiario),
        x: 102,
        y: c.r4 + 9,
        titleY: c.r4 + 1,
        titleSize: titleSize,
        valueSize: valueSize,
        width: 70,
      },
      {
        title: 'Espécie Moeda',
        value: 'R$',
        x: 177,
        y: c.r4 + 9,
        titleY: c.r4 + 1,
        titleSize: titleSize,
        valueSize: valueSize,
        width: 80,
      },
      {
        title: 'Quantidade Moeda',
        value: '',
        x: 262,
        y: c.r4 + 9,
        titleY: c.r4 + 1,
        titleSize: titleSize,
        valueSize: valueSize,
        width: c.mid - 264,
      },
      {
        title: '(x) Valor',
        value: '',
        x: c.mid + 2,
        y: c.r4 + 9,
        titleY: c.r4 + 1,
        titleSize: titleSize,
        valueSize: valueSize,
        width: c.colunaLateral - c.mid - 4,
      },
      {
        title: '(=) Valor do Documento',
        value: boleto.getValorFormatadoBRL(),
        x: c.colunaLateral + 2,
        y: c.r4 + 9,
        titleY: c.r4 + 1,
        titleSize: titleSize,
        valueSize: valueSize,
        width: latW,
        valueAlign: 'right',
      },
    ])
  );

  const hasQr = Boolean(qrCodeBuffer);
  const qrSize = 72;
  const instrucoesWidth = hasQr
    ? Math.max(120, c.colunaLateral - c.left - qrSize - 16)
    : c.colunaLateral - c.left - 6;

  ops.push({
    type: 'text',
    text: 'Instruções Texto de Responsabilidade do Beneficiário',
    x: c.left + 2,
    y: c.r5 + 1,
    font: 'negrito',
    size: titleSize,
    options: {
      lineBreak: false,
      width: instrucoesWidth,
      align: 'left',
    },
  });

  const instrucoes = boleto.getInstrucoes() || [];
  instrucoes.slice(0, hasQr ? 5 : 6).forEach(function (texto, i) {
    ops.push({
      type: 'text',
      text: texto,
      x: c.left + 2,
      y: c.r5 + 11 + i * 10,
      font: 'normal',
      size: valueSize - 1,
      options: {
        lineBreak: false,
        width: instrucoesWidth,
        align: 'left',
      },
    });
  });

  // QR PIX na área de instruções (estilo boleto híbrido)
  if (hasQr) {
    const qrX = c.colunaLateral - qrSize - 8;
    const qrY = c.r5 + 14;
    ops.push({
      type: 'image',
      path: qrCodeBuffer,
      x: qrX,
      y: qrY,
      options: { width: qrSize, height: qrSize },
    });
    ops.push({
      type: 'text',
      text: 'PIX',
      x: qrX,
      y: qrY + qrSize + 2,
      font: 'negrito',
      size: titleSize,
      options: { width: qrSize, align: 'center', lineBreak: false },
    });
  }

  Array.prototype.push.apply(
    ops,
    fields([
      {
        title: '(-) Desconto',
        value: boleto.getValorDescontosFormatadoBRL(),
        x: c.colunaLateral + 2,
        y: c.r5 + 10,
        titleY: c.r5 + 1,
        titleSize: titleSize,
        valueSize: valueSize,
        width: latW,
        valueAlign: 'right',
      },
      {
        title: '(-) Outras Deduções/Abatimento',
        value: boleto.getValorDeducoesFormatadoBRL
          ? boleto.getValorDeducoesFormatadoBRL()
          : '',
        x: c.colunaLateral + 2,
        y: c.r6 + 10,
        titleY: c.r6 + 1,
        titleSize: titleSize,
        valueSize: valueSize,
        width: latW,
        valueAlign: 'right',
      },
      {
        title: '(+) Mora/Multa/Juros',
        value: boleto.getValorMoraMultaJurosFormatadoBRL(),
        x: c.colunaLateral + 2,
        y: c.r7 + 10,
        titleY: c.r7 + 1,
        titleSize: titleSize,
        valueSize: valueSize,
        width: latW,
        valueAlign: 'right',
      },
      {
        title: '(+) Outros Acréscimos',
        value: boleto.getValorAcrescimosFormatadoBRL
          ? boleto.getValorAcrescimosFormatadoBRL()
          : '',
        x: c.colunaLateral + 2,
        y: c.r8 + 10,
        titleY: c.r8 + 1,
        titleSize: titleSize,
        valueSize: valueSize,
        width: latW,
        valueAlign: 'right',
      },
      {
        title: '(=) Valor Cobrado',
        value: boleto.getValorCobradoFormatadoBRL(),
        x: c.colunaLateral + 2,
        y: c.r9 + 10,
        titleY: c.r9 + 1,
        titleSize: titleSize,
        valueSize: valueSize,
        width: latW,
        valueAlign: 'right',
      },
      {
        title: titulos.numeroDoDocumento,
        value: boleto.getNumeroDoDocumento(),
        x: c.colunaLateral + 2,
        y: c.r11 + 10,
        titleY: c.r11 + 1,
        titleSize: titleSize,
        valueSize: valueSize,
        width: latW,
        valueAlign: 'right',
      },
      {
        title: 'Data do Documento',
        value: datas.getDocumentoFormatado(),
        x: c.colunaLateral + 2,
        y: c.r12 + 10,
        titleY: c.r12 + 1,
        titleSize: titleSize,
        valueSize: valueSize,
        width: latW,
        valueAlign: 'right',
      },
      {
        title: 'Data do Processamento',
        value: datas.getProcessamentoFormatado(),
        x: c.colunaLateral + 2,
        y: c.r13 + 10,
        titleY: c.r13 + 1,
        titleSize: titleSize,
        valueSize: valueSize,
        width: latW,
        valueAlign: 'right',
      },
    ])
  );

  ops.push({
    type: 'text',
    text: 'Pagador',
    x: c.left + 2,
    y: c.r11 + 1,
    font: 'negrito',
    size: titleSize,
    options: { lineBreak: false, width: 45, align: 'left' },
  });
  ops.push({
    type: 'text',
    text: pagador.getIdentificacao(),
    x: c.left + 50,
    y: c.r11 + 1,
    font: 'normal',
    size: valueSize,
    options: {
      lineBreak: false,
      width: c.colunaLateral - c.left - 54,
      align: 'left',
    },
  });
  ops.push({
    type: 'text',
    text: enderecoLinha(pagador),
    x: c.left + 50,
    y: c.r11 + 11,
    font: 'normal',
    size: valueSize - 1,
    options: {
      lineBreak: false,
      width: c.colunaLateral - c.left - 54,
      align: 'left',
    },
  });

  ops.push({
    type: 'text',
    text: 'Sacador/Avalista',
    x: c.left + 2,
    y: c.r13 + 1,
    font: 'negrito',
    size: titleSize,
    options: { lineBreak: false, width: 70, align: 'left' },
  });

  ops.push({
    type: 'text',
    text: 'Autenticação Mecânica - Ficha de Compensação',
    x: c.colunaLateral - 40,
    y: c.r14 + 4,
    font: 'negrito',
    size: titleSize,
    options: {
      lineBreak: false,
      width: c.right - (c.colunaLateral - 40),
      align: 'right',
    },
  });

  ops.push({
    type: 'text',
    text: i25(codigoDeBarras),
    x: c.left + 4,
    y: c.r14 + 16,
    font: 'codigoDeBarras',
    size: barcodeSize,
    options: {
      lineBreak: false,
      width: c.colunaLateral - c.left - 20,
      align: 'left',
    },
  });

  return { ops: ops, coords: c };
}

module.exports = { buildPersonalizadoFicha };
