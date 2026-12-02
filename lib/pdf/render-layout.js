'use strict';

/**
 * Motor declarativo de layout sobre PDFKit.
 *
 * Operações suportadas:
 * - { type: 'line', x1, y1, x2, y2, color?, dash? }
 * - { type: 'text', text, x, y, font?, size?, fillColor?, options? }
 * - { type: 'image', path, x, y, options? }
 * - { type: 'rect', x, y, width, height, fill?, color?, stroke? }
 * - { type: 'font', name, size? }
 *
 * dash: true | { length, space }
 * Coordenadas são relativas a origin { x, y } (default 0,0).
 */
function renderLayout(pdf, operations, origin, defaults) {
  const ox = (origin && origin.x) || 0;
  const oy = (origin && origin.y) || 0;
  const colorPadrao = (defaults && defaults.color) || 'black';
  const ops = operations || [];

  for (let i = 0; i < ops.length; i++) {
    const op = ops[i];
    if (!op || !op.type) {
      continue;
    }

    switch (op.type) {
      case 'line': {
        const usarDash = Boolean(op.dash);
        if (usarDash) {
          const dash = op.dash === true ? { length: 3, space: 5 } : op.dash;
          pdf.dash(dash.length || 3, { space: dash.space || 5 });
        }

        pdf
          .moveTo(ox + op.x1, oy + op.y1)
          .lineTo(ox + op.x2, oy + op.y2)
          .stroke(op.color || colorPadrao);

        if (usarDash && typeof pdf.undash === 'function') {
          pdf.undash();
        }
        break;
      }

      case 'font':
        if (op.name) {
          pdf.font(op.name);
        }
        if (op.size) {
          pdf.fontSize(op.size);
        }
        break;

      case 'text': {
        if (op.fillColor) {
          pdf.fillColor(op.fillColor);
        }
        if (op.font) {
          pdf.font(op.font);
        }
        if (op.size) {
          pdf.fontSize(op.size);
        }
        pdf.text(
          op.text == null ? '' : String(op.text),
          ox + op.x,
          oy + op.y,
          op.options || {}
        );
        break;
      }

      case 'image':
        if (op.path) {
          pdf.image(op.path, ox + op.x, oy + op.y, op.options || {});
        }
        break;

      case 'rect': {
        const rect = pdf.rect(ox + op.x, oy + op.y, op.width, op.height);
        if (op.fill) {
          rect.fill(op.fill);
        } else if (op.stroke !== false) {
          if (typeof pdf.undash === 'function') {
            pdf.undash();
          }
          rect.stroke(op.color || colorPadrao);
        }
        break;
      }

      default:
        break;
    }
  }

  return pdf;
}

/**
 * Atalho para construir linhas horizontais/verticais em lote.
 */
function lines(specs, color) {
  return (specs || []).map(function (s) {
    const op = {
      type: 'line',
      x1: s.x1,
      y1: s.y1,
      x2: s.x2,
      y2: s.y2,
      color: s.color || color,
    };
    if (s.dash) {
      op.dash = s.dash;
    }
    return op;
  });
}

module.exports = {
  renderLayout,
  lines,
};
