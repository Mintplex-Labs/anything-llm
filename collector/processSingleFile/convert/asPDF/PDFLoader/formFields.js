/**
 * Values typed into a PDF form live in its form fields (widget annotations),
 * not in the page text, so getTextContent() never returns them.
 */

/**
 * pdf.js passes choice values and options through undecoded: decode
 * UTF-16BE or UTF-8 with a byte order mark.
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

const oneLine = (text) => text.replace(/\s+/g, " ").trim();

/**
 * The tooltip, or else the last part of the field name
 * ("topmostSubform[0].Page1[0].f1_01[0]" gives "f1_01[0]").
 * @param {Object} annotation - one entry of page.getAnnotations()
 * @returns {string}
 */
function fieldLabel(annotation) {
  const label =
    oneLine(annotation.alternativeText || "") ||
    (annotation.fieldName || "").split(".").pop();
  return oneLine(label).replace(/:$/, "");
}

/**
 * The value a widget shows, or null when it shows none.
 * @param {Object} annotation - one entry of page.getAnnotations()
 * @param {boolean} [grouped] - the checkbox shares its field with other boxes
 * @returns {string|null}
 */
function widgetValue(annotation, grouped = false) {
  if (annotation?.subtype !== "Widget") return null;
  const { fieldType, fieldValue } = annotation;

  if (fieldType === "Tx") {
    return typeof fieldValue === "string" && oneLine(fieldValue)
      ? oneLine(fieldValue)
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
      return fieldValue === annotation.buttonValue ? fieldValue : null;
    }
    // Single boxes often export "1" or "On"; in a group the value names the box.
    if (annotation.checkBox && fieldValue && fieldValue !== "Off") {
      return grouped ? fieldValue : "Yes";
    }
  }
  return null;
}

/**
 * One "label: value" line per filled-in field of a page.
 * @param {Object[]} annotations - the result of page.getAnnotations()
 * @returns {string[]}
 */
function filledFields(annotations = []) {
  const boxes = {};
  for (const { checkBox, fieldName } of annotations) {
    if (checkBox) boxes[fieldName] = (boxes[fieldName] || 0) + 1;
  }

  const seen = new Set();
  const lines = [];
  for (const annotation of annotations) {
    const value = widgetValue(annotation, boxes[annotation.fieldName] > 1);
    if (value === null) continue;
    // One field can have several widgets (radio buttons, repeated boxes).
    if (annotation.fieldName) {
      if (seen.has(annotation.fieldName)) continue;
      seen.add(annotation.fieldName);
    }
    const label = fieldLabel(annotation);
    lines.push(label ? `${label}: ${value}` : value);
  }
  return lines;
}

module.exports = { pdfText, fieldLabel, widgetValue, filledFields };
