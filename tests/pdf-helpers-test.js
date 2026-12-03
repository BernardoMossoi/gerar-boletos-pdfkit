'use strict';

const {
  i25,
  bankFlags,
  renderLayout,
  lines,
  field,
  fields,
  resolveTitulos,
  TITULOS_PADRAO,
} = require('../lib/pdf');
const { buildReciboGrid } = require('../lib/pdf/layouts/boleto-recibo-grid');
const { buildFichaGrid } = require('../lib/pdf/layouts/boleto-ficha-grid');
const { buildCarneGrid } = require('../lib/pdf/layouts/carne-grid');
const { buildFichaConteudo } = require('../lib/pdf/layouts/boleto-ficha-conteudo');
const { buildCarneFichaContent } = require('../lib/pdf/layouts/carne-ficha-conteudo');
const { buildPixContent } = require('../lib/pdf/layouts/boleto-pix-conteudo');
const { buildPersonalizadoCarta } = require('../lib/pdf/layouts/personalizado-carta');
const {
  buildPersonalizadoGrid,
  buildPersonalizadoReciboGrid,
  buildPersonalizadoFichaGrid,
} = require('../lib/pdf/layouts/personalizado-grid');
const { buildPersonalizadoRecibo } = require('../lib/pdf/layouts/personalizado-recibo');
const { buildPersonalizadoFicha } = require('../lib/pdf/layouts/personalizado-ficha');
const { buildPersonalizadoRodape } = require('../lib/pdf/layouts/personalizado-rodape');
const {
  interpolarTexto,
  resolveImagem,
  getImageSize,
  scaleImageSize,
  TEXTO_PADRAO,
} = require('../lib/pdf/personalizacao');
const Itau = require('../lib/boleto/bancos/itau');
const Bradesco = require('../lib/boleto/bancos/bradesco');

