const { childElements, isW, wChild, attr, walk, textRun } = require("./xml");

/**
 * @typedef {Object} LevelDefinition
 * @property {number} start
 * @property {string} format - w:numFmt, such as decimal, lowerLetter or bullet
 * @property {string|null} text - w:lvlText, such as "%1.%2."
 * @property {boolean} legal - w:isLgl, show every level as a decimal number
 * @property {number|null} restart - w:lvlRestart
 * @property {string|null} style - w:pStyle, the paragraph style that uses this level
 * @property {string} suffix - w:suff: tab, space or nothing
 */

/**
 * @param {Element} lvl - a w:lvl element
 * @returns {LevelDefinition}
 */
function readLevel(lvl) {
  const int = (value, fallback) =>
    value !== null && Number.isInteger(Number(value))
      ? Number(value)
      : fallback;
  return {
    start: int(attr(wChild(lvl, "start")), 0),
    format: attr(wChild(lvl, "numFmt")) || "decimal",
    text: attr(wChild(lvl, "lvlText")),
    legal: wChild(lvl, "isLgl") !== null && attr(wChild(lvl, "isLgl")) !== "0",
    restart: int(attr(wChild(lvl, "lvlRestart")), null),
    style: attr(wChild(lvl, "pStyle")),
    suffix: attr(wChild(lvl, "suff")) || "tab",
  };
}

/**
 * @param {Element} parent - a w:abstractNum or w:lvlOverride
 * @returns {Object<number, LevelDefinition>} levels by index
 */
function readLevels(parent) {
  const levels = {};
  for (const lvl of childElements(parent).filter((c) => isW(c, "lvl")))
    levels[Number(attr(lvl, "ilvl") ?? 0)] = readLevel(lvl);
  return levels;
}

/**
 * Reads the list definitions of numbering.xml and the numbering of the paragraph
 * styles in styles.xml.
 * @param {Document|null} numberingXml
 * @param {Document|null} stylesXml
 */
function readDefinitions(numberingXml, stylesXml) {
  const styles = {};
  let defaultStyle = null;
  for (const style of childElements(stylesXml?.documentElement).filter((c) =>
    isW(c, "style")
  )) {
    const id = attr(style, "styleId");
    const numPr = wChild(wChild(style, "pPr"), "numPr");
    styles[id] = {
      numId: attr(wChild(numPr, "numId")),
      ilvl: attr(wChild(numPr, "ilvl")),
      basedOn: attr(wChild(style, "basedOn")),
    };
    if (attr(style, "type") === "paragraph" && attr(style, "default") === "1")
      defaultStyle = id;
  }

  const abstracts = {};
  const nums = {};
  for (const element of childElements(numberingXml?.documentElement)) {
    if (isW(element, "abstractNum")) {
      abstracts[attr(element, "abstractNumId")] = {
        levels: readLevels(element),
        numStyleLink: attr(wChild(element, "numStyleLink")),
      };
    } else if (isW(element, "num")) {
      const overrides = {};
      for (const override of childElements(element).filter((c) =>
        isW(c, "lvlOverride")
      )) {
        const start = attr(wChild(override, "startOverride"));
        overrides[Number(attr(override, "ilvl") ?? 0)] = {
          start: start === null ? null : Number(start),
          level: readLevels(override)[Number(attr(override, "ilvl") ?? 0)],
        };
      }
      nums[attr(element, "numId")] = {
        abstractId: attr(wChild(element, "abstractNumId")),
        overrides,
      };
    }
  }

  return { styles, defaultStyle, abstracts, nums };
}

/**
 * Finds the abstract list of a w:num, following a w:numStyleLink to the list
 * that a numbering style defines.
 * @returns {string|null} the abstractNumId
 */
function abstractIdOf(definitions, numId, seen = new Set()) {
  const num = definitions.nums[numId];
  if (!num || seen.has(numId)) return null;
  seen.add(numId);
  const link = definitions.abstracts[num.abstractId]?.numStyleLink;
  if (!link) return num.abstractId;
  return abstractIdOf(definitions, definitions.styles[link]?.numId, seen);
}

/**
 * Word letters go a..z, then aa..zz, then aaa..zzz.
 * @param {number} value
 * @returns {string}
 */
function toLetters(value) {
  if (value < 1) return String(value);
  const letter = String.fromCharCode(97 + ((value - 1) % 26));
  return letter.repeat(Math.ceil(value / 26));
}

/**
 * @param {number} value
 * @returns {string}
 */
