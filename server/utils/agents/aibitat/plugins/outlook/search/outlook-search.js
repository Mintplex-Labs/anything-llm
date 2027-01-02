const outlookLib = require("../lib.js");
const { formatMessageSummary, handleSkillError } = outlookLib;

module.exports.OutlookSearch = {
  name: "outlook-search",
  plugin: function () {
    return {
      name: "outlook-search",
      setup(aibitat) {
        aibitat.function({
          super: aibitat,
          name: this.name,
          description:
            "Search emails in Outlook using Microsoft Search syntax. " +
            "Supports searching by keywords, sender, subject, and more. " +
            "Common search terms: 'from:email', 'subject:word', 'hasAttachments:true'. " +
            "Returns message summaries with ID, subject, date, and read status. " +
            "When more results exist, the response includes a pageToken to fetch the next page.",
          examples: [
            {
              prompt: "Search for emails about the project",
              call: JSON.stringify({
                query: "project update",
                limit: 10,
              }),
            },
            {
              prompt: "Find emails from john@example.com",
              call: JSON.stringify({
                query: "from:john@example.com",
                limit: 20,
              }),
            },
            {
              prompt: "Search for emails with attachments about invoices",
              call: JSON.stringify({
                query: "hasAttachments:true invoice",
                limit: 15,
              }),
            },
            {
              prompt: "Get the next page of the invoice search results",
              call: JSON.stringify({
                query: "hasAttachments:true invoice",
                limit: 15,
                pageToken: "<pageToken from the previous result>",
              }),
            },
          ],
          parameters: {
            $schema: "http://json-schema.org/draft-07/schema#",
            type: "object",
            properties: {
              query: {
                type: "string",
                description:
                  "Search query. Use Microsoft Search syntax like 'from:email', 'subject:keyword', etc.",
              },
              limit: {
                type: "number",
                description:
                  "Maximum number of results to return (1-50). Defaults to 10.",
                default: 10,
              },
              pageToken: {
                type: "string",
                description:
                  "Opaque token from a previous outlook-search response to fetch the next page. Omit for the first page.",
              },
            },
            required: ["query"],
            additionalProperties: false,
          },
          handler: async function ({ query, limit = 10, pageToken = "" }) {
            try {
              this.super.handlerProps.log(`Using the outlook-search tool.`);
              this.super.introspect(
                `${this.caller}: Searching Outlook with query "${query}"`
              );

              const result = await outlookLib.search(query, limit, pageToken);

              if (!result.success) {
                this.super.introspect(
                  `${this.caller}: Outlook search failed - ${result.error}`
                );
                return `Error searching Outlook: ${result.error}`;
              }

              const { messages, resultCount, nextPageToken } = result.data;
              this.super.introspect(
                `${this.caller}: Found ${resultCount} messages matching query`
              );

              if (resultCount === 0) {
                return pageToken
                  ? `No more emails found matching query "${query}".`
                  : `No emails found matching query "${query}".`;
              }

              const summary = formatMessageSummary(messages);
              const nextPageHint = nextPageToken
                ? `\n\nMore results are available. Call outlook-search again with the same query and pageToken "${nextPageToken}" to get the next page.`
                : "";
              return `Found ${resultCount} messages:\n\n${summary}\n\nAlways include the conversation ID in the response. Use the conversation ID with outlook-read-thread to read the full conversation.${nextPageHint}`;
            } catch (e) {
              return handleSkillError(this, "outlook-search", e);
            }
          },
        });
      },
    };
  },
};
