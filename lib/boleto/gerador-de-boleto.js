'use strict';

const path = require('path');

const utils = require('../utils/utils');
const gerarLinhaDigitavel = require('./gerador-de-linha-digitavel');
const {
  generateQRCode,
  bankFlags,
  pdfDefaultsBase,
  createPdfDocument,
  finalizePdf,
  renderLayout,
  resolveTitulos,
} = require('../pdf');
const { buildReciboGrid } = require('../pdf/layouts/boleto-recibo-grid');
const { buildFichaGrid } = require('../pdf/layouts/boleto-ficha-grid');
const { buildReciboHeaderContent } = require('../pdf/layouts/boleto-recibo-header');
const { buildReciboCamposContent } = require('../pdf/layouts/boleto-recibo-campos');
const { buildFichaConteudo } = require('../pdf/layouts/boleto-ficha-conteudo');
const { buildPixContent } = require('../pdf/layouts/boleto-pix-conteudo');

const pdfDefaults = Object.assign({}, pdfDefaultsBase, {
  tamanhoDaFonteDoTitulo: 8,
  tamanhoDaFonte: 10,
  tamanhoDaLinhaDigitavel: 14,
  tamanhoDoCodigoDeBarras: 32,
  template: path.join(__dirname, '/templates/template.pdf'),
});

class GeradorDeBoleto {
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
      const informacoesPersonalizadas = args.informacoesPersonalizadas;
      const pdf = createPdfDocument(args);

