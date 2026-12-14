const outlookLib = require("../lib.js");
const { handleSkillError } = outlookLib;

// Same fields the approval card shows. Body matches the card: HTML is reduced
// to text, and attachments are names only (never file bytes).
function previewedDraft(draft) {
  const source = draft || {};
  return {
    to: source.to,
    cc: source.cc,
    bcc: source.bcc,
    subject: source.subject,
    body:
      source.bodyType === "html"
        ? String(source.body)
            .replace(/<[^>]+>/g, "")
            .trim()
        : source.body,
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

module.exports.OutlookSendDraft = {
  name: "outlook-send-draft",
  plugin: function () {
    return {
      name: "outlook-send-draft",
      setup(aibitat) {
        aibitat.function({
          super: aibitat,
          name: this.name,
          description:
            "Send an existing draft email from Outlook. " +
            "This action sends the email immediately and cannot be undone.",
          examples: [
            {
              prompt: "Send the draft with ID AAMkAGI2...",
              call: JSON.stringify({
                draftId: "AAMkAGI2...",
              }),
            },
          ],
          parameters: {
            $schema: "http://json-schema.org/draft-07/schema#",
            type: "object",
            properties: {
              draftId: {
                type: "string",
                description: "The ID of the draft to send.",
              },
            },
            required: ["draftId"],
            additionalProperties: false,
          },
          handler: async function ({ draftId }) {
            try {
              this.super.handlerProps.log(`Using the outlook-send-draft tool.`);

              if (!draftId) {
                return "Error: 'draftId' is required.";
              }

              if (this.super.requestToolApproval) {
                const lookup = await outlookLib.getDraft(draftId);
                if (!lookup.success) {
                  this.super.introspect(
                    `${this.caller}: Failed to get draft - ${lookup.error}`
                  );
                  return `Error retrieving Outlook draft: ${lookup.error}`;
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
                    attachments: preview.attachments,
                  },
                  description: `Send draft ${draftId}? This will send the email immediately.`,
                });
                if (!approval.approved) {
                  this.super.introspect(
                    `${this.caller}: User rejected the ${this.name} request.`
                  );
                  return approval.message;
                }

                const current = await outlookLib.getDraft(draftId);
                if (!current.success) {
                  this.super.introspect(
                    `${this.caller}: Failed to get draft - ${current.error}`
                  );
                  return `Error retrieving Outlook draft before sending: ${current.error}`;
                }
                if (!samePreview(preview, previewedDraft(current.data))) {
                  this.super.introspect(
                    `${this.caller}: Outlook draft ${draftId} changed since the preview and was not sent.`
                  );
                  return (
                    "The Outlook draft changed since the preview and was not sent. " +
                    "Review the draft again before sending."
                  );
                }
              }

              this.super.introspect(
                `${this.caller}: Sending draft ${draftId}...`
              );

              const result = await outlookLib.sendDraft(draftId);

              if (!result.success) {
                this.super.introspect(
                  `${this.caller}: Failed to send draft - ${result.error}`
                );
                return `Error sending draft: ${result.error}`;
              }

              this.super.introspect(`${this.caller}: Successfully sent draft`);

              return `Successfully sent draft (ID: ${draftId}). The email has been delivered.`;
            } catch (e) {
              return handleSkillError(this, "outlook-send-draft", e);
            }
          },
        });
      },
    };
  },
};
