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

/**
 * Lê largura/altura de PNG ou JPEG (Buffer ou path).
 * Retorna null se não conseguir detectar.
 */
function getImageSize(entrada) {
  let buf = entrada;
  if (typeof entrada === 'string') {
    if (!fs.existsSync(entrada)) {
      return null;
    }
    buf = fs.readFileSync(entrada);
  }
  if (!Buffer.isBuffer(buf) || buf.length < 24) {
    return null;
  }

  // PNG
  if (
    buf[0] === 0x89 &&
    buf[1] === 0x50 &&
    buf[2] === 0x4e &&
    buf[3] === 0x47
  ) {
    return {
      width: buf.readUInt32BE(16),
      height: buf.readUInt32BE(20),
    };
  }

  // JPEG
  if (buf[0] === 0xff && buf[1] === 0xd8) {
    let i = 2;
    while (i < buf.length - 8) {
      if (buf[i] !== 0xff) {
        i += 1;
        continue;
      }
      const marker = buf[i + 1];
      if (marker === 0xc0 || marker === 0xc1 || marker === 0xc2) {
        return {
          height: buf.readUInt16BE(i + 5),
          width: buf.readUInt16BE(i + 7),
        };
      }
      const segLen = buf.readUInt16BE(i + 2);
      i += 2 + segLen;
    }
  }

  return null;
}

/**
 * Escala preservando proporção dentro de maxWidth x maxHeight.
 */
function scaleImageSize(imgWidth, imgHeight, maxWidth, maxHeight) {
  const maxW = maxWidth > 0 ? maxWidth : 555;
  const maxH = maxHeight > 0 ? maxHeight : 120;

  if (!imgWidth || !imgHeight) {
    return { width: maxW, height: Math.min(maxH, 70) };
  }

  let width = maxW;
  let height = (maxW * imgHeight) / imgWidth;

  if (height > maxH) {
    height = maxH;
    width = (maxH * imgWidth) / imgHeight;
  }

  return { width: width, height: height };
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
  getImageSize,
  scaleImageSize,
  interpolarTexto,
  variaveisDoBoleto,
};
