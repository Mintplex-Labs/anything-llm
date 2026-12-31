const {
  childElements,
  isW,
  isM,
  mChild,
  attr,
  walk,
  textRun,
} = require("./xml");

/**
 * Wraps a part of an equation in parentheses unless it is a single term, so
 * x^(n+1) keeps its meaning and x^2 stays readable.
 * @param {string} text
 * @returns {string}
 */
function group(text) {
  if (/^[\p{L}\p{N}.]*$/u.test(text) || isWrapped(text)) return text;
  return `(${text})`;
}

/**
 * @param {string} text
 * @returns {boolean} whether one pair of parentheses encloses all of the text
 */
function isWrapped(text) {
  if (!text.startsWith("(") || !text.endsWith(")")) return false;
  let depth = 0;
  for (let i = 0; i < text.length; i++) {
    if (text[i] === "(") depth++;
    if (text[i] === ")") depth--;
    if (depth === 0 && i < text.length - 1) return false;
  }
  return depth === 0;
}

/**
 * Reads a property such as m:chr or m:begChr from an element's m:xxxPr.
 * @param {Element} element
 * @param {string} name
 * @returns {string|null} null when it is not set
 */
function property(element, name) {
  return attr(mChild(mChild(element, `${element.localName}Pr`), name));
}

/**
 * @param {Element} element
 * @param {string} name
 * @returns {boolean} whether an on/off property such as m:degHide is on
 */
function isOn(element, name) {
  const value = property(element, name);
  return value !== null && !["0", "off", "false"].includes(value);
}

/**
 * Writes an Office Math element as linear text close to Word's own linear format,
 * for example (a+b)/(c+d), x^2, √(x+1) or ∑_(i=1)^n i.
 * @param {Element} element
 * @returns {string}
 */
function mathToText(element) {
  const part = (name) => mathToText(mChild(element, name));
  const children = () => childElements(element).map(mathToText).join("");
  if (!element) return "";
  if (isW(element, "t")) return element.textContent;
  if (!isM(element)) return children();

  switch (element.localName) {
    case "t":
      return element.textContent;
    case "f":
      return `${group(part("num"))}/${group(part("den"))}`;
    case "sSup":
      return `${part("e")}^${group(part("sup"))}`;
    case "sSub":
      return `${part("e")}_${group(part("sub"))}`;
    case "sSubSup":
      return `${part("e")}_${group(part("sub"))}^${group(part("sup"))}`;
    case "sPre":
      return `_${group(part("sub"))}^${group(part("sup"))}${part("e")}`;
    case "rad": {
      const degree = isOn(element, "degHide") ? "" : part("deg");
      return degree ? `√(${degree}&${part("e")})` : `√${group(part("e"))}`;
    }
    case "nary": {
      const sub = isOn(element, "subHide") ? "" : part("sub");
      const sup = isOn(element, "supHide") ? "" : part("sup");
      const body = part("e");
      return (
        (property(element, "chr") ?? "∫") +
        (sub ? `_${group(sub)}` : "") +
        (sup ? `^${group(sup)}` : "") +
        (body ? ` ${body}` : "")
      );
    }
    case "d": {
      const parts = childElements(element)
        .filter((c) => isM(c, "e"))
        .map(mathToText);
      return (
        (property(element, "begChr") ?? "(") +
        parts.join(property(element, "sepChr") ?? "|") +
        (property(element, "endChr") ?? ")")
      );
    }
    case "func":
      return `${part("fName")} ${part("e")}`;
    case "limLow":
      return `${part("e")}_${group(part("lim"))}`;
    case "limUpp":
      return `${part("e")}^${group(part("lim"))}`;
    case "acc":
      return part("e") + (property(element, "chr") ?? "\u0302");
    case "m":
      return childElements(element)
        .filter((c) => isM(c, "mr"))
        .map((row) =>
          childElements(row)
            .filter((c) => isM(c, "e"))
            .map(mathToText)
            .join(", ")
        )
        .join("; ");
    case "eqArr":
      return childElements(element)
        .filter((c) => isM(c, "e"))
        .map(mathToText)
        .join("; ");
    default:
      // Properties (m:rPr, m:ctrlPr, m:fPr...) hold no text
      if (element.localName.endsWith("Pr")) return "";
      return children();
  }
}

/**
 * Replaces each equation with its linear text, since mammoth drops equations.
 * @param {Document} document - word/document.xml
 * @returns {number} how many equations were replaced
 */
function replaceEquations(document) {
  const equations = [];
  walk(document.documentElement, (element) => {
    if (!isM(element, "oMathPara") && !isM(element, "oMath")) return;
    equations.push(element);
    return false;
  });

  for (const equation of equations) {
    const text = isM(equation, "oMathPara")
      ? childElements(equation)
          .filter((c) => isM(c, "oMath"))
          .map(mathToText)
          .join(" ")
      : mathToText(equation);
    let replacement = textRun(document, text);
    const parent = equation.parentNode;
    // A run must sit inside a paragraph
    if (isW(parent, "body") || isW(parent, "tc")) {
      const { namespaceURI, prefix } = document.documentElement;
      const paragraph = document.createElementNS(
        namespaceURI,
        prefix ? `${prefix}:p` : "p"
      );
      paragraph.appendChild(replacement);
      replacement = paragraph;
    }
    parent.replaceChild(replacement, equation);
  }
  return equations.length;
}

module.exports = { replaceEquations, mathToText };
