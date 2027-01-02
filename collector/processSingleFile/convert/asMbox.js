const { v4 } = require("uuid");
const fs = require("fs");
const { mboxParser } = require("mbox-parser");
const { htmlToText } = require("html-to-text");
const {
  createdDate,
  trashFile,
  writeToServerDocuments,
} = require("../../utils/files");
const { tokenizeString } = require("../../utils/tokenizer");
const { TABLE_FORMATTERS, TABLE_SELECTORS } = require("../../utils/htmlTables");
const { default: slugify } = require("slugify");

async function asMbox({
  fullFilePath = "",
  filename = "",
  options = {},
  metadata = {},
}) {
  console.log(`-- Working ${filename} --`);

  // Read as utf8 so each chunk ends on a whole character. mbox-parser decodes
  // chunks one at a time, so a character split between chunks would be garbled.
  const mails = await mboxParser(
    fs.createReadStream(fullFilePath, { encoding: "utf8" })
  )
    .then((mails) => mails)
    .catch((error) => {
      console.log(`Could not parse mail items`, error);
      return [];
    });

  if (!mails.length) {
    console.error(`Resulting mail items was empty for ${filename}.`);
    if (!options.absolutePath) trashFile(fullFilePath);
    return {
      success: false,
      reason: `No mail items found in ${filename}.`,
      documents: [],
    };
  }

  let item = 1;
  const documents = [];
  for (const mail of mails) {
    const content = messageText(mail);
    if (!content) continue;
    console.log(
      `-- Working on message "${mail.subject || "Unknown subject"}" --`
    );

    const subject = mail?.subject?.trim();
    const messageTitle = subject
      ? `${subject}.mbox`
      : `msg_${item}-${filename}`;
    // mailparser substitutes the current time when a Date header is invalid.
    const dateHeader = mail.headerLines?.findLast(
      ({ key }) => key === "date"
    )?.line;
    const validDate =
      dateHeader &&
      !isNaN(Date.parse(dateHeader.slice(5).replace(/\r?\n[ \t]+/g, " ")));
    const data = {
      id: v4(),
      url: "file://" + fullFilePath,
      title: metadata.title
        ? `${metadata.title} - ${messageTitle}`
        : messageTitle,
      docAuthor: metadata.docAuthor || mail?.from?.text,
      description: metadata.description || "No description found.",
      docSource:
        metadata.docSource || "Mbox message file uploaded by the user.",
      chunkSource: metadata.chunkSource || "",
      published:
        validDate && mail.date instanceof Date && !isNaN(mail.date.getTime())
          ? mail.date.toISOString()
          : createdDate(fullFilePath),
      wordCount: content.split(" ").length,
      pageContent: content,
      token_count_estimate: tokenizeString(content),
    };

    item++;
    const document = writeToServerDocuments({
      data,
      filename: `${slugify(filename)}-${data.id}-msg-${item}`,
      options: { parseOnly: options.parseOnly },
    });
    documents.push(document);
  }

  if (!options.absolutePath) trashFile(fullFilePath);
  if (!documents.length) {
    return {
      success: false,
      reason: `No messages with readable text found in ${filename}.`,
      documents: [],
    };
  }
  console.log(
    `[SUCCESS]: ${filename} messages converted & ready for embedding.\n`
  );
  return { success: true, reason: null, documents };
}

const HTML_TO_TEXT_OPTIONS = {
  wordwrap: false,
  preserveNewlines: true,
  // Deeply nested markup overflows the call stack without a depth cap.
  limits: { maxDepth: 512 },
  formatters: {
    ...TABLE_FORMATTERS,
    imageAlt(elem, _walk, builder) {
      if (elem.attribs?.alt?.trim()) builder.addInline(elem.attribs.alt);
    },
  },
  selectors: [
    ...["h1", "h2", "h3", "h4", "h5", "h6"].map((selector) => ({
      selector,
      options: { uppercase: false },
    })),
    ...TABLE_SELECTORS,
    // Image sources are tracking pixels or inline base64 data, so only the
    // alt text is kept.
    { selector: "img", format: "imageAlt" },
    { selector: "script", format: "skip" },
    { selector: "style", format: "skip" },
  ],
};

/**
 * The readable text of a parsed message. A real text/plain part is used as is.
 * HTML-only messages are converted here instead: mailparser's text for a
 * single-part HTML message has uppercased headings, and an HTML message with
 * an attachment has no text at all.
 */
function messageText(mail) {
  const contentType = mail.headers?.get("content-type")?.value;
  const singlePartHtml = contentType?.toLowerCase() === "text/html";
  if (mail.text?.trim() && !singlePartHtml) return mail.text;
  if (!mail.html) return "";
  return htmlToText(mail.html, HTML_TO_TEXT_OPTIONS);
}

module.exports = asMbox;
