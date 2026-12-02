'use strict';

function formatCpfCnpj(cpfCnpj) {
  if (!cpfCnpj) {
    return false;
  }

  const digits = String(cpfCnpj).replace(/\D/g, '');

  if (digits.length === 11) {
    return digits.replace(/(\d{3})(\d{3})(\d{3})(\d{2})/, '$1.$2.$3-$4');
  }

  if (digits.length === 14) {
    return digits.replace(
      /(\d{2})(\d{3})(\d{3})(\d{4})(\d{2})/,
      '$1.$2.$3/$4-$5'
    );
  }

  return false;
}

module.exports = { formatCpfCnpj };
