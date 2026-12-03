'use strict';

const path = require('path');

const utils = require('../utils/utils');
const gerarLinhaDigitavel = require('./gerador-de-linha-digitavel');
const {
  generateQRCode,
  pdfDefaultsBase,
  createPdfDocument,
  finalizePdf,
  renderLayout,
  resolveTitulos,
} = require('../pdf');
const {
  resolveImagem,
  resolveMarcaDagua,
  interpolarTexto,
  variaveisDoBoleto,
} = require('../pdf/personalizacao');
const { buildPersonalizadoCarta } = require('../pdf/layouts/personalizado-carta');
const { buildPersonalizadoGrid } = require('../pdf/layouts/personalizado-grid');
const { buildPersonalizadoRecibo } = require('../pdf/layouts/personalizado-recibo');
const { buildPersonalizadoFicha } = require('../pdf/layouts/personalizado-ficha');
const { buildPersonalizadoRodape } = require('../pdf/layouts/personalizado-rodape');

const A4_WIDTH = 595.28;
const A4_HEIGHT = 841.89;

const pdfDefaults = Object.assign({}, pdfDefaultsBase, {
  ajusteY: 0,
  ajusteX: 0,
  alturaDaPagina: A4_WIDTH,
  larguraDaPagina: A4_HEIGHT,
  tamanhoDaFonteDoTitulo: 6,
  tamanhoDaFonte: 8,
  tamanhoDaLinhaDigitavel: 10,
  tamanhoDoCodigoDeBarras: 32,
  template: path.join(__dirname, '/templates/template.pdf'),
});

const LEFT = 20;
const RIGHT = 575;

class GeradorDeBoletoPersonalizado {
  constructor(boletos) {
    if (!Array.isArray(boletos)) {
      boletos = [boletos];
    }
    this._boletos = boletos;
  }

