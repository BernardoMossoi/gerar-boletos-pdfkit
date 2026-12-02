'use strict';

/**
 * Codifica dígitos para a fonte Interleaved 2 of 5 (Code25I.ttf)
 * usada no código de barras do boleto.
 */
function i25(text) {
  const digits = String(text || '');
  if (!digits || digits.length % 2 !== 0) {
    throw new Error('Código I25 exige quantidade par de dígitos');
  }

  const start = String.fromCharCode(201);
  const stop = String.fromCharCode(202);

  return (
    digits.match(/.{2}/g).reduce(function (acc, part) {
      const value = parseInt(part, 10);
      let ascii;

      if (value >= 0 && value <= 93) {
        ascii = value + 33;
      } else if (value >= 94 && value <= 99) {
        ascii = value + 101;
      } else {
        throw new Error('Par inválido para I25: ' + part);
      }

      return acc + String.fromCharCode(ascii);
    }, start) + stop
  );
}

module.exports = { i25 };
