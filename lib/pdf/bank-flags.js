'use strict';

/**
 * Invoca método do banco de forma segura.
 * Aceita método (preferencial) ou propriedade booleana legada.
 */
function callBankMethod(banco, methodName, defaultValue) {
  if (!banco) {
    return defaultValue;
  }

  const value = banco[methodName];

  if (typeof value === 'function') {
    return value.call(banco);
  }

  if (typeof value === 'boolean' || typeof value === 'string') {
    return value;
  }

  return defaultValue;
}

/**
 * COMPAT_LAYOUT_LEGADO: os geradores antigos faziam
 * `if (banco.exibirReciboDoPagadorCompleto)` sem chamar a função,
 * então a referência era sempre truthy e o layout "completo" + CIP
 * saía para todos os bancos (incluindo Itaú/Sicoob que retornam false).
 *
 * Mantemos esse comportamento até existirem golden PDFs; depois
 * basta setar false para honrar o contrato de cada banco.
 */
const COMPAT_LAYOUT_LEGADO = true;

function exibirReciboDoPagadorCompleto(banco) {
  if (COMPAT_LAYOUT_LEGADO) {
    return true;
  }
  return Boolean(callBankMethod(banco, 'exibirReciboDoPagadorCompleto', true));
}

function exibirCampoCip(banco) {
  if (COMPAT_LAYOUT_LEGADO) {
    return true;
  }
  return Boolean(callBankMethod(banco, 'exibirCampoCip', false));
}

function deveImprimirNome(banco) {
  return Boolean(callBankMethod(banco, 'getImprimirNome', false));
}

function getNomeBanco(banco) {
  return callBankMethod(banco, 'getNome', '') || '';
}

module.exports = {
  COMPAT_LAYOUT_LEGADO,
  callBankMethod,
  exibirReciboDoPagadorCompleto,
  exibirCampoCip,
  deveImprimirNome,
  getNomeBanco,
};