      for (const [indice, boleto] of boletos.entries()) {
        const banco = boleto.getBanco();
        const pagador = boleto.getPagador();
        const beneficiario = boleto.getBeneficiario();
        const datas = boleto.getDatas();
        const titulos = resolveTitulos(banco);
        const exibirReciboCompleto = bankFlags.exibirReciboDoPagadorCompleto(banco);
        const exibirCip = bankFlags.exibirCampoCip(banco);
        const ESPACO_ENTRE_LINHAS = 23;
        const zeroLinha = boleto.getQrCode() ? 190 : 120;

        const reciboGrid = buildReciboGrid({
          espacoEntreLinhas: ESPACO_ENTRE_LINHAS,
          zeroLinha,
          exibirReciboCompleto,
          exibirCip,
          cor: args.corDoLayout,
        });

        renderLayout(
          pdf,
          reciboGrid.ops,
          { x: args.ajusteX, y: args.ajusteY },
          { color: args.corDoLayout }
        );

        const fichaGrid = buildFichaGrid({
          espacoEntreLinhas: ESPACO_ENTRE_LINHAS,
          linha7: reciboGrid.coords.linha7,
          exibirCip,
          exibirCampoUnidadeBeneficiaria: args.exibirCampoUnidadeBeneficiaria,
          cor: args.corDoLayout,
        });

        renderLayout(
          pdf,
          fichaGrid.ops,
          { x: args.ajusteX, y: args.ajusteY },
          { color: args.corDoLayout }
        );

        const {
          margemDoSegundoBloco,
          margemDoSegundoBlocoLayout,
          alturaDoLogotipoDoBanco,
          linha21,
          linha212,
        } = fichaGrid.coords;

        if (args.creditos) {
          pdf
            .font('italico')
            .fontSize(8)
            .text(args.creditos, args.ajusteX + 3, args.ajusteY + 90, {
              width: 560,
              align: 'center',
            });
        }

        if (boleto.getQrCode()) {
          const pixQrCode = boleto.getQrCode();
          const qrCodeBase64 = await generateQRCode(pixQrCode);
          const qrCodeBuffer = qrCodeBase64
            ? Buffer.from(
            qrCodeBase64.replace(/^data:image\/png;base64,/, ''),
            'base64'
              )
            : null;

          const pixContent = buildPixContent({
            pixQrCode,
            qrCodeBuffer,
            informativos: boleto.getInformativo(),
            titulos,
            margemDoSegundoBloco,
            tamanhoDaFonte: args.tamanhoDaFonte,
          });

          renderLayout(
            pdf,
            pixContent.ops,
            { x: args.ajusteX, y: args.ajusteY },
            { color: args.corDoLayout }
          );
        }

        const reciboHeader = buildReciboHeaderContent({
          banco,
          boleto,
          datas,
          titulos,
          margemDoSegundoBloco,
          margemDoSegundoBlocoLayout,
          alturaDoLogotipoDoBanco,
          linha1: reciboGrid.coords.linha1,
          linha2: reciboGrid.coords.linha2,
          espacoEntreLinhas: ESPACO_ENTRE_LINHAS,
          tamanhoDaLinhaDigitavel: args.tamanhoDaLinhaDigitavel,
          tamanhoDaFonteDoTitulo: args.tamanhoDaFonteDoTitulo,
          tamanhoDaFonte: args.tamanhoDaFonte,
        });

        renderLayout(
          pdf,
          reciboHeader.ops,
          { x: args.ajusteX, y: args.ajusteY },
          { color: args.corDoLayout }
        );

        const {
          colunaLateral,
          tamanhoDasCelulasADireita,
          quartaLinha1,
          diferencaEntreTituloEValor,
        } = reciboHeader.coords;

        const reciboCampos = buildReciboCamposContent({
          banco,
          boleto,
          beneficiario,
          pagador,
          datas,
          titulos,
          exibirCip,
          exibirCampoUnidadeBeneficiaria: args.exibirCampoUnidadeBeneficiaria,
          margemDoSegundoBloco,
          colunaLateral,
          tamanhoDasCelulasADireita,
          quartaLinha1,
          espacoEntreLinhas: ESPACO_ENTRE_LINHAS,
          diferencaEntreTituloEValor,
          tamanhoDaFonteDoTitulo: args.tamanhoDaFonteDoTitulo,
          tamanhoDaFonte: args.tamanhoDaFonte,
        });

        renderLayout(
          pdf,
          reciboCampos.ops,
          { x: args.ajusteX, y: args.ajusteY },
          { color: args.corDoLayout }
        );

        const codigoDeBarras =
          boleto.getCodigoBarras() || banco.geraCodigoDeBarrasPara(boleto);
        const linhaDigitavel = boleto.getLinhaDigitavel()
          ? gerarLinhaDigitavel(boleto.getLinhaDigitavel())
          : gerarLinhaDigitavel(codigoDeBarras, banco);

        const fichaConteudo = buildFichaConteudo({
          banco,
          boleto,
          beneficiario,
          pagador,
          datas,
          titulos,
          codigoDeBarras,
            linhaDigitavel,
          exibirCip,
          exibirCampoUnidadeBeneficiaria: args.exibirCampoUnidadeBeneficiaria,
          margemDoSegundoBloco,
          margemDoSegundoBlocoLayout,
          alturaDoLogotipoDoBanco,
          linha21,
          linha212,
          espacoEntreLinhas: ESPACO_ENTRE_LINHAS,
          diferencaEntreTituloEValor,
          tamanhoDaLinhaDigitavel: args.tamanhoDaLinhaDigitavel,
          tamanhoDoCodigoDeBarras: args.tamanhoDoCodigoDeBarras,
          tamanhoDaFonteDoTitulo: args.tamanhoDaFonteDoTitulo,
          tamanhoDaFonte: args.tamanhoDaFonte,
        });

        renderLayout(
          pdf,
          fichaConteudo.ops,
          { x: args.ajusteX, y: args.ajusteY },
          { color: args.corDoLayout }
          );

        informacoesPersonalizadas(
          pdf,
          args.ajusteX + margemDoSegundoBlocoLayout,
          args.ajusteY + linha212 + args.tamanhoDoCodigoDeBarras + 10
        );

        if (indice < boletos.length - 1) {
          pdf.addPage();
        }
      }

      finalizePdf(pdf, args).then(resolve);
    });
  }

  gerarLinhaDigitavel() {
    return new Promise((resolve) => {
      const boletos = this._boletos;
      const linhaDigitavel = [];
      boletos.forEach((boleto, indice) => {
        const banco = boleto.getBanco();
        const numeroDocumento = boleto.getNumeroDoDocumentoFormatado();
        const linha = gerarLinhaDigitavel(
          banco.geraCodigoDeBarrasPara(boleto),
          banco
        );
        if (indice <= boletos.length - 1) {
          linhaDigitavel.push({ linha, numeroDocumento });
        }
      });
      resolve(linhaDigitavel);
    });
  }
}

module.exports = GeradorDeBoleto;
