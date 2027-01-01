// Transitional and Strict namespaces of the same vocabularies.
const W_NS = [
  "http://schemas.openxmlformats.org/wordprocessingml/2006/main",
  "http://purl.oclc.org/ooxml/wordprocessingml/main",
];
const M_NS = [
  "http://schemas.openxmlformats.org/officeDocument/2006/math",
  "http://purl.oclc.org/ooxml/officeDocument/math",
];
const MC_NS = "http://schemas.openxmlformats.org/markup-compatibility/2006";
const XML_NS = "http://www.w3.org/XML/1998/namespace";

/**
 * @param {Node} node
 * @returns {Element[]} the element children of the node
 */
function childElements(node) {
  return Array.from(node?.childNodes || []).filter((n) => n.nodeType === 1);
}

/**
 * @param {Node} node
 * @param {string} name - local name
 * @returns {boolean} whether the node is a WordprocessingML element with this name
 */
function isW(node, name) {
  return (
    node?.nodeType === 1 &&
    node.localName === name &&
    W_NS.includes(node.namespaceURI)
  );
}

/**
 * @param {Node} node
 * @param {string} [name] - local name, any when omitted
 * @returns {boolean} whether the node is an Office Math element (with this name)
 */
function isM(node, name) {
  return (
    node?.nodeType === 1 &&
    M_NS.includes(node.namespaceURI) &&
    (name === undefined || node.localName === name)
  );
}

/**
 * @param {Element} element
 * @param {string} name - local name
 * @returns {Element|null} the first WordprocessingML child with this name
 */
function wChild(element, name) {
  return childElements(element).find((c) => isW(c, name)) || null;
}

/**
 * @param {Element} element
 * @param {string} name - local name
 * @returns {Element|null} the first Office Math child with this name
 */
function mChild(element, name) {
  return childElements(element).find((c) => isM(c, name)) || null;
}

/**
 * Reads an attribute in the element's own namespace, such as w:val on a w: element.
 * @param {Element|null} element
 * @param {string} [name]
 * @returns {string|null} null when the element or the attribute is missing
 */
function attr(element, name = "val") {
  if (!element || !element.hasAttributeNS(element.namespaceURI, name))
    return null;
  return element.getAttributeNS(element.namespaceURI, name);
}

/**
 * Visits the elements under a node in document order. Of an mc:AlternateContent
 * only the mc:Fallback is visited, as mammoth reads only that one.
 * @param {Node} node
 * @param {(element: Element) => boolean|void} visit - return false to skip the element's children
 */
function walk(node, visit) {
  for (const child of childElements(node)) {
    if (child.namespaceURI === MC_NS && child.localName === "Choice") continue;
    if (visit(child) === false) continue;
    walk(child, visit);
  }
}

/**
 * Creates a w:r holding plain text, in the namespace and prefix of the w:document.
 * @param {Document} document
 * @param {string} text
 * @returns {Element}
 */
function textRun(document, text) {
  const { namespaceURI, prefix } = document.documentElement;
  const name = (local) => (prefix ? `${prefix}:${local}` : local);
  const run = document.createElementNS(namespaceURI, name("r"));
  const t = document.createElementNS(namespaceURI, name("t"));
  t.setAttributeNS(XML_NS, "xml:space", "preserve");
  t.appendChild(document.createTextNode(text));
  run.appendChild(t);
  return run;
}

module.exports = {
  childElements,
  isW,
  isM,
  wChild,
  mChild,
  attr,
  walk,
  textRun,
};
