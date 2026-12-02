'use strict';

const { callBankMethod } = require('./bank-flags');

const TITULOS_PADRAO = {
  instrucoes: 'Instruções',
  informativo: 'INFORMATIVO',
  dataDocumento: 'Data Documento',
  nomeDoPagador: 'Nome do Cliente',
  agenciaECodigoDoBeneficiario: 'Agência / Código do Beneficiário',
  nossoNumero: 'Nosso Número',
  especie: 'Espécie',
  especieDoDocumento: 'Espécie Doc.',
  quantidade: 'Quantidade',
  numeroDoDocumento: 'Nº do Documento',
  dataDeProcessamento: 'Data Processamento',
  valorDoDocumento: 'Valor do Documento',
  valor: 'Valor',
  carteira: 'Carteira',
  moraMulta: '(+) Mora / Multa / Juros',
  localDoPagamento: 'Local do Pagamento',
  igualDoValorDoDocumento: '(=) ',
};

/**
 * Mescla títulos padrão com overrides do banco (getTitulos()).
 */
function resolveTitulos(banco) {
  const custom =
    callBankMethod(banco, 'getTitulos', null) ||
    (banco && banco.titulos) ||
    {};

  const merged = {};
  Object.keys(TITULOS_PADRAO).forEach(function (key) {
    merged[key] = TITULOS_PADRAO[key];
  });
  Object.keys(custom).forEach(function (key) {
    merged[key] = custom[key];
  });
  return merged;
}

module.exports = {
  TITULOS_PADRAO,
  resolveTitulos,
};
