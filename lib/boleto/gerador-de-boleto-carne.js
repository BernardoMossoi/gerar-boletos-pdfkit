'use strict';

const path = require('path');

const utils = require('../utils/utils');
const gerarLinhaDigitavel = require('./gerador-de-linha-digitavel');
const {
  pdfDefaultsBase,
  createPdfDocument,
  finalizePdf,
  renderLayout,
  resolveTitulos,
} = require('../pdf');
const { buildCarneGrid } = require('../pdf/layouts/carne-grid');
const { buildCarneCanhotoContent } = require('../pdf/layouts/carne-canhoto-conteudo');
const { buildCarneFichaContent } = require('../pdf/layouts/carne-ficha-conteudo');

const pdfDefaults = Object.assign({}, pdfDefaultsBase, {
  tamanhoDaFonteDoTitulo: 6,
  tamanhoDaFontes: 10,
  tamanhoDaFonte: 8,
  tamanhoDaLinhaDigitavel: 10,
  tamanhoDoCodigoDeBarras: 25,
  template: path.join(__dirname, '/templates/template.pdf'),
});

class GeradorDeBoletoCarne {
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

      let contador = 1;
      let ajusteYInicial = args.ajusteY; 
      let espacamentoEntreBoletos = 260; 

      for (const [indice, boleto] of boletos.entries()) {
        
        args.ajusteY = ajusteYInicial + (contador - 1) * espacamentoEntreBoletos;
        // DESENHAR LAYOUT

        const banco = boleto.getBanco();
        const pagador = boleto.getPagador();
        const beneficiario = boleto.getBeneficiario();
        const datas = boleto.getDatas();
        const codigoDeBarras =
          boleto.getCodigoBarras() || banco.geraCodigoDeBarrasPara(boleto);
        const ESPACO_ENTRE_LINHAS = 18;
        const titulos = resolveTitulos(banco);
        const margemDoSegundoBloco = 25;
        const margemDoSegundoBlocoLayout = margemDoSegundoBloco - 4;
        const alturaDoLogotipoDoBanco = 15;

        const carneGrid = buildCarneGrid({
          espacoEntreLinhas: ESPACO_ENTRE_LINHAS,
          cor: args.corDoLayout,
        });

        renderLayout(
          pdf,
          carneGrid.ops,
          { x: args.ajusteX, y: args.ajusteY },
          { color: args.corDoLayout }
        );

        const c = carneGrid.coords;

        const linhaDigitavel = boleto.getLinhaDigitavel()
          ? gerarLinhaDigitavel(boleto.getLinhaDigitavel())
          : gerarLinhaDigitavel(codigoDeBarras, banco);

        const canhotoContent = buildCarneCanhotoContent({
          banco,
          boleto,
          beneficiario,
          pagador,
          datas,
          titulos,
            linhaDigitavel,
          zeroLinha: c.zeroLinha,
          zeroLinha1: c.zeroLinha1,
          linha1: c.linha1,
          linha2: c.linha2,
          linha3: c.linha3,
          linha4: c.linha4,
          linha5: c.linha5,
          linha6: c.linha6,
          linha7: c.linha7,
          linha8: c.linha8,
          linha9: c.linha9,
          linha10: c.linha10,
          margemDoSegundoBlocoLayout,
          alturaDoLogotipoDoBanco,
          tamanhoDaLinhaDigitavel: args.tamanhoDaLinhaDigitavel,
          tamanhoDaFonteDoTitulo: args.tamanhoDaFonteDoTitulo,
          tamanhoDaFonte: args.tamanhoDaFonte,
          tamanhoDaFontes: args.tamanhoDaFontes,
        });

        renderLayout(
          pdf,
          canhotoContent.ops,
          { x: args.ajusteX, y: args.ajusteY },
          { color: args.corDoLayout }
        );

        const fichaContent = buildCarneFichaContent({
          banco,
          boleto,
          beneficiario,
          pagador,
          datas,
          titulos,
          codigoDeBarras,
          zeroLinha1: c.zeroLinha1,
          Layout2linha1: c.Layout2linha1,
          Layout2linha2: c.Layout2linha2,
          Layout2linha3: c.Layout2linha3,
          Layout2linha4: c.Layout2linha4,
          Layout2linhaLateral1: c.Layout2linhaLateral1,
          Layout2linhaLateral2: c.Layout2linhaLateral2,
          Layout2linhaLateral3: c.Layout2linhaLateral3,
          Layout2linhaLateral4: c.Layout2linhaLateral4,
          Layout2linhaLateral5: c.Layout2linhaLateral5,
          Layout2linhaLateral6: c.Layout2linhaLateral6,
          margemDoSegundoBloco,
          margemDoSegundoBlocoLayout,
          tamanhoDasCelulasADireita: canhotoContent.coords.tamanhoDasCelulasADireita,
          tamanhoDaFonteDoTitulo: args.tamanhoDaFonteDoTitulo,
          tamanhoDaFonte: args.tamanhoDaFonte,
          tamanhoDaFontes: args.tamanhoDaFontes,
          tamanhoDoCodigoDeBarras: args.tamanhoDoCodigoDeBarras,
        });

        renderLayout(
          pdf,
          fichaContent.ops,
          { x: args.ajusteX, y: args.ajusteY },
          { color: args.corDoLayout }
          );

        informacoesPersonalizadas(
          pdf,
          args.ajusteX + margemDoSegundoBlocoLayout,
          args.ajusteY +
            c.Layout2linhaLateral6 +
            args.tamanhoDoCodigoDeBarras +
            10
        );

        if (contador === 3 && indice < boletos.length - 1) {
          pdf.addPage(); 
          pdf.undash();
          contador = 1; 
          args.ajusteY = ajusteYInicial;
        } else {
          pdf.undash();
          contador++;
        }

        args.ajusteY = ajusteYInicial;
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

module.exports = GeradorDeBoletoCarne;
