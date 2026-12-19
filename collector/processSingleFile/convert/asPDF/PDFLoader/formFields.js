/**
 * Values typed into a PDF form live in its form fields (AcroForm widget
 * annotations), not in the page's text, so getTextContent() never returns
 * them. These helpers read the filled-in values from page.getAnnotations()
 * and put each one into the page text where its field sits.
 */

/**
 * Decodes a PDF text string that pdf.js passes through undecoded (choice
 * field values and options): UTF-16BE or UTF-8 with a byte order mark.
 * Other strings are returned as they are.
 * @param {*} value
 * @returns {*}
 */
function pdfText(value) {
  if (typeof value !== "string") return value;
  if (value.startsWith("\xFE\xFF")) {
    return Buffer.from(value.slice(2), "latin1").swap16().toString("utf16le");
  }
  if (value.startsWith("\xEF\xBB\xBF")) {
    return Buffer.from(value.slice(3), "latin1").toString("utf8");
  }
  return value;
}

/**
 * The value a widget shows, or null when it shows none.
 * A selected checkbox or radio button gives "[x]"; unselected ones give
 * nothing, so blank forms keep their text unchanged.
 * @param {Object} annotation - one entry of page.getAnnotations()
 * @returns {string|null}
 */
function widgetValue(annotation) {
  if (annotation?.subtype !== "Widget") return null;
  const { fieldType, fieldValue } = annotation;

  if (fieldType === "Tx") {
    return typeof fieldValue === "string" && fieldValue.trim()
      ? fieldValue.trim()
      : null;
  }

  if (fieldType === "Ch") {
    const options = annotation.options || [];
    const values = (Array.isArray(fieldValue) ? fieldValue : [fieldValue])
      .map(pdfText)
      .filter((value) => typeof value === "string" && value.trim())
      .map(
        (value) =>
          pdfText(
            options.find((option) => pdfText(option.exportValue) === value)
              ?.displayValue
          ) || value
      );
    return values.length ? values.join(", ") : null;
  }

  if (fieldType === "Btn" && typeof fieldValue === "string") {
    if (annotation.radioButton) {
      return fieldValue === annotation.buttonValue ? "[x]" : null;
    }
    if (annotation.checkBox) {
      return fieldValue && fieldValue !== "Off" ? "[x]" : null;
    }
  }
  return null;
}

/**
 * The filled-in form fields of a page.
 * Several checkboxes of one field (one per option) all carry the field's
 * value, and pdf.js does not say which one is ticked, so such a field is
 * given once as its value, with no position.
 * @param {Object[]} annotations - the result of page.getAnnotations()
 * @returns {{value: string, label: string, x?: number, yMin?: number, yMax?: number}[]}
 */
function filledFields(annotations = []) {
  const checkBoxes = {};
  for (const annotation of annotations) {
    if (annotation?.subtype === "Widget" && annotation.checkBox) {
      checkBoxes[annotation.fieldName] =
        (checkBoxes[annotation.fieldName] || 0) + 1;
    }
  }

  const fields = [];
  const grouped = new Set();
  for (const annotation of annotations) {
    const value = widgetValue(annotation);
    if (value === null || !Array.isArray(annotation.rect)) continue;
    const label = pdfText(
      annotation.alternativeText || annotation.fieldName || ""
    );

    if (annotation.checkBox && checkBoxes[annotation.fieldName] > 1) {
      if (grouped.has(annotation.fieldName)) continue;
      grouped.add(annotation.fieldName);
      fields.push({ value: annotation.fieldValue, label });
      continue;
    }

    const [x1, y1, x2, y2] = annotation.rect;
    fields.push({
      value,
      label,
      x: Math.min(x1, x2),
      yMin: Math.min(y1, y2),
      yMax: Math.max(y1, y2),
    });
  }
  return fields;
}

/**
 * Builds a page's text from its text items and its filled-in form fields.
 * Lines are split where the baseline changes, as PDFLoader does, and lines
 * without a value come out exactly as PDFLoader writes them. Each value is
 * put into the line whose baseline lies within its field's height, before
 * the first text to the right of the field; values with no such line are
 * listed at the end of the page as "label: value".
 * @param {Object[]} items - getTextContent().items
 * @param {ReturnType<typeof filledFields>} fields
 * @returns {string}
 */
function pageTextWithFields(items, fields) {
  const lines = [];
  let lastY;
  for (const item of items) {
    if (!("str" in item)) continue;
    const [, , , , x, y] = item.transform;
    if (!lines.length || (lastY !== y && lastY)) lines.push({ y, parts: [] });
    lines[lines.length - 1].parts.push({ x, str: item.str });
    lastY = y;
  }

  const unplaced = [];
  for (const field of fields) {
    let best = null;
    if (field.yMin !== undefined) {
      const middle = (field.yMin + field.yMax) / 2;
      for (const line of lines) {
        if (line.y < field.yMin || line.y > field.yMax) continue;
        if (!best || Math.abs(line.y - middle) < Math.abs(best.y - middle)) {
          best = line;
        }
      }
    }
    if (!best) {
      const entry = field.label
        ? `${field.label}: ${field.value}`
        : field.value;
      if (!unplaced.includes(entry)) unplaced.push(entry);
      continue;
    }
    const at = best.parts.findIndex((part) => part.x > field.x);
    const part = { x: field.x, str: field.value, field: true };
    if (at === -1) best.parts.push(part);
    else best.parts.splice(at, 0, part);
  }

  const text = lines
    .map(({ parts }) => {
      let line = "";
      parts.forEach((part, i) => {
        const next = parts[i + 1];
        let str = part.str;
        if (part.field) {
          if (line && !/\s$/.test(line)) str = ` ${str}`;
          if (next && !/^\s/.test(next.str)) str = `${str} `;
        }
        line += str;
      });
      return line;
    })
    .join("\n");
  return [text, ...unplaced].join("\n").trim();
}

module.exports = { pdfText, widgetValue, filledFields, pageTextWithFields };
