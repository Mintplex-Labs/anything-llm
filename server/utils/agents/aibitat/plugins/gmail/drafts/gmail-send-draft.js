const gmailLib = require("../lib.js");

// The approval card shows these fields. Attachment names are included even
// though the card does not render them, so an edit to the files is not sent.
function previewedDraft(draft) {
  const source = draft || {};
  return {
    to: source.to,
    cc: source.cc,
    bcc: source.bcc,
    subject: source.subject,
    body: source.body,
    attachments: attachmentNames(source.attachments),
  };
}

function attachmentNames(attachments) {
  if (!Array.isArray(attachments)) return [];
  return attachments.map((attachment) =>
    typeof attachment === "string" ? attachment : attachment?.name || ""
  );
}

function samePreview(left, right) {
  return (
    left.to === right.to &&
    left.cc === right.cc &&
    left.bcc === right.bcc &&
    left.subject === right.subject &&
    left.body === right.body &&
    left.attachments.length === right.attachments.length &&
    left.attachments.every((name, index) => name === right.attachments[index])
  );
}

module.exports.GmailSendDraft = {
  name: "gmail-send-draft",
  plugin: function () {
    return {
      name: "gmail-send-draft",
      setup(aibitat) {
        aibitat.function({
          super: aibitat,
          name: this.name,
          description:
            "Send an existing draft email from Gmail. " +
            "This will send the draft immediately and remove it from drafts. " +
            "This action cannot be undone.",
          examples: [
            {
              prompt: "Send the draft with ID r123456",
              call: JSON.stringify({
                draftId: "r123456",
              }),
            },
          ],
          parameters: {
            $schema: "http://json-schema.org/draft-07/schema#",
            type: "object",
            properties: {
              draftId: {
                type: "string",
                description: "The Gmail draft ID to send.",
              },
            },
            required: ["draftId"],
            additionalProperties: false,
          },
          handler: async function ({ draftId }) {
            try {
              this.super.handlerProps.log(`Using the gmail-send-draft tool.`);

              if (!draftId) {
                return "Error: 'draftId' is required.";
              }

              if (this.super.requestToolApproval) {
                const lookup = await gmailLib.getDraft(draftId);
                if (!lookup.success) {
                  this.super.introspect(
                    `${this.caller}: Failed to get draft - ${lookup.error}`
                  );
                  return `Error retrieving Gmail draft: ${lookup.error}`;
                }

                const preview = previewedDraft(lookup.data);
                const approval = await this.super.requestToolApproval({
                  skillName: this.name,
                  payload: {
                    draftId,
                    to: preview.to,
                    cc: preview.cc,
                    bcc: preview.bcc,
                    subject: preview.subject,
                    body: preview.body,
                  },
                  description: `Send Gmail draft "${draftId}" - This will send the email immediately`,
                });
                if (!approval.approved) {
                  this.super.introspect(
                    `${this.caller}: User rejected the ${this.name} request.`
                  );
                  return approval.message;
                }

                const current = await gmailLib.getDraft(draftId);
                if (!current.success) {
                  this.super.introspect(
                    `${this.caller}: Failed to get draft - ${current.error}`
                  );
                  return `Error retrieving Gmail draft before sending: ${current.error}`;
                }
                if (!samePreview(preview, previewedDraft(current.data))) {
                  this.super.introspect(
                    `${this.caller}: Gmail draft ${draftId} changed since the preview and was not sent.`
                  );
                  return (
                    "The Gmail draft changed since the preview and was not sent. " +
                    "Review the draft again before sending."
                  );
                }
              }

              this.super.introspect(
                `${this.caller}: Sending Gmail draft ${draftId}`
              );

              const result = await gmailLib.sendDraft(draftId);

              if (!result.success) {
                this.super.introspect(
                  `${this.caller}: Failed to send draft - ${result.error}`
                );
                return `Error sending Gmail draft: ${result.error}`;
              }

              const { messageId, threadId } = result.data;
              this.super.introspect(
                `${this.caller}: Successfully sent draft as message ${messageId}`
              );

              return (
                `Successfully sent Gmail draft:\n` +
                `Message ID: ${messageId}\n` +
                `Thread ID: ${threadId}\n\n` +
                `The email has been sent and removed from drafts.`
              );
            } catch (e) {
              this.super.handlerProps.log(
                `gmail-send-draft error: ${e.message}`
              );
              this.super.introspect(`Error: ${e.message}`);
              return `Error sending Gmail draft: ${e.message}`;
            }
          },
        });
      },
    };
  },
};