  gerarPDF(args) {
    return new Promise(async (resolve) => {
      if (typeof args === 'function') {
        args = pdfDefaults;
      }

      args = utils.merge(pdfDefaults, args);

      const boletos = this._boletos;
      const pdf = createPdfDocument(args);
      const personalizacaoGlobal = args.personalizacao || {};

      for (const [indice, boleto] of boletos.entries()) {
        if (indice > 0) {
          pdf.addPage();
        }

        const banco = boleto.getBanco();
        const pagador = boleto.getPagador();
        const beneficiario = boleto.getBeneficiario();
        const datas = boleto.getDatas();
        const titulos = resolveTitulos(banco);
        const codigoDeBarras =
          boleto.getCodigoBarras() || banco.geraCodigoDeBarrasPara(boleto);
        const linhaDigitavel = boleto.getLinhaDigitavel()
          ? gerarLinhaDigitavel(boleto.getLinhaDigitavel())
          : gerarLinhaDigitavel(codigoDeBarras, banco);

        const personalizacao = Object.assign(
          {},
          personalizacaoGlobal,
          boleto._personalizacao || {}
        );

        const cabecalhoImagem = resolveImagem(personalizacao.cabecalhoImagem);
        const rodapeImagem = resolveImagem(personalizacao.rodapeImagem);
        const marcaDagua = resolveMarcaDagua(personalizacao.marcaDagua);
        const ocultarRecibo = Boolean(personalizacao.ocultarRecibo);
        const varsBoleto = variaveisDoBoleto(boleto);
        const textoCarta = interpolarTexto(personalizacao.texto, varsBoleto);
        const textoRodape = personalizacao.textoRodape
          ? interpolarTexto(personalizacao.textoRodape, varsBoleto)
          : null;

        if (marcaDagua) {
          try {
            pdf.image(marcaDagua, 80, 200, {
              fit: [A4_WIDTH - 160, 400],
              align: 'center',
              valign: 'center',
            });
          } catch (e) {
            // ignora marca d'água inválida
          }
        }

        let qrCodeBuffer = null;
        if (boleto.getQrCode()) {
          const qrCodeBase64 = await generateQRCode(boleto.getQrCode());
          if (qrCodeBase64) {
            qrCodeBuffer = Buffer.from(
              qrCodeBase64.replace(/^data:image\/png;base64,/, ''),
              'base64'
            );
          }
        }

        const carta = buildPersonalizadoCarta({
          cabecalhoImagem: cabecalhoImagem,
          texto: textoCarta,
          left: LEFT,
          right: RIGHT,
          topY: 18,
          maxImageHeight: 120,
          tamanhoFonteTexto: args.tamanhoDaFonte + 1,
        });

        renderLayout(
          pdf,
          carta.ops,
          { x: args.ajusteX, y: args.ajusteY },
          { color: args.corDoLayout }
        );

        const yCorte1 = carta.coords.bottomY + 4;
        let yAposRecibo = null;
        let zeroLinhaFicha = yCorte1 + 14;

        if (!ocultarRecibo) {
          const recibo = buildPersonalizadoRecibo({
            banco: banco,
            boleto: boleto,
            datas: datas,
            titulos: titulos,
            linhaDigitavel: linhaDigitavel,
            zeroLinha: yCorte1 + 14,
            left: LEFT,
            right: RIGHT,
            cor: args.corDoLayout,
            tamanhoDaFonteDoTitulo: args.tamanhoDaFonteDoTitulo,
            tamanhoDaFonte: args.tamanhoDaFonte,
            tamanhoDaLinhaDigitavel: args.tamanhoDaLinhaDigitavel,
          });

          renderLayout(
            pdf,
            recibo.ops,
            { x: args.ajusteX, y: args.ajusteY },
            { color: args.corDoLayout }
          );

          yAposRecibo = recibo.coords.bottomY + 8;
          zeroLinhaFicha = yAposRecibo + 14;
        }

        const cortes = buildPersonalizadoGrid({
          left: LEFT,
          right: RIGHT,
          yAposCarta: yCorte1,
          yAposRecibo: yAposRecibo,
          ocultarRecibo: ocultarRecibo,
          cor: args.corDoLayout,
        });

        renderLayout(
          pdf,
          cortes.ops,
          { x: args.ajusteX, y: args.ajusteY },
          { color: args.corDoLayout }
        );

        const ficha = buildPersonalizadoFicha({
          banco: banco,
          boleto: boleto,
          beneficiario: beneficiario,
          pagador: pagador,
          datas: datas,
          titulos: titulos,
          codigoDeBarras: codigoDeBarras,
          linhaDigitavel: linhaDigitavel,
          zeroLinha: zeroLinhaFicha,
          left: LEFT,
          right: RIGHT,
          cor: args.corDoLayout,
          tamanhoDaFonteDoTitulo: args.tamanhoDaFonteDoTitulo,
          tamanhoDaFonte: args.tamanhoDaFonte,
          tamanhoDaLinhaDigitavel: args.tamanhoDaLinhaDigitavel,
          tamanhoDoCodigoDeBarras: args.tamanhoDoCodigoDeBarras,
          qrCodeBuffer: qrCodeBuffer,
        });

        renderLayout(
          pdf,
          ficha.ops,
          { x: args.ajusteX, y: args.ajusteY },
          { color: args.corDoLayout }
        );

        if (rodapeImagem || textoRodape) {
          const yAposBarcode =
            (ficha.coords.r14 || ficha.coords.bottomY) +
            16 +
            args.tamanhoDoCodigoDeBarras +
            8;

          const rodape = buildPersonalizadoRodape({
            rodapeImagem: rodapeImagem,
            texto: textoRodape,
            left: LEFT,
            right: RIGHT,
            topY: yAposBarcode,
            maxImageHeight: 70,
            pageBottom: A4_HEIGHT - 12,
            tamanhoFonteTexto: args.tamanhoDaFonte,
          });

          renderLayout(
            pdf,
            rodape.ops,
            { x: args.ajusteX, y: args.ajusteY },
            { color: args.corDoLayout }
          );
        }
      }

      return finalizePdf(pdf, args).then(resolve);
    });
  }
}

module.exports = GeradorDeBoletoPersonalizado;
