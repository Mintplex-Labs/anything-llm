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
      published: createdDate(fullFilePath),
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
  console.log(
    `[SUCCESS]: ${filename} messages converted & ready for embedding.\n`
  );
  return { success: true, reason: null, documents };
}

/**
 * The readable text of a parsed message. A real text/plain part is used as is.
 * HTML-only messages are converted here: a single-part HTML message, whose
 * parser text uppercases headings, and an HTML message with an attachment,
 * which has no parser text at all.
 */
function messageText(mail) {
  // Trust the root Content-Type only when there is one header, since the MIME
  // splitter and parsed header map can pick different values from duplicates.
  const contentType = mail.headers?.get("content-type")?.value;
  const isSinglePartHtml =
    mail.html &&
    typeof contentType === "string" &&
    contentType.toLowerCase() === "text/html" &&
    mail.headerLines?.filter(({ key }) => key === "content-type").length === 1;
  if (mail.text?.trim() && !isSinglePartHtml) return mail.text;
  if (!mail.html) return "";
  return htmlToText(mail.html, {
    wordwrap: false,
    preserveNewlines: true,
    // Leave headroom below the stack limit measured on deeply nested mail.
    limits: { maxDepth: 512 },
    formatters: {
      imageAlt(elem, _walk, builder) {
        const alt = elem.attribs?.alt;
        if (alt?.trim()) builder.addInline(alt);
      },
    },
    selectors: [
      ...["h1", "h2", "h3", "h4", "h5", "h6"].map((selector) => ({
        selector,
        options: { uppercase: false },
      })),
      // Keep image descriptions and omit tracking or inline image URLs.
      { selector: "img", format: "imageAlt" },
      { selector: "script", format: "skip" },
      { selector: "style", format: "skip" },
      // Single-part mail keeps noscript text, as the parser's own text does.
      { selector: "noscript", format: isSinglePartHtml ? "inline" : "skip" },
    ],
  });
}

module.exports = asMbox;