module.exports = {
  i25: {
    'Codifica pares de dígitos para a fonte Code25I': function (test) {
      const encoded = i25('12345678901234567890123456789012345678901234');
      test.ok(encoded.charCodeAt(0) === 201);
      test.ok(encoded.charCodeAt(encoded.length - 1) === 202);
      test.ok(encoded.length > 2);
      test.done();
    },

    'Rejeita quantidade ímpar de dígitos': function (test) {
      test.throws(function () {
        i25('123');
      });
      test.done();
    },
  },

  bankFlags: {
    'Chama métodos do banco em vez de tratar a função como boolean': function (test) {
      const itau = new Itau();
      const bradesco = new Bradesco();

      test.equal(typeof itau.exibirReciboDoPagadorCompleto, 'function');
      test.strictEqual(itau.exibirReciboDoPagadorCompleto(), false);
      test.strictEqual(bradesco.exibirReciboDoPagadorCompleto(), true);

      // Compat legado: layout completo para todos até haver golden PDF
      test.strictEqual(bankFlags.COMPAT_LAYOUT_LEGADO, true);
      test.strictEqual(bankFlags.exibirReciboDoPagadorCompleto(itau), true);
      test.strictEqual(bankFlags.exibirCampoCip(itau), true);

      test.strictEqual(bankFlags.deveImprimirNome(itau), true);
      test.strictEqual(bankFlags.deveImprimirNome(bradesco), false);
      test.ok(bankFlags.getNomeBanco(bradesco).indexOf('Bradesco') !== -1);
      test.done();
    },
  },

  titulosECampos: {
    'resolveTitulos mescla overrides do banco via getTitulos': function (test) {
      const bradesco = new Bradesco();
      const titulos = resolveTitulos(bradesco);
      test.equal(titulos.localDoPagamento, TITULOS_PADRAO.localDoPagamento);
      test.equal(
        titulos.instrucoes,
        'Informações de responsabilidade do beneficiário'
      );
      test.done();
    },

    'field gera título e valor': function (test) {
      const ops = field({
        title: 'Vencimento',
        value: '01/01/2026',
        x: 10,
        y: 30,
        titleSize: 8,
        valueSize: 10,
        width: 100,
        valueAlign: 'right',
      });
      test.equal(ops.length, 2);
      test.equal(ops[0].text, 'Vencimento');
      test.equal(ops[0].y, 20);
      test.equal(ops[1].text, '01/01/2026');
      test.equal(ops[1].options.align, 'right');
      test.done();
    },

    'fields agrega vários campos': function (test) {
      const ops = fields([
        { title: 'A', value: '1', x: 0, y: 10 },
        { title: 'B', value: '2', x: 0, y: 20 },
      ]);
      test.equal(ops.length, 4);
      test.done();
    },
  },

  renderLayout: {
    'Gera operações de linha a partir de specs': function (test) {
      const ops = lines([{ x1: 0, y1: 0, x2: 10, y2: 0 }], 'black');
      test.equal(ops.length, 1);
      test.equal(ops[0].type, 'line');
      test.equal(ops[0].x2, 10);
      test.done();
    },

    'buildReciboGrid retorna coords e ops': function (test) {
      const grid = buildReciboGrid({
        espacoEntreLinhas: 23,
        zeroLinha: 120,
        exibirReciboCompleto: true,
        exibirCip: true,
        cor: 'black',
      });

      test.ok(grid.ops.length > 15);
      test.equal(grid.coords.linha1, 165);
      test.equal(grid.coords.coluna1, 27);
      test.equal(grid.coords.coluna5, 572);
      test.equal(grid.coords.colunaLateralLayout1, 434);
      test.done();
    },

    'buildFichaGrid retorna coords da ficha e linha tracejada': function (test) {
      const recibo = buildReciboGrid({
        espacoEntreLinhas: 23,
        zeroLinha: 120,
        exibirReciboCompleto: true,
        exibirCip: true,
        cor: 'black',
      });
      const ficha = buildFichaGrid({
        espacoEntreLinhas: 23,
        linha7: recibo.coords.linha7,
        exibirCip: true,
        exibirCampoUnidadeBeneficiaria: false,
        cor: 'black',
        tesouraPath: 'fake-tesoura.png',
      });

      test.ok(ficha.ops.length > 20);
      test.equal(ficha.coords.margemDoSegundoBlocoLayout, 26);
      test.ok(ficha.coords.linha212 > ficha.coords.linha21);

      const dashed = ficha.ops.filter(function (op) {
        return op.type === 'line' && op.dash;
      });
      const imagens = ficha.ops.filter(function (op) {
        return op.type === 'image';
      });
      test.equal(dashed.length, 1);
      test.equal(imagens.length, 1);
      test.done();
    },

    'buildFichaConteudo gera ops com barcode e campos': function (test) {
      const banco = {
        getImagem: function () {
          return 'logo.png';
        },
        getNumeroFormatadoComDigito: function () {
          return '237-2';
        },
        getAgenciaECodigoBeneficiario: function () {
          return '1234/56789';
        },
        getCarteiraTexto: function () {
          return '09';
        },
        getImprimirNome: function () {
          return false;
        },
        getNome: function () {
          return 'Bradesco';
        },
        getTitulos: function () {
          return {};
        },
      };

      const content = buildFichaConteudo({
        banco: banco,
        boleto: {
          getLocaisDePagamento: function () {
            return ['Pagável em qualquer banco'];
          },
          getInstrucoes: function () {
            return ['Instrução 1'];
          },
          getNumeroDoDocumentoFormatado: function () {
            return '0001';
          },
          getEspecieDocumento: function () {
            return 'DM';
          },
          getAceiteFormatado: function () {
            return 'N';
          },
          getEspecieMoeda: function () {
            return 'R$';
          },
          getValorFormatadoBRL: function () {
            return 'R$ 10,00';
          },
          getValorDescontosFormatadoBRL: function () {
            return '';
          },
          getValorDeducoesFormatadoBRL: function () {
            return '';
          },
          getValorMoraMultaJurosFormatadoBRL: function () {
            return '';
          },
          getValorCobradoFormatadoBRL: function () {
            return '';
          },
        },
        beneficiario: {
          getIdentificacao: function () {
            return 'Empresa';
          },
          getNossoNumero: function () {
            return '123';
          },
        },
        pagador: {
          getIdentificacao: function () {
            return 'Cliente';
          },
          getEndereco: function () {
            return null;
          },
        },
        datas: {
          getVencimentoFormatado: function () {
            return '01/01/2026';
          },
          getDocumentoFormatado: function () {
            return '01/01/2026';
          },
          getProcessamentoFormatado: function () {
            return '01/01/2026';
          },
        },
        titulos: resolveTitulos(banco),
        codigoDeBarras: '12345678901234567890123456789012345678901234',
        linhaDigitavel: '12345.67890 12345.678901 12345.678901 1 12345678901234',
        exibirCip: true,
        exibirCampoUnidadeBeneficiaria: false,
        margemDoSegundoBloco: 30,
        margemDoSegundoBlocoLayout: 26,
        alturaDoLogotipoDoBanco: 20,
        linha21: 400,
        linha212: 600,
        espacoEntreLinhas: 23,
        diferencaEntreTituloEValor: 10,
        tamanhoDaLinhaDigitavel: 14,
        tamanhoDoCodigoDeBarras: 32,
        tamanhoDaFonteDoTitulo: 8,
        tamanhoDaFonte: 10,
      });

      test.ok(content.ops.length > 20);
      test.ok(
        content.ops.some(function (op) {
          return op.font === 'codigoDeBarras';
        })
      );
      test.equal(content.coords.colunaLateral, 440);
      test.done();
    },

    'buildPixContent gera ops com QR e rect': function (test) {
      const content = buildPixContent({
        pixQrCode: '00020126PIX',
        qrCodeBuffer: Buffer.from('fake'),
        informativos: ['Linha info'],
        titulos: { informativo: 'Informativo' },
        margemDoSegundoBloco: 30,
        tamanhoDaFonte: 10,
      });

      test.ok(content.ops.length >= 6);
      test.ok(
        content.ops.some(function (op) {
          return op.type === 'image';
        })
      );
      test.ok(
        content.ops.some(function (op) {
          return op.type === 'rect' && op.fill === '#DFDFDF';
        })
      );
      test.ok(
        content.ops.some(function (op) {
          return op.type === 'rect' && op.stroke === true;
        })
      );
      test.done();
    },

    'buildCarneFichaContent gera ops com barcode': function (test) {
      const banco = {
        getCarteiraTexto: function () {
          return '09';
        },
        getAgenciaECodigoBeneficiario: function () {
          return '1234/1';
        },
      };
      const content = buildCarneFichaContent({
        banco: banco,
        boleto: {
          getLocaisDePagamento: function () {
            return ['Local'];
          },
          getInstrucoes: function () {
            return ['Inst'];
          },
          getNumeroDoDocumentoFormatado: function () {
            return '1';
          },
          getEspecieDocumento: function () {
            return 'DM';
          },
          getAceiteFormatado: function () {
            return 'N';
          },
          getEspecieMoeda: function () {
            return 'R$';
          },
          getValorFormatadoBRL: function () {
            return 'R$ 1,00';
          },
          getValorDescontosFormatadoBRL: function () {
            return '';
          },
          getValorDeducoesFormatadoBRL: function () {
            return '';
          },
          getValorMoraMultaJurosFormatadoBRL: function () {
            return '';
          },
          getValorCobradoFormatadoBRL: function () {
            return '';
          },
        },
        beneficiario: {
          getIdentificacaoCompleta: function () {
            return 'Emp';
          },
          getNossoNumero: function () {
            return '1';
          },
        },
        pagador: {
          getIdentificacao: function () {
            return 'Cli';
          },
          getEndereco: function () {
            return null;
          },
        },
        datas: {
          getVencimentoFormatado: function () {
            return '01/01/2026';
          },
          getDocumentoFormatado: function () {
            return '01/01/2026';
          },
          getProcessamentoFormatado: function () {
            return '01/01/2026';
          },
        },
        titulos: TITULOS_PADRAO,
        codigoDeBarras: '12345678901234567890123456789012345678901234',
        zeroLinha1: 105,
        Layout2linha1: 123,
        Layout2linha2: 141,
        Layout2linha3: 159,
        Layout2linha4: 177,
        Layout2linhaLateral1: 195,
        Layout2linhaLateral2: 213,
        Layout2linhaLateral3: 231,
        Layout2linhaLateral4: 249,
        Layout2linhaLateral5: 267,
        Layout2linhaLateral6: 303,
        margemDoSegundoBloco: 25,
        margemDoSegundoBlocoLayout: 21,
        tamanhoDasCelulasADireita: 104.5,
        tamanhoDaFonteDoTitulo: 6,
        tamanhoDaFonte: 8,
        tamanhoDaFontes: 10,
        tamanhoDoCodigoDeBarras: 25,
      });

      test.ok(content.ops.length > 20);
      test.ok(
        content.ops.some(function (op) {
          return op.font === 'codigoDeBarras';
        })
      );
      test.equal(content.coords.colunaLateralDireita, 455);
      test.done();
    },

    'buildCarneGrid retorna canhoto, ficha e cortes': function (test) {
      const grid = buildCarneGrid({
        espacoEntreLinhas: 18,
        cor: 'black',
      });

      test.equal(grid.coords.zeroLinha, 105);
      test.equal(grid.coords.camposLaterais, 450);
      test.equal(grid.coords.Layout2linhaLateral5, 267);
      test.equal(grid.coords.Layout2linhaLateral6, 303);
      test.equal(grid.coords.colunaSeparadoraX, 140);

      const dashed = grid.ops.filter(function (op) {
        return op.type === 'line' && op.dash;
      });
      test.equal(dashed.length, 2);
      test.done();
    },

    'renderLayout desenha sem lançar erro': function (test) {
      const calls = [];
      const fakePdf = {
        moveTo: function (x, y) {
          calls.push(['moveTo', x, y]);
          return this;
        },
        lineTo: function (x, y) {
          calls.push(['lineTo', x, y]);
          return this;
        },
        stroke: function (color) {
          calls.push(['stroke', color]);
          return this;
        },
        fill: function (color) {
          calls.push(['fill', color]);
          return this;
        },
        rect: function (x, y, w, h) {
          calls.push(['rect', x, y, w, h]);
          return this;
        },
        dash: function (length, opts) {
          calls.push(['dash', length, opts.space]);
          return this;
        },
        undash: function () {
          calls.push(['undash']);
          return this;
        },
        font: function () {
          return this;
        },
        fontSize: function () {
          return this;
        },
        text: function () {
          return this;
        },
        image: function () {
          return this;
        },
      };

      renderLayout(
        fakePdf,
        [{ type: 'line', x1: 1, y1: 2, x2: 3, y2: 4 }],
        { x: 10, y: 20 },
        { color: 'black' }
      );

      test.deepEqual(calls[0], ['moveTo', 11, 22]);
      test.deepEqual(calls[1], ['lineTo', 13, 24]);
      test.deepEqual(calls[2], ['stroke', 'black']);

      calls.length = 0;
      renderLayout(
        fakePdf,
        [{ type: 'line', x1: 0, y1: 0, x2: 1, y2: 0, dash: true }],
        { x: 0, y: 0 },
        { color: 'black' }
      );
      test.deepEqual(calls[0], ['dash', 3, 5]);
      test.equal(calls[calls.length - 1][0], 'undash');

      calls.length = 0;
      renderLayout(
        fakePdf,
        [{ type: 'rect', x: 1, y: 2, width: 10, height: 20, fill: '#DFDFDF' }],
        { x: 5, y: 5 },
        { color: 'black' }
      );
      test.deepEqual(calls[0], ['rect', 6, 7, 10, 20]);
      test.deepEqual(calls[1], ['fill', '#DFDFDF']);
      test.done();
    },
  },

  personalizado: {
    'interpolarTexto substitui variáveis e usa template padrão': function (test) {
      const out = interpolarTexto(null, {
        pagador: 'José',
        valor: 'R$ 10,00',
        vencimento: '01/01/2026',
      });
      test.ok(out.indexOf('José') !== -1);
      test.ok(out.indexOf('R$ 10,00') !== -1);
      test.ok(out.indexOf('01/01/2026') !== -1);
      test.ok(TEXTO_PADRAO.indexOf('{pagador}') !== -1);

      const custom = interpolarTexto('Doc {numeroDocumento} — {beneficiario}', {
        numeroDocumento: '42',
        beneficiario: 'Empresa',
      });
      test.equal(custom, 'Doc 42 — Empresa');
      test.done();
    },

    'resolveImagem aceita data URL base64': function (test) {
      const tiny =
        'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==';
      const buf = resolveImagem(tiny);
      test.ok(Buffer.isBuffer(buf));
      test.ok(buf.length > 0);
      test.strictEqual(resolveImagem(null), null);
      test.done();
    },

    'getImageSize e scaleImageSize respeitam proporção': function (test) {
      const tiny = Buffer.from(
        'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==',
        'base64'
      );
      const size = getImageSize(tiny);
      test.equal(size.width, 1);
      test.equal(size.height, 1);

      const scaled = scaleImageSize(1024, 202, 555, 120);
      test.ok(scaled.width <= 555);
      test.ok(scaled.height <= 120);
      test.ok(Math.abs(scaled.width / scaled.height - 1024 / 202) < 0.05);
      test.done();
    },

    'buildPersonalizadoCarta retorna imagem, texto e bottomY': function (test) {
      const tiny = Buffer.from(
        'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==',
        'base64'
      );
      const carta = buildPersonalizadoCarta({
        cabecalhoImagem: tiny,
        texto: 'Olá, cliente.',
        left: 30,
        right: 565,
        topY: 20,
        maxImageHeight: 70,
      });
      test.ok(carta.ops.some(function (op) {
        return op.type === 'image';
      }));
      test.ok(carta.ops.some(function (op) {
        return op.type === 'text' && op.text === 'Olá, cliente.';
      }));
      test.ok(carta.coords.bottomY > carta.coords.topY);
      test.ok(!carta.ops.some(function (op) {
        return op.text === 'PAGUE COM PIX';
      }));
      test.done();
    },

    'buildPersonalizadoRodape retorna imagem após barcode': function (test) {
      const rodape = buildPersonalizadoRodape({
        rodapeImagem: Buffer.from([1, 2, 3]),
        texto: 'Rodapé {pagador}',
        left: 20,
        right: 575,
        topY: 650,
        maxImageHeight: 60,
        pageBottom: 830,
      });
      test.ok(
        rodape.ops.some(function (op) {
          return op.type === 'image';
        })
      );
      test.ok(
        rodape.ops.some(function (op) {
          return op.type === 'text' && op.text.indexOf('Rodapé') === 0;
        })
      );
      test.ok(rodape.coords.bottomY > rodape.coords.topY);
      test.done();
    },

    'buildPersonalizadoGrid gera cortes tracejados': function (test) {
      const grid = buildPersonalizadoGrid({
        left: 30,
        right: 565,
        yAposCarta: 120,
        yAposRecibo: 300,
        ocultarRecibo: false,
        cor: 'black',
      });
      const dashed = grid.ops.filter(function (op) {
        return op.type === 'line' && op.dash;
      });
      test.equal(dashed.length, 2);
      test.equal(dashed[0].y1, 120);
      test.equal(dashed[1].y1, 300);

      const semRecibo = buildPersonalizadoGrid({
        yAposCarta: 100,
        ocultarRecibo: true,
        cor: 'black',
      });
      test.equal(
        semRecibo.ops.filter(function (op) {
          return op.type === 'line' && op.dash;
        }).length,
        1
      );
      test.done();
    },

    'buildPersonalizadoReciboGrid e FichaGrid retornam coords': function (test) {
      const recibo = buildPersonalizadoReciboGrid({
        zeroLinha: 150,
        left: 20,
        right: 575,
        cor: 'black',
      });
      test.equal(recibo.coords.headerY, 150);
      test.equal(recibo.coords.row1, 168);
      test.ok(recibo.ops.length > 8);
      test.ok(recibo.coords.bottomY > recibo.coords.row1);

      const ficha = buildPersonalizadoFichaGrid({
        zeroLinha: 320,
        left: 20,
        right: 575,
        cor: 'black',
      });
      test.equal(ficha.coords.headerY, 320);
      test.equal(ficha.coords.colunaLateral, 450);
      test.ok(ficha.coords.r14 > ficha.coords.r1);
      test.ok(ficha.ops.length > 15);
      test.done();
    },

    'buildPersonalizadoRecibo e Ficha geram ops com campos': function (test) {
      const banco = {
        getImagem: function () {
          return 'logo.png';
        },
        getNumeroFormatadoComDigito: function () {
          return '041-8';
        },
        getAgenciaECodigoBeneficiario: function () {
          return '1234/56789';
        },
        getCarteiraTexto: function () {
          return '1';
        },
        getNossoNumeroECodigoDocumento: function () {
          return '00189274';
        },
        getImprimirNome: function () {
          return false;
        },
        getNome: function () {
          return 'Banrisul';
        },
        getTitulos: function () {
          return {};
        },
      };

      const beneficiario = {
        getIdentificacao: function () {
          return 'Empresa';
        },
        getNome: function () {
          return 'Empresa';
        },
        getRegistroNacional: function () {
          return '12345678000199';
        },
        getNossoNumero: function () {
          return '00189274';
        },
        getCarteira: function () {
          return '1';
        },
        getEndereco: function () {
          return null;
        },
      };

      const boleto = {
        getBeneficiario: function () {
          return beneficiario;
        },
        getPagador: function () {
          return {
            getIdentificacao: function () {
              return 'Cliente';
            },
            getEndereco: function () {
              return null;
            },
          };
        },
        getNumeroDoDocumento: function () {
          return '1001';
        },
        getEspecieDocumento: function () {
          return 'DM';
        },
        getAceiteFormatado: function () {
          return 'N';
        },
        getValorFormatadoBRL: function () {
          return 'R$ 150,00';
        },
        getValorDescontosFormatadoBRL: function () {
          return '';
        },
        getValorDeducoesFormatadoBRL: function () {
          return '';
        },
        getValorMoraMultaJurosFormatadoBRL: function () {
          return '';
        },
        getValorAcrescimosFormatadoBRL: function () {
          return '';
        },
        getValorCobradoFormatadoBRL: function () {
          return 'R$ 150,00';
        },
        getInstrucoes: function () {
          return ['Instrução'];
        },
        getLocaisDePagamento: function () {
          return ['Pagável em qualquer banco'];
        },
      };

      const datas = {
        getVencimentoFormatado: function () {
          return '15/04/2024';
        },
        getDocumentoFormatado: function () {
          return '02/03/2024';
        },
        getProcessamentoFormatado: function () {
          return '02/03/2024';
        },
      };

      const titulos = resolveTitulos(banco);
      const linhaDigitavel =
        '04191.23405 00000.189274 00123.456005 7 72670000015000';

      const recibo = buildPersonalizadoRecibo({
        banco: banco,
        boleto: boleto,
        datas: datas,
        titulos: titulos,
        linhaDigitavel: linhaDigitavel,
        zeroLinha: 150,
        left: 20,
        right: 575,
        cor: 'black',
      });
      test.ok(recibo.ops.length > 10);
      test.ok(
        recibo.ops.some(function (op) {
          return op.text === 'Sacador/Avalista';
        })
      );
      test.ok(
        recibo.ops.some(function (op) {
          return op.text === linhaDigitavel;
        })
      );

      const codigo =
        '04197726700000150001234000000189274001234560';
      const codigoPar =
        codigo.length % 2 === 0 ? codigo : codigo + '0';

      const ficha = buildPersonalizadoFicha({
        banco: banco,
        boleto: boleto,
        beneficiario: beneficiario,
        pagador: boleto.getPagador(),
        datas: datas,
        titulos: titulos,
        codigoDeBarras: codigoPar,
        linhaDigitavel: linhaDigitavel,
        zeroLinha: 320,
        left: 20,
        right: 575,
        cor: 'black',
        qrCodeBuffer: Buffer.from([1, 2, 3]),
      });
      test.ok(ficha.ops.length > 20);
      test.ok(
        ficha.ops.some(function (op) {
          return op.font === 'codigoDeBarras';
        })
      );
      test.ok(
        ficha.ops.some(function (op) {
          return (
            op.text === 'Autenticação Mecânica - Ficha de Compensação'
          );
        })
      );
      test.ok(
        ficha.ops.some(function (op) {
          return op.type === 'image' && op.options && op.options.width === 72;
        })
      );
      test.ok(
        ficha.ops.some(function (op) {
          return op.text === 'PIX';
        })
      );
      test.done();
    },
  },
};
