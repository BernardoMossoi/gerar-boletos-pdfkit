'use strict';

/**
 * Cria ops de texto para um campo (título + valor).
 *
 * opts:
 * - title, value
 * - x, y (valor)
 * - titleY (opcional; default y - titleOffset)
 * - titleOffset (default 10)
 * - titleFont / valueFont
 * - titleSize / valueSize
 * - width
 * - titleAlign / valueAlign
 * - titleOptions / valueOptions (override completo das options do pdf.text)
 */
function field(opts) {
  const o = opts || {};
  const ops = [];
  const width = o.width;
  const titleY =
    o.titleY != null ? o.titleY : o.y - (o.titleOffset != null ? o.titleOffset : 10);

  if (o.title != null) {
    ops.push({
      type: 'text',
      text: o.title,
      x: o.x,
      y: titleY,
      font: o.titleFont || 'negrito',
      size: o.titleSize,
      options: o.titleOptions || {
        lineBreak: false,
        width: width,
        align: o.titleAlign || 'left',
      },
    });
  }

  if (o.value != null) {
    ops.push({
      type: 'text',
      text: o.value,
      x: o.x,
      y: o.y,
      font: o.valueFont || 'normal',
      size: o.valueSize,
      options: o.valueOptions || {
        lineBreak: false,
        width: width,
        align: o.valueAlign || 'left',
      },
    });
  }

  return ops;
}

function fields(list) {
  const ops = [];
  (list || []).forEach(function (item) {
    Array.prototype.push.apply(ops, field(item));
  });
  return ops;
}

module.exports = {
  field,
  fields,
};