function toRoman(value) {
  if (value < 1 || value > 3999) return String(value);
  const numerals = [
    [1000, "m"],
    [900, "cm"],
    [500, "d"],
    [400, "cd"],
    [100, "c"],
    [90, "xc"],
    [50, "l"],
    [40, "xl"],
    [10, "x"],
    [9, "ix"],
    [5, "v"],
    [4, "iv"],
    [1, "i"],
  ];
  let out = "";
  for (const [amount, numeral] of numerals) {
    while (value >= amount) {
      out += numeral;
      value -= amount;
    }
  }
  return out;
}

/**
 * Formats a counter the way a w:numFmt shows it. Formats without a Latin
 * equivalent, such as Chinese counting, are written as decimal numbers.
 * @param {number} value
 * @param {string} format
 * @returns {string}
 */
function formatNumber(value, format) {
  switch (format) {
    case "decimalZero":
      return value >= 0 && value < 10 ? `0${value}` : String(value);
    case "lowerLetter":
      return toLetters(value);
    case "upperLetter":
      return toLetters(value).toUpperCase();
    case "lowerRoman":
      return toRoman(value);
    case "upperRoman":
      return toRoman(value).toUpperCase();
    case "bullet":
    case "none":
      return "";
    default:
      return String(value);
  }
}

/**
 * Writes the number Word shows in front of each numbered paragraph, such as
 * "2." or "1.3.", into the paragraph as text, since mammoth does not keep it.
 * Bulleted paragraphs are left as they are.
 * @param {Document} document - word/document.xml
 * @param {{numbering: Document|null, styles: Document|null}} parts
 * @returns {number} how many paragraphs got a number
 */
function addListLabels(document, { numbering, styles }) {
  if (!numbering) return 0;
  const definitions = readDefinitions(numbering, styles);
  const counters = {};
  const labelled = [];

  const levelOf = (num, abstractId, ilvl) =>
    num.overrides[ilvl]?.level ??
    definitions.abstracts[abstractId]?.levels[ilvl] ??
    null;
  const startOf = (num, abstractId, ilvl) =>
    num.overrides[ilvl]?.start ?? levelOf(num, abstractId, ilvl)?.start ?? 0;

  walk(document.documentElement, (element) => {
    if (!isW(element, "p")) return;
    const pPr = wChild(element, "pPr");
    const numPr = wChild(pPr, "numPr");
    let numId = attr(wChild(numPr, "numId"));
    let ilvl = attr(wChild(numPr, "ilvl"));

    const styleChain = [];
    let styleId = attr(wChild(pPr, "pStyle")) ?? definitions.defaultStyle;
    while (styleId && !styleChain.includes(styleId)) {
      styleChain.push(styleId);
      const style = definitions.styles[styleId];
      if (!style) break;
      numId ??= style.numId;
      ilvl ??= style.ilvl;
      styleId = style.basedOn;
    }
    if (numId === null || numId === "0" || !definitions.nums[numId]) return;

    const num = definitions.nums[numId];
    const abstractId = abstractIdOf(definitions, numId);
    if (abstractId === null) return;
    if (ilvl === null) {
      // The level linked to the paragraph's own style wins over its base styles
      const levels = definitions.abstracts[abstractId]?.levels || {};
      const linked = styleChain
        .map((id) => Object.keys(levels).find((i) => levels[i].style === id))
        .find((i) => i !== undefined);
      ilvl = linked ?? 0;
    }
    ilvl = Number(ilvl);
    const level = levelOf(num, abstractId, ilvl);
    if (!level || !level.text || ["bullet", "none"].includes(level.format))
      return;

    // Lists that share an abstract list keep counting together, unless a list
    // sets its own start, which Word does for "Restart numbering".
    const ownStart = Object.values(num.overrides).some((o) => o.start !== null);
    const key = ownStart ? `num:${numId}` : `abstract:${abstractId}`;
    const count = (counters[key] ??= []);
    count[ilvl] =
      count[ilvl] === undefined
        ? startOf(num, abstractId, ilvl)
        : count[ilvl] + 1;
    for (let deeper = ilvl + 1; deeper < 9; deeper++) {
      const restart = levelOf(num, abstractId, deeper)?.restart ?? deeper;
      if (ilvl < restart) count[deeper] = undefined;
    }

    const label = level.text.replace(/%([1-9])/g, (_, n) => {
      const i = Number(n) - 1;
      const value = count[i] ?? startOf(num, abstractId, i);
      const format = level.legal
        ? "decimal"
        : levelOf(num, abstractId, i)?.format || "decimal";
      return formatNumber(value, format);
    });
    if (!label.trim()) return;
    labelled.push([
      element,
      pPr,
      label + (level.suffix === "nothing" ? "" : " "),
    ]);
  });

  for (const [paragraph, pPr, label] of labelled) {
    const run = textRun(document, label);
    paragraph.insertBefore(run, pPr ? pPr.nextSibling : paragraph.firstChild);
  }
  return labelled.length;
}

module.exports = { addListLabels, formatNumber };
