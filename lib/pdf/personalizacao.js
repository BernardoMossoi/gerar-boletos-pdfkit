'use strict';

const fs = require('fs');
const path = require('path');

const TEXTO_PADRAO =
  'Olá, {pagador}.\nAbaixo, segue o boleto com o valor de {valor}, cujo vencimento está previsto para {vencimento}.';

const MARCA_DAGUA_PADRAO = path.join(__dirname, 'assets', 'marca-dagua.png');

/**
 * Converte Buffer | caminho | dataURL/base64 em Buffer ou path utilizável pelo PDFKit.
 * Retorna null se inválido / inexistente.
 */
function resolveImagem(entrada) {
  if (entrada == null || entrada === '') {
    return null;
  }

  if (Buffer.isBuffer(entrada)) {
    return entrada.length ? entrada : null;
  }

  if (typeof entrada !== 'string') {
    return null;
  }

  const trimmed = entrada.trim();

  if (/^data:image\/[a-zA-Z0-9+.-]+;base64,/.test(trimmed)) {
    const b64 = trimmed.replace(/^data:image\/[a-zA-Z0-9+.-]+;base64,/, '');
    const buf = Buffer.from(b64, 'base64');
    return buf.length ? buf : null;
  }

  // base64 puro (sem data URL)
  if (/^[A-Za-z0-9+/=\r\n]+$/.test(trimmed) && trimmed.length > 200) {
    try {
      const buf = Buffer.from(trimmed.replace(/\s/g, ''), 'base64');
      if (buf.length > 32) {
        return buf;
      }
    } catch (e) {
      // continua tentando como path
    }
  }

  if (fs.existsSync(trimmed)) {
    return trimmed;
  }

  return null;
}

function resolveMarcaDagua(entrada) {
  const fromOpt = resolveImagem(entrada);
  if (fromOpt) {
    return fromOpt;
  }
  if (fs.existsSync(MARCA_DAGUA_PADRAO)) {
    return MARCA_DAGUA_PADRAO;
  }
  return null;
}

function interpolarTexto(template, vars) {
  const src = template == null || template === '' ? TEXTO_PADRAO : String(template);
  const mapa = vars || {};
  return src.replace(/\{(\w+)\}/g, function (match, key) {
    return mapa[key] != null ? String(mapa[key]) : match;
  });
}

function variaveisDoBoleto(boleto) {
  const pagador = boleto.getPagador();
  const beneficiario = boleto.getBeneficiario();
  const datas = boleto.getDatas();

  return {
    pagador: pagador && pagador.getNome ? pagador.getNome() : '',
    valor: boleto.getValorFormatadoBRL
      ? boleto.getValorFormatadoBRL()
      : '',
    vencimento: datas && datas.getVencimentoFormatado
      ? datas.getVencimentoFormatado()
      : '',
    numeroDocumento: boleto.getNumeroDoDocumento
      ? boleto.getNumeroDoDocumento()
      : '',
    beneficiario:
      beneficiario && beneficiario.getNome ? beneficiario.getNome() : '',
  };
}

module.exports = {
  TEXTO_PADRAO,
  MARCA_DAGUA_PADRAO,
  resolveImagem,
  resolveMarcaDagua,
  interpolarTexto,
  variaveisDoBoleto,
};
